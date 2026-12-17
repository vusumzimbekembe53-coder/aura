const Settings = require('../models/Settings')

// GET AURA SETTINGS
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ key: 'main' })

    if (!settings) {
      settings = await Settings.create({ key: 'main' })
    }

    res.status(200).json({
      success: true,
      settings,
    })
  } catch (error) {
    console.error('Get settings error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to load settings.',
    })
  }
}

// UPDATE AURA SETTINGS
const updateSettings = async (req, res) => {
  try {
    const { store, notifications, delivery } = req.body

    const updates = {}

    // STORE SETTINGS
    if (store && typeof store === 'object' && !Array.isArray(store)) {
      const allowedStoreFields = [
        'name',
        'tagline',
        'email',
        'phone',
        'whatsapp',
        'address',
        'currency',
        'language',
        'timezone',
      ]

      allowedStoreFields.forEach((field) => {
        if (store[field] !== undefined) {
          updates[`store.${field}`] = store[field]
        }
      })
    }

    // NOTIFICATION SETTINGS
    if (
      notifications &&
      typeof notifications === 'object' &&
      !Array.isArray(notifications)
    ) {
      const allowedNotificationFields = [
        'newOrders',
        'lowStock',
        'customerMessages',
        'orderUpdates',
        'promotions',
        'weeklyReport',
      ]

      allowedNotificationFields.forEach((field) => {
        if (notifications[field] !== undefined) {
          updates[`notifications.${field}`] = notifications[field]
        }
      })
    }

    // DELIVERY SETTINGS
    if (delivery && typeof delivery === 'object' && !Array.isArray(delivery)) {
      const allowedDeliveryFields = [
        'deliveryFee',
        'freeDeliveryThreshold',
        'processingTime',
        'deliveryTime',
        'returnsAccepted',
      ]

      allowedDeliveryFields.forEach((field) => {
        if (delivery[field] !== undefined) {
          updates[`delivery.${field}`] = delivery[field]
        }
      })
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid settings were provided.',
      })
    }

    updates.updatedBy = req.user._id

    const settings = await Settings.findOneAndUpdate(
      { key: 'main' },
      {
        $set: updates,
        $setOnInsert: { key: 'main' },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully.',
      settings,
    })
  } catch (error) {
    console.error('Update settings error:', error)

    res.status(400).json({
      success: false,
      message: error.message || 'Unable to update settings.',
    })
  }
}

module.exports = {
  getSettings,
  updateSettings,
}