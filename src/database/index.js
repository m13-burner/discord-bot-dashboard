const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'database.sqlite'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Initial schema ────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS guilds (
    id                   TEXT PRIMARY KEY,
    prefix               TEXT NOT NULL DEFAULT '!',

    -- Welcome
    welcome_channel_id   TEXT,
    welcome_message      TEXT NOT NULL DEFAULT 'Welcome {user} to **{server}**! 🎉',

    -- Leave
    leave_channel_id     TEXT,
    leave_message        TEXT NOT NULL DEFAULT 'Goodbye {user}, we will miss you! 👋',

    -- Logs
    log_channel_id       TEXT,
    log_joins            INTEGER NOT NULL DEFAULT 1,
    log_leaves           INTEGER NOT NULL DEFAULT 1,
    log_message_deletes  INTEGER NOT NULL DEFAULT 1,
    log_bans             INTEGER NOT NULL DEFAULT 1,

    -- Auto-role & Moderation
    autorole_id          TEXT,
    mod_role_id          TEXT,
    mute_role_id         TEXT,

    -- Leveling
    leveling_enabled     INTEGER NOT NULL DEFAULT 0,
    level_channel_id     TEXT,
    level_message        TEXT NOT NULL DEFAULT '{user} just reached level **{level}**! ⭐',

    -- Anti-spam
    antispam_enabled     INTEGER NOT NULL DEFAULT 0,
    antispam_limit       INTEGER NOT NULL DEFAULT 5,

    created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// ── Migrations for existing databases ─────────────────────────────────────────
const migrations = [
  `ALTER TABLE guilds ADD COLUMN leave_channel_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN leave_message TEXT NOT NULL DEFAULT 'Goodbye {user}, we will miss you! 👋'`,
  `ALTER TABLE guilds ADD COLUMN log_channel_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN log_joins INTEGER NOT NULL DEFAULT 1`,
  `ALTER TABLE guilds ADD COLUMN log_leaves INTEGER NOT NULL DEFAULT 1`,
  `ALTER TABLE guilds ADD COLUMN log_message_deletes INTEGER NOT NULL DEFAULT 1`,
  `ALTER TABLE guilds ADD COLUMN log_bans INTEGER NOT NULL DEFAULT 1`,
  `ALTER TABLE guilds ADD COLUMN autorole_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN mod_role_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN mute_role_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN leveling_enabled INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE guilds ADD COLUMN level_channel_id TEXT`,
  `ALTER TABLE guilds ADD COLUMN level_message TEXT NOT NULL DEFAULT '{user} just reached level **{level}**! ⭐'`,
  `ALTER TABLE guilds ADD COLUMN antispam_enabled INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE guilds ADD COLUMN antispam_limit INTEGER NOT NULL DEFAULT 5`,
];
for (const sql of migrations) {
  try { db.exec(sql); } catch (_) { /* column already exists */ }
}

// ── Prepared statements ───────────────────────────────────────────────────────
const _get    = db.prepare('SELECT * FROM guilds WHERE id = ?');
const _insert = db.prepare('INSERT OR IGNORE INTO guilds (id) VALUES (?)');
const _update = db.prepare(`
  UPDATE guilds SET
    prefix              = @prefix,
    welcome_channel_id  = @welcome_channel_id,
    welcome_message     = @welcome_message,
    leave_channel_id    = @leave_channel_id,
    leave_message       = @leave_message,
    log_channel_id      = @log_channel_id,
    log_joins           = @log_joins,
    log_leaves          = @log_leaves,
    log_message_deletes = @log_message_deletes,
    log_bans            = @log_bans,
    autorole_id         = @autorole_id,
    mod_role_id         = @mod_role_id,
    mute_role_id        = @mute_role_id,
    leveling_enabled    = @leveling_enabled,
    level_channel_id    = @level_channel_id,
    level_message       = @level_message,
    antispam_enabled    = @antispam_enabled,
    antispam_limit      = @antispam_limit,
    updated_at          = CURRENT_TIMESTAMP
  WHERE id = @id
`);

const guildQueries = {
  get: _get,

  update: _update,

  getOrCreate(guildId) {
    _insert.run(guildId);
    return _get.get(guildId);
  },
};

module.exports = { db, guildQueries };
