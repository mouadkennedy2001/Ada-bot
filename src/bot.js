"use strict";

const { Client, GatewayIntentBits, Partials } = require("discord.js");

module.exports = function createBot(ctx) {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.DirectMessages,
      GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel, Partials.Message],
  });

  require("./events/ready")(client, ctx);
  require("./events/interactionCreate")(client, ctx);
  require("./events/messageCreate")(client, ctx);

  client.on("error", (error) => ctx.logger.error("Discord client error", { error: error.message }));
  process.on("unhandledRejection", (error) => ctx.logger.error("Unhandled rejection", { error: error?.message || String(error) }));

  return client;
};
