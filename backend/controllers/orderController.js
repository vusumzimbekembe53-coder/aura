
const mongoose = require('mongoose')
const Order = require('../models/Order')
const Product = require('../models/Product')

const {
  sendOrderConfirmationEmail,
  sendAdminNewOrderEmail,
} = require('../utils/emailService')

const SHIPPING_FEE = 100
const FREE_SHIPPING_THRESHOLD = 1500
const MAX_QUANTITY = 100

// Send order emails without affecting successful order creation.
const sendOrderEmails = async (order) => {
  const tasks = [
    {
      name: 'Customer order confirmation',
      promise: sendOrderConfirmationEmail(order),
    },
    {
      name: 'Admin new order notification',
      promise: sendAdminNewOrderEmail(order),
    },
  ]

  const results = await Promise.allSettled(
    tasks.map((task) => task.promise)
  )

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(
        `${tasks[index].name} email failed:`,
        result.reason?.message || result.reason
      )
    }
  })
}

const parseOptionValue = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null
  }

  const match = String(value).trim().match(
    /^(\d+(?:\.\d+)?)\s*(?:inches?|in|ml)?$/i
  )

  return match ? Number(match[1]) : null
}

const formatSelectedOption = (product, optionValue) => {
  if (optionValue === null || optionValue === '') return ''

  const numericValue = parseOptionValue(optionValue)

  if (numericValue === null) {
    throw new Error(`Invalid option selected for ${product.name}.`)
  }

  let availableOptions = []

  if (product.category === 'hair') {
    availableOptions = product.hairDetails?.lengths || []
  } else if (product.category === 'perfumes') {
    availableOptions = product.perfumeDetails?.sizes || []
  }

  if (!availableOptions.some((option) => Number(option) === numericValue)) {
    throw new Error(`The selected option for ${product.name} is unavailable.`)
  }

  return product.category === 'hair'
    ? `${numericValue} inch`
    : `${numericValue}ml`
}

// CREATE ORDER
const createOrder = async (req, res) => {
  let session

  try {
    const { items, shippingAddress, paymentMethod, customerNotes } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      })
    }

    const requiredFields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'address',
      'city',
      'province',
      'postalCode',
    ]

    if (
      !shippingAddress ||
      requiredFields.some((field) => !String(shippingAddress[field] || '').trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complete shipping address.',
      })
    }

    if (
      typeof shippingAddress.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingAddress.email)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    if (!['eft', 'cod'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid payment method.',
      })
    }

    if (
      customerNotes !== undefined &&
      (typeof customerNotes !== 'string' || customerNotes.length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Customer notes must be text and cannot exceed 1000 characters.',
      })
    }

    // Group identical product + option combinations.
    const groupedItems = new Map()

    for (const item of items) {
      const productId = item.productId || item.product

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: 'One or more products have an invalid ID.',
        })
      }

      const quantity = Number(item.quantity)

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: 'Each quantity must be between 1 and 100.',
        })
      }

      const selectedOption =
        typeof item.selectedOption === 'string'
          ? item.selectedOption.trim()
          : ''

      const key = `${productId}:${selectedOption.toLowerCase()}`
      const existing = groupedItems.get(key)

      if (existing) {
        existing.quantity += quantity
      } else {
        groupedItems.set(key, {
          productId: String(productId),
          selectedOption,
          quantity,
        })
      }

      if (groupedItems.get(key).quantity > MAX_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: 'Maximum quantity per product option is 100.',
        })
      }
    }

    const groupedOrderItems = Array.from(groupedItems.values())
    const quantityByProduct = new Map()

    for (const item of groupedOrderItems) {
      const quantity =
        (quantityByProduct.get(item.productId) || 0) + item.quantity

      if (quantity > MAX_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: 'Maximum combined quantity per product is 100.',
        })
      }

      quantityByProduct.set(item.productId, quantity)
    }

    const productIds = [
      ...new Set(groupedOrderItems.map((item) => item.productId)),
    ]

    session = await mongoose.startSession()
    session.startTransaction()

    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    }).session(session)

    if (products.length !== productIds.length) {
      throw new Error(
        'One or more products are unavailable. Please refresh your cart.'
      )
    }

    const productMap = new Map(
      products.map((product) => [product._id.toString(), product])
    )

    const orderItems = groupedOrderItems.map((item) => {
      const product = productMap.get(item.productId)

      return {
        product: product._id,
        name: product.name,
        sku: product.sku || '',
        image: product.images?.[0]?.url || '',
        category: product.category,
        price: product.price,
        quantity: item.quantity,
        selectedOption: formatSelectedOption(product, item.selectedOption),
      }
    })

    let subtotal = 0

    for (const item of orderItems) {
      const product = productMap.get(item.product.toString())
      const requiredQuantity = quantityByProduct.get(product._id.toString())

      if (product.stock < requiredQuantity) {
        throw new Error(`Not enough stock available for ${product.name}.`)
      }

      subtotal += item.price * item.quantity
    }

    const shippingFee =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE

    const discount = 0
    const total = subtotal + shippingFee - discount

    // Reserve stock.
    for (const [productId, quantity] of quantityByProduct.entries()) {
      const result = await Product.updateOne(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity, sold: quantity },
        },
        { session }
      )

      if (result.modifiedCount !== 1) {
        throw new Error(
          'Stock changed while placing your order. Please try again.'
        )
      }
    }

    const [order] = await Order.create(
      [{
        customer: req.user._id,
        items: orderItems,
        shippingAddress: {
          firstName: shippingAddress.firstName.trim(),
          lastName: shippingAddress.lastName.trim(),
          email: shippingAddress.email.trim().toLowerCase(),
          phone: shippingAddress.phone.trim(),
          address: shippingAddress.address.trim(),
          city: shippingAddress.city.trim(),
          province: shippingAddress.province.trim(),
          postalCode: shippingAddress.postalCode.trim(),
        },
        subtotal,
        shippingFee,
        discount,
        total,
        paymentMethod,
        paymentStatus: 'pending',
        orderStatus: 'pending',
        customerNotes: customerNotes?.trim() || '',
      }],
      { session }
    )

    await session.commitTransaction()

    // Emails are sent after the order is safely saved.
    // Email failures do not cancel the order.
    await sendOrderEmails(order)

    return res.status(201).json({
      success: true,
      message: 'Your order has been placed successfully.',
      order,
    })
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction()
    }

    console.error('Create order error:', error)

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to place your order.',
    })
  } finally {
    if (session) {
      await session.endSession()
    }
  }
}

// GET CUSTOMER ORDERS
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    })
  } catch (error) {
    console.error('Get my orders error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your orders.',
    })
  }
}

// GET ONE CUSTOMER ORDER
const getMyOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      })
    }

    const order = await Order.findOne({
      _id: req.params.id,
      customer: req.user._id,
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      })
    }

    return res.status(200).json({
      success: true,
      order,
    })
  } catch (error) {
    console.error('Get order details error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve this order.',
    })
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
}
