const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// $349 for round prices, $9.95 otherwise.
const money = (cents) => dollars.format(cents / 100).replace(/\.00$/, '');

// SQLite stores UTC as "YYYY-MM-DD HH:MM:SS".
const date = (value) => new Date(`${value.replace(' ', 'T')}Z`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

module.exports = { money, date };
