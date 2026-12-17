
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Eye,
  Home,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  RefreshCw,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const formatPrice = (amount = 0) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)

const formatDate = (date) => {
  if (!date) return '—'

  return new Date(date).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatStatus = (status = '') =>
  status.charAt(0).toUpperCase() + status.slice(1)

const statusStyles = {
  pending: 'bg-[#F8EBD9] text-[#8A642D]',
  confirmed: 'bg-[#E9EEF8] text-[#617CA9]',
  processing: 'bg-[#F6E4E3] text-[#8E5265]',
  shipped: 'bg-[#E9EEF8] text-[#617CA9]',
  delivered: 'bg-[#EDF5EF] text-[#477653]',
  cancelled: 'bg-[#FCE8E6] text-[#A34E48]',
}

const AdminDashboard = () => {
  const [period, setPeriod] = useState('7')
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const token =
          localStorage.getItem('aura-token') ||
          sessionStorage.getItem('aura-token')

        if (!token) {
          throw new Error(
            'Your administrator session has expired. Please log in again.'
          )
        }

        const response = await fetch(
          `${API_URL}/admin/dashboard?period=${period}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            signal: controller.signal,
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load dashboard data.')
        }

        setDashboard(data)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message || 'Something went wrong while loading the dashboard.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => controller.abort()
  }, [period, refreshKey])

  const statistics = dashboard?.statistics || {}
  const salesData = dashboard?.salesData || []
  const orderOverview = dashboard?.orderOverview || {}
  const recentOrders = dashboard?.recentOrders || []
  const bestSellers = dashboard?.bestSellers || []

  const totalPeriodSales = salesData.reduce(
    (sum, item) => sum + (Number(item.value) || 0),
    0
  )

  const maxSales = Math.max(
    1,
    ...salesData.map((item) => Number(item.value) || 0)
  )

  const stats = [
    {
      label: 'Total revenue',
      value: formatPrice(statistics.totalRevenue),
      description: 'Value of non-cancelled orders',
      icon: Wallet,
    },
    {
      label: 'Total orders',
      value: statistics.totalOrders ?? 0,
      description: 'Non-cancelled orders',
      icon: ShoppingBag,
    },
    {
      label: 'Customers',
      value: statistics.totalCustomers ?? 0,
      description: 'Registered customers',
      icon: Users,
    },
    {
      label: 'Average order value',
      value: formatPrice(statistics.averageOrderValue),
      description: 'Average per non-cancelled order',
      icon: DollarSign,
    },
  ]

  const orderStatuses = [
    {
      label: 'Pending orders',
      key: 'pending',
      icon: Clock3,
      color: 'bg-[#F8EBD9] text-[#8A642D]',
      bar: 'bg-[#C49A61]',
    },
    {
      label: 'Confirmed',
      key: 'confirmed',
      icon: CheckCircle2,
      color: 'bg-[#E9EEF8] text-[#617CA9]',
      bar: 'bg-[#8095BB]',
    },
    {
      label: 'Processing',
      key: 'processing',
      icon: Package,
      color: 'bg-[#F6E4E3] text-[#8E5265]',
      bar: 'bg-[#B98583]',
    },
    {
      label: 'Shipped',
      key: 'shipped',
      icon: TrendingUp,
      color: 'bg-[#E9EEF8] text-[#617CA9]',
      bar: 'bg-[#8095BB]',
    },
    {
      label: 'Delivered',
      key: 'delivered',
      icon: CheckCircle2,
      color: 'bg-[#EDF5EF] text-[#477653]',
      bar: 'bg-[#7A9B80]',
    },
    {
      label: 'Cancelled',
      key: 'cancelled',
      icon: Package,
      color: 'bg-[#FCE8E6] text-[#A34E48]',
      bar: 'bg-[#C77C75]',
    },
  ]

  const largestStatusCount = Math.max(
    1,
    ...orderStatuses.map((item) => orderOverview[item.key] || 0)
  )

  const currentHour = new Date().getHours()

  const greeting =
    currentHour < 12
      ? 'Good morning.'
      : currentHour < 18
        ? 'Good afternoon.'
        : 'Good evening.'

  const currentDate = new Date().toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F6F3] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#EAE1DE] border-t-[#4A192F]" />
          <p className="mt-5 text-xs tracking-wider text-[#38232D]/60">
            Loading your AURA dashboard...
          </p>
        </div>
      </div>
    )
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F6F3] px-4">
        <div className="w-full max-w-md border border-[#EAE1DE] bg-white p-8 text-center">
          <Package size={30} className="mx-auto text-[#B98583]" />

          <h2 className="mt-4 font-display text-2xl text-[#4A192F]">
            Dashboard unavailable
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#38232D]/65">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="mt-6 inline-flex items-center justify-center gap-2 bg-[#4A192F] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#321020] focus:outline-none focus:ring-2 focus:ring-[#B98583] focus:ring-offset-2"
          >
            <RefreshCw size={14} />
            Try again
          </button>

          <Link
            to="/"
            className="mt-4 block text-xs font-semibold text-[#4A192F] underline underline-offset-4 hover:text-[#B98583]"
          >
            Return to AURA store
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F6F3] px-4 py-8 text-[#38232D] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px]">

        {/* Welcome heading and navigation */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98583]">
              AURA / Administration
            </p>

            <h1 className="mt-3 font-display text-4xl text-[#4A192F] md:text-5xl">
              {greeting}
            </h1>

            <p className="mt-2 text-sm text-[#38232D]/55">
              Welcome back
              {dashboard?.admin?.firstName
                ? `, ${dashboard.admin.firstName}`
                : ''}
              . Here's what's happening with your store.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 border border-[#EAE1DE] bg-white px-4 py-3">
              <CalendarDays size={16} className="text-[#B98583]" />

              <span className="text-xs text-[#38232D]/65">
                {currentDate}
              </span>
            </div>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-[#4A192F] bg-[#4A192F] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#321020] focus:outline-none focus:ring-2 focus:ring-[#B98583] focus:ring-offset-2"
            >
              <Home size={16} />
              View live store
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Welcome banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mt-9 overflow-hidden bg-[#4A192F] px-7 py-8 text-white md:px-10 md:py-10"
        >
          <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-16 h-56 w-56 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-2 text-[#D8A9A8]">
              <Sparkles size={15} />

              <span className="text-[9px] font-semibold uppercase tracking-[0.25em]">
                Your store at a glance
              </span>
            </div>

            <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">
              Every order tells a story.
              <br />
              Let's make it beautiful.
            </h2>

            <p className="mt-3 max-w-md text-xs leading-6 text-white/80">
              Keep track of your customers, manage your collections and grow
              the AURA experience.
            </p>

            <Link
              to="/admin/orders"
              className="mt-6 inline-flex items-center gap-3 border border-white/60 bg-white px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4A192F] transition hover:bg-[#F6E4E3] focus:outline-none focus:ring-2 focus:ring-[#D8A9A8] focus:ring-offset-2 focus:ring-offset-[#4A192F]"
            >
              Manage orders
              <ArrowRight size={14} />
            </Link>
          </div>
        </motion.div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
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
                  <p className="text-xs text-[#38232D]/65">
                    {stat.label}
                  </p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                    <Icon size={17} strokeWidth={1.6} />
                  </div>
                </div>

                <p className="mt-5 font-display text-3xl text-[#4A192F]">
                  {stat.value}
                </p>

                <p className="mt-3 text-[10px] text-[#38232D]/60">
                  {stat.description}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* Sales chart and order overview */}
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">

          {/* Sales chart */}
          <div className="border border-[#EAE1DE] bg-white p-6 md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98583]">
                  Sales overview
                </p>

                <h2 className="mt-2 font-display text-3xl text-[#4A192F]">
                  {formatPrice(totalPeriodSales)}
                </h2>

                <p className="mt-1 text-xs text-[#38232D]/60">
                  Order value across the selected period
                </p>
              </div>

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="border border-[#EAE1DE] bg-white px-3 py-2 text-[10px] text-[#38232D] outline-none focus:border-[#B98583] focus:ring-1 focus:ring-[#B98583]"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </div>

            <div className="mt-9 flex h-48 items-end gap-3 sm:gap-5">
              {salesData.map((item, index) => (
                <div
                  key={`${item.day}-${index}`}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                >
                  <div className="flex h-full w-full items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{
                        height: `${((Number(item.value) || 0) / maxSales) * 100}%`,
                      }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.07,
                      }}
                      className={`group relative w-full ${
                        index === salesData.length - 1
                          ? 'bg-[#4A192F]'
                          : 'bg-[#D8A9A8]/65'
                      } transition-colors hover:bg-[#4A192F]`}
                    >
                      <div className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-[#321020] px-2 py-1 text-[9px] text-white group-hover:block">
                        {formatPrice(item.value)}
                      </div>
                    </motion.div>
                  </div>

                  <span className="text-[9px] text-[#38232D]/60">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

            {!salesData.length && (
              <p className="py-16 text-center text-xs text-[#38232D]/60">
                No sales recorded during this period.
              </p>
            )}

            <div className="mt-6 flex items-center gap-2 border-t border-[#F0EAE7] pt-5">
              <span className="h-2 w-2 rounded-full bg-[#4A192F]" />

              <span className="text-[10px] text-[#38232D]/60">
                Sales across the selected period
              </span>
            </div>
          </div>

          {/* Order overview */}
          <div className="border border-[#EAE1DE] bg-white p-6 md:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98583]">
                  Order overview
                </p>

                <h2 className="mt-2 font-display text-3xl text-[#4A192F]">
                  Order activity
                </h2>
              </div>

              <ShoppingBag size={21} className="text-[#B98583]" />
            </div>

            <div className="mt-7 space-y-5">
              {orderStatuses.map((item) => {
                const Icon = item.icon
                const count = orderOverview[item.key] || 0

                return (
                  <div key={item.key}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${item.color}`}
                        >
                          <Icon size={15} />
                        </div>

                        <span className="text-xs text-[#38232D]/75">
                          {item.label}
                        </span>
                      </div>

                      <span className="font-display text-xl text-[#4A192F]">
                        {count}
                      </span>
                    </div>

                    <div className="mt-3 h-1.5 overflow-hidden bg-[#F2ECE9]">
                      <div
                        className={`h-full ${item.bar} transition-all duration-500`}
                        style={{
                          width: `${(count / largestStatusCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="mt-8 border border-[#EAE1DE] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EAE7] px-6 py-5 md:px-7">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98583]">
                Latest activity
              </p>

              <h2 className="mt-2 font-display text-2xl text-[#4A192F]">
                Recent orders
              </h2>
            </div>

            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#4A192F] transition hover:text-[#B98583]"
            >
              View all orders
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#FBF8F6]">
                <tr className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#38232D]/60">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">View</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAE7]">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-[#FBF8F6]"
                    >
                      <td className="px-6 py-5 text-xs font-medium text-[#4A192F]">
                        {order.orderNumber || order.id}
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]/75">
                        {order.customer}
                      </td>

                      <td className="max-w-[200px] px-5 py-5 text-xs text-[#38232D]/70">
                        <span className="line-clamp-2">
                          {order.product}
                        </span>
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]/65">
                        {formatDate(order.date)}
                      </td>

                      <td className="px-5 py-5 text-xs font-semibold text-[#4A192F]">
                        {formatPrice(order.amount)}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${
                            statusStyles[order.status] ||
                            'bg-[#F2ECE9] text-[#38232D]'
                          }`}
                        >
                          {formatStatus(order.status)}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <Link
                          to="/admin/orders"
                          aria-label={`View order ${order.orderNumber || order.id} in order management`}
                          title="Open order management"
                          className="inline-flex items-center justify-center rounded border border-[#EAE1DE] bg-white p-2 text-[#4A192F] transition hover:border-[#4A192F] hover:bg-[#4A192F] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#B98583]"
                        >
                          <Eye size={16} />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-12 text-center text-xs text-[#38232D]/60"
                    >
                      No orders have been placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Best sellers and quick actions */}
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="border border-[#EAE1DE] bg-white p-6 md:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98583]">
                  Product performance
                </p>

                <h2 className="mt-2 font-display text-2xl text-[#4A192F]">
                  Best-selling products
                </h2>
              </div>

              <Link
                to="/admin/products"
                className="text-[10px] font-semibold uppercase tracking-wider text-[#4A192F] transition hover:text-[#B98583]"
              >
                View products
              </Link>
            </div>

            <div className="mt-6 space-y-5">
              {bestSellers.length > 0 ? (
                bestSellers.map((product, index) => (
                  <div
                    key={`${product.name}-${index}`}
                    className="flex items-center gap-4 border-b border-[#F0EAE7] pb-5 last:border-0 last:pb-0"
                  >
                    <span className="font-display text-xl text-[#B98583]">
                      0{index + 1}
                    </span>

                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-14 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center bg-[#F6E4E3] text-[#4A192F]">
                        <Package size={22} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#38232D]">
                        {product.name}
                      </p>

                      <p className="mt-1 text-[10px] text-[#38232D]/60">
                        {product.category || 'Product'} · {product.sold} sold
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#4A192F]">
                        {formatPrice(product.revenue)}
                      </p>

                      <p className="mt-1 text-[9px] text-[#38232D]/55">
                        Revenue
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-10 text-center text-xs text-[#38232D]/60">
                  Product sales will appear here once customers place orders.
                </p>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-[#321020] p-6 text-white md:p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D8A9A8]">
              Store management
            </p>

            <h2 className="mt-3 font-display text-3xl text-white">
              Quick actions
            </h2>

            <p className="mt-2 text-xs leading-6 text-white/80">
              Everything you need to keep your store running smoothly.
            </p>

            <div className="mt-7 space-y-3">
              {[
                {
                  label: 'Add a new product',
                  description: 'Expand your collection',
                  href: '/admin/products',
                  icon: Package,
                },
                {
                  label: 'Manage orders',
                  description: 'Review customer purchases',
                  href: '/admin/orders',
                  icon: ShoppingBag,
                },
                {
                  label: 'View customers',
                  description: 'Explore your customer base',
                  href: '/admin/customers',
                  icon: Users,
                },
                {
                  label: 'Manage inventory',
                  description: 'Monitor available stock',
                  href: '/admin/inventory',
                  icon: Package,
                },
                {
                  label: 'Store settings',
                  description: 'Manage administration settings',
                  href: '/admin/settings',
                  icon: Sparkles,
                },
              ].map((action) => {
                const Icon = action.icon

                return (
                  <Link
                    key={action.label}
                    to={action.href}
                    className="flex items-center justify-between border border-white/40 bg-white/5 p-4 text-white transition hover:border-[#D8A9A8] hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#D8A9A8]"
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={18} className="shrink-0 text-[#D8A9A8]" />

                      <div>
                        <p className="text-xs font-semibold text-white">
                          {action.label}
                        </p>

                        <p className="mt-1 text-[9px] text-white/80">
                          {action.description}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-[#D8A9A8]"
                    />
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {error && dashboard && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#EAE1DE] bg-white p-4">
            <p className="text-xs text-[#A34E48]">
              Dashboard refresh warning: {error}
            </p>

            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              className="inline-flex items-center gap-2 bg-[#4A192F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#321020]"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-[9px] uppercase tracking-[0.2em] text-[#38232D]/50">
          AURA Administration · Luxury in every detail
        </p>
      </div>
    </div>
  )
}

export default AdminDashboard
