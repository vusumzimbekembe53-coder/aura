
const User = require('../models/User')
const Order = require('../models/Order')

// GET CUSTOMER PROFILE
const getUserProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        isEmailVerified: req.user.isEmailVerified,
        createdAt: req.user.createdAt,
      },
    })
  } catch (error) {
    console.error('Get profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your profile.',
    })
  }
}

// UPDATE CUSTOMER PROFILE
const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body

    if (
      firstName !== undefined &&
      (typeof firstName !== 'string' || !firstName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'First name cannot be empty.',
      })
    }

    if (
      lastName !== undefined &&
      (typeof lastName !== 'string' || !lastName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Last name cannot be empty.',
      })
    }

    const updates = {}

    if (firstName !== undefined) {
      updates.firstName = firstName.trim()
    }

    if (lastName !== undefined) {
      updates.lastName = lastName.trim()
    }

    if (email !== undefined) {
      if (typeof email !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address.',
        })
      }

      const normalizedEmail = email.trim().toLowerCase()

      if (!normalizedEmail) {
        return res.status(400).json({
          success: false,
          message: 'Email cannot be empty.',
        })
      }

      if (normalizedEmail !== req.user.email) {
        const existingUser = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: req.user._id },
        })

        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: 'This email address is already in use.',
          })
        }

        return res.status(400).json({
          success: false,
          message:
            'Changing your email address requires a separate verification process. Please contact support for assistance.',
        })
      }
    }

    if (phone !== undefined) {
      if (typeof phone !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid phone number.',
        })
      }

      updates.phone = phone.trim()
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Your profile has been updated successfully.',
      user: {
        id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        isEmailVerified: updatedUser.isEmailVerified,
      },
    })
  } catch (error) {
    console.error('Update profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update your profile.',
    })
  }
}

// GET ALL CUSTOMERS FOR ADMIN
const getAdminCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: 'customer',
    })
      .select(
        'firstName lastName email phone isActive isEmailVerified createdAt'
      )
      .sort({ createdAt: -1 })
      .lean()

    const customerIds = customers.map((customer) => customer._id)

    const orderStats = customerIds.length
      ? await Order.aggregate([
          {
            $match: {
              customer: { $in: customerIds },
            },
          },
          {
            $sort: { createdAt: -1 },
          },
          {
            $group: {
              _id: '$customer',
              orders: { $sum: 1 },
              spent: {
                $sum: {
                  $cond: [
                    { $ne: ['$orderStatus', 'cancelled'] },
                    '$total',
                    0,
                  ],
                },
              },
              latestCity: {
                $first: '$shippingAddress.city',
              },
              latestProvince: {
                $first: '$shippingAddress.province',
              },
            },
          },
        ])
      : []

    const statsByCustomer = new Map(
      orderStats.map((stat) => [
        stat._id.toString(),
        stat,
      ])
    )

    const formattedCustomers = customers.map((customer) => {
      const stats = statsByCustomer.get(customer._id.toString())

      const location = stats
        ? [stats.latestCity, stats.latestProvince]
            .filter(Boolean)
            .join(', ')
        : ''

      return {
        id: customer._id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        name: `${customer.firstName} ${customer.lastName}`,
        email: customer.email,
        phone: customer.phone || '',
        location,
        orders: stats?.orders || 0,
        spent: stats?.spent || 0,
        joined: customer.createdAt,
        status: customer.isActive ? 'Active' : 'Inactive',
        isActive: customer.isActive,
        isEmailVerified: customer.isEmailVerified,
        initials: `${customer.firstName?.[0] || ''}${customer.lastName?.[0] || ''}`.toUpperCase(),
      }
    })

    return res.status(200).json({
      success: true,
      count: formattedCustomers.length,
      customers: formattedCustomers,
    })
  } catch (error) {
    console.error('Get admin customers error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve customers.',
    })
  }
}

module.exports = {
  getUserProfile,
  updateUserProfile,
  getAdminCustomers,
}
