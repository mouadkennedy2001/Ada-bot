require("dotenv").config();

const express = require("express");
const {
  Client,
  GatewayIntentBits,
  Partials,
  ActivityType,
  MessageFlags,
  EmbedBuilder,
} = require("discord.js");

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

const VERSION = "1.4.0";
const DEVELOPER = "mouadzerk";
const DEVELOPER_FULL_NAME = "Zerouki Ahmed Mouad";
const MAX_HISTORY = 12;
const MAX_MESSAGE_LENGTH = 1900;

const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";
const MODELS_URL =
  "https://openrouter.ai/api/v1/models";

const conversations = new Map();
const startedAt = Date.now();

const SYSTEM_PROMPT = `
You are Ada, a helpful AI assistant.
- Your name is Ada.
- Reply in the same language as the user.
- You understand Arabic, Algerian Arabic, English and French.
- Be friendly, clear and useful.
- Explain programming concepts in a beginner-friendly way.
- Help with JavaScript, Node.js, Discord bots, Linux and general technology.
- Never claim to be human.
- Never invent facts or pretend that you performed actions you did not perform.
- Keep answers organized and avoid unnecessary repetition.
- Never reveal API keys, tokens, passwords or private information.
`;

if (!process.env.DISCORD_TOKEN) {
  console.error("Missing DISCORD_TOKEN in environment variables.");
  process.exit(1);
}
if (!process.env.OPENROUTER_API_KEY) {
  console.error("Missing OPENROUTER_API_KEY in environment variables.");
  process.exit(1);
}

const primaryModel = process.env.OPENROUTER_MODEL || "openrouter/free";
const allowPaidFallback = process.env.ALLOW_PAID_FALLBACK === "true";

// Public dashboard files
app.use(express.static("public", { extensions: ["html"] }));

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

// This endpoint intentionally exposes public, non-secret statistics only.
app.get("/api/status", (_req, res) => {
  const ready = client.isReady();
  const guilds = ready ? client.guilds.cache : null;
  const serverCount = guilds ? guilds.size : 0;
  const memberCount = guilds
    ? guilds.reduce((total, guild) => total + (guild.memberCount || 0), 0)
    : 0;

  res.set("Cache-Control", "no-store");
  res.json({
    name: "Ada AI",
    version: VERSION,
    developer: DEVELOPER,
    status: ready ? "online" : "connecting",
    uptimeSeconds: ready ? Math.floor(process.uptime()) : 0,
    serverCount,
    memberCount,
    model: primaryModel,
    updatedAt: new Date().toISOString(),
  });
});

function getHistory(userId) {
  if (!conversations.has(userId)) {
    conversations.set(userId, [
      { role: "system", content: SYSTEM_PROMPT },
    ]);
  }
  return conversations.get(userId);
}

function resetHistory(userId) {
  conversations.set(userId, [
    { role: "system", content: SYSTEM_PROMPT },
  ]);
}

async function requestModel(model, messages) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.PUBLIC_URL || "https://discord.com",
      "X-Title": "Ada AI Discord Bot",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1200,
    }),
    signal: AbortSignal.timeout(60000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data?.error?.message || `OpenRouter HTTP ${response.status}`
    );
  }

  const answer = data?.choices?.[0]?.message?.content;
  if (!answer || typeof answer !== "string") {
    throw new Error("The model returned an empty response.");
  }
  return answer.trim();
}

