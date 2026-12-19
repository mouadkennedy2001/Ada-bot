"use strict";

const config = require("./config");
const { Logger } = require("./logger");
const { Metrics } = require("./metrics");
const { RateLimiter } = require("./rate-limit");
const { ConversationStore } = require("./conversations");
const { OpenRouterClient } = require("./ai/openrouter");
const { createBot } = require("./bot");
const { createServer } = require("./server");

async function start() {
  const logger = new Logger(config.logLevel);
  const metrics = new Metrics();
  const rateLimiter = new RateLimiter(config.rateLimit);

  if (!config.demoMode) {
    const missing = [];
    if (!config.discordToken) missing.push("DISCORD_TOKEN");
    if (!config.openRouterKey) missing.push("OPENROUTER_API_KEY");
    if (missing.length) {
      logger.error("Missing environment variables", { missing: missing.join(", ") });
      logger.error("Set them in .env, or run with DEMO_MODE=true to preview the dashboard only.");
      process.exit(1);
    }
  } else {
    logger.warn("DEMO_MODE is enabled — Discord is disabled and AI answers are simulated locally.");
  }

  const store = new ConversationStore({
    systemPrompt: config.systemPrompt,
    maxHistory: config.maxHistory,
    ttlMs: config.conversationTtlMs,
    persistPath: config.persistConversations
      ? `${config.dataDir}/conversations.json`
      : null,
    logger,
  });

  const ai = new OpenRouterClient({ config, logger, metrics });
  const ctx = { config, logger, metrics, rateLimiter, store, ai, client: null, server: null };

  const app = createServer(ctx);
  const server = app.listen(config.port, config.host, () => {
    logger.info(`Ada dashboard listening on http://${config.host}:${config.port}`);
  });
  server.on("error", (error) => logger.error("HTTP server error", { error: error.message }));
  ctx.server = server;

  if (!config.demoMode) {
    ctx.client = createBot(ctx);
    try {
      await ctx.client.login(config.discordToken);
    } catch (error) {
      logger.error("Discord login failed", { error: error.message });
      server.close(() => process.exit(1));
      return ctx;
    }
  }

  let shuttingDown = false;
  function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`${signal} received. Shutting down Ada...`);
    server.close(() => {
      ctx.client?.destroy();
      store.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  return ctx;
}

module.exports = { start };
