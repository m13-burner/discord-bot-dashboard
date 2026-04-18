const { Events } = require('discord.js');
const { guildQueries } = require('../../database');
const logger = require('../../utils/logger');

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member) {
    const guildData = guildQueries.get.get(member.guild.id);
    if (!guildData?.leave_channel_id) return;

    const channel = member.guild.channels.cache.get(guildData.leave_channel_id);
    if (!channel) return;

    const message = guildData.leave_message
      .replace(/{user}/g,        member.user.tag)
      .replace(/{server}/g,      member.guild.name)
      .replace(/{memberCount}/g, member.guild.memberCount.toString());

    await channel.send(message).catch(err =>
      logger.error(`Failed to send leave message in "${member.guild.name}"`, err)
    );
  },
};
