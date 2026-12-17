
const Product = require('../models/Product')
const cloudinary = require('../config/cloudinary')

const editableFields = [
  'name',
  'sku',
  'category',
  'description',
  'price',
  'compareAtPrice',
  'images',
  'hairDetails',
  'perfumeDetails',
  'stock',
  'isFeatured',
  'isActive',
  'tags',
]

// DELETE UNUSED CLOUDINARY IMAGES SAFELY
const deleteCloudinaryImages = async (images = []) => {
  const publicIds = [
    ...new Set(
      images
        .map((image) => image.publicId)
        .filter(Boolean)
    ),
  ]

  for (const publicId of publicIds) {
    try {
      // Check whether another product still uses this image
      const imageStillInUse = await Product.exists({
        'images.publicId': publicId,
      })

      if (imageStillInUse) {
        console.log(
          `Cloudinary image retained because another product uses it: ${publicId}`
        )
        continue
      }

      // Delete only when no product references the image
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
      })

      if (result.result === 'ok') {
        console.log(`Cloudinary image deleted: ${publicId}`)
      } else if (result.result === 'not found') {
        console.warn(`Cloudinary image not found: ${publicId}`)
      } else {
        console.warn(
          `Cloudinary image cleanup result for ${publicId}:`,
          result.result
        )
      }
    } catch (error) {
      // A Cloudinary cleanup failure should not undo a successful
      // MongoDB product update or deletion.
      console.error(
        `Cloudinary cleanup failed for ${publicId}:`,
        error.message
      )
    }
  }
}

// CREATE PRODUCT (ADMIN)
const createProduct = async (req, res) => {
  try {
    const productData = {}

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        productData[field] = req.body[field]
      }
    })

    const product = await Product.create(productData)

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    })
  } catch (error) {
    console.error('Create product error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A product with this name or SKU already exists.',
      })
    }

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to create product.',
    })
  }
}

// GET ALL ACTIVE PRODUCTS (PUBLIC)
const getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      featured,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query

    const filter = {
      isActive: true,
    }

    if (category) {
      filter.category = category.toLowerCase()
    }

    if (featured === 'true') {
      filter.isFeatured = true
    }

    if (search) {
      filter.$text = { $search: search }
    }

    const pageNumber = Math.max(1, Number(page) || 1)
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12))

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      name: { name: 1 },
      popular: { sold: -1 },
    }

    const selectedSort = sortOptions[sort] || sortOptions.newest

    const products = await Product.find(filter)
      .sort(selectedSort)
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)

    const totalProducts = await Product.countDocuments(filter)

    return res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalProducts / limitNumber),
      products,
    })
  } catch (error) {
    console.error('Get products error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve products.',
    })
  }
}

// GET ALL PRODUCTS INCLUDING INACTIVE (ADMIN)
const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    })

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    })
  } catch (error) {
    console.error('Get admin products error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve products.',
    })
  }
}

// GET SINGLE ACTIVE PRODUCT (PUBLIC)
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
    }

    return res.status(200).json({
      success: true,
      product,
    })
  } catch (error) {
    console.error('Get product error:', error)

    return res.status(400).json({
      success: false,
      message: 'Invalid product ID.',
    })
  }
}

// UPDATE PRODUCT (ADMIN)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
    }

    const previousImages = product.images.map((image) => ({
      publicId: image.publicId,
    }))

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field]
      }
    })

    // Save changes before attempting image cleanup
    await product.save()

    if (req.body.images !== undefined) {
      const currentPublicIds = new Set(
        product.images
          .map((image) => image.publicId)
          .filter(Boolean)
      )

      const removedImages = previousImages.filter(
        (image) =>
          image.publicId &&
          !currentPublicIds.has(image.publicId)
      )

      await deleteCloudinaryImages(removedImages)
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    })
  } catch (error) {
    console.error('Update product error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A product with this name or SKU already exists.',
      })
    }

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to update product.',
    })
  }
}

// DELETE PRODUCT (ADMIN)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
    }

    const productImages = product.images.map((image) => ({
      publicId: image.publicId,
    }))

    // Delete the MongoDB product first
    await product.deleteOne()

    // Delete only images no longer used by other products
    await deleteCloudinaryImages(productImages)

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    })
  } catch (error) {
    console.error('Delete product error:', error)

    return res.status(400).json({
      success: false,
      message: 'Unable to delete product.',
    })
  }
}

module.exports = {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
}
