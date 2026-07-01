const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  dashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
  listUnassignedOwners
} = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', dashboard);
router.post('/users', createUser);
router.get('/users', listUsers);
router.get('/users/:id', getUserDetail);
router.post('/stores', createStore);
router.get('/stores', listStores);
router.get('/store-owners/unassigned', listUnassignedOwners);

module.exports = router;
