const { Store } = require('express-session');
const db = require('../db');

const WEEK = 7 * 24 * 60 * 60 * 1000;

// Keeps sessions in our own database so logins survive a server restart.
class SqliteStore extends Store {
  constructor() {
    super();
    this.read = db.prepare('SELECT data FROM sessions WHERE sid = ? AND expires_at > ?');
    this.write = db.prepare(`
      INSERT INTO sessions (sid, data, expires_at) VALUES (?, ?, ?)
      ON CONFLICT (sid) DO UPDATE SET data = excluded.data, expires_at = excluded.expires_at
    `);
    this.extend = db.prepare('UPDATE sessions SET expires_at = ? WHERE sid = ?');
    this.drop = db.prepare('DELETE FROM sessions WHERE sid = ?');
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  }

  static expiry(session) {
    return session.cookie?.expires ? new Date(session.cookie.expires).getTime() : Date.now() + WEEK;
  }

  static run(callback, work) {
    let result;
    try {
      result = work();
    } catch (err) {
      return callback?.(err);
    }
    return callback?.(null, result);
  }

  get(sid, cb) {
    SqliteStore.run(cb, () => {
      const row = this.read.get(sid, Date.now());
      return row ? JSON.parse(row.data) : null;
    });
  }

  set(sid, session, cb) {
    SqliteStore.run(cb, () => { this.write.run(sid, JSON.stringify(session), SqliteStore.expiry(session)); });
  }

  touch(sid, session, cb) {
    SqliteStore.run(cb, () => { this.extend.run(SqliteStore.expiry(session), sid); });
  }

  destroy(sid, cb) {
    SqliteStore.run(cb, () => { this.drop.run(sid); });
  }
}

module.exports = { SqliteStore, WEEK };
