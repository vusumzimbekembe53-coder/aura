
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const adminRoutes = require('./routes/adminRoutes')
const userRoutes = require('./routes/userRoutes')
const productRoutes = require('./routes/productRoutes')
const uploadRoutes = require('./routes/uploadRoutes')
const orderRoutes = require('./routes/orderRoutes')
const cartRoutes = require('./routes/cartRoutes')

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// API health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AURA API is running successfully.',
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/users', userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/uploads', uploadRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/cart', cartRoutes)

// API welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the AURA Store API.',
    version: '1.0.0',
  })
})

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from backend/.env')
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from backend/.env')
    }

    await connectDB()

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`AURA server running on port ${PORT}`)
      console.log(`API: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('Failed to start AURA server:', error.message)
    process.exit(1)
  }
}

startServer()
