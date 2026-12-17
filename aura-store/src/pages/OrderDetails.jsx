
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  CreditCard,
  Truck,
  Headphones,
  ShoppingBag,
  FileText,
  Sparkles,
} from 'lucide-react'

const order = {
  id: 'AURA-20261204',
  date: '04 December 2026',
  status: 'Processing',
  paymentMethod: 'EFT / Bank Transfer',
  paymentStatus: 'Awaiting Payment Confirmation',
  deliveryMethod: 'Standard Delivery',
  estimatedDelivery: 'To be confirmed',
  address: {
    name: 'AURA Customer',
    street: '123 Example Street',
    suburb: 'Sandton',
    city: 'Johannesburg',
    province: 'Gauteng',
    postalCode: '2196',
    country: 'South Africa',
  },
  items: [
    {
      id: 1,
      name: 'Body Wave HD Lace Wig',
      option: '24 Inch · Natural Black',
      quantity: 1,
      price: 1850,
      image:
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&q=85',
    },
    {
      id: 2,
      name: 'Signature Eau de Parfum',
      option: '100ml · Floral',
      quantity: 1,
      price: 950,
      image:
        'https://images.unsplash.com/photo-1541643600914-78b084683601?w=700&q=85',
    },
  ],
  subtotal: 2800,
  delivery: 100,
  total: 2900,
}

const orderSteps = [
  {
    title: 'Order Placed',
    description: 'Your order has been received.',
    date: '04 December 2026',
    icon: ShoppingBag,
  },
  {
    title: 'Payment Confirmation',
    description: 'Your payment is being verified.',
    date: 'Awaiting confirmation',
    icon: CreditCard,
  },
  {
    title: 'Preparing Your Order',
    description: 'Your items are being prepared.',
    date: 'Pending',
    icon: Package,
  },
  {
    title: 'Out for Delivery',
    description: 'Your package is on its way.',
    date: 'Pending',
    icon: Truck,
  },
  {
    title: 'Delivered',
    description: 'Your order has arrived.',
    date: 'Pending',
    icon: CheckCircle2,
  },
]

