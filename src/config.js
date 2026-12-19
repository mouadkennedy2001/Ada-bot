"use strict";

require("dotenv").config();
const path = require("path");

function toInt(value, fallback, min = 0) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

function toBool(value, fallback = false) {
  if (value === undefined || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
}

const config = {
  // Public project metadata
  version: "2.0.0",
  developer: "mouadzerk",
  developerFullName: "Zerouki Ahmed Mouad",
  repoUrl: "https://github.com/mouadkennedy2001/Ada-bot",

  // Discord
  discordToken: process.env.DISCORD_TOKEN || "",
  clientId: process.env.CLIENT_ID || "",
  guildId: process.env.GUILD_ID || "",

  // AI provider
  openRouterKey: process.env.OPENROUTER_API_KEY || "",
  primaryModel: process.env.OPENROUTER_MODEL || "openrouter/free",
  allowPaidFallback: toBool(process.env.ALLOW_PAID_FALLBACK, false),
  requestTimeoutMs: toInt(process.env.REQUEST_TIMEOUT_MS, 60000, 1000),
  modelsCacheMs: toInt(process.env.MODELS_CACHE_MS, 300000, 10000),

  // HTTP dashboard
  port: toInt(process.env.PORT, 3000, 1),
  host: process.env.HOST || "0.0.0.0",
  publicUrl: process.env.PUBLIC_URL || "",
  demoMode: toBool(process.env.DEMO_MODE, false),

  // Conversations & limits
  maxHistory: toInt(process.env.MAX_HISTORY, 12, 2),
  maxMessageLength: 1900,
  maxQuestionLength: 4000,
  conversationTtlMs: toInt(process.env.CONVERSATION_TTL_MS, 86400000, 60000),
  persistConversations: toBool(process.env.PERSIST_CONVERSATIONS, false),
  dataDir: path.resolve(process.env.DATA_DIR || path.join(__dirname, "..", "data")),

  // Rate limiting & logging
  rateLimit: {
    max: toInt(process.env.RATE_LIMIT_MAX, 8, 1),
    windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60000, 1000),
  },
  logLevel: ["debug", "info", "warn", "error"].includes(process.env.LOG_LEVEL)
    ? process.env.LOG_LEVEL
    : "info",

  systemPrompt: `You are Ada, a friendly and helpful AI assistant living on Discord.
- Your name is Ada. Reply in the same language as the user.
- You understand Arabic, Algerian Arabic (Darija), English and French.
- Be clear, accurate and kind. Explain concepts in a beginner-friendly way.
- You can help with JavaScript, Node.js, Discord bots, Linux, GNOME and general technology.
- Format answers with short paragraphs, lists and code blocks when useful.
- Never claim to be human and never invent actions you did not perform.
- Never reveal API keys, tokens, passwords or private information.
- Keep answers focused and avoid unnecessary repetition.`,
};

// Preview mode must never touch real credentials, even if a .env file exists.
if (config.demoMode) {
  config.discordToken = "";
  config.clientId = "";
  config.guildId = "";
  config.openRouterKey = "";
  config.primaryModel = "openrouter/free";
  config.allowPaidFallback = false;
}

module.exports = config;
