"use strict";

const { SlashCommandBuilder } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ask Ada a question")
    .setDescriptionLocalizations({ fr: "Posez une question à Ada" })
    .addStringOption((option) => option
      .setName("question")
      .setDescription("Your question")
      .setDescriptionLocalizations({ fr: "Votre question" })
      .setRequired(true))
    .addStringOption((option) => option
      .setName("model")
      .setDescription("Model to use for this question (optional)")
      .setRequired(false)
      .setAutocomplete(true))
    .addBooleanOption((option) => option
      .setName("private")
      .setDescription("Show the answer only to you (default: false)")
      .setRequired(false)),

  new SlashCommandBuilder()
    .setName("reset")
    .setDescription("Clear your conversation with Ada")
    .setDescriptionLocalizations({ fr: "Effacer votre conversation avec Ada" }),

  new SlashCommandBuilder()
    .setName("history")
    .setDescription("See your conversation statistics"),

  new SlashCommandBuilder()
    .setName("about")
    .setDescription("Information about Ada AI"),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("List all available commands"),

  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check Ada's latency"),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Show public bot statistics"),

  new SlashCommandBuilder()
    .setName("models")
    .setDescription("List the current and fallback AI models"),

  new SlashCommandBuilder()
    .setName("model")
    .setDescription("Choose your preferred AI model")
    .addStringOption((option) => option
      .setName("model")
      .setDescription("Model ID (use autocomplete)")
      .setRequired(true)
      .setAutocomplete(true)),

  new SlashCommandBuilder()
    .setName("summarize")
    .setDescription("Summarize a text with Ada")
    .addStringOption((option) => option
      .setName("text")
      .setDescription("Text to summarize")
      .setRequired(true)),

  new SlashCommandBuilder()
    .setName("code")
    .setDescription("Ask Ada for code")
    .addStringOption((option) => option
      .setName("question")
      .setDescription("What should the code do?")
      .setRequired(true))
    .addStringOption((option) => option
      .setName("language")
      .setDescription("Programming language")
      .setRequired(false)
      .setChoices(
        { name: "JavaScript", value: "JavaScript" },
        { name: "TypeScript", value: "TypeScript" },
        { name: "Python", value: "Python" },
        { name: "Bash", value: "Bash" },
        { name: "Go", value: "Go" },
      )),

  new SlashCommandBuilder()
    .setName("translate")
    .setDescription("Translate text with Ada")
    .addStringOption((option) => option
      .setName("text")
      .setDescription("Text to translate")
      .setRequired(true))
    .addStringOption((option) => option
      .setName("target")
      .setDescription("Target language")
      .setRequired(true)
      .setChoices(
        { name: "English", value: "English" },
        { name: "Arabic", value: "Arabic" },
        { name: "Darija (Algerian)", value: "Algerian Darija" },
        { name: "French", value: "French" },
      )),
].map((command) => command.toJSON());

const publicCommands = commands.map(({ name, description, options }) => ({
  name,
  description,
  options: (options || []).map((option) => ({
    name: option.name,
    description: option.description,
    required: Boolean(option.required),
    type: option.type,
    choices: option.choices?.map((choice) => choice.name) || [],
  })),
}));

module.exports = { commands, publicCommands };
