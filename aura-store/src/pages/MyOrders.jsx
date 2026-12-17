
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Package,
  Search,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  Truck,
  SlidersHorizontal,
  Sparkles,
  CalendarDays,
  ChevronRight,
} from 'lucide-react'

const orders = [
  {
    id: 'AURA-20261204',
    date: '04 December 2026',
    status: 'Processing',
    items: [
      {
        name: 'Body Wave HD Lace Wig',
        option: '24 Inch · Natural Black',
        quantity: 1,
        price: 1850,
        image:
          'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&q=85',
      },
      {
        name: 'Signature Eau de Parfum',
        option: '100ml · Floral',
        quantity: 1,
        price: 950,
        image:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=85',
      },
    ],
    total: 2900,
  },
  {
    id: 'AURA-20261126',
    date: '26 November 2026',
    status: 'Delivered',
    items: [
      {
        name: 'Luxury Straight Hair',
        option: '20 Inch · Natural Black',
        quantity: 1,
        price: 1450,
        image:
          'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=500&q=85',
      },
    ],
    total: 1550,
  },
  {
    id: 'AURA-20261112',
    date: '12 November 2026',
    status: 'Shipped',
    items: [
      {
        name: 'Velvet Rose Perfume',
        option: '75ml · Oriental',
        quantity: 1,
        price: 1100,
        image:
          'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=85',
      },
    ],
    total: 1200,
  },
]

const filters = ['All Orders', 'Processing', 'Shipped', 'Delivered']

const statusStyles = {
  Processing: 'bg-[#F8EBD9] text-[#A87536]',
  Shipped: 'bg-[#E8EDF5] text-[#657A9B]',
  Delivered: 'bg-[#E9EFE4] text-[#71835D]',
}

