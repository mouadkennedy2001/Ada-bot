"use strict";

require("dotenv").config();
const { REST, Routes } = require("discord.js");
const { commands } = require("./src/commands/definitions");

async function deployCommands() {
  const missing = ["DISCORD_TOKEN", "CLIENT_ID"].filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing ${missing.join(", ")} in environment`);

  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);
  const global = process.argv.includes("--global");
  const body = commands;

  console.log(`Registering ${body.length} commands ${global ? "globally" : "for guild"}...`);

  if (global) {
    await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body });
  } else {
    if (!process.env.GUILD_ID) throw new Error("Missing GUILD_ID (or use --global)");
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body },
    );
  }

  console.log("Commands registered successfully!");
}

deployCommands().catch((error) => {
  console.error("Command deployment failed:", error.message);
  process.exit(1);
});
