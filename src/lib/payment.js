// Mock payment. Nothing is charged and no card network is contacted. Only these
// two published test numbers are accepted, so nobody can submit a real card.
const TEST_CARDS = {
  4242424242424242: 'approved',
  4000000000000002: 'declined',
};

function charge({ number, expiry, cvc }, now = new Date()) {
  const digits = number.replace(/[\s-]/g, '');
  const errors = {};
  const result = Object.hasOwn(TEST_CARDS, digits) ? TEST_CARDS[digits] : null;
  if (!result) errors.card_number = 'This is a demo store. Use the test card 4242 4242 4242 4242.';
  else if (result === 'declined') errors.card_number = 'That card was declined. Try the other test card.';

  const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(expiry);
  // Month is zero-based, so this is the first day after the card expires.
  if (!match) errors.card_expiry = 'Use MM/YY.';
  else if (new Date(2000 + Number(match[2]), Number(match[1]), 1) <= now) errors.card_expiry = 'That date has passed.';

  if (!/^\d{3}$/.test(cvc)) errors.card_cvc = 'Use 3 digits.';
  return Object.keys(errors).length ? { errors } : { last4: digits.slice(-4) };
}

module.exports = { charge };
