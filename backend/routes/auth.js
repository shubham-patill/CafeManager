const express = require('express');
const router = express.Router();
const { superAdminLogin } = require('../controllers/authController');

// POST /api/auth/super-admin/login
router.post('/super-admin/login', superAdminLogin);

module.exports = router;
