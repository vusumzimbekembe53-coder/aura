const mongoose = require('mongoose')

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
      immutable: true,
    },

    store: {
      name: {
        type: String,
        default: 'AURA',
        trim: true,
      },
      tagline: {
        type: String,
        default: 'Luxury Hair & Signature Perfumes',
        trim: true,
      },
      email: {
        type: String,
        default: '',
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        default: '',
        trim: true,
      },
      whatsapp: {
        type: String,
        default: '',
        trim: true,
      },
      address: {
        type: String,
        default: 'Johannesburg, South Africa',
        trim: true,
      },
      currency: {
        type: String,
        default: 'ZAR',
        enum: ['ZAR', 'USD', 'GBP', 'EUR'],
      },
      language: {
        type: String,
        default: 'English',
      },
      timezone: {
        type: String,
        default: 'Africa/Johannesburg',
      },
    },

    notifications: {
      newOrders: { type: Boolean, default: true },
      lowStock: { type: Boolean, default: true },
      customerMessages: { type: Boolean, default: true },
      orderUpdates: { type: Boolean, default: true },
      promotions: { type: Boolean, default: false },
      weeklyReport: { type: Boolean, default: true },
    },

    delivery: {
      deliveryFee: {
        type: Number,
        default: 100,
        min: 0,
      },
      freeDeliveryThreshold: {
        type: Number,
        default: 1500,
        min: 0,
      },
      processingTime: {
        type: String,
        default: '2–3 business days',
      },
      deliveryTime: {
        type: String,
        default: '3–7 business days',
      },
      returnsAccepted: {
        type: Boolean,
        default: true,
      },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Settings', settingsSchema)