const { Events, ActivityType } = require('discord.js');
const logger = require('../../utils/logger');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    logger.info(`Bot online as ${client.user.tag} | Serving ${client.guilds.cache.size} guild(s)`);
    client.user.setActivity({ name: 'the dashboard', type: ActivityType.Watching });
  },
};
