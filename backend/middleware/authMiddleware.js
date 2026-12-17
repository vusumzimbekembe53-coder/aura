
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// Verify user authentication
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      })
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured.')
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated.',
      })
    }

    // Only accounts marked as requiring verification are blocked.
    // Existing accounts remain accessible.
    if (
      user.role === 'customer' &&
      user.emailVerificationRequired &&
      !user.isEmailVerified
    ) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        message: 'Please verify your email address to access your account.',
      })
    }

    req.user = user

    return next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      })
    }

    console.error('Authentication middleware error:', error)

    return res.status(500).json({
      success: false,
      message: 'Authentication could not be completed.',
    })
  }
}

// Restrict access to administrators
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next()
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied. Administrator privileges required.',
  })
}

module.exports = {
  protect,
  adminOnly,
}
