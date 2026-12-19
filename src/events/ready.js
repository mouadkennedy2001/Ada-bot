"use strict";

const { ActivityType } = require("discord.js");

module.exports = function registerReadyEvent(client, ctx) {
  client.once("ready", (readyClient) => {
    ctx.logger.info("Ada is online", { tag: readyClient.user.tag, guilds: readyClient.guilds.cache.size });

    readyClient.user.setPresence({
      activities: [{
        name: `ADA AI DEV: ${ctx.config.developer} "${ctx.config.developerFullName}"`,
        type: ActivityType.Playing,
      }],
      status: "online",
    });
  });
};
