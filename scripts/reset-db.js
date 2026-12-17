const fs = require('node:fs');
const { databasePath, production } = require('../src/config');

if (production) throw new Error('Refusing to reset a production database');
fs.rmSync(databasePath, { force: true });
require('../src/db');
console.log(`Fresh database at ${databasePath}`);
