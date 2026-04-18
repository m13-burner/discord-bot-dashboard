const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs   = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

function loadCommands() {
  const dir   = path.join(__dirname, 'commands');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));

  for (const file of files) {
    const cmd = require(path.join(dir, file));
    if ('data' in cmd && 'execute' in cmd) {
      client.commands.set(cmd.data.name, cmd);
      logger.info(`Command loaded: /${cmd.data.name}`);
    } else {
      logger.warn(`Skipping ${file}: missing "data" or "execute"`);
    }
  }
}

function loadEvents() {
  const dir   = path.join(__dirname, 'events');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));

  for (const file of files) {
    const event = require(path.join(dir, file));
    const method = event.once ? 'once' : 'on';
    client[method](event.name, (...args) => event.execute(...args));
    logger.info(`Event loaded: ${event.name}`);
  }
}

async function startBot() {
  loadCommands();
  loadEvents();
  await client.login(process.env.BOT_TOKEN);
  return client;
}

module.exports = { startBot, client };
