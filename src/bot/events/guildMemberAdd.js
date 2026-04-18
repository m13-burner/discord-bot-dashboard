const { Events } = require('discord.js');
const { guildQueries } = require('../../database');
const logger = require('../../utils/logger');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const guildData = guildQueries.get.get(member.guild.id);
    if (!guildData) return;

    // ── Auto-role ──────────────────────────────────────────────────────────────
    if (guildData.autorole_id) {
      const role = member.guild.roles.cache.get(guildData.autorole_id);
      if (role) {
        await member.roles.add(role).catch(err =>
          logger.error(`Failed to assign auto-role in "${member.guild.name}"`, err)
        );
      }
    }

    // ── Welcome message ────────────────────────────────────────────────────────
    if (!guildData.welcome_channel_id) return;

    const channel = member.guild.channels.cache.get(guildData.welcome_channel_id);
    if (!channel) {
      logger.warn(`Welcome channel ${guildData.welcome_channel_id} not found in "${member.guild.name}"`);
      return;
    }

    const message = guildData.welcome_message
      .replace(/{user}/g,        `<@${member.id}>`)
      .replace(/{server}/g,      member.guild.name)
      .replace(/{memberCount}/g, member.guild.memberCount.toString());

    await channel.send(message).catch(err =>
      logger.error(`Failed to send welcome message in "${member.guild.name}"`, err)
    );
  },
};
