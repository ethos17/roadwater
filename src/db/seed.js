const { categories, products } = require('./catalog');

// Runs on every boot. Updates catalog text and prices in place, but leaves
// stock alone on existing rows because checkout changes it.
module.exports = function seed(db) {
  const upsertCategory = db.prepare(`
    INSERT INTO categories (slug, name, position) VALUES (@slug, @name, @position)
    ON CONFLICT (slug) DO UPDATE SET name = excluded.name, position = excluded.position
  `);
  const upsertProduct = db.prepare(`
    INSERT INTO products (category_id, slug, name, kind, description, specs, price_cents, stock, featured)
    VALUES ((SELECT id FROM categories WHERE slug = @category), @slug, @name, @kind, @description,
            @specs, @price_cents, @stock, @featured)
    ON CONFLICT (slug) DO UPDATE SET
      category_id = excluded.category_id, name = excluded.name, kind = excluded.kind,
      description = excluded.description, specs = excluded.specs,
      price_cents = excluded.price_cents, featured = excluded.featured
  `);

  db.transaction(() => {
    categories.forEach((c, position) => upsertCategory.run({ ...c, position }));
    for (const p of products) {
      upsertProduct.run({
        category: p.category,
        slug: p.slug,
        name: p.name,
        kind: p.kind,
        description: p.description,
        specs: JSON.stringify(p.specs),
        price_cents: Math.round(p.price * 100),
        stock: p.stock,
        featured: p.featured ? 1 : 0,
      });
    }
  })();
};
