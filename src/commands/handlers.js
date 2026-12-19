"use strict";

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  MessageFlags,
} = require("discord.js");
const { sanitizeText } = require("../logger");
const { publicCommands } = require("./definitions");

function actionRow(userId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`ada:regen:${userId}`)
      .setLabel("Regenerate")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`ada:reset:${userId}`)
      .setLabel("Reset chat")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`ada:delete:${userId}`)
      .setLabel("Dismiss")
      .setStyle(ButtonStyle.Danger),
  );
}

function answerFooter(result) {
  return `\n\n— *Ada AI · ${result.model} · ${result.latencyMs}ms*`;
}

async function deliverAnswer(interaction, ctx, content, options = {}) {
  const { components = true, footer = null } = options;
  const max = ctx.config.maxMessageLength;
  const suffix = footer ? answerFooter(footer) : "";
  const full = `${content}${suffix}`;
  const first = full.slice(0, max);
  const remaining = full.slice(max);

  await interaction.editReply({
    content: first,
    components: components ? [actionRow(interaction.user.id)] : [],
  });

  for (let index = 0; index < remaining.length; index += max) {
    await interaction.followUp({ content: remaining.slice(index, index + max) });
  }
}

async function withQuestion(interaction, ctx, question, options = {}) {
  const { ephemeral = false, regenerate = false, preferredModel = null, instruction = null } = options;

  await interaction.deferReply({ flags: ephemeral ? MessageFlags.Ephemeral : undefined });

  const limit = ctx.rateLimiter.check(`${interaction.commandName}:${interaction.user.id}`);
  if (!limit.allowed) {
    return interaction.editReply({
      content: `Please wait ${Math.ceil(limit.retryAfterMs / 1000)}s before asking again.`,
      components: [],
    });
  }

  ctx.metrics.increment("commands.total");

  try {
    const prompt = instruction ? `${instruction}\n\n${question}` : question;
    const result = regenerate
      ? await ctx.ai.regenerate(interaction.user.id, ctx.store)
      : await ctx.ai.ask(interaction.user.id, ctx.store, prompt, { preferredModel });

    await deliverAnswer(interaction, ctx, result.answer, { footer: result });
  } catch (error) {
    ctx.logger.error("Command failed", { command: interaction.commandName, error: error.message });
    const message = `Sorry, Ada could not answer: ${sanitizeText(error.message)}`;
    await interaction.editReply({ content: message.slice(0, ctx.config.maxMessageLength), components: [] });
  }
}

