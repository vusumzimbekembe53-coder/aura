
const User = require('../models/User')
const Order = require('../models/Order')
const {
  sendOrderStatusEmail,
} = require('../utils/emailService')

const formatDateLabel = (date) =>
  date.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
  })

// GET ADMIN DASHBOARD OVERVIEW
const getAdminDashboard = async (req, res) => {
  try {
    const requestedPeriod = Number(req.query.period || 7)

    const period = [7, 30, 90].includes(requestedPeriod)
      ? requestedPeriod
      : 7

    const now = new Date()
    const startDate = new Date(now)
    startDate.setHours(0, 0, 0, 0)
    startDate.setDate(startDate.getDate() - (period - 1))

    const [
      totalCustomers,
      totalAdmins,
      totalUsers,
      orderStatistics,
      orderStatusCounts,
      salesOrders,
      recentOrders,
      bestSellers,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),

      User.countDocuments({ role: 'admin' }),

      User.countDocuments(),

      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: 'cancelled' },
          },
        },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: '$total' },
          },
        },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      Order.find({
        createdAt: { $gte: startDate },
        orderStatus: { $ne: 'cancelled' },
      })
        .select('total createdAt')
        .lean(),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customer', 'firstName lastName email')
        .lean(),

      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: 'cancelled' },
          },
        },
        {
          $unwind: '$items',
        },
        {
          $group: {
            _id: {
              product: '$items.product',
              name: '$items.name',
              category: '$items.category',
            },
            sold: { $sum: '$items.quantity' },
            revenue: {
              $sum: {
                $multiply: ['$items.price', '$items.quantity'],
              },
            },
            image: { $first: '$items.image' },
          },
        },
        {
          $sort: { sold: -1 },
        },
        {
          $limit: 3,
        },
      ]),
    ])

    const statistics = orderStatistics[0] || {
      totalOrders: 0,
      totalRevenue: 0,
    }

    const totalOrders = statistics.totalOrders
    const totalRevenue = statistics.totalRevenue

    const averageOrderValue =
      totalOrders > 0 ? totalRevenue / totalOrders : 0

    const salesData = Array.from({ length: 7 }, (_, index) => {
      const intervalStart = new Date(startDate)
      intervalStart.setDate(
        startDate.getDate() + Math.floor((period * index) / 7)
      )

      const intervalEnd = new Date(startDate)
      intervalEnd.setDate(
        startDate.getDate() + Math.floor((period * (index + 1)) / 7)
      )

      const intervalSales = salesOrders
        .filter((order) => {
          const orderDate = new Date(order.createdAt)

          return (
            orderDate >= intervalStart &&
            (index === 6
              ? orderDate <= now
              : orderDate < intervalEnd)
          )
        })
        .reduce((sum, order) => sum + order.total, 0)

      return {
        day:
          period === 7
            ? intervalStart.toLocaleDateString('en-ZA', {
                weekday: 'short',
              })
            : formatDateLabel(intervalStart),
        value: intervalSales,
      }
    })

    const statusCounts = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    }

    orderStatusCounts.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
        statusCounts[item._id] = item.count
      }
    })

    const formattedRecentOrders = recentOrders.map((order) => {
      const customerName = order.customer
        ? `${order.customer.firstName || ''} ${order.customer.lastName || ''}`.trim()
        : 'Customer unavailable'

      const productNames = (order.items || [])
        .slice(0, 2)
        .map((item) => item.name)
        .filter(Boolean)

      return {
        id: order._id,
        orderNumber: order.orderNumber,
        customer: customerName || 'Customer',
        email: order.customer?.email || '',
        product:
          productNames.length > 0
            ? productNames.join(', ')
            : 'No product details',
        date: order.createdAt,
        amount: order.total,
        status: order.orderStatus,
      }
    })

    return res.status(200).json({
      success: true,
      message: 'Welcome to the AURA admin dashboard.',

      admin: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        role: req.user.role,
      },

      statistics: {
        totalUsers,
        totalCustomers,
        totalAdmins,
        totalRevenue,
        totalOrders,
        averageOrderValue,
      },

      period,
      salesData,
      orderOverview: statusCounts,
      recentOrders: formattedRecentOrders,

      bestSellers: bestSellers.map((product) => ({
        name: product._id.name,
        category: product._id.category,
        sold: product.sold,
        revenue: product.revenue,
        image: product.image || '',
      })),
    })
  } catch (error) {
    console.error('Admin dashboard error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to load the admin dashboard.',
    })
  }
}

// GET ALL ORDERS FOR ADMIN
const getAdminOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    )

    const search = String(req.query.search || '').trim()
    const status = String(req.query.status || '').trim().toLowerCase()

    const allowedStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status filter.',
      })
    }

    const filter = {}

    if (status) {
      filter.orderStatus = status
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const searchRegex = new RegExp(safeSearch, 'i')

      const matchingCustomers = await User.find({
        role: 'customer',
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
          { phone: searchRegex },
        ],
      }).select('_id')

      const customerIds = matchingCustomers.map((customer) => customer._id)

      filter.$or = [
        { orderNumber: searchRegex },
        { 'shippingAddress.firstName': searchRegex },
        { 'shippingAddress.lastName': searchRegex },
        { 'shippingAddress.email': searchRegex },
        { 'shippingAddress.phone': searchRegex },
        ...(customerIds.length ? [{ customer: { $in: customerIds } }] : []),
      ]
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate('customer', 'firstName lastName email phone')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        totalOrders,
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        limit,
      },
    })
  } catch (error) {
    console.error('Get admin orders error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve orders.',
    })
  }
}

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
  try {
    const { status, cancellationReason } = req.body

    const allowedStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
      })
    }

    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      })
    }

    if (order.orderStatus === status) {
      return res.status(200).json({
        success: true,
        message: 'Order already has this status.',
        order,
      })
    }

    order.orderStatus = status

    if (status === 'shipped') {
      order.shippedAt = new Date()
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date()
    }

    if (status === 'cancelled') {
      order.cancellationReason = cancellationReason || ''
    }

    await order.save()

    // Email failure must not undo the order status update.
    try {
      await sendOrderStatusEmail(
        order,
        status,
        cancellationReason || ''
      )
    } catch (emailError) {
      console.error(
        'Order status email failed:',
        emailError.message
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      order,
    })
  } catch (error) {
    console.error('Update order status error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update the order status.',
    })
  }
}

module.exports = {
  getAdminDashboard,
  getAdminOrders,
  updateOrderStatus,
}
