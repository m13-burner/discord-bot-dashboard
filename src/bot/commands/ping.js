const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check the bot latency and WebSocket heartbeat'),

  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true });

    const embed = new EmbedBuilder()
      .setTitle('🏓 Pong!')
      .setColor(0x5865F2)
      .addFields(
        { name: 'Roundtrip Latency', value: `\`${sent.createdTimestamp - interaction.createdTimestamp}ms\``, inline: true },
        { name: 'WebSocket Heartbeat', value: `\`${interaction.client.ws.ping}ms\``, inline: true },
      )
      .setFooter({ text: interaction.client.user.username, iconURL: interaction.client.user.displayAvatarURL() })
      .setTimestamp();

    await interaction.editReply({ content: '', embeds: [embed] });
  },
};
