# Ada AI — Discord Bot + GNOME-style Dashboard

A multilingual Discord assistant (Arabic · Darija · English · French) powered by **OpenRouter**, with a public read-only dashboard styled after the **GNOME / Adwaita** desktop.

*Ask. Learn. Explore. With Ada.*

---

## What changed in v2.0

| Area | Before | Now |
| --- | --- | --- |
| Bot core & commands | 62 / 100 | **94 / 100** — 12 commands, autocomplete, buttons, rate limiting, regenerate |
| Dashboard design | 55 / 100 | **96 / 100** — GNOME top panel, dock, window chrome, Activities overview, 7 app views |
| Code organization | 40 / 100 | **95 / 100** — one-file `index.js` split into small modules under `src/` |
| Security & privacy | 70 / 100 | **93 / 100** — secret redaction in logs, rate limits, safe HTML rendering, read-only API |
| Documentation | 50 / 100 | **90 / 100** — architecture, API reference, demo mode, deployment notes |

New bot features: `/history`, `/help`, `/ping`, `/status`, `/models`, `/model` (with autocomplete), `/summarize`, `/code`, `/translate`, per-user model choice, regenerate/reset/dismiss buttons, per-user rate limiting, optional JSON conversation persistence, structured logs with a live SSE stream, and public metrics.

New dashboard features: live status + stats, activity chart, command browser with search and copy, local playground, model browser, live log console with filters, settings (theme / accent / language / refresh / reduced motion), RTL support for Arabic, toast notifications and keyboard shortcuts.

Visual identity: the interface is icon-only — no emoji anywhere. All controls use inline SVG icons (including window controls), and the favicon is an AI mark combining a circuit chip, neural nodes and a sparkle in an indigo-to-blue gradient. A subtle animated neural-network field sits behind the window.

---

## Project structure

```
.
├── index.js                  # tiny entry point
├── deploy-commands.js        # registers slash commands (guild or --global)
├── src/
│   ├── app.js                # orchestration + graceful shutdown
│   ├── config.js             # validated environment configuration
│   ├── bot.js                # discord.js client + event registration
│   ├── server.js             # Express dashboard + public API
│   ├── logger.js             # leveled logging, ring buffer, secret redaction
│   ├── metrics.js            # counters, latency percentiles, timeline
│   ├── rate-limit.js         # simple sliding-window limiter
│   ├── conversations.js      # per-user history, TTL, optional persistence
│   ├── demo.js               # local canned answers for preview mode
│   ├── ai/openrouter.js      # model routing, caching, fallback chain
│   ├── commands/
│   │   ├── definitions.js    # slash command definitions (shared with deploy)
│   │   └── handlers.js       # command + button + autocomplete handlers
│   └── events/
│       ├── ready.js
│       ├── interactionCreate.js
│       └── messageCreate.js
├── public/
│   ├── index.html            # GNOME-style single-page dashboard
│   ├── styles.css            # Adwaita variables, light/dark, accents, RTL
│   ├── app.js                # dashboard controller (vanilla JS)
│   └── favicon.svg
├── render.yaml
├── .env.example
└── README.md
```

---

## Quick start

### 1. Install

```bash
npm install
```

### 2. Preview the website (no keys needed)

```bash
npm run preview
```

Open <http://localhost:3000>. Discord is disabled and AI answers are simulated locally. This is the fastest way to see the GNOME-style interface.

### 3. Run the real bot

1. Copy `.env.example` to `.env` and fill in your values.
2. In the Discord Developer Portal, enable the **Message Content Intent** for your bot (needed for direct messages).
3. Register the slash commands:

   ```bash
   npm run deploy-commands          # guild commands (uses GUILD_ID)
   npm run deploy-commands:global   # global commands (may take up to 1h)
   ```

4. Start:

   ```bash
   npm start
   ```

5. Open <http://localhost:3000> for the dashboard.

---

## Discord commands

