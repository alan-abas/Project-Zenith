// backend/src/server.js
// Project ZENITH - Robot Control API
// Phase 5, Step 5: storage index route added

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');
const storageZoneRoutes = require('./routes/storageZoneRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Allow only our React website to call this API
app.use(cors({ origin: FRONTEND_URL }));

// Let the server read JSON sent in request bodies
app.use(express.json());

// Health-check route: GET /
app.get('/', (req, res) => {
  res.json({
    project: 'ZENITH',
    message: 'Robot Control API is running',
  });
});

// Temporary robot status route: GET /api/robot/status
// No robot is connected yet, so the honest answer is DISCONNECTED.
app.get('/api/robot/status', (req, res) => {
  res.json({
    connection: 'DISCONNECTED',
    robot_state: 'UNKNOWN',
    current_command_id: null,
    last_seen: null,
    message: 'No robot is connected. This is a placeholder until hardware integration.',
  });
});

// Product routes: GET, POST, PUT /api/products
app.use('/api/products', productRoutes);

// Storage index routes: GET /api/storage-zones
app.use('/api/storage-zones', storageZoneRoutes);

// Unknown routes: return a clear JSON error
app.use((req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Error handler: every error ends here.
// Express needs all 4 parameters to know this is an error handler.
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
    message: status === 500 ? 'Something went wrong on the server.' : err.message,
  });
});

// Start listening for requests
app.listen(PORT, () => {
  console.log(`ZENITH backend is running at http://localhost:${PORT}`);
  console.log(`Website allowed by CORS: ${FRONTEND_URL}`);
});