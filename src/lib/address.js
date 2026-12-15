const { text } = require('./input');

const read = (body = {}) => ({
  full_name: text(body.full_name, 80),
  address: text(body.address, 120),
  city: text(body.city, 60),
  state: text(body.state, 20).toUpperCase(),
  zip: text(body.zip, 10),
});

function validate(a) {
  const errors = {};
  if (!a.full_name) errors.full_name = 'Enter a name.';
  if (!a.address) errors.address = 'Enter a street address.';
  if (!a.city) errors.city = 'Enter a city.';
  if (!/^[A-Z]{2}$/.test(a.state)) errors.state = 'Use two letters, like CA.';
  if (!/^\d{5}(-\d{4})?$/.test(a.zip)) errors.zip = 'Use a 5-digit ZIP.';
  return errors;
}

module.exports = { read, validate };
