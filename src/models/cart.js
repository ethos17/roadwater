const db = require('../db');

const MAX_QUANTITY = 10;
const FREE_SHIPPING_CENTS = 9900;
const SHIPPING_CENTS = 995;

function totals(items) {
  const subtotal = items.reduce((sum, i) => sum + i.price_cents * i.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
  return {
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal_cents: subtotal,
    shipping_cents: shipping,
    total_cents: subtotal + shipping,
  };
}

function get(userId) {
  const items = db.prepare(`
    SELECT ci.id, ci.quantity, p.id AS product_id, p.slug, p.name, p.kind, p.price_cents, p.stock,
           p.price_cents * ci.quantity AS line_cents, c.slug AS category_slug
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    JOIN categories c ON c.id = p.category_id
    WHERE ci.user_id = ?
    ORDER BY ci.id
  `).all(userId);
  return { items, ...totals(items) };
}

const count = (userId) => db
  .prepare('SELECT COALESCE(SUM(quantity), 0) AS n FROM cart_items WHERE user_id = ?')
  .get(userId).n;

const limitFor = (stock) => Math.min(MAX_QUANTITY, stock);

// Adding something already in the cart bumps its quantity.
// Returns { product, quantity, capped }, or null if it can't be bought.
const add = db.transaction((userId, productId, quantity = 1) => {
  const product = db.prepare('SELECT id, name, stock FROM products WHERE id = ?').get(productId);
  if (!product || product.stock < 1) return null;
  const existing = db
    .prepare('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?')
    .get(userId, productId);
  const wanted = (existing ? existing.quantity : 0) + quantity;
  const next = Math.min(wanted, limitFor(product.stock));
  db.prepare(`
    INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
    ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity
  `).run(userId, productId, next);
  return { product, quantity: next, capped: next < wanted };
});

// Every write below checks user_id, so one user can't touch another's cart.
const setQuantity = db.transaction((userId, itemId, quantity) => {
  const item = db.prepare(`
    SELECT p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id
    WHERE ci.id = ? AND ci.user_id = ?
  `).get(itemId, userId);
  if (!item) return false;
  const next = Math.max(1, Math.min(quantity, limitFor(item.stock)));
  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?').run(next, itemId, userId);
  return true;
});

const remove = (userId, itemId) => db
  .prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?')
  .run(itemId, userId).changes > 0;

module.exports = { get, count, add, setQuantity, remove, totals, MAX_QUANTITY };
