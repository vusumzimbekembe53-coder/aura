
const express = require('express')
const router = express.Router()

const {
  registerUser,
  verifyEmail,
  resendVerificationCode,
  loginUser,
  getMe,
  updateMe,
} = require('../controllers/authController')

const { protect } = require('../middleware/authMiddleware')

// Register customer
router.post('/register', registerUser)

// Verify customer email
router.post('/verify-email', verifyEmail)

// Resend verification code
router.post('/resend-verification', resendVerificationCode)

// Login customer or admin
router.post('/login', loginUser)

// Current logged-in user
router.get('/me', protect, getMe)

// Update current logged-in user's profile
router.put('/me', protect, updateMe)

module.exports = router
