
const express = require('express')
const router = express.Router()

const {
  getAdminDashboard,
  getAdminOrders,
  updateOrderStatus,
} = require('../controllers/adminController')

const {
  getSettings,
  updateSettings,
} = require('../controllers/settingsController')

const {
  protect,
  adminOnly,
} = require('../middleware/authMiddleware')

// Every route below requires an authenticated administrator
router.use(protect, adminOnly)

// Admin dashboard
router.get('/dashboard', getAdminDashboard)

// Admin orders
router.get('/orders', getAdminOrders)
router.put('/orders/:id/status', updateOrderStatus)

// Admin settings
router.get('/settings', getSettings)
router.put('/settings', updateSettings)

module.exports = router
