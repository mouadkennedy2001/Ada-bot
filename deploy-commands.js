
require("dotenv").config();

const {
  REST,
  Routes,
  SlashCommandBuilder,
} = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ask Ada AI a question")
    .addStringOption((option) =>
      option
        .setName("question")
        .setDescription("Your question")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("reset")
    .setDescription("Reset your Ada conversation"),

  new SlashCommandBuilder()
    .setName("about")
    .setDescription("Information about Ada AI"),
].map((command) => command.toJSON());

async function deployCommands() {
  if (
    !process.env.DISCORD_TOKEN ||
    !process.env.CLIENT_ID ||
    !process.env.GUILD_ID
  ) {
    throw new Error(
      "Missing Discord configuration in .env"
    );
  }

  const rest = new REST({ version: "10" }).setToken(
    process.env.DISCORD_TOKEN
  );

  console.log("Registering commands...");

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands }
  );

  console.log("Commands registered successfully!");
}

deployCommands().catch((error) => {
  console.error("Command deployment failed:", error);
  process.exit(1);
});