async function handleCommand(interaction, ctx) {
  const name = interaction.commandName;

  if (name === "ask") {
    const question = interaction.options.getString("question", true);
    const model = interaction.options.getString("model") || null;
    const ephemeral = interaction.options.getBoolean("private") || false;
    return withQuestion(interaction, ctx, question, { ephemeral, preferredModel: model });
  }

  if (name === "summarize") {
    const text = interaction.options.getString("text", true);
    return withQuestion(interaction, ctx, text, {
      instruction: "Summarize the following text clearly and concisely, in the same language as the text.",
    });
  }

  if (name === "code") {
    const question = interaction.options.getString("question", true);
    const language = interaction.options.getString("language") || "the most suitable language";
    return withQuestion(interaction, ctx, question, {
      instruction: `Write ${language} code for the following request. Include a short explanation and a runnable example.`,
    });
  }

  if (name === "translate") {
    const text = interaction.options.getString("text", true);
    const target = interaction.options.getString("target", true);
    return withQuestion(interaction, ctx, text, {
      instruction: `Translate the following text into ${target}. Return only the translation.`,
    });
  }

  if (name === "reset") {
    ctx.store.reset(interaction.user.id);
    ctx.metrics.increment("commands.total");
    return interaction.reply({
      content: "Your Ada conversation has been reset.",
      flags: MessageFlags.Ephemeral,
    });
  }

  if (name === "history") {
    const entry = ctx.store.get(interaction.user.id);
    const embed = new EmbedBuilder()
      .setColor(0x9141ac)
      .setTitle("Your Ada history")
      .addFields(
        { name: "Exchanges", value: String(entry.exchanges), inline: true },
        { name: "Stored turns", value: String(Math.max(0, entry.messages.length - 1)), inline: true },
        { name: "Preferred model", value: entry.model || ctx.config.primaryModel, inline: false },
        { name: "Started", value: new Date(entry.createdAt).toUTCString(), inline: false },
      );
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }

  if (name === "model") {
    const model = interaction.options.getString("model", true);
    ctx.store.setModel(interaction.user.id, model);
    ctx.metrics.increment("commands.total");
    return interaction.reply({
      content: `Your preferred model is now \`${model}\`. It will be used first, with automatic fallback if it fails.`,
      flags: MessageFlags.Ephemeral,
    });
  }

  if (name === "models") {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const free = await ctx.ai.listFreeModels();
    const list = [ctx.config.primaryModel, ...free.slice(0, 10)];
    if (ctx.config.allowPaidFallback) list.push("openrouter/auto");
    const embed = new EmbedBuilder()
      .setColor(0x3584e4)
      .setTitle("Available AI models")
      .setDescription(list.map((model, index) => `${index === 0 ? "[primary]" : "—"} \`${model}\``).join("\n"))
      .setFooter({ text: "Use /model to choose one" });
    return interaction.editReply({ embeds: [embed] });
  }

  if (name === "ping") {
    const ws = ctx.client.ws.ping;
    const roundTrip = Date.now() - interaction.createdTimestamp;
    return interaction.reply({
      content: `Pong! WebSocket: **${ws >= 0 ? ws : "—"}ms** · Round trip: **${roundTrip}ms**`,
      flags: MessageFlags.Ephemeral,
    });
  }

  if (name === "status") {
    const snapshot = ctx.metrics.snapshot();
    const conv = ctx.store.stats();
    const embed = new EmbedBuilder()
      .setColor(0x26a269)
      .setTitle("Ada AI status")
      .addFields(
        { name: "Version", value: ctx.config.version, inline: true },
        { name: "Servers", value: String(ctx.client.guilds.cache.size), inline: true },
        { name: "Uptime", value: `${Math.floor(snapshot.uptimeSeconds / 60)}m`, inline: true },
        { name: "AI requests", value: String(snapshot.requests), inline: true },
        { name: "Avg. latency", value: `${snapshot.averageLatencyMs}ms`, inline: true },
        { name: "Active chats", value: String(conv.activeConversations), inline: true },
      );
    if (ctx.config.publicUrl) embed.setURL(ctx.config.publicUrl);
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }

  if (name === "help") {
    const embed = new EmbedBuilder()
      .setColor(0x9141ac)
      .setTitle("Ada AI — commands")
      .setDescription(publicCommands.map((command) => `\`/${command.name}\` — ${command.description}`).join("\n"));
    if (ctx.config.publicUrl) {
      embed.addFields({ name: "Dashboard", value: ctx.config.publicUrl, inline: false });
    }
    embed.setFooter({ text: "You can also send Ada a direct message." });
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }

  if (name === "about") {
    const embed = new EmbedBuilder()
      .setColor(0x9141ac)
      .setTitle("Ada AI")
      .setDescription("A friendly, multilingual AI assistant for Discord, powered by OpenRouter.")
      .addFields(
        { name: "Developer", value: ctx.config.developerFullName, inline: true },
        { name: "Version", value: ctx.config.version, inline: true },
        { name: "AI provider", value: "OpenRouter", inline: true },
        { name: "Languages", value: "Arabic · Darija · English · French", inline: false },
      )
      .setURL(ctx.config.repoUrl);
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }
}

async function handleAutocomplete(interaction, ctx) {
  if (!interaction.isAutocomplete()) return false;
  if (!["model", "ask"].includes(interaction.commandName)) return false;

  const focused = interaction.options.getFocused().toLowerCase();
  const models = [ctx.config.primaryModel, ...(await ctx.ai.listFreeModels())];
  if (ctx.config.allowPaidFallback) models.push("openrouter/auto");

  const choices = [...new Set(models)]
    .filter((model) => model.toLowerCase().includes(focused))
    .slice(0, 25)
    .map((model) => ({ name: model, value: model }));

  await interaction.respond(choices);
  return true;
}

async function handleButton(interaction, ctx) {
  if (!interaction.isButton()) return false;
  const [prefix, action, userId] = interaction.customId.split(":");
  if (prefix !== "ada" || !userId) return false;

  if (interaction.user.id !== userId) {
    return interaction.reply({
      content: "That button belongs to another user.",
      flags: MessageFlags.Ephemeral,
    });
  }

  if (action === "delete") {
    await interaction.deferUpdate();
    await interaction.message.delete().catch(() => {});
    return true;
  }

  if (action === "reset") {
    ctx.store.reset(userId);
    await interaction.deferUpdate();
    await interaction.editReply({
      content: "Conversation reset. Ask me something new!",
      components: [],
    });
    return true;
  }

  if (action === "regen") {
    await interaction.deferUpdate();
    const limit = ctx.rateLimiter.check(`regen:${userId}`);
    if (!limit.allowed) {
      await interaction.editReply({ content: "Please wait a moment before regenerating again.", components: [] });
      return true;
    }
    try {
      const result = await ctx.ai.regenerate(userId, ctx.store);
      await deliverAnswer(interaction, ctx, result.answer, { footer: result });
    } catch (error) {
      await interaction.editReply({
        content: `Sorry, I could not regenerate: ${sanitizeText(error.message)}`.slice(0, ctx.config.maxMessageLength),
        components: [],
      });
    }
    return true;
  }

  return false;
}

module.exports = { handleCommand, handleAutocomplete, handleButton };
