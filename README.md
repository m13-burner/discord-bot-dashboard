<div align="center">

# ⚡ Discord Bot Dashboard

**A production-ready, open-source boilerplate for a Discord Bot with an integrated Web Dashboard.**  
Clone it. Configure it. Ship it.

<br>

![Node.js](https://img.shields.io/badge/Node.js-20%20LTS-339933?style=for-the-badge&logo=node.js&logoColor=white)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)
[![GitHub](https://img.shields.io/badge/GitHub-m13--burner-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/m13-burner)

<br>

> Created by **[@_m13](https://github.com/m13-burner)** — feel free to star ⭐ and fork 🍴

<br>

![Dashboard Preview](https://via.placeholder.com/900x450/111318/5865F2?text=Dashboard+Preview)

</div>

---

## ✨ Features

- 🤖 **Modular Bot** — Drop a file in `commands/` or `events/`, it's automatically loaded. No manual registration.
- 🔐 **Discord OAuth2** — Secure login via Passport.js. Sessions stored in SQLite — no Redis required.
- 🗄️ **Zero-Config Database** — SQLite with `better-sqlite3`. Works out of the box, no external DB needed.
- 🛡️ **Permission-aware Dashboard** — Only servers where the user has **Administrator** are shown.
- 🎉 **Welcome & Leave System** — Per-server configurable messages, saved to the DB, used live by the bot.
- 📋 **Server Logs** — Log joins, leaves, message deletes and bans to a dedicated channel.
- 🎭 **Auto-Role** — Automatically assign a role when a new member joins.
- 🚫 **Anti-Spam** — Delete messages from users who spam too fast.
- ⭐ **Leveling System** — Reward active members with XP and level-up announcements.
- 🧱 **Clean Architecture** — Clear separation between bot, web, database, and utils layers.
- 🚀 **Production Patterns** — Structured logging, error handling, session security, WAL-mode SQLite.

---

## 🗂️ Project Structure

```
discord-bot-dashboard/
├── 📁 src/
│   ├── 📁 bot/
│   │   ├── 📁 commands/          # Slash command modules (auto-loaded)
│   │   │   └── ping.js
│   │   ├── 📁 events/            # Discord event handlers (auto-loaded)
│   │   │   ├── ready.js
│   │   │   ├── interactionCreate.js
│   │   │   ├── guildMemberAdd.js
│   │   │   └── guildMemberRemove.js
│   │   └── index.js              # Bot client + command/event loaders
│   ├── 📁 web/
│   │   ├── 📁 config/
│   │   │   └── passport.js       # Discord OAuth2 strategy
│   │   ├── 📁 middleware/
│   │   │   └── auth.js           # ensureAuthenticated guard
│   │   ├── 📁 routes/
│   │   │   ├── auth.js           # /auth/discord, /auth/logout
│   │   │   └── dashboard.js      # /dashboard, /dashboard/:id, /save
│   │   ├── 📁 views/             # EJS templates
│   │   │   ├── 📁 partials/
│   │   │   │   ├── header.ejs
│   │   │   │   └── footer.ejs
│   │   │   ├── index.ejs         # Landing page
│   │   │   ├── dashboard.ejs     # Server list
│   │   │   ├── guild.ejs         # Per-server settings
│   │   │   └── error.ejs
│   │   └── index.js              # Express app setup
│   ├── 📁 database/
│   │   └── index.js              # SQLite setup + prepared queries
│   └── 📁 utils/
│       └── logger.js             # Colourised console logger
├── 📁 public/
│   ├── 📁 css/style.css          # Dark-theme stylesheet
│   └── 📁 js/main.js             # Minimal client-side JS
├── 📁 data/                      # SQLite files — git-ignored
├── deploy-commands.js            # One-time slash command deployer
├── index.js                      # Application entry point
├── .env.example                  # Environment variable template
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org) | **20 LTS** or **22 LTS** (not v24) |
| A Discord Application | [Create one here](https://discord.com/developers/applications) |

---

### 1. Clone the repository

```bash
git clone https://github.com/m13-burner/discord-bot-dashboard.git
cd discord-bot-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
BOT_TOKEN=        # Bot Token from the Discord Developer Portal
CLIENT_ID=        # Application ID
CLIENT_SECRET=    # OAuth2 Client Secret
SESSION_SECRET=   # Any long random string
CALLBACK_URL=     # http://localhost:3000/auth/discord/callback
PORT=3000
```

> **How to get your credentials:**
> 1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
> 2. Create or select your application
> 3. **Bot Token** → Bot tab → Reset Token
> 4. **Client ID & Secret** → OAuth2 tab → Client Information
> 5. **Redirect URI** → OAuth2 tab → Redirects → Add `http://localhost:3000/auth/discord/callback`

### 4. Deploy slash commands

This registers your slash commands with Discord's API. Run once (or whenever you add/change commands):

```bash
npm run deploy
```

### 5. Start the application

```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

The bot will come online and the dashboard will be available at **http://localhost:3000**.

---

## 📖 Usage Guide

### Adding a slash command

Create a new file in `src/bot/commands/`. It will be loaded automatically on next start.

```js
// src/bot/commands/hello.js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hello')
    .setDescription('Says hello'),

  async execute(interaction) {
    await interaction.reply(`Hello, ${interaction.user.username}! 👋`);
  },
};
```

Then re-run `npm run deploy` to register the new command.

---

### Adding a bot event

Create a new file in `src/bot/events/`. It will be loaded automatically.

```js
// src/bot/events/messageCreate.js
const { Events } = require('discord.js');

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (message.content === 'ping') {
      await message.reply('pong!');
    }
  },
};
```

---

### Dashboard settings

Navigate to a server on the dashboard to configure:

| Section | What it does |
|---|---|
| ⚙️ General | Command prefix |
| 🎉 Welcome | Channel + message when a member joins |
| 👋 Leave | Channel + message when a member leaves |
| 📋 Server Logs | Log channel + events (joins, leaves, deletes, bans) |
| 🎭 Auto-Role | Role automatically assigned on join |
| 🛡️ Moderation | Moderator role + mute role |
| 🚫 Anti-Spam | Enable + message limit per 5 seconds |
| ⭐ Leveling | Enable XP + level-up channel + message |

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| Bot | [discord.js v14](https://discord.js.org) |
| Web framework | [Express.js](https://expressjs.com) |
| Templating | [EJS](https://ejs.co) |
| Database | [SQLite](https://www.sqlite.org) via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) |
| Authentication | [Passport.js](https://www.passportjs.org) + [passport-discord](https://github.com/nicholastay/passport-discord) |
| Sessions | [express-session](https://github.com/expressjs/session) + [connect-sqlite3](https://github.com/rawberg/connect-sqlite3) |

---

## 🤝 Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feat/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Made with ❤️ by <a href="https://github.com/m13-burner">@_m13</a></sub>
</div>
