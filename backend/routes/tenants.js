const express = require('express');
const router = express.Router();
const { createTenant, getTenants, toggleTenantStatus } = require('../controllers/tenantController');
const { verifySuperAdmin } = require('../middleware/authMiddleware');

// All tenant routes are protected
router.use(verifySuperAdmin);

// GET  /api/tenants        — list all restaurants
router.get('/', getTenants);

// POST /api/tenants        — create new restaurant + provision DB
router.post('/', createTenant);

// PATCH /api/tenants/:id/toggle — activate/deactivate a restaurant
router.patch('/:id/toggle', toggleTenantStatus);

module.exports = router;
