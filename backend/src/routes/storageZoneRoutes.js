// backend/src/routes/storageZoneRoutes.js
// Project ZENITH - storage index list for dropdowns (read only)

const express = require('express');
const db = require('../database/db');

const router = express.Router();

// GET /api/storage-zones -> every index, and which active product uses it
router.get('/', (req, res, next) => {
  try {
    const zones = db
      .prepare(`
        SELECT z.zone_index, z.zone_name, z.enabled,
               p.product_id AS occupied_product_id,
               p.product_name AS occupied_by
        FROM storage_zones z
        LEFT JOIN products p ON p.zone_index = z.zone_index AND p.active = 1
        ORDER BY z.zone_index
      `)
      .all();

    res.json({ zones });
  } catch (err) {
    next(err);
  }
});

module.exports = router;