function OrderDetails() {
  const { id } = useParams()

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      maximumFractionDigits: 2,
    }).format(amount)

  return (
    <main className="min-h-screen bg-[#F8EDE8]">

      {/* Hero */}
      <section className="bg-[#4A192F] px-5 py-14 text-white md:px-10 md:py-20">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/account"
            className="mb-10 inline-flex items-center gap-2 text-xs text-white/65 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Back to My Account
          </Link>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#D8A9A8]">
                Your AURA Purchase
              </p>

              <h1 className="font-display text-5xl sm:text-6xl">
                Order Details
              </h1>

              <p className="mt-4 text-sm text-white/60">
                Order reference: {id || order.id}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start border border-white/20 px-5 py-3 md:self-auto">
              <span className="h-2 w-2 rounded-full bg-[#D8A9A8]" />
              <span className="text-[10px] uppercase tracking-[0.2em]">
                {order.status}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-7xl">

          {/* Order summary heading */}
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#B98583]">
                Order Overview
              </p>

              <h2 className="mt-2 font-display text-3xl text-[#4A192F]">
                Your purchase at a glance.
              </h2>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#9A858D]">
                Order Date
              </p>
              <p className="mt-2 text-sm text-[#4A192F]">{order.date}</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_350px]">

            {/* Left column */}
            <div className="min-w-0 space-y-8">

              {/* Progress */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="border border-[#E8D4D2] bg-white/60 p-6 sm:p-8"
              >
                <div className="mb-8">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                    Order Journey
                  </p>

                  <h3 className="mt-2 font-display text-2xl text-[#4A192F]">
                    Track your order
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#9A858D]">
                    Follow each stage as your order makes its way to you.
                  </p>
                </div>

                <div className="space-y-0">
                  {orderSteps.map((step, index) => {
                    const Icon = step.icon
                    const completed = index === 0
                    const current = index === 1

                    return (
                      <div key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
                        {index !== orderSteps.length - 1 && (
                          <div
                            className={`absolute left-[17px] top-9 h-full w-px ${
                              completed ? 'bg-[#B98583]' : 'bg-[#E8D4D2]'
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? 'bg-[#4A192F] text-white'
                              : current
                                ? 'border-2 border-[#B98583] bg-[#F6E4E3] text-[#4A192F]'
                                : 'border border-[#E8D4D2] bg-white text-[#BDAEB3]'
                          }`}
                        >
                          {completed ? <Check size={16} /> : <Icon size={16} />}
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div>
                            <p
                              className={`text-sm font-medium ${
                                completed || current ? 'text-[#4A192F]' : 'text-[#9A858D]'
                              }`}
                            >
                              {step.title}
                            </p>

                            <p className="mt-1 text-xs text-[#9A858D]">
                              {step.description}
                            </p>
                          </div>

                          <span className="text-[10px] text-[#B98583]">
                            {step.date}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>

              {/* Items */}
              <div className="border border-[#E8D4D2] bg-white/60">
                <div className="border-b border-[#E8D4D2] px-6 py-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                    Your Selection
                  </p>

                  <h3 className="mt-1 font-display text-2xl text-[#4A192F]">
                    Items in this order
                  </h3>
                </div>

                <div className="divide-y divide-[#E8D4D2]">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 p-5 sm:gap-6 sm:p-6"
                    >
                      <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#F6E4E3] sm:h-28 sm:w-24">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <h4 className="font-display text-xl text-[#4A192F] sm:text-2xl">
                          {item.name}
                        </h4>

                        <p className="mt-1 text-xs text-[#9A858D]">
                          {item.option}
                        </p>

                        <p className="mt-2 text-xs text-[#806C75]">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center">
                        <p className="text-sm font-medium text-[#4A192F]">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery address */}
              <div className="border border-[#E8D4D2] bg-white/60 p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-[#F6E4E3] text-[#4A192F]">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                      Shipping Information
                    </p>

                    <h3 className="mt-1 font-display text-2xl text-[#4A192F]">
                      Delivery Address
                    </h3>
                  </div>
                </div>

                <div className="border-l-2 border-[#D8A9A8] pl-5">
                  <p className="text-sm font-semibold text-[#4A192F]">
                    {order.address.name}
                  </p>

                  <p className="mt-2 text-sm leading-7 text-[#806C75]">
                    {order.address.street}<br />
                    {order.address.suburb}<br />
                    {order.address.city}, {order.address.province}<br />
                    {order.address.postalCode}<br />
                    {order.address.country}
                  </p>
                </div>
              </div>
            </div>

            {/* Right column */}
            <aside className="space-y-6">

              {/* Order total */}
              <div className="border border-[#E8D4D2] bg-white/60 p-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                  Payment Summary
                </p>

                <h3 className="mt-2 font-display text-2xl text-[#4A192F]">
                  Order Total
                </h3>

                <div className="mt-7 space-y-4 border-b border-[#E8D4D2] pb-6">
                  <div className="flex justify-between text-xs text-[#806C75]">
                    <span>Subtotal</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-xs text-[#806C75]">
                    <span>Delivery</span>
                    <span>{formatCurrency(order.delivery)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6">
                  <span className="text-xs font-semibold text-[#4A192F]">
                    Total
                  </span>

                  <span className="font-display text-3xl text-[#4A192F]">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>

              {/* Payment */}
              <div className="border border-[#E8D4D2] bg-white/60 p-6">
                <div className="mb-5 flex items-center gap-3">
                  <CreditCard size={19} className="text-[#B98583]" />

                  <h3 className="font-display text-2xl text-[#4A192F]">
                    Payment Details
                  </h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-[0.15em] text-[#9A858D]">
                      Payment Method
                    </p>
                    <p className="text-xs text-[#4A192F]">
                      {order.paymentMethod}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-[0.15em] text-[#9A858D]">
                      Payment Status
                    </p>
                    <span className="inline-flex items-center gap-2 text-xs text-[#B98583]">
                      <Clock3 size={14} />
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery */}
              <div className="border border-[#E8D4D2] bg-white/60 p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Truck size={19} className="text-[#B98583]" />

                  <h3 className="font-display text-2xl text-[#4A192F]">
                    Delivery
                  </h3>
                </div>

                <p className="text-xs text-[#9A858D]">
                  {order.deliveryMethod}
                </p>

                <p className="mt-2 text-sm font-medium text-[#4A192F]">
                  {order.estimatedDelivery}
                </p>
              </div>

              {/* Help */}
              <div className="bg-[#F6E4E3] p-6">
                <div className="flex items-center gap-3">
                  <Headphones size={20} className="text-[#4A192F]" />

                  <h3 className="font-display text-2xl text-[#4A192F]">
                    Need assistance?
                  </h3>
                </div>

                <p className="mt-3 text-xs leading-6 text-[#806C75]">
                  Have a question about your order? Our team will be happy
                  to help.
                </p>

                <Link
                  to="/contact"
                  className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4A192F] transition hover:text-[#B98583]"
                >
                  Contact AURA
                  <ArrowRight size={14} />
                </Link>
              </div>

            </aside>
          </div>

          {/* Bottom links */}
          <div className="mt-10 flex flex-col justify-between gap-5 border-t border-[#E8D4D2] pt-8 sm:flex-row sm:items-center">
            <Link
              to="/account"
              className="inline-flex items-center gap-2 text-xs text-[#806C75] transition hover:text-[#4A192F]"
            >
              <ArrowLeft size={15} />
              Return to My Account
            </Link>

            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#321020]"
            >
              Continue Shopping
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

        </div>
      </section>
    </main>
  )
}

export default OrderDetails