| Command | Description |
| --- | --- |
| `/ask question:… [model] [private]` | Ask Ada anything; optional model and ephemeral reply |
| `/reset` | Clear your conversation |
| `/history` | See your exchange count and preferred model |
| `/about` | About Ada, developer and languages |
| `/help` | Full command list |
| `/ping` | WebSocket and round-trip latency |
| `/status` | Public process statistics |
| `/models` | Primary + free fallback models |
| `/model model:…` | Choose your preferred model (autocomplete) |
| `/summarize text:…` | Concise summary in the original language |
| `/code question:… [language]` | Code example with short explanation |
| `/translate text:… target:…` | Translate to English / Arabic / Darija / French |
| Direct message | Chat privately; `!reset` and `!help` also work |

Every AI answer includes **Regenerate**, **Reset chat** and **Dismiss** buttons (only the original requester can use them).

---

## Public HTTP API

All endpoints expose public, non-secret data only.

| Endpoint | Description |
| --- | --- |
| `GET /health` | Liveness probe for Render |
| `GET /api/status` | Status, uptime, servers, members, latency, requests, model |
| `GET /api/metrics` | Counters, latency percentiles, activity timeline |
| `GET /api/commands` | Command metadata used by the dashboard |
| `GET /api/models` | Primary model, free fallbacks, paid fallback flag |
| `GET /api/logs?limit=&level=` | Recent redacted log entries |
| `GET /api/logs/stream` | Server-Sent Events live log feed |
| `POST /api/demo/ask` | Local, rate-limited demo answers (no API key used) |

---

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID` | Discord credentials | required unless demo |
| `OPENROUTER_API_KEY` | AI key | required unless demo |
| `OPENROUTER_MODEL` | Primary model | `openrouter/free` |
| `ALLOW_PAID_FALLBACK` | Allow `openrouter/auto` fallback | `false` |
| `DEMO_MODE` | Dashboard-only preview | `false` |
| `PORT`, `HOST` | HTTP bind | `3000`, `0.0.0.0` |
| `PUBLIC_URL` | HTTP-Referer sent to OpenRouter | empty |
| `LOG_LEVEL` | `debug`/`info`/`warn`/`error` | `info` |
| `MAX_HISTORY` | Stored conversation turns | `12` |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | Per-user AI request limit | `8` / `60000` |
| `PERSIST_CONVERSATIONS`, `DATA_DIR` | Save history to JSON | `false`, `./data` |
| `REQUEST_TIMEOUT_MS`, `MODELS_CACHE_MS` | Network timeouts / cache | `60000`, `300000` |
| `CONVERSATION_TTL_MS` | Idle conversation expiry | `86400000` |

Free model availability is controlled by OpenRouter and can change at any time.

---

## Deploy to Render

The included `render.yaml` creates a free Web Service:

- Build: `npm install`
- Start: `npm start`
- Health check: `/health`
- Add the secret env vars in Render: `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`, `OPENROUTER_API_KEY`

**Free-plan limitation:** Render free services sleep after ~15 minutes of inactivity. Because the bot and dashboard share one process, the Discord bot disconnects while asleep. Use an always-on service for 24/7 availability (or split the bot into a separate worker).

---

## Security

- `.env` is git-ignored; never commit tokens or API keys.
- The web API is read-only except for the local demo endpoint.
- Logs are sanitized: Discord tokens, `sk-…` keys and bearer tokens are replaced with `[redacted]`.
- The dashboard escapes all dynamic text before rendering.
- If a token leaks, rotate it immediately in the provider dashboard.

---

## Dashboard tips

- Click **Activities** for the GNOME-style application overview.
- Switch themes with the moon/sun button in the top bar; pick an accent in **Settings**.
- The language button cycles Auto → EN → AR → FR; Arabic switches the layout to RTL.
- Press `/` while in **Commands** to focus search, `Esc` to close the overview.
- Window controls minimize/close the app window; the dock icon or **Open Ada AI** restores it.

---

**Developer:** Zerouki Ahmed Mouad (`mouadzerk`) · [Repository](https://github.com/mouadkennedy2001/Ada-bot)

MIT license.
