
const cloudinary = require('../config/cloudinary')
const streamifier = require('streamifier')

// Upload a single image to Cloudinary
const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          {
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(error)
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        })
      }
    )

    streamifier.createReadStream(file.buffer).pipe(stream)
  })
}

// UPLOAD PRODUCT IMAGES
const uploadProductImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one image to upload.',
      })
    }

    const uploadResults = await Promise.all(
      req.files.map((file) =>
        uploadToCloudinary(file, 'aura/products')
      )
    )

    return res.status(201).json({
      success: true,
      message: 'Product images uploaded successfully.',
      count: uploadResults.length,
      images: uploadResults,
    })
  } catch (error) {
    console.error('Image upload error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to upload product images.',
    })
  }
}

module.exports = {
  uploadProductImages,
}
