
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const formatCategory = (category) => {
  if (category === 'hair') return 'Hair'
  if (category === 'perfumes') return 'Perfumes'
  return category || 'Collection'
}

const getProductImage = (product) => {
  return product?.images?.find((image) => image.url)?.url || ''
}

const getProductOptions = (product) => {
  if (!product) return []

  if (product.category === 'hair') {
    return (product.hairDetails?.lengths || []).map(
      (length) => `${length} inch`
    )
  }

  if (product.category === 'perfumes') {
    return (product.perfumeDetails?.sizes || []).map(
      (size) => `${size}ml`
    )
  }

  return []
}

export default function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selectedOption, setSelectedOption] = useState('')
  const [added, setAdded] = useState(false)

  const options = useMemo(
    () => getProductOptions(product),
    [product]
  )

  const categoryName = formatCategory(product?.category)
  const stock = Number(product?.stock || 0)
  const image = getProductImage(product)

  // FETCH PRODUCT DETAILS FROM MONGODB
  useEffect(() => {
    let isMounted = true

    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError('')
        setProduct(null)
        setRelatedProducts([])
        setSelectedOption('')
        setQuantity(1)
        setAdded(false)

        const response = await fetch(`${API_URL}/products/${id}`)
        const data = await response.json()

        if (!response.ok || !data.success || !data.product) {
          throw new Error(data.message || 'Product could not be found.')
        }

        if (!isMounted) return

        const fetchedProduct = data.product

        setProduct(fetchedProduct)

        const productOptions = getProductOptions(fetchedProduct)

        if (productOptions.length > 0) {
          setSelectedOption(
            productOptions[Math.min(2, productOptions.length - 1)]
          )
        }

        // FETCH RELATED PRODUCTS
        try {
          const relatedResponse = await fetch(`${API_URL}/products`)
          const relatedData = await relatedResponse.json()

          if (relatedResponse.ok && relatedData.success && isMounted) {
            const related = (relatedData.products || [])
              .filter(
                (item) =>
                  item._id !== fetchedProduct._id &&
                  item.category === fetchedProduct.category
              )
              .slice(0, 3)

            setRelatedProducts(related)
          }
        } catch (relatedError) {
          console.error('Related products error:', relatedError)
        }
      } catch (err) {
        console.error('Product details error:', err)

        if (isMounted) {
          setError(
            err.message || 'Something went wrong while loading this product.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchProduct()

    return () => {
      isMounted = false
    }
  }, [id])

  // ADD PRODUCT TO THE LOCAL SHOPPING BAG
  const handleAddToBag = () => {
    if (!product || stock < 1) return

    if (options.length > 0 && !selectedOption) {
      return
    }

    try {
      const bagItem = {
        id: product._id,
        productId: product._id,
        name: product.name,
        price: product.price,
        image,
        category: formatCategory(product.category),
        option: selectedOption,
        quantity,
      }

      const existingBag = JSON.parse(
        localStorage.getItem('aura-bag') || '[]'
      )

      const existingIndex = existingBag.findIndex(
        (item) =>
          (item.productId || item.id) === bagItem.productId &&
          item.option === bagItem.option
      )

      if (existingIndex >= 0) {
        const newQuantity =
          existingBag[existingIndex].quantity + quantity

        if (newQuantity > stock) {
          alert(`Only ${stock} units are currently available.`)
          return
        }

        existingBag[existingIndex].quantity = newQuantity
      } else {
        existingBag.push(bagItem)
      }

      localStorage.setItem('aura-bag', JSON.stringify(existingBag))

      // Notify the Navbar that the bag has changed.
      window.dispatchEvent(new Event('aura-bag-updated'))

      setAdded(true)

      window.setTimeout(() => {
        setAdded(false)
      }, 2500)
    } catch (err) {
      console.error('Unable to add product to bag:', err)
      alert('Unable to add this product to your bag. Please try again.')
    }
  }

  // LOADING STATE
  if (loading) {
    return (
      <main className="min-h-screen bg-aura-blush px-5 py-24">
        <div className="mx-auto max-w-[1400px] animate-pulse">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
            <div className="aspect-[4/5] bg-aura-ivory" />

            <div className="flex flex-col justify-center">
              <div className="h-3 w-28 bg-aura-gold/20" />
              <div className="mt-8 h-12 w-3/4 bg-aura-gold/20" />
              <div className="mt-5 h-5 w-28 bg-aura-gold/20" />
              <div className="mt-10 h-3 w-full bg-aura-gold/20" />
              <div className="mt-3 h-3 w-5/6 bg-aura-gold/20" />
              <div className="mt-12 h-14 w-full bg-aura-gold/20" />
            </div>
          </div>
        </div>
      </main>
    )
  }

  // ERROR OR PRODUCT NOT FOUND
  if (error || !product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-aura-blush px-5">
        <div className="max-w-md text-center">
          <p className="mb-5 text-[10px] uppercase tracking-[0.3em] text-aura-gold">
            AURA Collection
          </p>

          <h1 className="font-display text-5xl text-aura-burgundy">
            {error ? 'Unable to load product' : 'Product not found'}
          </h1>

          <p className="mt-4 text-sm leading-7 text-aura-text/60">
            {error ||
              "We couldn't find the product you're looking for. Explore our collection to discover something beautiful."}
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-3 bg-aura-burgundy px-8 py-4 text-[10px] uppercase tracking-[0.15em] text-white"
          >
            Back to shop
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    )
  }

  const handleQuantityChange = (change) => {
    setQuantity((current) =>
      Math.min(stock, Math.max(1, current + change))
    )
  }

  return (
    <main className="min-h-screen bg-aura-blush">

      {/* BREADCRUMB */}
      <div className="px-5 pt-8 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1400px]">
          <Link
            to={product.category === 'hair' ? '/hair' : '/perfumes'}
            className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.15em] text-aura-text/55 transition-colors hover:text-aura-burgundy"
          >
            <ArrowLeft size={14} />
            Back to {categoryName}
          </Link>
        </div>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="px-5 py-10 sm:px-8 lg:px-14 lg:py-16">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-2 lg:gap-20">

          {/* PRODUCT IMAGE */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="aspect-[4/5] overflow-hidden bg-aura-ivory">
              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-aura-ivory to-aura-blush">
                  <span className="font-display text-6xl italic text-aura-gold/70">
                    AURA
                  </span>
                  <span className="mt-3 text-[9px] uppercase tracking-[0.2em] text-aura-text/40">
                    Image coming soon
                  </span>
                </div>
              )}
            </div>

            {product.isFeatured && (
              <span className="absolute left-5 top-5 bg-aura-ivory px-4 py-3 text-[9px] uppercase tracking-[0.15em] text-aura-burgundy">
                Bestseller
              </span>
            )}
          </motion.div>

          {/* PRODUCT INFORMATION */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex flex-col justify-center lg:py-8"
          >
            <p className="mb-5 text-[10px] uppercase tracking-[0.3em] text-aura-gold">
              AURA / {categoryName}
            </p>

            <h1 className="font-display text-5xl leading-[0.95] text-aura-burgundy sm:text-6xl lg:text-7xl">
              {product.name}
            </h1>

            <p className="mt-6 text-xl text-aura-burgundy">
              {formatPrice(product.price)}
            </p>

            {product.compareAtPrice > product.price && (
              <p className="mt-2 text-xs text-aura-text/45 line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            )}

            <div className="my-7 h-px w-16 bg-aura-gold/50" />

            <p className="max-w-lg text-sm leading-8 text-aura-text/65">
              {product.description}
            </p>

            {/* PRODUCT ATTRIBUTES */}
            <div className="mt-3 grid grid-cols-2 gap-5 border-b border-aura-burgundy/10 py-7">

              {product.category === 'hair' ? (
                <>
                  <div>
                    <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-aura-gold">
                      Texture
                    </p>
                    <p className="text-xs text-aura-burgundy">
                      {product.hairDetails?.texture || 'Premium hair'}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-aura-gold">
                      Lace type
                    </p>
                    <p className="text-xs text-aura-burgundy">
                      {product.hairDetails?.laceType || 'Premium quality'}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-aura-gold">
                      Brand
                    </p>
                    <p className="text-xs text-aura-burgundy">
                      {product.perfumeDetails?.brand || 'AURA'}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-aura-gold">
                      Scent profile
                    </p>
                    <p className="text-xs text-aura-burgundy">
                      {product.perfumeDetails?.scentProfile ||
                        product.perfumeDetails?.fragranceFamily ||
                        'Signature fragrance'}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* HAIR LENGTH OR PERFUME SIZE */}
            {options.length > 0 && (
              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-aura-burgundy">
                    {product.category === 'hair'
                      ? 'Select hair length'
                      : 'Select bottle size'}
                  </label>

                  <span className="text-[10px] text-aura-gold">
                    {selectedOption}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedOption(option)}
                      className={`border px-5 py-3 text-[10px] transition-colors ${
                        selectedOption === option
                          ? 'border-aura-burgundy bg-aura-burgundy text-white'
                          : 'border-aura-burgundy/20 text-aura-burgundy hover:border-aura-burgundy'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STOCK */}
            <div className="mt-7">
              {stock > 0 ? (
                <p className="text-[10px] text-green-800">
                  <Check size={13} className="mr-2 inline" />
                  {stock} available in stock
                </p>
              ) : (
                <p className="text-[10px] font-semibold text-red-700">
                  Currently out of stock
                </p>
              )}
            </div>

            {/* QUANTITY */}
            <div className="mt-8">
              <label className="mb-4 block text-[10px] uppercase tracking-[0.2em] text-aura-burgundy">
                Quantity
              </label>

              <div className="inline-flex items-center border border-aura-burgundy/20">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="p-4 text-aura-burgundy hover:bg-aura-ivory disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>

                <span className="w-10 text-center text-xs text-aura-burgundy">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= stock}
                  className="p-4 text-aura-burgundy hover:bg-aura-ivory disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* ADD TO BAG */}
            <button
              type="button"
              onClick={handleAddToBag}
              disabled={stock < 1}
              className={`mt-8 flex w-full items-center justify-center gap-3 py-5 text-[10px] uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:bg-gray-400 ${
                added
                  ? 'bg-green-800 text-white'
                  : 'bg-aura-burgundy text-white hover:bg-aura-wine'
              }`}
            >
              {added ? <Check size={16} /> : <ShoppingBag size={16} />}
              {stock < 1
                ? 'Out of stock'
                : added
                  ? 'Added to your bag'
                  : 'Add to bag'}
            </button>

            {/* STORE BENEFITS */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-aura-burgundy/10 pt-7">
              <div className="text-center">
                <Truck size={18} className="mx-auto mb-3 text-aura-gold" />
                <p className="text-[8px] uppercase tracking-[0.1em] text-aura-text/55 sm:text-[9px]">
                  Delivery
                </p>
              </div>

              <div className="text-center">
                <ShieldCheck size={18} className="mx-auto mb-3 text-aura-gold" />
                <p className="text-[8px] uppercase tracking-[0.1em] text-aura-text/55 sm:text-[9px]">
                  Quality
                </p>
              </div>

              <div className="text-center">
                <RefreshCw size={18} className="mx-auto mb-3 text-aura-gold" />
                <p className="text-[8px] uppercase tracking-[0.1em] text-aura-text/55 sm:text-[9px]">
                  Support
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="bg-aura-ivory px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-gold">
                  Continue exploring
                </p>

                <h2 className="font-display text-4xl text-aura-burgundy sm:text-5xl">
                  You may also love
                </h2>
              </div>

              <Link
                to={product.category === 'hair' ? '/hair' : '/perfumes'}
                className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.15em] text-aura-burgundy transition hover:text-aura-gold sm:inline-flex"
              >
                View collection
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-3">
              {relatedProducts.map((item) => {
                const relatedImage = getProductImage(item)

                return (
                  <Link
                    key={item._id}
                    to={`/product/${item._id}`}
                    className="group"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-aura-blush">
                      {relatedImage ? (
                        <img
                          src={relatedImage}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-aura-ivory to-aura-blush">
                          <span className="font-display text-3xl italic text-aura-gold/70">
                            AURA
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-2 pt-4">
                      <h3 className="font-display text-xl text-aura-burgundy sm:text-2xl">
                        {item.name}
                      </h3>

                      <span className="whitespace-nowrap pt-1 text-xs text-aura-burgundy">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
