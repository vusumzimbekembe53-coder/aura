
const express = require('express')
const router = express.Router()

const {
  getUserProfile,
  updateUserProfile,
  getAdminCustomers,
} = require('../controllers/userController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// All routes require authentication
router.use(protect)

// ADMIN: GET ALL CUSTOMERS
router.get('/admin/customers', adminOnly, getAdminCustomers)

// CUSTOMER: GET PROFILE
router.get('/profile', getUserProfile)

// CUSTOMER: UPDATE PROFILE
router.put('/profile', updateUserProfile)

module.exports = router
