// backend/src/routes/storageZoneRoutes.js
// Project ZENITH - storage indexes (Phase 6, Step 4: update quantity)

const express = require('express');
const db = require('../database/db');

const router = express.Router();

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Status is calculated, never stored:
// DISABLED = enabled is 0
// OCCUPIED = an ACTIVE product uses this index
// EMPTY    = enabled, and no active product uses it
function calculateStatus(zone) {
  if (zone.enabled === 0) return 'DISABLED';
  if (zone.occupied_product_id !== null) return 'OCCUPIED';
  return 'EMPTY';
}

const SELECT_ZONES = `
  SELECT z.zone_index, z.zone_name, z.enabled, z.quantity,
         p.product_id AS occupied_product_id,
         p.product_name AS occupied_by
  FROM storage_zones z
  LEFT JOIN products p ON p.zone_index = z.zone_index AND p.active = 1
`;

function withStatus(zone) {
  return { ...zone, status: calculateStatus(zone) };
}

// GET /api/storage-zones -> every index with its status, product and quantity
router.get('/', (req, res, next) => {
  try {
    const zones = db
      .prepare(`${SELECT_ZONES} ORDER BY z.zone_index`)
      .all()
      .map(withStatus);

    res.json({ zones });
  } catch (err) {
    next(err);
  }
});

// PUT /api/storage-zones/:zoneIndex/quantity -> set the stored quantity
// Body: { "quantity": 12 }
router.put('/:zoneIndex/quantity', (req, res, next) => {
  try {
    const zoneIndex = Number(req.params.zoneIndex);
    if (!Number.isInteger(zoneIndex)) {
      throw httpError(400, 'Storage index must be a whole number.');
    }

    const quantity = Number(req.body?.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw httpError(400, 'Quantity must be a whole number, 0 or more.');
    }

    const exists = db
      .prepare('SELECT zone_index FROM storage_zones WHERE zone_index = ?')
      .get(zoneIndex);
    if (!exists) {
      throw httpError(404, `Storage index ${zoneIndex} does not exist.`);
    }

    db.prepare('UPDATE storage_zones SET quantity = ? WHERE zone_index = ?')
      .run(quantity, zoneIndex);

    const zone = db
      .prepare(`${SELECT_ZONES} WHERE z.zone_index = ?`)
      .get(zoneIndex);

    res.json({ zone: withStatus(zone) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;