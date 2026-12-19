"use strict";

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { sanitizeText } = require("../logger");

async function sendLongMessage(target, content, max) {
  for (let index = 0; index < content.length; index += max) {
    await target.send(content.slice(index, index + max));
  }
}

module.exports = function registerMessageEvent(client, ctx) {
  client.on("messageCreate", async (message) => {
    if (message.author.bot || message.guild) return;

    const question = message.content.trim();
    if (!question) return;

    ctx.metrics.increment("dm.messages");

    if (/^!reset$/i.test(question)) {
      ctx.store.reset(message.author.id);
      await message.reply("Your Ada conversation has been reset.");
      return;
    }

    if (/^!help$/i.test(question)) {
      await message.reply("Commands: `/ask`, `/reset`, `/history`, `/model`, `/models`, `/summarize`, `/code`, `/translate`, `/help`. You can just write any question here too.");
      return;
    }

    const limit = ctx.rateLimiter.check(`dm:${message.author.id}`);
    if (!limit.allowed) {
      await message.reply(`Please wait ${Math.ceil(limit.retryAfterMs / 1000)}s before sending another question.`);
      return;
    }

    try {
      await message.channel.sendTyping();
      const result = await ctx.ai.ask(message.author.id, ctx.store, question);
      await sendLongMessage(message.channel, result.answer, ctx.config.maxMessageLength);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`ada:regen:${message.author.id}`).setLabel("Regenerate").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`ada:reset:${message.author.id}`).setLabel("Reset chat").setStyle(ButtonStyle.Secondary),
      );
      await message.reply({ content: `— *Ada AI · ${result.model}*`, components: [row] });
    } catch (error) {
      ctx.logger.error("DM error", { error: error.message });
      await message.reply(`Sorry, Ada could not answer: ${sanitizeText(error.message)}`).catch(() => {});
    }
  });
};
