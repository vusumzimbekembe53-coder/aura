
const express = require('express')
const router = express.Router()

const {
  getMyCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController')

const { protect } = require('../middleware/authMiddleware')

// Every cart route requires customer authentication.
router.use(protect)

// Get the logged-in customer's cart.
router.get('/', getMyCart)

// Add a product to the cart.
router.post('/', addToCart)

// Update a cart item's quantity.
router.patch('/:itemId', updateCartItem)

// Remove one item from the cart.
router.delete('/:itemId', removeCartItem)

// Clear the entire cart.
router.delete('/', clearCart)

module.exports = router
