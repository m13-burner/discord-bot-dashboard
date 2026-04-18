const express = require('express');
const { ChannelType } = require('discord.js');
const { ensureAuthenticated } = require('../middleware/auth');
const { guildQueries } = require('../../database');
const { client } = require('../../bot');

const router = express.Router();

router.use(ensureAuthenticated);

const ADMINISTRATOR = BigInt(0x8);

function userIsAdmin(permissions) {
  return (BigInt(permissions) & ADMINISTRATOR) === ADMINISTRATOR;
}

function buildInviteUrl(guildId) {
  const params = new URLSearchParams({
    client_id:   process.env.CLIENT_ID,
    scope:       'bot applications.commands',
    permissions: '8',
    guild_id:    guildId,
  });
  return `https://discord.com/oauth2/authorize?${params}`;
}

// ── GET /dashboard ─────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const guilds = (req.user.guilds || [])
    .filter(g => userIsAdmin(g.permissions))
    .map(g => ({ ...g, botPresent: client.guilds.cache.has(g.id) }))
    .sort((a, b) => Number(b.botPresent) - Number(a.botPresent));

  res.render('dashboard', { title: 'Dashboard', guilds });
});

// ── GET /dashboard/:guildId ────────────────────────────────────────────────────
router.get('/:guildId', (req, res) => {
  const { guildId } = req.params;
  const guild = (req.user.guilds || []).find(g => g.id === guildId && userIsAdmin(g.permissions));

  if (!guild) {
    return res.status(403).render('error', { title: 'Access Denied', code: 403, message: 'You do not have Administrator permissions in this server.' });
  }

  const botGuild = client.guilds.cache.get(guildId);
  if (!botGuild) {
    return res.render('guild', {
      title: guild.name, guild,
      botPresent: false, guildData: null,
      channels: [], roles: [], inviteUrl: buildInviteUrl(guildId), query: req.query,
    });
  }

  const guildData = guildQueries.getOrCreate(guildId);

  const channels = botGuild.channels.cache
    .filter(c => c.type === ChannelType.GuildText)
    .map(c => ({ id: c.id, name: c.name, category: c.parent?.name ?? null }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const roles = botGuild.roles.cache
    .filter(r => !r.managed && r.id !== botGuild.id)
    .map(r => ({ id: r.id, name: r.name, color: r.hexColor }))
    .sort((a, b) => b.position - a.position);

  res.render('guild', {
    title: guild.name, guild,
    botPresent: true, guildData, channels, roles,
    inviteUrl: null, query: req.query,
  });
});

// ── POST /dashboard/:guildId/save ─────────────────────────────────────────────
router.post('/:guildId/save', (req, res) => {
  const { guildId } = req.params;
  const guild = (req.user.guilds || []).find(g => g.id === guildId && userIsAdmin(g.permissions));
  if (!guild) return res.status(403).json({ error: 'Access Denied' });

  const b = req.body;

  guildQueries.getOrCreate(guildId);
  guildQueries.update.run({
    id: guildId,
    prefix:             b.prefix              || '!',
    welcome_channel_id: b.welcome_channel_id  || null,
    welcome_message:    b.welcome_message      || 'Welcome {user} to **{server}**! 🎉',
    leave_channel_id:   b.leave_channel_id    || null,
    leave_message:      b.leave_message        || 'Goodbye {user}, we will miss you! 👋',
    log_channel_id:     b.log_channel_id      || null,
    log_joins:          b.log_joins           ? 1 : 0,
    log_leaves:         b.log_leaves          ? 1 : 0,
    log_message_deletes: b.log_message_deletes ? 1 : 0,
    log_bans:           b.log_bans            ? 1 : 0,
    autorole_id:        b.autorole_id         || null,
    mod_role_id:        b.mod_role_id         || null,
    mute_role_id:       b.mute_role_id        || null,
    leveling_enabled:   b.leveling_enabled    ? 1 : 0,
    level_channel_id:   b.level_channel_id    || null,
    level_message:      b.level_message        || '{user} just reached level **{level}**! ⭐',
    antispam_enabled:   b.antispam_enabled    ? 1 : 0,
    antispam_limit:     parseInt(b.antispam_limit) || 5,
  });

  res.redirect(`/dashboard/${guildId}?saved=1`);
});

module.exports = router;
