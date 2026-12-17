
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'

const provinces = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
]

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
  }).format(price)

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  apartment: '',
  city: '',
  province: '',
  postalCode: '',
  notes: '',
}

function Checkout() {
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [form, setForm] = useState(initialForm)
  const [paymentMethod, setPaymentMethod] = useState('eft')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')

  useEffect(() => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem('aura-bag') || '[]'
      )

      setItems(Array.isArray(savedBag) ? savedBag : [])
    } catch {
      setItems([])
    }
  }, [])

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [items]
  )

  // Temporary delivery fee. We can connect actual delivery rates later.
  const deliveryFee = items.length > 0 ? 100 : 0
  const total = subtotal + deliveryFee

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (items.length === 0) return

    setIsSubmitting(true)

    const newOrderNumber = `AURA-${Date.now().toString().slice(-8)}`

    const order = {
      orderNumber: newOrderNumber,
      customer: form,
      items,
      subtotal,
      deliveryFee,
      total,
      paymentMethod,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }

    try {
      const existingOrders = JSON.parse(
        localStorage.getItem('aura-orders') || '[]'
      )

      const orders = Array.isArray(existingOrders)
        ? existingOrders
        : []

      localStorage.setItem(
        'aura-orders',
        JSON.stringify([order, ...orders])
      )

      localStorage.removeItem('aura-bag')

      window.dispatchEvent(new Event('aura-bag-updated'))

      setOrderNumber(newOrderNumber)
      setOrderPlaced(true)
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderPlaced) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-aura-blush px-5 py-20">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl bg-white px-7 py-12 text-center shadow-sm sm:px-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-aura-blush text-aura-burgundy">
            <Check size={30} />
          </div>

          <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
            Order received
          </p>

          <h1 className="mt-4 font-display text-4xl text-aura-burgundy sm:text-5xl">
            Thank you for choosing AURA.
          </h1>

          <p className="mt-5 text-sm leading-7 text-aura-text/65">
            Your order has been recorded. We appreciate your purchase
            and look forward to bringing a little luxury your way.
          </p>

          <div className="mt-8 border border-aura-rose/40 bg-aura-blush/50 p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-aura-text/50">
              Your order number
            </p>
            <p className="mt-2 font-display text-2xl text-aura-burgundy">
              {orderNumber}
            </p>
          </div>

          <p className="mt-6 text-xs leading-6 text-aura-text/60">
            {paymentMethod === 'eft'
              ? 'Your order is pending payment. EFT payment instructions will need to be provided by the store.'
              : 'Your order is pending confirmation. Payment will be collected on delivery.'}
          </p>

          <Link
            to="/shop"
            className="mt-9 inline-flex items-center justify-center gap-3 bg-aura-burgundy px-8 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-aura-wine"
          >
            Continue Shopping
            <ArrowRight size={15} />
          </Link>
        </motion.div>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className="flex min-h-[65vh] flex-col items-center justify-center bg-aura-blush px-5 py-20 text-center">
        <ShoppingBag size={38} strokeWidth={1} className="text-aura-gold" />

        <h1 className="mt-7 font-display text-4xl text-aura-burgundy">
          Your bag is empty
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-7 text-aura-text/60">
          Add something beautiful to your bag before proceeding to checkout.
        </p>

        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-3 bg-aura-burgundy px-8 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white hover:bg-aura-wine"
        >
          Explore the Collection
          <ArrowRight size={15} />
        </Link>
      </section>
    )
  }

  return (
    <div className="min-h-screen bg-aura-blush">

      {/* Page Heading */}
      <section className="border-b border-aura-rose/30 px-5 py-12 sm:px-10 lg:px-16 lg:py-16">
        <div className="mx-auto max-w-[1440px]">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-aura-text/60 transition-colors hover:text-aura-burgundy"
          >
            <ArrowLeft size={14} />
            Back to bag
          </Link>

          <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
            Almost yours
          </p>

          <h1 className="mt-3 font-display text-5xl text-aura-burgundy sm:text-6xl">
            Checkout
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-aura-text/60">
            Complete your details below and let us take care of the rest.
          </p>
        </div>
      </section>

      {/* Checkout Content */}
      <section className="px-5 py-12 sm:px-10 lg:px-16 lg:py-16">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">

          {/* Checkout Form */}
          <form onSubmit={handleSubmit} className="space-y-12">

            {/* Contact Information */}
            <div>
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center bg-aura-burgundy text-white">
                  <Package size={18} />
                </div>

                <div>
                  <h2 className="font-display text-2xl text-aura-burgundy">
                    Contact Information
                  </h2>
                  <p className="mt-1 text-xs text-aura-text/50">
                    How can we reach you?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    First Name *
                  </label>
                  <input
                    required
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    placeholder="Your first name"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Last Name *
                  </label>
                  <input
                    required
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    placeholder="Your last name"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    placeholder="e.g. 082 123 4567"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center bg-aura-burgundy text-white">
                  <MapPin size={18} />
                </div>

                <div>
                  <h2 className="font-display text-2xl text-aura-burgundy">
                    Delivery Address
                  </h2>
                  <p className="mt-1 text-xs text-aura-text/50">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Street Address *
                  </label>
                  <input
                    required
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    autoComplete="street-address"
                    placeholder="House number and street name"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Apartment, Suite or Complex
                  </label>
                  <input
                    name="apartment"
                    value={form.apartment}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    City *
                  </label>
                  <input
                    required
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                    placeholder="Your city"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Province *
                  </label>
                  <select
                    required
                    name="province"
                    value={form.province}
                    onChange={handleChange}
                    autoComplete="address-level1"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  >
                    <option value="">Select province</option>
                    {provinces.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                    Postal Code *
                  </label>
                  <input
                    required
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    autoComplete="postal-code"
                    inputMode="numeric"
                    placeholder="e.g. 2000"
                    className="w-full border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em]">
                  Delivery Notes
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Any additional delivery instructions? (Optional)"
                  className="w-full resize-none border border-aura-rose/40 bg-white px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                />
              </div>
            </div>

            {/* Delivery Method */}
            <div>
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center bg-aura-burgundy text-white">
                  <Truck size={18} />
                </div>

                <div>
                  <h2 className="font-display text-2xl text-aura-burgundy">
                    Delivery Method
                  </h2>
                  <p className="mt-1 text-xs text-aura-text/50">
                    Delivery across South Africa
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border border-aura-burgundy bg-white p-5">
                <div className="flex items-center gap-4">
                  <Truck size={22} className="text-aura-burgundy" />
                  <div>
                    <p className="text-sm font-medium text-aura-burgundy">
                      Standard Delivery
                    </p>
                    <p className="mt-1 text-xs text-aura-text/50">
                      Delivery fee
                    </p>
                  </div>
                </div>

                <span className="text-sm font-medium text-aura-burgundy">
                  {formatPrice(deliveryFee)}
                </span>
              </div>

              <p className="mt-3 text-xs leading-6 text-aura-text/50">
                Delivery fee is a temporary estimate and will be confirmed
                when the store's delivery arrangements are finalised.
              </p>
            </div>

            {/* Payment Method */}
            <div>
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center bg-aura-burgundy text-white">
                  <CreditCard size={18} />
                </div>

                <div>
                  <h2 className="font-display text-2xl text-aura-burgundy">
                    Payment Method
                  </h2>
                  <p className="mt-1 text-xs text-aura-text/50">
                    Choose how you would like to pay.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <label
                  className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                    paymentMethod === 'eft'
                      ? 'border-aura-burgundy bg-white'
                      : 'border-aura-rose/40 bg-white/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="eft"
                    checked={paymentMethod === 'eft'}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="mt-1 accent-aura-burgundy"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-aura-burgundy">
                      EFT / Bank Transfer
                    </p>
                    <p className="mt-2 text-xs leading-6 text-aura-text/55">
                      Place your order and receive bank transfer instructions
                      from the store.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                    paymentMethod === 'cod'
                      ? 'border-aura-burgundy bg-white'
                      : 'border-aura-rose/40 bg-white/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="mt-1 accent-aura-burgundy"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-aura-burgundy">
                      Cash on Delivery
                    </p>
                    <p className="mt-2 text-xs leading-6 text-aura-text/55">
                      Pay when your order is delivered. Availability must
                      be confirmed by the store.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit */}
            <div className="border-t border-aura-rose/40 pt-8">
              <div className="mb-6 flex items-start gap-3 text-aura-text/55">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-aura-gold" />
                <p className="text-xs leading-6">
                  Your order details will be recorded securely when the
                  checkout is connected to the AURA backend.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 bg-aura-burgundy px-8 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-aura-wine disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Processing...' : 'Place Order'}
                <ArrowRight size={16} />
              </button>

              <Link
                to="/cart"
                className="mt-5 flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-aura-text/55 transition hover:text-aura-burgundy"
              >
                <ArrowLeft size={13} />
                Return to Shopping Bag
              </Link>
            </div>
          </form>

          {/* Order Summary */}
          <aside className="h-fit bg-white p-6 shadow-sm sm:p-8 lg:sticky lg:top-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-aura-gold">
              Your Selection
            </p>

            <h2 className="mt-3 font-display text-3xl text-aura-burgundy">
              Order Summary
            </h2>

            <div className="mt-8 space-y-6">
              {items.map((item, index) => (
                <div
                  key={`${item.id}-${item.option}-${index}`}
                  className="flex gap-4"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-aura-blush">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center bg-aura-burgundy px-1 text-[9px] text-white">
                      {item.quantity}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="font-display text-lg leading-tight text-aura-burgundy">
                      {item.name}
                    </p>

                    {item.option && (
                      <p className="mt-1 text-[10px] text-aura-text/50">
                        {item.option}
                      </p>
                    )}

                    <p className="mt-2 text-xs font-medium text-aura-text">
                      {formatPrice(Number(item.price || 0) * Number(item.quantity || 0))}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-8 border-t border-aura-rose/30" />

            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-aura-text/65">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-aura-text/65">
                <span>Delivery</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
            </div>

            <div className="my-6 border-t border-aura-rose/30" />

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-aura-burgundy">
                Total
              </span>

              <span className="font-display text-3xl text-aura-burgundy">
                {formatPrice(total)}
              </span>
            </div>

            <div className="mt-8 flex gap-3 bg-aura-blush/60 p-4">
              <ShieldCheck size={19} className="shrink-0 text-aura-gold" />
              <p className="text-[10px] leading-5 text-aura-text/60">
                A little luxury, carefully prepared and delivered to you.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

export default Checkout
