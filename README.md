<div align="center">

<img src="assets/ada-banner.png" alt="Ada AI — Discord assistant banner" width="100%">

# Ada AI

**A friendly AI assistant for Discord, powered by OpenRouter.**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org/)
[![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-7C3AED)](https://openrouter.ai/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

*Ask. Learn. Explore. With Ada.*

</div>

---

## ✨ Features

- **AI chat** — ask questions using OpenRouter chat models.
- **Free-model fallback** — tries available free models if the selected model fails.
- **Private messages** — chat with Ada through Discord DMs.
- **Conversation context** — keeps a short per-user conversation history while the bot is running.
- **Slash commands** — simple Discord-native commands.
- **Error handling** — reports request failures without intentionally terminating the bot.

## 🧩 Commands

| Command | Description |
| --- | --- |
| `/ask question:<text>` | Ask Ada a question. |
| `/reset` | Clear your conversation history. |
| `/about` | Show information about Ada. |
| Direct Message | Send Ada a private message. |

## 🛠️ Tech stack

- [Node.js](https://nodejs.org/)
- [discord.js](https://discord.js.org/)
- [OpenRouter](https://openrouter.ai/)
- [dotenv](https://www.npmjs.com/package/dotenv)

## 🚀 Getting started

### 1. Requirements

Install Node.js (18 or newer recommended) and create:

- A Discord application and bot in the [Discord Developer Portal](https://discord.com/developers/applications).
- An OpenRouter API key from [OpenRouter](https://openrouter.ai/).

### 2. Clone the repository

Replace the URL below with your actual GitHub repository URL:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

### 3. Install dependencies

```bash
npm install
```

If you are setting up the project from scratch:

```bash
npm install discord.js dotenv
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
DISCORD_TOKEN=YOUR_DISCORD_BOT_TOKEN
CLIENT_ID=YOUR_DISCORD_APPLICATION_ID
GUILD_ID=YOUR_DISCORD_SERVER_ID

OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY
OPENROUTER_MODEL=openrouter/free

ALLOW_PAID_FALLBACK=false
```

**Important:** Never commit `.env`, Discord bot tokens, or API keys. Add `.env` to `.gitignore`.

### 5. Register slash commands

```bash
node deploy-commands.js
```

The bot needs permission to use applications.commands in the target server.

### 6. Start Ada

```bash
node index.js
```

When the terminal reports that Ada is online, try `/ask` in your Discord server or send the bot a DM.

## ⚙️ Configuration

| Variable | Purpose |
| --- | --- |
| `DISCORD_TOKEN` | Discord bot token. |
| `CLIENT_ID` | Discord application ID. |
| `GUILD_ID` | Server ID where guild commands are registered. |
| `OPENROUTER_API_KEY` | OpenRouter API key. |
| `OPENROUTER_MODEL` | Primary model ID; defaults to `openrouter/free`. |
| `ALLOW_PAID_FALLBACK` | Set to `true` to enable the optional `openrouter/auto` fallback. Keep `false` to avoid that fallback. |

Free model availability, rate limits, and quotas are controlled by OpenRouter and may change. A free model is not guaranteed to be available at all times. If free models are unavailable or their limits are reached, Ada may not be able to answer until service becomes available again.

## 🟣 Discord presence

Ada displays this activity:

```text
Playing ADA AI DEV: mouadzerk "Zerouki Ahmed Mouad"
```

## 🧠 Conversation storage

Conversation history is held **in memory** by the running Node.js process. It is not a persistent database, and it is cleared when the bot restarts.

## 🌐 Hosting

For local testing, keep `node index.js` running. If the terminal or computer is shut down, the bot will go offline. For continuous availability, deploy it to a suitable Node.js host and keep your environment variables private.

## 🔐 Security

- Keep `.env` out of Git.
- Never share your Discord token or OpenRouter API key.
- If a token is exposed, regenerate it immediately in the relevant provider dashboard.
- Do not commit logs or configuration files containing secrets.

Suggested `.gitignore`:

```gitignore
node_modules/
.env
*.log
.DS_Store
```

## 👨‍💻 Developer

**mouadzerk**  
Zerouki Ahmed Mouad

## 📄 License

This project is distributed under the MIT License if a `LICENSE` file is included in the repository. Add the license file before describing the project as MIT-licensed.

---

<div align="center">

**Thanks for checking out Ada AI!**

If you find the project useful, consider giving the repository a ⭐.

</div>
"# Ada-bot" 
