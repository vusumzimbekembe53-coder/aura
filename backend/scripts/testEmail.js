
require('dotenv').config()

const {
  verifyEmailConnection,
  sendEmail,
} = require('../utils/emailService')

const testEmail = async () => {
  try {
    console.log('Checking Gmail SMTP connection...')

    await verifyEmailConnection()

    console.log('SMTP connection successful!')

    await sendEmail({
      to: process.env.EMAIL_USER,
      subject: 'AURA Email Test',
      text: 'Your AURA email service is working successfully.',
      html: '<h2>AURA</h2><p>Your email service is working successfully.</p>',
    })

    console.log('Test email sent successfully!')
  } catch (error) {
    console.error('Email test failed:', error.message)
    process.exitCode = 1
  }
}

testEmail()
