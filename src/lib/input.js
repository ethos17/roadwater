// Form fields can arrive missing, or as arrays and objects. These always give
// back a plain trimmed string or a whole number.
const text = (value, max = 120) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const integer = (value, fallback = null) => {
  const n = Number(value);
  return (typeof value === 'string' || typeof value === 'number') && value !== '' && Number.isSafeInteger(n)
    ? n
    : fallback;
};

// Only allow redirects back into this site.
const localPath = (value, fallback = '/profile') => (
  typeof value === 'string' && /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : fallback
);

module.exports = { text, integer, localPath };
