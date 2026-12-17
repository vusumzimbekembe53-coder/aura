
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Users,
  X,
  RefreshCw,
} from 'lucide-react'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '')

const PAGE_SIZE = 20

const formatPrice = (amount = 0) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleDateString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatFullDate = (date) => {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const orderStatuses = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const statusStyles = {
  pending: 'bg-[#FBF1DF] text-[#855D22]',
  confirmed: 'bg-[#EAF0FA] text-[#49658E]',
  processing: 'bg-[#F6E4E3] text-[#87485D]',
  shipped: 'bg-[#E9EEF8] text-[#4D6796]',
  delivered: 'bg-[#EDF5EF] text-[#356342]',
  cancelled: 'bg-[#F9E9E7] text-[#93483F]',
}

const getToken = () =>
  localStorage.getItem('aura-token') ||
  sessionStorage.getItem('aura-token')

const getCustomerName = (order) => {
  const shipping = order.shippingAddress || {}
  const customer = order.customer || {}

  const firstName =
    shipping.firstName || customer.firstName || ''

  const lastName =
    shipping.lastName || customer.lastName || ''

  return `${firstName} ${lastName}`.trim() || 'Customer unavailable'
}

const getCustomerEmail = (order) =>
  order.shippingAddress?.email ||
  order.customer?.email ||
  'No email available'

const getCustomerPhone = (order) =>
  order.shippingAddress?.phone ||
  order.customer?.phone ||
  'No phone available'

const getDeliveryAddress = (order) => {
  const address = order.shippingAddress || {}

  return [
    address.address,
    address.city,
    address.province,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(', ') || 'No delivery address available'
}

const getPaymentMethod = (method) => {
  if (method === 'eft') return 'EFT'
  if (method === 'cod') return 'Cash on delivery'

  return method || 'Not specified'
}

const getPaymentStatus = (status) => {
  const labels = {
    pending: 'Pending',
    paid: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded',
  }

  return labels[status] || status || 'Unknown'
}

const getSelectedOption = (option) => {
  if (!option) return ''

  if (typeof option === 'string') {
    return option
  }

  if (typeof option === 'object') {
    return Object.values(option)
      .filter(Boolean)
      .join(' · ')
  }

  return String(option)
}

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalOrders, setTotalOrders] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [updatingOrder, setUpdatingOrder] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const filters = [
    { label: 'All orders', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' },
  ]

  const fetchOrders = useCallback(async (signal) => {
    try {
      setLoading(true)
      setError('')
      setSuccessMessage('')

      const token = getToken()

      if (!token) {
        throw new Error('Your admin session has expired. Please log in again.')
      }

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      })

      if (search.trim()) {
        params.set('search', search.trim())
      }

      if (activeFilter !== 'all') {
        params.set('status', activeFilter)
      }

      const response = await fetch(
        `${API_URL}/admin/orders?${params.toString()}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load orders.')
      }

      const fetchedOrders = data.orders || []

      setOrders(fetchedOrders)
      setTotalOrders(data.pagination?.totalOrders || 0)
      setTotalPages(Math.max(1, data.pagination?.totalPages || 1))

      setSelectedOrder((current) => {
        if (!current) return null

        return (
          fetchedOrders.find((order) => order._id === current._id) || null
        )
      })
    } catch (err) {
      if (err.name === 'AbortError') return

      setError(err.message || 'Something went wrong while loading orders.')
      setOrders([])
      setTotalOrders(0)
      setTotalPages(1)
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [currentPage, search, activeFilter, refreshKey])

  useEffect(() => {
    const controller = new AbortController()

    fetchOrders(controller.signal)

    return () => controller.abort()
  }, [fetchOrders])

  const statistics = useMemo(() => {
    return {
      pending: orders.filter((order) => order.orderStatus === 'pending').length,
      processing: orders.filter((order) => order.orderStatus === 'processing').length,
      shipped: orders.filter((order) => order.orderStatus === 'shipped').length,
      delivered: orders.filter((order) => order.orderStatus === 'delivered').length,
      paidRevenue: orders
        .filter((order) => order.paymentStatus === 'paid')
        .reduce((sum, order) => sum + (Number(order.total) || 0), 0),
    }
  }, [orders])

  const handleFilterChange = (filter) => {
    setActiveFilter(filter)
    setCurrentPage(1)
    setSelectedOrder(null)
  }

  const handleSearchChange = (value) => {
    setSearch(value)
    setCurrentPage(1)
    setSelectedOrder(null)
  }

  const handleStatusChange = async (newStatus) => {
    if (!selectedOrder || updatingOrder) return
    if (!orderStatuses.includes(newStatus)) return
    if (selectedOrder.orderStatus === newStatus) return

    try {
      setUpdatingOrder(true)
      setError('')
      setSuccessMessage('')

      const token = getToken()

      if (!token) {
        throw new Error('Your admin session has expired. Please log in again.')
      }

      const response = await fetch(
        `${API_URL}/admin/orders/${selectedOrder._id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order status.')
      }

      setSelectedOrder(data.order)

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === selectedOrder._id ? data.order : order
        )
      )

      setSuccessMessage(
        `Order status updated to ${statusLabels[newStatus]}.`
      )
    } catch (err) {
      setError(err.message || 'Unable to update the order.')
    } finally {
      setUpdatingOrder(false)
    }
  }

  const exportOrders = () => {
    if (orders.length === 0) return

    const headers = [
      'Order Number',
      'Customer',
      'Email',
      'Phone',
      'Date',
      'Payment Method',
      'Payment Status',
      'Order Status',
      'Subtotal',
      'Shipping Fee',
      'Total',
    ]

    const rows = orders.map((order) => [
      order.orderNumber,
      getCustomerName(order),
      getCustomerEmail(order),
      getCustomerPhone(order),
      formatDate(order.createdAt),
      getPaymentMethod(order.paymentMethod),
      getPaymentStatus(order.paymentStatus),
      statusLabels[order.orderStatus] || order.orderStatus,
      order.subtotal,
      order.shippingFee,
      order.total,
    ])

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `aura-orders-page-${currentPage}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  const showingFrom =
    totalOrders === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1

  const showingTo = Math.min(currentPage * PAGE_SIZE, totalOrders)

  return (
    <div className="min-h-screen bg-[#F8F6F3] px-4 py-8 text-[#38232D] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px]">

        {/* Back to Dashboard */}
        <div className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A192F] transition hover:text-[#8D5267]"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>

        {/* Heading */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98583]">
              Store management / Orders
            </p>

            <h1 className="mt-3 font-display text-4xl text-[#4A192F] md:text-5xl">
              Orders
            </h1>

            <p className="mt-2 text-sm text-[#38232D]/65">
              Manage customer purchases and keep every order moving.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 border border-[#4A192F] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportOrders}
              disabled={orders.length === 0}
              className="inline-flex items-center justify-center gap-2 bg-[#4A192F] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDown size={15} />
              Export current page
            </button>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mt-6 flex items-start justify-between gap-4 border border-[#E8C7C2] bg-[#F9E9E7] p-4">
            <p className="text-xs leading-6 text-[#873F37]">{error}</p>

            <button
              type="button"
              onClick={() => setError('')}
              className="shrink-0 text-[#873F37]"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mt-6 flex items-center justify-between gap-4 border border-[#C9DFCE] bg-[#EDF5EF] p-4">
            <p className="flex items-center gap-2 text-xs text-[#356342]">
              <CheckCircle2 size={16} />
              {successMessage}
            </p>

            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="text-[#356342]"
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total orders',
              value: totalOrders,
              note: 'All matching database orders',
              icon: ShoppingBag,
            },
            {
              label: 'Pending orders',
              value: statistics.pending,
              note: 'On this page',
              icon: Clock3,
            },
            {
              label: 'Processing orders',
              value: statistics.processing,
              note: 'On this page',
              icon: Package,
            },
            {
              label: 'Paid value',
              value: formatPrice(statistics.paidRevenue),
              note: 'Paid orders on this page',
              icon: CheckCircle2,
            },
          ].map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="border border-[#EAE1DE] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#38232D]/65">{stat.label}</p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                    <Icon size={17} strokeWidth={1.6} />
                  </div>
                </div>

                <p className="mt-5 break-words font-display text-3xl text-[#4A192F]">
                  {stat.value}
                </p>

                <p className="mt-1 text-[10px] text-[#38232D]/55">
                  {stat.note}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* Order status overview */}
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            {
              label: 'Pending',
              value: statistics.pending,
              color: 'bg-[#FBF1DF] text-[#855D22]',
            },
            {
              label: 'Processing',
              value: statistics.processing,
              color: 'bg-[#F6E4E3] text-[#87485D]',
            },
            {
              label: 'Shipped',
              value: statistics.shipped,
              color: 'bg-[#E9EEF8] text-[#4D6796]',
            },
            {
              label: 'Delivered',
              value: statistics.delivered,
              color: 'bg-[#EDF5EF] text-[#356342]',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between border border-[#EAE1DE] bg-white p-4"
            >
              <span className="text-xs text-[#38232D]/70">{item.label}</span>

              <span
                className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-semibold ${item.color}`}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Orders table */}
        <div className="mt-8 border border-[#EAE1DE] bg-white">
          <div className="flex flex-col justify-between gap-5 border-b border-[#F0EAE7] p-5 lg:flex-row lg:items-center lg:px-7">
            <div>
              <h2 className="font-display text-2xl text-[#4A192F]">
                All orders
              </h2>

              <p className="mt-1 text-xs text-[#38232D]/60">
                Search, filter and manage real customer purchases.
              </p>
            </div>

            <div className="flex items-center gap-2 border border-[#EAE1DE] px-3 py-2.5 sm:w-80">
              <Search size={15} className="shrink-0 text-[#B98583]" />

              <input
                type="text"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search order, customer or email..."
                className="w-full bg-transparent text-xs text-[#38232D] outline-none placeholder:text-[#38232D]/45"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="text-[#4A192F]"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto border-b border-[#F0EAE7] px-5 py-4 lg:px-7">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter.value}
                onClick={() => handleFilterChange(filter.value)}
                className={`shrink-0 px-4 py-2 text-[10px] font-semibold transition ${
                  activeFilter === filter.value
                    ? 'bg-[#4A192F] text-white'
                    : 'bg-[#F8F6F3] text-[#38232D] hover:bg-[#F6E4E3] hover:text-[#4A192F]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#FBF8F6]">
                <tr className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#38232D]/60">
                  <th className="px-6 py-4">Order reference</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAE7]">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <RefreshCw size={24} className="animate-spin text-[#B98583]" />
                        <p className="mt-4 text-xs text-[#38232D]/60">
                          Loading orders from AURA...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : orders.length > 0 ? (
                  orders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-[#FBF8F6]"
                    >
                      <td className="px-6 py-5">
                        <p className="text-xs font-semibold text-[#4A192F]">
                          {order.orderNumber || 'Order reference unavailable'}
                        </p>

                        <p className="mt-1 text-[9px] text-[#38232D]/55">
                          {(order.items || []).length} product(s)
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-xs font-medium text-[#38232D]">
                          {getCustomerName(order)}
                        </p>

                        <p className="mt-1 text-[10px] text-[#38232D]/60">
                          {getCustomerEmail(order)}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]/70">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-xs text-[#38232D]/80">
                          {getPaymentMethod(order.paymentMethod)}
                        </p>

                        <p
                          className={`mt-1 text-[9px] font-semibold ${
                            order.paymentStatus === 'paid'
                              ? 'text-[#356342]'
                              : order.paymentStatus === 'failed'
                                ? 'text-[#93483F]'
                                : 'text-[#855D22]'
                          }`}
                        >
                          {getPaymentStatus(order.paymentStatus)}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-xs font-semibold text-[#4A192F]">
                        {formatPrice(order.total)}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${statusStyles[order.orderStatus] || 'bg-[#F8F6F3] text-[#38232D]'}`}
                        >
                          {statusLabels[order.orderStatus] || order.orderStatus}
                        </span>
                      </td>

                      <td className="px-5 py-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#4A192F] transition hover:text-[#8B526B]"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <ShoppingBag
                        size={30}
                        className="mx-auto text-[#D8A9A8]"
                      />

                      <p className="mt-4 font-display text-2xl text-[#4A192F]">
                        No orders found
                      </p>

                      <p className="mt-2 text-xs text-[#38232D]/60">
                        Try another search or select a different status.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-4 border-t border-[#F0EAE7] px-6 py-5 sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#38232D]/65">
              Showing {showingFrom} to {showingTo} of {totalOrders} orders
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1 || loading}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="flex h-9 w-9 items-center justify-center border border-[#EAE1DE] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-3 text-xs text-[#38232D]/70">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages || loading}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="flex h-9 w-9 items-center justify-center border border-[#EAE1DE] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Order details modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#321020]/65 p-4"
            onClick={() => !updatingOrder && setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl md:p-8"
            >
              {/* Modal heading */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#B98583]">
                    Order details
                  </p>

                  <h2 className="mt-2 break-all font-display text-3xl text-[#4A192F]">
                    {selectedOrder.orderNumber}
                  </h2>

                  <p className="mt-2 text-xs text-[#38232D]/60">
                    Placed on {formatFullDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  disabled={updatingOrder}
                  className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F8EDE8] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:opacity-40"
                  aria-label="Close order details"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Status and payment */}
              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="bg-[#F8F6F3] p-4">
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/60">
                    Order status
                  </p>

                  <span
                    className={`mt-3 inline-block rounded-full px-3 py-1.5 text-[9px] font-semibold ${statusStyles[selectedOrder.orderStatus] || 'bg-[#F8F6F3] text-[#38232D]'}`}
                  >
                    {statusLabels[selectedOrder.orderStatus] || selectedOrder.orderStatus}
                  </span>
                </div>

                <div className="bg-[#F8F6F3] p-4">
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/60">
                    Payment status
                  </p>

                  <p
                    className={`mt-3 text-xs font-semibold ${
                      selectedOrder.paymentStatus === 'paid'
                        ? 'text-[#356342]'
                        : selectedOrder.paymentStatus === 'failed'
                          ? 'text-[#93483F]'
                          : 'text-[#855D22]'
                    }`}
                  >
                    {getPaymentStatus(selectedOrder.paymentStatus)}
                  </p>
                </div>
              </div>

              {/* Customer information */}
              <div className="mt-8">
                <h3 className="font-display text-xl text-[#4A192F]">
                  Customer information
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Users size={16} className="shrink-0 text-[#B98583]" />

                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-[#38232D]/55">
                        Customer
                      </p>

                      <p className="mt-1 text-xs text-[#38232D]">
                        {getCustomerName(selectedOrder)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail size={16} className="shrink-0 text-[#B98583]" />

                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-[#38232D]/55">
                        Email
                      </p>

                      <p className="mt-1 break-all text-xs text-[#38232D]">
                        {getCustomerEmail(selectedOrder)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone size={16} className="shrink-0 text-[#B98583]" />

                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-[#38232D]/55">
                        Phone
                      </p>

                      <p className="mt-1 text-xs text-[#38232D]">
                        {getCustomerPhone(selectedOrder)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#B98583]" />

                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-[#38232D]/55">
                        Delivery address
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#38232D]">
                        {getDeliveryAddress(selectedOrder)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Products */}
              <div className="mt-8 border-t border-[#F0EAE7] pt-6">
                <h3 className="font-display text-xl text-[#4A192F]">
                  Order items
                </h3>

                <div className="mt-4 space-y-4">
                  {(selectedOrder.items || []).map((item, index) => (
                    <div
                      key={`${item._id || item.product || item.name}-${index}`}
                      className="flex items-start justify-between gap-4 border-b border-[#F0EAE7] pb-4"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#38232D]">
                          {item.name || 'Product'}
                        </p>

                        {getSelectedOption(item.selectedOption) && (
                          <p className="mt-1 text-[10px] text-[#38232D]/60">
                            {getSelectedOption(item.selectedOption)}
                          </p>
                        )}

                        <p className="mt-1 text-[10px] text-[#38232D]/60">
                          Qty {item.quantity}
                        </p>
                      </div>

                      <p className="shrink-0 text-xs font-semibold text-[#4A192F]">
                        {formatPrice(
                          (Number(item.price) || 0) *
                          (Number(item.quantity) || 0)
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex justify-between text-xs text-[#38232D]/65">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-xs text-[#38232D]/65">
                    <span>Delivery</span>
                    <span>{formatPrice(selectedOrder.shippingFee)}</span>
                  </div>

                  {(Number(selectedOrder.discount) || 0) > 0 && (
                    <div className="flex justify-between text-xs text-[#356342]">
                      <span>Discount</span>
                      <span>-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-[#F0EAE7] pt-4">
                    <span className="text-sm font-semibold text-[#38232D]">
                      Total
                    </span>

                    <span className="font-display text-2xl text-[#4A192F]">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div className="mt-7 flex items-center gap-3 bg-[#F8F6F3] p-4">
                <CreditCard size={18} className="shrink-0 text-[#B98583]" />

                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/55">
                    Payment method
                  </p>

                  <p className="mt-1 text-xs font-medium text-[#38232D]">
                    {getPaymentMethod(selectedOrder.paymentMethod)}
                  </p>
                </div>
              </div>

              {/* Update order status */}
              <div className="mt-8 border-t border-[#F0EAE7] pt-6">
                <h3 className="font-display text-xl text-[#4A192F]">
                  Update order
                </h3>

                <p className="mt-2 text-xs leading-5 text-[#38232D]/65">
                  Changing the order status saves it to the database and attempts
                  to notify the customer by email.
                </p>

                <label
                  htmlFor="order-status"
                  className="mt-5 block text-[10px] font-semibold uppercase tracking-wider text-[#38232D]/70"
                >
                  Order status
                </label>

                <select
                  id="order-status"
                  value={selectedOrder.orderStatus}
                  disabled={updatingOrder}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  className="mt-2 w-full border border-[#EAE1DE] bg-white px-4 py-3 text-xs text-[#38232D] outline-none focus:border-[#B98583] disabled:cursor-not-allowed disabled:bg-[#F8F6F3]"
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>

                {updatingOrder && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-[#4A192F]">
                    <RefreshCw size={14} className="animate-spin" />
                    Updating order...
                  </p>
                )}

                {successMessage && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-[#356342]">
                    <CheckCircle2 size={14} />
                    {successMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  disabled={updatingOrder}
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-[#4A192F] py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check size={15} />
                  Close order details
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AdminOrders
