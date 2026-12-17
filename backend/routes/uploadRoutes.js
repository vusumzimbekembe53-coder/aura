
const express = require('express')
const router = express.Router()

const { uploadProductImages } = require('../controllers/uploadController')
const upload = require('../middleware/uploadMiddleware')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Only authenticated administrators can upload images
router.post(
  '/product-images',
  protect,
  adminOnly,
  upload.array('images', 8),
  uploadProductImages
)

module.exports = router
