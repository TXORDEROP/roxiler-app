const express = require('express');
const router = express.Router();
const { signup, login, updatePassword, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authenticate, me);
router.put('/password', authenticate, updatePassword);

module.exports = router;
