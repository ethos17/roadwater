const bcrypt = require('bcryptjs');
const db = require('../db');

const PUBLIC = 'id, username, full_name, address, city, state, zip, created_at';

// Compared against when the username doesn't exist, so a wrong username takes
// as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('not a real password', 10);

const findById = (id) => db.prepare(`SELECT ${PUBLIC} FROM users WHERE id = ?`).get(id);

function validate({ username, password }) {
  const errors = {};
  if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) {
    errors.username = 'Use 3 to 24 letters, numbers, or underscores.';
  }
  if (password.length < 8) errors.password = 'Use at least 8 characters.';
  // bcrypt ignores everything past 72 bytes.
  else if (Buffer.byteLength(password) > 72) errors.password = 'Use 72 characters or fewer.';
  return errors;
}

// Returns { user } or { errors }.
async function register({ username, password }) {
  const errors = validate({ username, password });
  if (Object.keys(errors).length) return { errors };
  const hash = await bcrypt.hash(password, 10);
  try {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(username, hash);
    return { user: findById(lastInsertRowid) };
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return { errors: { username: 'That username is taken.' } };
    }
    throw err;
  }
}

// Returns the user, or null if the username or password is wrong.
async function authenticate({ username, password }) {
  const row = db.prepare('SELECT id, password_hash FROM users WHERE username = ?').get(username);
  const ok = await bcrypt.compare(password, row ? row.password_hash : DUMMY_HASH);
  return row && ok ? findById(row.id) : null;
}

function updateAddress(id, { full_name, address, city, state, zip }) {
  db.prepare(`
    UPDATE users SET full_name = @full_name, address = @address, city = @city, state = @state, zip = @zip
    WHERE id = @id
  `).run({ id, full_name, address, city, state, zip });
}

module.exports = { findById, register, authenticate, updateAddress };
