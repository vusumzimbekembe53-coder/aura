
const User = require('../models/User')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

const {
  sendVerificationEmail,
  sendWelcomeEmail,
} = require('../utils/emailService')

// GENERATE JWT TOKEN
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// GENERATE SIX-DIGIT VERIFICATION CODE
const generateVerificationCode = () => {
  return crypto.randomInt(100000, 1000000).toString()
}

// HASH VERIFICATION CODE
const hashVerificationCode = (code) => {
  return crypto.createHash('sha256').update(code).digest('hex')
}

// FORMAT USER RESPONSE
const formatUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  isEmailVerified: user.isEmailVerified,
})

// REGISTER CUSTOMER
const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const existingUser = await User.findOne({ email: normalizedEmail })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    const verificationCode = generateVerificationCode()

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      password,
      role: 'customer',
      isEmailVerified: false,
      emailVerificationRequired: true,
      emailVerificationCode: hashVerificationCode(verificationCode),
      emailVerificationExpires: new Date(Date.now() + 10 * 60 * 1000),
      emailVerificationAttempts: 0,
      emailVerificationLastSentAt: new Date(),
    })

    try {
      await sendVerificationEmail(user, verificationCode)
    } catch (emailError) {
      console.error('Verification email failed:', emailError.message)

      return res.status(503).json({
        success: false,
        accountCreated: true,
        requiresVerification: true,
        email: user.email,
        message: 'Your account was created, but the verification email could not be sent. Please try again later.',
      })
    }

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      email: user.email,
      message: 'Account created. Please check your email for your verification code.',
    })
  } catch (error) {
    console.error('Registration error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to register your account. Please try again.',
    })
  }
}

// VERIFY CUSTOMER EMAIL
const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body

    if (
      typeof email !== 'string' ||
      typeof code !== 'string' ||
      !/^\d{6}$/.test(code)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid six-digit verification code.',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select(
      '+emailVerificationCode +emailVerificationExpires ' +
      '+emailVerificationAttempts +emailVerificationLastSentAt'
    )

    if (!user || !user.emailVerificationRequired) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification request.',
      })
    }

    if (user.isEmailVerified) {
      return res.status(200).json({
        success: true,
        message: 'Your email is already verified. You can log in.',
      })
    }

    if (
      !user.emailVerificationCode ||
      !user.emailVerificationExpires ||
      user.emailVerificationExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Your verification code has expired. Please request a new one.',
      })
    }

    if (user.emailVerificationAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new code.',
      })
    }

    const submittedHash = hashVerificationCode(code)

    const hashesMatch = crypto.timingSafeEqual(
      Buffer.from(submittedHash, 'hex'),
      Buffer.from(user.emailVerificationCode, 'hex')
    )

    if (!hashesMatch) {
      user.emailVerificationAttempts += 1
      await user.save()

      return res.status(400).json({
        success: false,
        message: 'Incorrect verification code.',
        attemptsRemaining: Math.max(0, 5 - user.emailVerificationAttempts),
      })
    }

    user.isEmailVerified = true
    user.emailVerificationRequired = false
    user.emailVerificationCode = undefined
    user.emailVerificationExpires = undefined
    user.emailVerificationAttempts = 0
    user.emailVerificationLastSentAt = undefined

    await user.save()

    try {
      await sendWelcomeEmail(user)
    } catch (emailError) {
      console.error('Welcome email failed:', emailError.message)
    }

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    })
  } catch (error) {
    console.error('Email verification error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify your email. Please try again.',
    })
  }
}

// RESEND VERIFICATION CODE
const resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select(
      '+emailVerificationCode +emailVerificationExpires ' +
      '+emailVerificationAttempts +emailVerificationLastSentAt'
    )

    const genericMessage =
      'If your account requires verification, a new code will be sent.'

    if (
      !user ||
      user.isEmailVerified ||
      !user.emailVerificationRequired
    ) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      })
    }

    if (user.emailVerificationLastSentAt) {
      const elapsed = Date.now() - user.emailVerificationLastSentAt.getTime()

      if (elapsed < 60 * 1000) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil((60000 - elapsed) / 1000)} seconds before requesting another code.`,
        })
      }
    }

    const verificationCode = generateVerificationCode()

    user.emailVerificationCode = hashVerificationCode(verificationCode)
    user.emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000)
    user.emailVerificationAttempts = 0
    user.emailVerificationLastSentAt = new Date()

    await user.save()

    try {
      await sendVerificationEmail(user, verificationCode)
    } catch (emailError) {
      console.error('Resend verification email failed:', emailError.message)

      return res.status(503).json({
        success: false,
        message: 'Unable to send the verification email. Please try again later.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'A new verification code has been sent to your email.',
    })
  } catch (error) {
    console.error('Resend verification error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to resend your verification code.',
    })
  }
}

// LOGIN CUSTOMER OR ADMIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email and password.',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password')

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated.',
      })
    }

    if (
      user.role === 'customer' &&
      user.emailVerificationRequired &&
      !user.isEmailVerified
    ) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: 'Please verify your email address before logging in.',
      })
    }

    const token = generateToken(user._id)

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUser(user),
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to log in. Please try again.',
    })
  }
}

// GET CURRENT LOGGED-IN USER
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  })
}

// UPDATE CURRENT LOGGED-IN USER PROFILE
const updateMe = async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof email !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name and email are required.',
      })
    }

    if (phone !== undefined && typeof phone !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number.',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found.',
      })
    }

    const emailChanged = normalizedEmail !== user.email

    if (emailChanged) {
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      })

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'This email address is already being used by another account.',
        })
      }
    }

    user.firstName = firstName.trim()
    user.lastName = lastName.trim()
    user.phone = typeof phone === 'string' ? phone.trim() : user.phone

    if (emailChanged) {
      const verificationCode = generateVerificationCode()

      user.email = normalizedEmail
      user.isEmailVerified = false
      user.emailVerificationRequired = true
      user.emailVerificationCode = hashVerificationCode(verificationCode)
      user.emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000)
      user.emailVerificationAttempts = 0
      user.emailVerificationLastSentAt = new Date()
    }

    await user.save()

    if (emailChanged) {
      try {
        await sendVerificationEmail(user, verificationCode)
      } catch (emailError) {
        console.error('Profile email verification failed:', emailError.message)

        return res.status(503).json({
          success: false,
          emailChanged: true,
          requiresVerification: true,
          email: user.email,
          message: 'Your profile was updated, but we could not send the verification email. Please try again later.',
        })
      }
    }

    return res.status(200).json({
      success: true,
      emailChanged,
      requiresVerification: emailChanged,
      message: emailChanged
        ? 'Your profile was updated. Please verify your new email address.'
        : 'Your profile was updated successfully.',
      user: formatUser(user),
    })
  } catch (error) {
    console.error('Profile update error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email address is already being used.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update your profile. Please try again.',
    })
  }
}

module.exports = {
  registerUser,
  verifyEmail,
  resendVerificationCode,
  loginUser,
  getMe,
  updateMe,
}
