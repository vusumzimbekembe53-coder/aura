
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  ShieldCheck,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const getProductId = (item) => item.productId || item.id

export default function Cart() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aura-bag') || '[]')
    } catch {
      return []
    }
  })

  const [stockByProduct, setStockByProduct] = useState({})
  const [checkingStock, setCheckingStock] = useState(true)
  const [stockError, setStockError] = useState('')

  // SAVE BAG AND NOTIFY NAVBAR
  useEffect(() => {
    localStorage.setItem('aura-bag', JSON.stringify(items))
    window.dispatchEvent(new Event('aura-bag-updated'))
  }, [items])

  // CHECK CURRENT STOCK FROM MONGODB
  useEffect(() => {
    let isMounted = true

    const checkStock = async () => {
      const productIds = [
        ...new Set(items.map(getProductId).filter(Boolean)),
      ]

      if (productIds.length === 0) {
        setStockByProduct({})
        setCheckingStock(false)
        return
      }

      try {
        setCheckingStock(true)
        setStockError('')

        const results = await Promise.all(
          productIds.map(async (id) => {
            const response = await fetch(`${API_URL}/products/${id}`)
            const data = await response.json()

            if (!response.ok || !data.success || !data.product) {
              throw new Error('Unable to verify product availability.')
            }

            return {
              id,
              stock: Number(data.product.stock || 0),
              isActive: data.product.isActive !== false,
            }
          })
        )

        if (!isMounted) return

        const stockMap = {}

        results.forEach((product) => {
          stockMap[product.id] = product
        })

        setStockByProduct(stockMap)

        // Remove quantities that exceed the available stock.
        setItems((currentItems) =>
          currentItems
            .map((item) => {
              const currentProduct = stockMap[getProductId(item)]

              if (!currentProduct || !currentProduct.isActive) {
                return null
              }

              return {
                ...item,
                quantity: Math.min(
                  item.quantity,
                  currentProduct.stock
                ),
              }
            })
            .filter(Boolean)
            .filter((item) => item.quantity > 0)
        )
      } catch (error) {
        console.error('Cart stock check error:', error)

        if (isMounted) {
          setStockError(
            'We could not verify current stock. Please try again before checkout.'
          )
        }
      } finally {
        if (isMounted) {
          setCheckingStock(false)
        }
      }
    }

    checkStock()

    return () => {
      isMounted = false
    }
  }, [])

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    [items]
  )

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // UPDATE QUANTITY WITH STOCK VALIDATION
  const updateQuantity = (item, change) => {
    const productId = getProductId(item)
    const productStock = stockByProduct[productId]

    if (change > 0) {
      if (!productStock) {
        alert('We could not verify stock for this product.')
        return
      }

      if (item.quantity >= productStock.stock) {
        alert(`Only ${productStock.stock} units are available.`)
        return
      }
    }

    setItems((currentItems) =>
      currentItems.map((currentItem) =>
        getProductId(currentItem) === productId &&
        currentItem.option === item.option
          ? {
              ...currentItem,
              quantity: Math.max(
                1,
                currentItem.quantity + change
              ),
            }
          : currentItem
      )
    )
  }

  // REMOVE PRODUCT
  const removeItem = (item) => {
    const productId = getProductId(item)

    setItems((currentItems) =>
      currentItems.filter(
        (currentItem) =>
          !(
            getProductId(currentItem) === productId &&
            currentItem.option === item.option
          )
      )
    )
  }

  // CLEAR BAG
  const clearBag = () => setItems([])

  const canCheckout =
    items.length > 0 &&
    !checkingStock &&
    !stockError &&
    items.every((item) => {
      const product = stockByProduct[getProductId(item)]

      return (
        product &&
        product.isActive &&
        product.stock >= item.quantity &&
        product.stock > 0
      )
    })

  return (
    <main className="min-h-screen bg-aura-blush">

      {/* HEADER */}
      <section className="px-5 sm:px-8 lg:px-14 pt-14 lg:pt-20 pb-12">
        <div className="max-w-[1400px] mx-auto">
          <p className="text-[10px] uppercase tracking-[0.35em] text-aura-gold mb-5">
            Your AURA selection
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
            <div>
              <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl text-aura-burgundy leading-none">
                Your bag<span className="italic">.</span>
              </h1>

              <p className="text-xs text-aura-text/55 mt-5">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in your bag
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.15em] text-aura-burgundy hover:text-aura-gold transition-colors"
            >
              <ArrowLeft size={14} />
              Continue shopping
            </Link>
          </div>
        </div>
      </section>

      {items.length === 0 ? (
        /* EMPTY BAG */
        <section className="px-5 sm:px-8 lg:px-14 pb-24">
          <div className="max-w-[1400px] mx-auto bg-aura-ivory py-20 sm:py-28 px-6 text-center">
            <ShoppingBag
              size={34}
              strokeWidth={1}
              className="mx-auto text-aura-gold mb-7"
            />

            <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-4">
              Nothing here just yet
            </p>

            <h2 className="font-display text-4xl sm:text-5xl text-aura-burgundy">
              Your bag is waiting.
            </h2>

            <p className="text-xs leading-7 text-aura-text/55 max-w-sm mx-auto mt-5">
              Discover something beautiful and add your favourite pieces to
              your AURA shopping bag.
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-4 mt-8 !bg-[#4A192F] !text-white px-8 py-4 text-[10px] uppercase tracking-[0.2em] hover:!bg-[#321020] transition-colors"
            >
              Explore the collection
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      ) : (
        <section className="px-5 sm:px-8 lg:px-14 pb-24">
          <div className="max-w-[1400px] mx-auto grid lg:grid-cols-[1fr_390px] gap-12 lg:gap-16">

            {/* BAG ITEMS */}
            <div>
              <div className="flex items-center justify-between border-b border-aura-burgundy/15 pb-5 mb-5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-aura-burgundy">
                  Your selected pieces
                </p>

                <button
                  type="button"
                  onClick={clearBag}
                  className="text-[9px] uppercase tracking-[0.15em] text-aura-text/50 hover:text-aura-burgundy transition-colors"
                >
                  Clear bag
                </button>
              </div>

              {stockError && (
                <div className="mb-6 border border-red-300 bg-red-50 p-4">
                  <p className="text-xs text-red-800">{stockError}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-3 text-[9px] font-semibold uppercase tracking-widest text-red-900 underline"
                  >
                    Retry stock check
                  </button>
                </div>
              )}

              <div className="space-y-7">
                {items.map((item, index) => {
                  const productId = getProductId(item)
                  const currentProduct = stockByProduct[productId]
                  const availableStock = currentProduct?.stock ?? 0
                  const isHair =
                    item.category?.toLowerCase() === 'hair'

                  return (
                    <motion.article
                      key={`${productId}-${item.option}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.06,
                      }}
                      className="grid grid-cols-[110px_1fr] sm:grid-cols-[150px_1fr] gap-5 sm:gap-7 border-b border-aura-burgundy/10 pb-7"
                    >
                      <Link
                        to={`/product/${productId}`}
                        className="aspect-[3/4] overflow-hidden bg-aura-ivory"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-display text-2xl italic text-aura-gold">
                            AURA
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-col justify-between py-1 min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-3">
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.15em] text-aura-gold mb-2">
                                {item.category}
                              </p>

                              <Link
                                to={`/product/${productId}`}
                                className="font-display text-2xl sm:text-3xl text-aura-burgundy hover:text-aura-gold transition-colors"
                              >
                                {item.name}
                              </Link>

                              {item.option && (
                                <p className="text-[10px] text-aura-text/55 mt-3">
                                  {isHair ? 'Length' : 'Size'}: {item.option}
                                </p>
                              )}

                              {!checkingStock && currentProduct && (
                                <p className="mt-2 text-[9px] text-aura-text/50">
                                  {availableStock} available
                                </p>
                              )}
                            </div>

                            <p className="text-xs text-aura-burgundy whitespace-nowrap">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
                          <div className="inline-flex items-center border border-aura-burgundy/20">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item, -1)}
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                              className="p-2.5 text-aura-burgundy hover:bg-aura-ivory disabled:opacity-30"
                            >
                              <Minus size={12} />
                            </button>

                            <span className="w-8 text-center text-[11px] text-aura-burgundy">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateQuantity(item, 1)}
                              disabled={
                                checkingStock ||
                                !currentProduct ||
                                item.quantity >= availableStock
                              }
                              aria-label="Increase quantity"
                              className="p-2.5 text-aura-burgundy hover:bg-aura-ivory disabled:opacity-30"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item)}
                            className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.12em] text-aura-text/45 hover:text-red-700 transition-colors"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="lg:sticky lg:top-10 h-fit">
              <div className="bg-aura-ivory p-6 sm:p-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-aura-gold mb-7">
                  The details
                </p>

                <h2 className="font-display text-4xl text-aura-burgundy mb-8">
                  Order summary
                </h2>

                <div className="flex justify-between gap-4 text-xs text-aura-text/65 pb-5 border-b border-aura-burgundy/10">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="text-aura-burgundy">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-xs text-aura-text/65 py-5 border-b border-aura-burgundy/10">
                  <span>Delivery</span>
                  <span className="text-aura-burgundy">
                    Calculated at checkout
                  </span>
                </div>

                <div className="flex justify-between items-center gap-4 pt-6">
                  <span className="text-[10px] uppercase tracking-[0.15em] text-aura-burgundy">
                    Estimated total
                  </span>

                  <span className="font-display text-3xl text-aura-burgundy">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="text-[9px] leading-5 text-aura-text/45 mt-3">
                  Delivery charges will be confirmed during checkout.
                </p>

                <Link
                  to="/checkout"
                  onClick={(event) => {
                    if (!canCheckout) {
                      event.preventDefault()
                    }
                  }}
                  aria-disabled={!canCheckout}
                  className={`flex items-center justify-center gap-4 w-full mt-8 py-5 !text-white text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    canCheckout
                      ? '!bg-[#4A192F] hover:!bg-[#321020]'
                      : 'cursor-not-allowed !bg-gray-400'
                  }`}
                >
                  {checkingStock ? 'Checking availability' : 'Proceed to checkout'}
                  <ArrowRight size={15} />
                </Link>

                <div className="space-y-4 mt-8 pt-7 border-t border-aura-burgundy/10">
                  <div className="flex items-center gap-3">
                    <Truck size={17} className="text-aura-gold" />
                    <p className="text-[9px] text-aura-text/55">
                      Delivery details confirmed at checkout
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <ShieldCheck size={17} className="text-aura-gold" />
                    <p className="text-[9px] text-aura-text/55">
                      A carefully selected AURA collection
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-[9px] text-center text-aura-text/40 mt-5 tracking-[0.1em]">
                THANK YOU FOR CHOOSING AURA
              </p>
            </aside>
          </div>
        </section>
      )}
    </main>
  )
}
