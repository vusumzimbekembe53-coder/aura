
const mongoose = require('mongoose')
const Cart = require('../models/Cart')
const Product = require('../models/Product')

const MAX_QUANTITY = 100

// Validate and format the selected product option.
const formatSelectedOption = (product, optionValue) => {
  const availableOptions =
    product.category === 'hair'
      ? product.hairDetails?.lengths || []
      : product.category === 'perfumes'
        ? product.perfumeDetails?.sizes || []
        : []

  // Products without options do not need a selection.
  if (availableOptions.length === 0) {
    if (optionValue) {
      throw new Error('This product does not have selectable options.')
    }

    return ''
  }

  if (
    optionValue === undefined ||
    optionValue === null ||
    String(optionValue).trim() === ''
  ) {
    throw new Error('Please select a product option.')
  }

  const match = String(optionValue)
    .trim()
    .match(/^(\d+(?:\.\d+)?)\s*(?:inches?|in|ml)?$/i)

  if (!match) {
    throw new Error('Please select a valid product option.')
  }

  const selectedNumber = Number(match[1])

  const matchedOption = availableOptions.find(
    (option) => Number(option) === selectedNumber
  )

  if (matchedOption === undefined) {
    throw new Error('The selected option is not available for this product.')
  }

  return product.category === 'hair'
    ? `${selectedNumber} inch`
    : `${selectedNumber}ml`
}

// Return a consistent cart response.
const buildCartResponse = (cart) => {
  const items = (cart?.items || [])
    .filter((item) => item.product)
    .map((item) => ({
      _id: item._id,
      product: item.product,
      quantity: item.quantity,
      selectedOption: item.selectedOption,
      itemTotal: item.product.price * item.quantity,
    }))

  const subtotal = items.reduce(
    (total, item) => total + item.itemTotal,
    0
  )

  return {
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal,
    currency: 'ZAR',
  }
}

// GET LOGGED-IN CUSTOMER'S CART
const getMyCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customer: req.user._id,
    }).populate('items.product')

    return res.status(200).json({
      success: true,
      cart: buildCartResponse(cart),
    })
  } catch (error) {
    console.error('Get cart error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not load your cart.',
    })
  }
}

// ADD PRODUCT TO CART
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1, selectedOption = '' } = req.body

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product.',
      })
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > MAX_QUANTITY
    ) {
      return res.status(400).json({
        success: false,
        message: `Quantity must be between 1 and ${MAX_QUANTITY}.`,
      })
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable.',
      })
    }

    const formattedOption = formatSelectedOption(product, selectedOption)
    const requestedQuantity = Number(quantity)

    if (product.stock < requestedQuantity) {
      return res.status(400).json({
        success: false,
        message: 'There is not enough stock available.',
      })
    }

    let cart = await Cart.findOne({
      customer: req.user._id,
    })

    if (!cart) {
      cart = new Cart({
        customer: req.user._id,
        items: [],
      })
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === product._id.toString() &&
        item.selectedOption === formattedOption
    )

    if (existingItem) {
      const newQuantity = existingItem.quantity + requestedQuantity

      if (newQuantity > MAX_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: `You can add a maximum of ${MAX_QUANTITY} of this item.`,
        })
      }

      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: 'There is not enough stock available for that quantity.',
        })
      }

      existingItem.quantity = newQuantity
    } else {
      cart.items.push({
        product: product._id,
        quantity: requestedQuantity,
        selectedOption: formattedOption,
      })
    }

    await cart.save()
    await cart.populate('items.product')

    return res.status(200).json({
      success: true,
      message: 'Product added to your cart.',
      cart: buildCartResponse(cart),
    })
  } catch (error) {
    if (
      error.message?.includes('option') ||
      error.message?.includes('select')
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    console.error('Add to cart error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not add this product to your cart.',
    })
  }
}

// UPDATE CART ITEM QUANTITY
const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params
    const { quantity } = req.body

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item.',
      })
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > MAX_QUANTITY
    ) {
      return res.status(400).json({
        success: false,
        message: `Quantity must be between 1 and ${MAX_QUANTITY}.`,
      })
    }

    const cart = await Cart.findOne({
      customer: req.user._id,
    })

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Your cart was not found.',
      })
    }

    const item = cart.items.id(itemId)

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.',
      })
    }

    const product = await Product.findOne({
      _id: item.product,
      isActive: true,
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'This product is no longer available.',
      })
    }

    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        success: false,
        message: 'There is not enough stock available.',
      })
    }

    item.quantity = Number(quantity)

    await cart.save()
    await cart.populate('items.product')

    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated.',
      cart: buildCartResponse(cart),
    })
  } catch (error) {
    console.error('Update cart error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not update your cart.',
    })
  }
}

// REMOVE ONE ITEM FROM CART
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item.',
      })
    }

    const cart = await Cart.findOne({
      customer: req.user._id,
    })

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Your cart was not found.',
      })
    }

    const item = cart.items.id(itemId)

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.',
      })
    }

    item.deleteOne()

    await cart.save()
    await cart.populate('items.product')

    return res.status(200).json({
      success: true,
      message: 'Item removed from your cart.',
      cart: buildCartResponse(cart),
    })
  } catch (error) {
    console.error('Remove cart item error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not remove this item from your cart.',
    })
  }
}

// CLEAR THE CUSTOMER'S CART
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { customer: req.user._id },
      { $set: { items: [] } },
      { new: true }
    )

    return res.status(200).json({
      success: true,
      message: 'Your cart has been cleared.',
      cart: {
        items: [],
        itemCount: 0,
        subtotal: 0,
        currency: 'ZAR',
      },
    })
  } catch (error) {
    console.error('Clear cart error:', error)

    return res.status(500).json({
      success: false,
      message: 'Could not clear your cart.',
    })
  }
}

module.exports = {
  getMyCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
}