function MyOrders() {
  const [activeFilter, setActiveFilter] = useState('All Orders')
  const [search, setSearch] = useState('')

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      maximumFractionDigits: 0,
    }).format(amount)

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === 'All Orders' || order.status === activeFilter

      const searchTerm = search.toLowerCase().trim()

      const matchesSearch =
        !searchTerm ||
        order.id.toLowerCase().includes(searchTerm) ||
        order.items.some((item) =>
          item.name.toLowerCase().includes(searchTerm)
        )

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, search])

  const statistics = [
    {
      label: 'Total Orders',
      value: orders.length.toString().padStart(2, '0'),
      icon: ShoppingBag,
    },
    {
      label: 'Processing',
      value: orders.filter((order) => order.status === 'Processing').length
        .toString()
        .padStart(2, '0'),
      icon: Clock3,
    },
    {
      label: 'Delivered',
      value: orders.filter((order) => order.status === 'Delivered').length
        .toString()
        .padStart(2, '0'),
      icon: CheckCircle2,
    },
  ]

  return (
    <main className="min-h-screen bg-[#F8EDE8]">

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#4A192F] px-5 py-16 text-white md:px-10 md:py-24">
        <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            to="/account"
            className="mb-10 inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-white"
          >
            <ArrowRight size={14} className="rotate-180" />
            Back to My Account
          </Link>

          <p className="mb-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-[#D8A9A8]">
            <Sparkles size={14} />
            Your AURA Purchases
          </p>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl">
            My Orders
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-white/65">
            Every purchase tells a little story. Keep track of your orders,
            check their progress and revisit your favourite finds.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-7xl">

          {/* Heading */}
          <div className="mb-9">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#B98583]">
              Order History
            </p>

            <h2 className="mt-2 font-display text-3xl text-[#4A192F] sm:text-4xl">
              Your shopping journey.
            </h2>

            <p className="mt-2 text-sm text-[#806C75]">
              View and manage all your AURA purchases in one place.
            </p>
          </div>

          {/* Statistics */}
          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statistics.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.label}
                  className="border border-[#E8D4D2] bg-white/60 p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A858D]">
                      {stat.label}
                    </p>

                    <Icon size={18} className="text-[#B98583]" />
                  </div>

                  <p className="font-display text-4xl text-[#4A192F]">
                    {stat.value}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Search and filters */}
          <div className="mb-8 border border-[#E8D4D2] bg-white/60 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search orders or products..."
                  className="w-full border border-[#E8D4D2] bg-[#F8EDE8] py-3.5 pl-11 pr-4 text-xs outline-none transition focus:border-[#4A192F]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal size={16} className="mr-1 text-[#B98583]" />

                {filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.12em] transition ${
                      activeFilter === filter
                        ? 'bg-[#4A192F] text-white'
                        : 'border border-[#E8D4D2] text-[#806C75] hover:border-[#4A192F] hover:text-[#4A192F]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Order list */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl text-[#4A192F]">
                {activeFilter === 'All Orders' ? 'All Purchases' : activeFilter}
              </h3>

              <p className="text-xs text-[#9A858D]">
                {filteredOrders.length} orders found
              </p>
            </div>

            {filteredOrders.length > 0 ? (
              filteredOrders.map((order, index) => (
                <motion.article
                  key={order.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="border border-[#E8D4D2] bg-white/60"
                >
                  {/* Order header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-[#E8D4D2] p-5 sm:flex-row sm:items-center sm:px-7">
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
                      <div>
                        <p className="mb-1 text-[9px] uppercase tracking-[0.17em] text-[#9A858D]">
                          Order Number
                        </p>

                        <p className="text-xs font-semibold text-[#4A192F]">
                          {order.id}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 flex items-center gap-1 text-[9px] uppercase tracking-[0.17em] text-[#9A858D]">
                          <CalendarDays size={11} />
                          Order Date
                        </p>

                        <p className="text-xs text-[#4A192F]">
                          {order.date}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-2 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] ${statusStyles[order.status]}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {order.status}
                    </span>
                  </div>

                  {/* Products */}
                  <div className="divide-y divide-[#E8D4D2] px-5 sm:px-7">
                    {order.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center gap-4 py-5"
                      >
                        <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#F6E4E3] sm:h-24 sm:w-20">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="font-display text-xl text-[#4A192F] sm:text-2xl">
                            {item.name}
                          </h4>

                          <p className="mt-1 text-[10px] text-[#9A858D]">
                            {item.option}
                          </p>

                          <p className="mt-2 text-xs text-[#806C75]">
                            Qty: {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-xs font-medium text-[#4A192F]">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Order footer */}
                  <div className="flex flex-col justify-between gap-5 border-t border-[#E8D4D2] bg-[#F6E4E3]/40 p-5 sm:flex-row sm:items-center sm:px-7">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.17em] text-[#9A858D]">
                        Order Total
                      </p>

                      <p className="mt-1 font-display text-3xl text-[#4A192F]">
                        {formatCurrency(order.total)}
                      </p>
                    </div>

                    <Link
                      to={`/order/${order.id}`}
                      className="group inline-flex items-center justify-center gap-3 border border-[#4A192F] px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#4A192F] transition hover:bg-[#4A192F] hover:text-white"
                    >
                      View Order Details
                      <ArrowUpRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </motion.article>
              ))
            ) : (
              <div className="border border-[#E8D4D2] bg-white/60 px-6 py-16 text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                  <Package size={27} strokeWidth={1.5} />
                </div>

                <h3 className="font-display text-3xl text-[#4A192F]">
                  No orders found.
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#9A858D]">
                  We couldn't find any orders matching your search.
                  Try another search or explore our collection.
                </p>

                <button
                  onClick={() => {
                    setSearch('')
                    setActiveFilter('All Orders')
                  }}
                  className="mt-6 text-xs font-semibold text-[#4A192F] underline underline-offset-4"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Bottom shopping banner */}
          <div className="relative mt-12 overflow-hidden bg-[#4A192F] p-8 text-white sm:p-12">
            <div className="relative z-10 max-w-lg">
              <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#D8A9A8]">
                AURA Beauty
              </p>

              <h3 className="font-display text-3xl sm:text-4xl">
                Something beautiful is waiting for you.
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/65">
                Discover more of our hair and fragrance collection and
                find your next favourite.
              </p>

              <Link
                to="/shop"
                className="group mt-7 inline-flex items-center gap-3 bg-[#F8EDE8] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A192F] transition hover:bg-[#D8A9A8]"
              >
                Explore AURA
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>

            <Sparkles
              size={140}
              strokeWidth={0.5}
              className="absolute -bottom-10 -right-5 text-white/10"
            />
          </div>

          {/* Back to account */}
          <div className="mt-9 border-t border-[#E8D4D2] pt-7">
            <Link
              to="/account"
              className="inline-flex items-center gap-2 text-xs text-[#806C75] transition hover:text-[#4A192F]"
            >
              <ArrowRight size={14} className="rotate-180" />
              Back to My Account
            </Link>
          </div>

        </div>
      </section>
    </main>
  )
}

export default MyOrders
