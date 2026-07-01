const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { ownerDashboard } = require('../controllers/storeController');

router.use(authenticate, authorize('store_owner'));

router.get('/dashboard', ownerDashboard);

module.exports = router;
