
require('dotenv').config()

const readline = require('readline')
const mongoose = require('mongoose')
const connectDB = require('../config/db')
const User = require('../models/User')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

const askQuestion = (question) =>
  new Promise((resolve) => {
    rl.question(question, resolve)
  })

const createAdmin = async () => {
  try {
    await connectDB()

    console.log('\n========== AURA ADMIN SETUP ==========\n')

    const email = (await askQuestion(
      'Enter the registered customer email: '
    )).trim().toLowerCase()

    if (!email) {
      throw new Error('Email address is required.')
    }

    const user = await User.findOne({ email })

    if (!user) {
      throw new Error(
        'No account found with that email. Register the account first.'
      )
    }

    if (user.role === 'admin') {
      console.log('\nThis account is already an administrator.')
    } else {
      user.role = 'admin'
      await user.save()

      console.log('\nAdministrator account created successfully!')
    }

    console.log('\nAdmin details:')
    console.log(`Name: ${user.firstName} ${user.lastName}`)
    console.log(`Email: ${user.email}`)
    console.log(`Role: ${user.role}`)
    console.log('\nYou can now log in using this account.')
  } catch (error) {
    console.error('\nAdmin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    rl.close()
    await mongoose.disconnect()
  }
}

createAdmin()
