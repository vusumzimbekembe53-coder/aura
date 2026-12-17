
const express = require('express')
const router = express.Router()

const {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// PUBLIC ROUTES
router.get('/', getProducts)

// ADMIN ROUTES — keep these before /:id
router.get('/admin/all', protect, adminOnly, getAdminProducts)
router.post('/', protect, adminOnly, createProduct)
router.put('/:id', protect, adminOnly, updateProduct)
router.delete('/:id', protect, adminOnly, deleteProduct)

// PUBLIC PRODUCT DETAILS — keep this last
router.get('/:id', getProductById)

module.exports = router
