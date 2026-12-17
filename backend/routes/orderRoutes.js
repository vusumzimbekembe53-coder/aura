
const express = require('express')
const router = express.Router()

const {
  createOrder,
  getMyOrders,
  getMyOrderById,
} = require('../controllers/orderController')

const { protect } = require('../middleware/authMiddleware')

// All order routes require customer authentication
router.use(protect)

// Place a new order
router.post('/', createOrder)

// Get logged-in customer's orders
router.get('/my-orders', getMyOrders)

// Get one order belonging to the logged-in customer
router.get('/:id', getMyOrderById)

module.exports = router
