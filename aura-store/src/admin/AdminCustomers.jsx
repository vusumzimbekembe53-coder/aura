
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Mail,
  Search,
  SlidersHorizontal,
  Users,
  UserCheck,
  UserPlus,
  X,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const formatPrice = (amount = 0) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)

const formatDate = (date) => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All customers')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const pageSize = 6

  // GET REAL CUSTOMERS FROM THE BACKEND
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('aura-token') ||
        sessionStorage.getItem('aura-token')

      if (!token) {
        throw new Error('Your admin session has expired. Please log in again.')
      }

      const response = await fetch(
        `${API_URL}/users/admin/customers`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load customer records.'
        )
      }

      if (!data.success || !Array.isArray(data.customers)) {
        throw new Error('The server returned an unexpected customer response.')
      }

      setCustomers(data.customers)
    } catch (err) {
      console.error('Fetch customers error:', err)
      setError(err.message || 'Unable to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers, refreshKey])

  // SEARCH AND FILTER
  const filteredCustomers = useMemo(() => {
    const searchValue = search.trim().toLowerCase()

    return customers.filter((customer) => {
      const matchesSearch =
        !searchValue ||
        customer.name?.toLowerCase().includes(searchValue) ||
        customer.email?.toLowerCase().includes(searchValue) ||
        customer.phone?.toLowerCase().includes(searchValue)

      const matchesFilter =
        filter === 'All customers' ||
        (filter === 'Active' && customer.isActive === true) ||
        (filter === 'Inactive' && customer.isActive === false)

      return matchesSearch && matchesFilter
    })
  }, [customers, search, filter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize)
  )

  const safeCurrentPage = Math.min(currentPage, totalPages)

  const visibleCustomers = filteredCustomers.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  )

  // CUSTOMER STATISTICS
  const totalSpent = customers.reduce(
    (sum, customer) => sum + (Number(customer.spent) || 0),
    0
  )

  const activeCustomers = customers.filter(
    (customer) => customer.isActive === true
  ).length

  const currentDate = new Date()

  const newCustomers = customers.filter((customer) => {
    if (!customer.joined) return false

    const joinedDate = new Date(customer.joined)

    return (
      joinedDate.getMonth() === currentDate.getMonth() &&
      joinedDate.getFullYear() === currentDate.getFullYear()
    )
  }).length

  const handleSearch = (value) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleFilter = (value) => {
    setFilter(value)
    setCurrentPage(1)
  }

  // EXPORT REAL CUSTOMER RECORDS TO CSV
  const exportCustomers = () => {
    if (customers.length === 0) return

    const headers = [
      'Name',
      'Email',
      'Phone',
      'Location',
      'Orders',
      'Total Spent',
      'Joined',
      'Status',
      'Email Verified',
    ]

    const escapeCSV = (value) => {
      const safeValue = String(value ?? '').replace(/"/g, '""')
      return `"${safeValue}"`
    }

    const rows = customers.map((customer) => [
      customer.name,
      customer.email,
      customer.phone,
      customer.location || 'Not provided',
      customer.orders,
      customer.spent,
      formatDate(customer.joined),
      customer.status,
      customer.isEmailVerified ? 'Yes' : 'No',
    ])

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `aura-customers-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#F8F6F3] px-4 py-8 text-[#38232D] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px]">

        {/* PAGE HEADING */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98583]">
              Store management / Customers
            </p>

            <h1 className="mt-3 font-display text-4xl text-[#4A192F] md:text-5xl">
              Customers
            </h1>

            <p className="mt-2 text-sm text-[#38232D]/55">
              Get to know the people behind every AURA order.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCustomers}
            disabled={customers.length === 0 || loading}
            className="inline-flex items-center justify-center gap-2 self-start bg-[#4A192F] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-40 md:self-auto"
          >
            <Download size={15} />
            Export customers
          </button>
        </div>

        {/* STATISTICS */}
        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total customers',
              value: customers.length,
              note: 'Registered customer accounts',
              icon: Users,
            },
            {
              label: 'Active customers',
              value: activeCustomers,
              note: 'Currently active accounts',
              icon: UserCheck,
            },
            {
              label: 'Customer revenue',
              value: formatPrice(totalSpent),
              note: 'Non-cancelled orders',
              icon: ArrowUpRight,
            },
            {
              label: 'New customers',
              value: newCustomers,
              note: 'Joined this month',
              icon: UserPlus,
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
                  <span className="text-xs text-[#38232D]/55">
                    {stat.label}
                  </span>

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                    <Icon size={17} strokeWidth={1.6} />
                  </div>
                </div>

                <p className="mt-5 font-display text-3xl text-[#4A192F]">
                  {loading ? '—' : stat.value}
                </p>

                <p className="mt-1 text-[10px] text-[#38232D]/45">
                  {stat.note}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* CUSTOMER TABLE */}
        <div className="mt-9 border border-[#EAE1DE] bg-white">
          <div className="flex flex-col justify-between gap-5 border-b border-[#F0EAE7] p-5 lg:flex-row lg:items-center lg:px-7">
            <div>
              <h2 className="font-display text-2xl text-[#4A192F]">
                Customer directory
              </h2>
              <p className="mt-1 text-xs text-[#38232D]/50">
                Manage and view your registered customer accounts.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 border border-[#EAE1DE] px-3 py-2.5 sm:w-64">
                <Search size={15} className="shrink-0 text-[#B98583]" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search customers..."
                  className="w-full bg-transparent text-xs text-[#38232D] outline-none placeholder:text-[#38232D]/35"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => handleSearch('')}
                    aria-label="Clear search"
                    className="flex h-6 w-6 items-center justify-center text-[#4A192F] hover:bg-[#F6E4E3]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="relative">
                <select
                  value={filter}
                  onChange={(e) => handleFilter(e.target.value)}
                  className="w-full appearance-none border border-[#EAE1DE] bg-white py-3 pl-4 pr-10 text-xs text-[#38232D] outline-none sm:w-44"
                >
                  <option>All customers</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>

                <SlidersHorizontal
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#B98583]"
                />
              </div>

              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                disabled={loading}
                aria-label="Refresh customers"
                className="flex items-center justify-center gap-2 border border-[#EAE1DE] px-4 py-3 text-xs font-semibold text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:opacity-40"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* ERROR STATE */}
          {error && (
            <div className="m-5 flex flex-col gap-4 border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-red-700"
                />
                <div>
                  <p className="text-sm font-semibold text-red-800">
                    Could not load customers
                  </p>
                  <p className="mt-1 text-xs text-red-700">
                    {error}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                className="bg-[#4A192F] px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#321020]"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#FBF8F6]">
                <tr className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#38232D]/45">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Orders</th>
                  <th className="px-5 py-4">Total spent</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAE7]">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <RefreshCw
                        size={25}
                        className="mx-auto animate-spin text-[#B98583]"
                      />
                      <p className="mt-4 text-xs text-[#38232D]/55">
                        Loading customer records...
                      </p>
                    </td>
                  </tr>
                ) : !error && visibleCustomers.length > 0 ? (
                  visibleCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-[#FBF8F6]"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F6E4E3] font-display text-sm text-[#4A192F]">
                            {customer.initials}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-[#38232D]">
                              {customer.name}
                            </p>
                            <p className="mt-1 text-[10px] text-[#38232D]/45">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]/65">
                        {customer.location || 'Not provided'}
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]">
                        {customer.orders}
                      </td>

                      <td className="px-5 py-5 text-xs font-medium text-[#4A192F]">
                        {formatPrice(customer.spent)}
                      </td>

                      <td className="px-5 py-5 text-xs text-[#38232D]/55">
                        {formatDate(customer.joined)}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[9px] font-semibold ${
                            customer.isActive
                              ? 'bg-[#EDF5EF] text-[#477653]'
                              : 'bg-[#F3F0EE] text-[#8B7770]'
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {customer.status}
                        </span>
                      </td>

                      <td className="px-5 py-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#4A192F] transition hover:text-[#B98583]"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : !error ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <Users
                        size={30}
                        className="mx-auto text-[#D8A9A8]"
                      />
                      <p className="mt-4 font-display text-2xl text-[#4A192F]">
                        No customers found
                      </p>
                      <p className="mt-2 text-xs text-[#38232D]/50">
                        {customers.length === 0
                          ? 'Registered customers will appear here.'
                          : 'Try another search or change your filters.'}
                      </p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col justify-between gap-4 border-t border-[#F0EAE7] px-6 py-5 sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#38232D]/50">
              Showing{' '}
              {filteredCustomers.length === 0
                ? 0
                : (safeCurrentPage - 1) * pageSize + 1}
              {' '}to{' '}
              {Math.min(
                safeCurrentPage * pageSize,
                filteredCustomers.length
              )}
              {' '}of {filteredCustomers.length} customers
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeCurrentPage === 1 || loading}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center border border-[#EAE1DE] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-3 text-xs text-[#38232D]/60">
                Page {safeCurrentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages || loading}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center border border-[#EAE1DE] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#321020]/50 p-4"
          onClick={() => setSelectedCustomer(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#B98583]">
                  Customer profile
                </p>
                <h2 className="mt-2 font-display text-3xl text-[#4A192F]">
                  Customer details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
                className="flex h-9 w-9 items-center justify-center bg-[#F8EDE8] text-[#4A192F] transition hover:bg-[#F6E4E3]"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-7 flex items-center gap-4 border-b border-[#F0EAE7] pb-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F6E4E3] font-display text-2xl text-[#4A192F]">
                {selectedCustomer.initials}
              </div>

              <div>
                <h3 className="font-display text-2xl text-[#4A192F]">
                  {selectedCustomer.name}
                </h3>
                <p className="mt-1 text-xs text-[#38232D]/50">
                  Customer since {formatDate(selectedCustomer.joined)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-[#B98583]" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/40">
                    Email address
                  </p>
                  <p className="mt-1 break-all text-xs text-[#38232D]">
                    {selectedCustomer.email}
                  </p>
                  <p className="mt-1 text-[10px] text-[#38232D]/50">
                    {selectedCustomer.isEmailVerified
                      ? 'Email verified'
                      : 'Email not verified'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <UserPlus size={16} className="text-[#B98583]" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/40">
                    Phone number
                  </p>
                  <p className="mt-1 text-xs text-[#38232D]">
                    {selectedCustomer.phone || 'Not provided'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ArrowUpRight size={16} className="text-[#B98583]" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#38232D]/40">
                    Latest shipping location
                  </p>
                  <p className="mt-1 text-xs text-[#38232D]">
                    {selectedCustomer.location || 'Not provided'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="bg-[#F8EDE8] p-4">
                <p className="text-[9px] uppercase tracking-wider text-[#38232D]/50">
                  Total orders
                </p>
                <p className="mt-2 font-display text-3xl text-[#4A192F]">
                  {selectedCustomer.orders}
                </p>
              </div>

              <div className="bg-[#F8EDE8] p-4">
                <p className="text-[9px] uppercase tracking-wider text-[#38232D]/50">
                  Total spent
                </p>
                <p className="mt-2 font-display text-2xl text-[#4A192F]">
                  {formatPrice(selectedCustomer.spent)}
                </p>
              </div>
            </div>

            <a
              href={`mailto:${selectedCustomer.email}`}
              className="mt-7 flex w-full items-center justify-center gap-2 bg-[#4A192F] py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#321020]"
            >
              <Mail size={15} />
              Email customer
            </a>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminCustomers
