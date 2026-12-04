const { DatabaseSync } = require('node:sqlite');
const { closeSync, constants, fstatSync, openSync } = require('node:fs');
const path = require('node:path');

function createAuthStore(filename) {
  if (!path.isAbsolute(filename)) throw new Error('DUET_AUTH_DB_PATH must be absolute');
  const fd = openSync(filename, constants.O_CREAT | constants.O_NOFOLLOW | constants.O_RDWR, 0o600);
  try {
    const file = fstatSync(fd);
    if (!file.isFile() || (file.mode & 0o077) !== 0) {
      throw new Error('The OAuth database must be a private file (mode 0600)');
    }
  } finally {
    closeSync(fd);
  }

  const db = new DatabaseSync(filename);
  try {
    db.exec(`PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS auth_records (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        expires_at INTEGER
      );
      CREATE INDEX IF NOT EXISTS auth_expiry ON auth_records (expires_at);`);
  } catch (error) {
    db.close();
    throw error;
  }
  const read = db.prepare('SELECT value FROM auth_records WHERE key = ? AND (expires_at IS NULL OR expires_at > ?)');
  const write = db.prepare('INSERT INTO auth_records VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, expires_at = excluded.expires_at');
  const remove = db.prepare('DELETE FROM auth_records WHERE key = ?');
  const expire = db.prepare('DELETE FROM auth_records WHERE expires_at <= ?');

  function get(key) {
    const row = read.get(key, Date.now());
    return row ? JSON.parse(row.value) : null;
  }

  function set(key, record) {
    expire.run(Date.now());
    write.run(key, JSON.stringify(record), record.expiresAt ?? null);
    return record;
  }

  function update(key, change) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const record = set(key, change(get(key)));
      db.exec('COMMIT');
      return record;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  return { get, set, update, delete: key => remove.run(key), close: () => db.close() };
}

module.exports = { createAuthStore };
