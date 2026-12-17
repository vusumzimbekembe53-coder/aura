
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Package,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react'

const OrderSuccess = () => {
  const order = useMemo(() => {
    try {
      const savedOrders = JSON.parse(
        localStorage.getItem('aura-orders') || '[]'
      )

      return savedOrders.length > 0
        ? savedOrders[savedOrders.length - 1]
        : null
    } catch {
      return null
    }
  }, [])

  const orderNumber = order?.orderNumber || 'AURA-20261213'
  const orderTotal = order?.total ?? 2900
  const paymentMethod = order?.paymentMethod || 'eft'
  const orderItems = order?.items || []

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 2,
    }).format(price)

  return (
    <main className="min-h-screen bg-[#F8EDE8] px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-4xl">

        {/* Confirmation icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#4A192F] text-white shadow-xl shadow-[#4A192F]/15"
        >
          <Check size={34} strokeWidth={1.5} />
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 text-center"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#B98583]">
            A little something beautiful
          </span>

          <h1 className="mt-4 font-display text-5xl font-medium text-[#4A192F] md:text-7xl">
            Thank you for your order.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#38232D]/65">
            Your order has been received. Thank you for choosing AURA.
            We're delighted to be part of your beauty journey.
          </p>
        </motion.div>

        {/* Order reference */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-12 border-y border-[#D8A9A8]/40 py-7 text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#38232D]/50">
            Your order number
          </p>

          <p className="mt-3 font-display text-3xl tracking-wide text-[#4A192F]">
            {orderNumber}
          </p>

          <p className="mt-2 text-xs text-[#38232D]/50">
            Keep this reference for your records.
          </p>
        </motion.div>

        {/* Main confirmation card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10 grid gap-8 rounded-sm bg-white p-6 shadow-sm md:grid-cols-[1.2fr_0.8fr] md:p-10"
        >
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                <Package size={19} />
              </div>

              <div>
                <h2 className="font-display text-2xl text-[#4A192F]">
                  What's next?
                </h2>
                <p className="mt-1 text-xs text-[#38232D]/50">
                  Here's what happens after your order.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-7">
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4A192F] text-white">
                  <CheckCircle2 size={16} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#38232D]">
                    Order received
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-[#38232D]/55">
                    Your order details have been recorded successfully.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8A9A8] text-[#B98583]">
                  <CheckCircle2 size={16} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#38232D]">
                    Order preparation
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-[#38232D]/55">
                    Your items will be prepared once the order is processed.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8A9A8] text-[#B98583]">
                  <Truck size={16} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#38232D]">
                    Delivery
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-[#38232D]/55">
                    You'll receive delivery updates as your order progresses.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-[#F8EDE8] p-6">
            <h3 className="font-display text-2xl text-[#4A192F]">
              Order summary
            </h3>

            <div className="mt-6 space-y-4">
              {orderItems.length > 0 ? (
                orderItems.map((item, index) => (
                  <div
                    key={`${item.id}-${index}`}
                    className="flex justify-between gap-3 border-b border-[#D8A9A8]/30 pb-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#38232D]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[10px] text-[#38232D]/50">
                        Qty: {item.quantity}
                        {item.option ? ` · ${item.option}` : ''}
                      </p>
                    </div>

                    <p className="text-xs font-medium text-[#4A192F]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs leading-6 text-[#38232D]/55">
                  Your order has been received. Your item details will appear
                  here once an order has been placed.
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-[#38232D]/60">
                Payment method
              </span>
              <span className="text-xs font-medium uppercase text-[#4A192F]">
                {paymentMethod === 'eft' ? 'EFT' : 'Cash on delivery'}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#D8A9A8]/40 pt-5">
              <span className="text-sm font-semibold text-[#38232D]">
                Order total
              </span>
              <span className="font-display text-2xl text-[#4A192F]">
                {formatPrice(orderTotal)}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Bottom message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-12 text-center"
        >
          <Sparkles
            size={20}
            className="mx-auto text-[#B98583]"
            strokeWidth={1.5}
          />

          <p className="mt-4 font-display text-2xl text-[#4A192F]">
            Luxury in every detail.
          </p>

          <p className="mt-2 text-xs text-[#38232D]/50">
            Because you deserve nothing less.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-3 bg-[#4A192F] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#321020]"
            >
              View my orders
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-3 border border-[#4A192F]/25 px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A192F] transition hover:bg-[#4A192F] hover:text-white"
            >
              <ShoppingBag size={15} />
              Continue shopping
            </Link>
          </div>

          <Link
            to="/"
            className="mt-7 inline-block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#38232D]/45 transition hover:text-[#4A192F]"
          >
            Back to AURA
          </Link>
        </motion.div>
      </div>
    </main>
  )
}

export default OrderSuccess