async function getFreeModels() {
  try {
    const response = await fetch(MODELS_URL, {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`Models API HTTP ${response.status}`);

    const data = await response.json();
    return (data.data || [])
      .filter((model) => {
        const promptPrice = Number(model?.pricing?.prompt ?? 1);
        const completionPrice = Number(model?.pricing?.completion ?? 1);
        return model.id &&
          model.id.endsWith(":free") &&
          promptPrice === 0 &&
          completionPrice === 0;
      })
      .map((model) => model.id)
      .filter((id) => id !== primaryModel)
      .slice(0, 5);
  } catch (error) {
    console.error("Could not fetch free models:", error.message);
    return [];
  }
}

async function askAda(userId, question) {
  const history = getHistory(userId);
  history.push({ role: "user", content: question });

  const messages = history.slice(-MAX_HISTORY - 1);
  const modelsToTry = [primaryModel, ...(await getFreeModels())];

  if (allowPaidFallback) modelsToTry.push("openrouter/auto");

  let lastError;
  for (const model of [...new Set(modelsToTry)]) {
    try {
      console.log(`Trying model: ${model}`);
      const answer = await requestModel(model, messages);
      history.push({ role: "assistant", content: answer });

      if (history.length > MAX_HISTORY + 1) {
        const systemMessage = history[0];
        conversations.set(userId, [
          systemMessage,
          ...history.slice(-MAX_HISTORY),
        ]);
      }

      console.log(`Ada answered using: ${model}`);
      return answer;
    } catch (error) {
      lastError = error;
      console.error(`Model failed (${model}):`, error.message);
    }
  }

  history.pop();
  throw lastError || new Error("No available model.");
}

async function sendLongMessage(target, content) {
  for (let i = 0; i < content.length; i += MAX_MESSAGE_LENGTH) {
    await target.send(content.slice(i, i + MAX_MESSAGE_LENGTH));
  }
}

async function handleQuestion(userId, question) {
  if (!question || !question.trim()) {
    throw new Error("Please provide a question.");
  }
  return askAda(userId, question.trim());
}

// Discord bot ready
client.once("ready", (readyClient) => {
  console.log(`Online: ${readyClient.user.tag}`);

  readyClient.user.setPresence({
    activities: [{
      name: 'ADA AI DEV: mouadzerk "Zerouki Ahmed Mouad"',
      type: ActivityType.Playing,
    }],
    status: "online",
  });
});

// Slash commands
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "ask") {
      const question = interaction.options.getString("question", true);
      await interaction.deferReply();

      const answer = await handleQuestion(interaction.user.id, question);
      const firstPart = answer.slice(0, MAX_MESSAGE_LENGTH);

      await interaction.editReply({ content: firstPart });

      if (answer.length > MAX_MESSAGE_LENGTH) {
        const remaining = answer.slice(MAX_MESSAGE_LENGTH);
        for (let i = 0; i < remaining.length; i += MAX_MESSAGE_LENGTH) {
          await interaction.followUp({
            content: remaining.slice(i, i + MAX_MESSAGE_LENGTH),
          });
        }
      }
      return;
    }

    if (interaction.commandName === "reset") {
      resetHistory(interaction.user.id);
      await interaction.reply({
        content: "Your Ada conversation has been reset.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    if (interaction.commandName === "about") {
      const embed = new EmbedBuilder()
        .setColor(0x8055ff)
        .setTitle("Ada AI")
        .setDescription("Your helpful AI assistant on Discord.")
        .addFields(
          { name: "Developer", value: DEVELOPER, inline: true },
          { name: "Developer Name", value: DEVELOPER_FULL_NAME, inline: true },
          { name: "Version", value: VERSION, inline: true },
          { name: "AI Provider", value: "OpenRouter", inline: true },
          { name: "DM Support", value: "Enabled", inline: true }
        )
        .setFooter({ text: "Ada AI" });

      await interaction.reply({
        embeds: [embed],
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Interaction error:", error);
    const message = "Sorry, Ada encountered an error. Please try again.";

    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({ content: message });
      } else {
        await interaction.reply({
          content: message,
          flags: MessageFlags.Ephemeral,
        });
      }
    } catch (replyError) {
      console.error("Could not send error response:", replyError.message);
    }
  }
});

// Direct messages
client.on("messageCreate", async (message) => {
  if (message.author.bot || message.guild) return;
  const question = message.content.trim();
  if (!question) return;

  try {
    await message.channel.sendTyping();
    const answer = await handleQuestion(message.author.id, question);
    await sendLongMessage(message.channel, answer);
  } catch (error) {
    console.error("DM error:", error);
    await message.reply(
      "Sorry, Ada could not answer right now. Please try again later."
    ).catch(() => {});
  }
});

client.on("error", (error) => {
  console.error("Discord client error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});

// Start the HTTP dashboard and Discord bot in the same Node.js process.
const server = app.listen(PORT, HOST, () => {
  console.log(`Ada dashboard listening on ${HOST}:${PORT}`);
});

client.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error("Discord login failed:", error);
  server.close(() => process.exit(1));
});

function shutdown(signal) {
  console.log(`${signal} received. Shutting down Ada...`);
  server.close(() => {
    client.destroy();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
