const db = require('../db');

const SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name AS category_name
  FROM products p JOIN categories c ON c.id = p.category_id
`;

// User input only ever picks a key from this map, it never reaches the SQL.
const SORTS = {
  featured: 'p.featured DESC, c.position, p.id',
  'price-low': 'p.price_cents ASC',
  'price-high': 'p.price_cents DESC',
  name: 'p.name ASC',
};

const parse = (row) => row && { ...row, specs: JSON.parse(row.specs) };

function list({ category = '', q = '', sort = 'featured' } = {}) {
  const where = [];
  const params = {};
  if (category) {
    where.push('c.slug = @category');
    params.category = category;
  }
  // Every word has to match somewhere, so "bass synth" finds Low Shoulder.
  q.split(/\s+/).filter(Boolean).slice(0, 8).forEach((word, i) => {
    where.push(`(p.name LIKE @w${i} ESCAPE '\\' OR p.kind LIKE @w${i} ESCAPE '\\'
      OR p.description LIKE @w${i} ESCAPE '\\' OR c.name LIKE @w${i} ESCAPE '\\')`);
    params[`w${i}`] = `%${word.replace(/[\\%_]/g, '\\$&')}%`;
  });
  const order = Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.featured;
  return db
    .prepare(`${SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order}`)
    .all(params)
    .map(parse);
}

const featured = () => db.prepare(`${SELECT} WHERE p.featured = 1 ORDER BY c.position, p.id`).all().map(parse);

const findBySlug = (slug) => parse(db.prepare(`${SELECT} WHERE p.slug = ?`).get(slug));

const related = (product, limit = 4) => db
  .prepare(`${SELECT} WHERE p.category_id = ? AND p.id <> ? ORDER BY ABS(p.price_cents - ?) LIMIT ?`)
  .all(product.category_id, product.id, product.price_cents, limit)
  .map(parse);

const categories = () => db.prepare(`
  SELECT c.slug, c.name, COUNT(p.id) AS count
  FROM categories c LEFT JOIN products p ON p.category_id = c.id
  GROUP BY c.id ORDER BY c.position
`).all();

module.exports = { list, featured, findBySlug, related, categories, SORTS };
