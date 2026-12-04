const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { signup, login, demoLogin, getProfile, updateProfile } = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login', login);
router.post('/demo', demoLogin);
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);

module.exports = router;
