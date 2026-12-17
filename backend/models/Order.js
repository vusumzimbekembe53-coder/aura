
const mongoose = require('mongoose')
const crypto = require('crypto')

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['hair', 'perfumes'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    selectedOption: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false }
)

const shippingAddressSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
      immutable: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'An order must contain at least one product.',
      },
    },

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    shippingFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    discount: {
      type: Number,
      min: 0,
      default: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: 'ZAR',
      uppercase: true,
    },

    paymentMethod: {
      type: String,
      enum: ['eft', 'cod'],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },

    paymentReference: {
      type: String,
      default: '',
      trim: true,
    },

    orderStatus: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },

    customerNotes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },

    cancellationReason: {
      type: String,
      default: '',
      trim: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    shippedAt: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Generate a customer-friendly order number
orderSchema.pre('validate', function () {
  if (!this.orderNumber) {
    const datePart = new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '')

    const randomPart = crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()

    this.orderNumber = `AURA-${datePart}-${randomPart}`
  }
})

// Additional indexes for order management
orderSchema.index({ customer: 1, createdAt: -1 })
orderSchema.index({ orderStatus: 1, createdAt: -1 })
orderSchema.index({ paymentStatus: 1 })

// orderNumber already has an index through unique: true above.

const Order = mongoose.model('Order', orderSchema)

module.exports = Order
