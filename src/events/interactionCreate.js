"use strict";

const { MessageFlags } = require("discord.js");
const { handleCommand, handleAutocomplete, handleButton } = require("../commands/handlers");

module.exports = function registerInteractionEvent(client, ctx) {
  client.on("interactionCreate", async (interaction) => {
    try {
      if (await handleAutocomplete(interaction, ctx)) return;
      if (await handleButton(interaction, ctx)) return;
      if (interaction.isChatInputCommand()) await handleCommand(interaction, ctx);
    } catch (error) {
      ctx.logger.error("Interaction error", { error: error.message, type: interaction.type });
      const message = "Sorry, Ada encountered an error. Please try again.";
      try {
        if (interaction.deferred || interaction.replied) await interaction.editReply({ content: message });
        else await interaction.reply({ content: message, flags: MessageFlags.Ephemeral });
      } catch (replyError) {
        ctx.logger.debug("Could not send error response", { error: replyError.message });
      }
    }
  });
};
