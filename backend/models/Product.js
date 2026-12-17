
const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },

    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },

    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: ['hair', 'perfumes'],
    },

    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: [0, 'Compare-at price cannot be negative'],
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          default: '',
        },
        alt: {
          type: String,
          default: '',
        },
      },
    ],

    // Hair product options
    hairDetails: {
      texture: {
        type: String,
        trim: true,
        default: '',
      },

      lengths: [{
        type: Number,
        min: 1,
      }],

      laceType: {
        type: String,
        trim: true,
        default: '',
      },

      colour: {
        type: String,
        trim: true,
        default: '',
      },
    },

    // Perfume product options
    perfumeDetails: {
      brand: {
        type: String,
        trim: true,
        default: '',
      },

      scentProfile: {
        type: String,
        trim: true,
        default: '',
      },

      fragranceFamily: {
        type: String,
        trim: true,
        default: '',
      },

      sizes: [{
        type: Number,
        min: 1,
      }],

      gender: {
        type: String,
        enum: ['women', 'men', 'unisex', ''],
        default: '',
      },
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },

    sold: {
      type: Number,
      default: 0,
      min: 0,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tags: [{
      type: String,
      trim: true,
      lowercase: true,
    }],

  },
  {
    timestamps: true,
  }
)

// Automatically generate a URL-friendly slug
productSchema.pre('validate', function () {
  if (this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }
})

// Useful for shop filtering and sorting
productSchema.index({ category: 1, isActive: 1 })
productSchema.index({ isFeatured: 1, isActive: 1 })
productSchema.index({ name: 'text', description: 'text', tags: 'text' })

const Product = mongoose.model('Product', productSchema)

module.exports = Product
