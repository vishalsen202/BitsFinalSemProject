const express = require('express');
const router = express.Router();
const { register, login, requestPasswordReset,
  verifyResetCode,
  resetPassword } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', requestPasswordReset);
router.post('/verify-reset-code', verifyResetCode);
router.post('/reset-password', resetPassword);

module.exports = router;