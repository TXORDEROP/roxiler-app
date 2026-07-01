const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { listStoresForUser, submitRating } = require('../controllers/storeController');

router.use(authenticate, authorize('user'));

router.get('/', listStoresForUser);
router.post('/:storeId/rating', submitRating);

module.exports = router;
