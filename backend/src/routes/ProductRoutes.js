// backend/src/routes/productRoutes.js
// Project ZENITH - product routes (Phase 5: read, create, edit, delete)

const express = require('express');
const db = require('../database/db');

const router = express.Router();

// Helper: make an error with an HTTP status code.
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const SELECT_PRODUCTS = `
  SELECT p.product_id, p.product_name, p.category,
         p.zone_index, z.zone_name, p.active, p.created_at
  FROM products p
  JOIN storage_zones z ON z.zone_index = p.zone_index
`;

function getProductById(id) {
  return db.prepare(`${SELECT_PRODUCTS} WHERE p.product_id = ?`).get(id);
}

function validateProduct(body) {
  const name = typeof body.product_name === 'string' ? body.product_name.trim() : '';
  if (!name) {
    throw httpError(400, 'product_name is required.');
  }

  const category = body.category ? String(body.category).trim() : null;

  const zoneIndex = Number(body.zone_index);
  if (!Number.isInteger(zoneIndex)) {
    throw httpError(400, 'zone_index must be a whole number.');
  }

  return { name, category, zoneIndex };
}

function checkZone(zoneIndex, productId) {
  const zone = db
    .prepare('SELECT enabled FROM storage_zones WHERE zone_index = ?')
    .get(zoneIndex);

  if (!zone) {
    throw httpError(400, `Storage index ${zoneIndex} does not exist.`);
  }
  if (zone.enabled === 0) {
    throw httpError(400, `Storage index ${zoneIndex} is disabled.`);
  }

  const taken = db
    .prepare(`
      SELECT product_name FROM products
      WHERE zone_index = ? AND active = 1 AND product_id != ?
    `)
    .get(zoneIndex, productId);

  if (taken) {
    throw httpError(409, `Storage index ${zoneIndex} already holds "${taken.product_name}".`);
  }
}

// GET /api/products
router.get('/', (req, res, next) => {
  try {
    const products = db
      .prepare(`${SELECT_PRODUCTS} ORDER BY z.zone_index, p.product_name`)
      .all();

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

// POST /api/products
router.post('/', (req, res, next) => {
  try {
    const body = req.body || {};
    const { name, category, zoneIndex } = validateProduct(body);

    checkZone(zoneIndex, -1);

    const result = db
      .prepare('INSERT INTO products (product_name, category, zone_index) VALUES (?, ?, ?)')
      .run(name, category, zoneIndex);

    res.status(201).json({ product: getProductById(result.lastInsertRowid) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id
router.put('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw httpError(400, 'Product id must be a whole number.');
    }

    const existing = db
      .prepare('SELECT product_id FROM products WHERE product_id = ?')
      .get(id);
    if (!existing) {
      throw httpError(404, `Product ${id} not found.`);
    }

    const body = req.body || {};
    const { name, category, zoneIndex } = validateProduct(body);

    const active = body.active === undefined ? 1 : body.active ? 1 : 0;

    if (active === 1) {
      checkZone(zoneIndex, id);
    }

    db.prepare(`
      UPDATE products
      SET product_name = ?, category = ?, zone_index = ?, active = ?
      WHERE product_id = ?
    `).run(name, category, zoneIndex, active, id);

    res.json({ product: getProductById(id) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id
// Only allowed when no robot command has used this product.
router.delete('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      throw httpError(400, 'Product id must be a whole number.');
    }

    const existing = db
      .prepare('SELECT product_name FROM products WHERE product_id = ?')
      .get(id);
    if (!existing) {
      throw httpError(404, `Product ${id} not found.`);
    }

    const history = db
      .prepare('SELECT COUNT(*) AS total FROM commands WHERE product_id = ?')
      .get(id);
    if (history.total > 0) {
      throw httpError(
        409,
        `"${existing.product_name}" has robot history, so it cannot be deleted. Use Deactivate instead.`
      );
    }

    db.prepare('DELETE FROM products WHERE product_id = ?').run(id);

    res.json({ deleted: true, product_name: existing.product_name });
  } catch (err) {
    next(err);
  }
});

module.exports = router;