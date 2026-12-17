
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const categories = ['All', 'Hair', 'Perfumes']

const sortOptions = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'low-high' },
  { label: 'Price: High to Low', value: 'high-low' },
  { label: 'Name: A to Z', value: 'name' },
]

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const ease = [0.22, 1, 0.36, 1]

function Shop() {
  const [products, setProducts] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const shouldReduceMotion = useReducedMotion()

  // FETCH REAL PRODUCTS FROM THE AURA BACKEND
  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/products`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load products.')
      }

      setProducts(data.products || [])
    } catch (err) {
      console.error('Shop products error:', err)
      setError(
        err.message ||
          'Something went wrong while loading our products.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (activeCategory !== 'All') {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() === activeCategory.toLowerCase()
      )
    }

    if (search.trim()) {
      const query = search.toLowerCase()

      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.category,
          product.description,
          product.sku,
          ...(product.tags || []),
          product.hairDetails?.texture,
          product.perfumeDetails?.brand,
          product.perfumeDetails?.scentProfile,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return searchableText.includes(query)
      })
    }

    if (sortBy === 'featured') {
      result.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )
    }

    if (sortBy === 'low-high') {
      result.sort((a, b) => a.price - b.price)
    }

    if (sortBy === 'high-low') {
      result.sort((a, b) => b.price - a.price)
    }

    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [products, activeCategory, search, sortBy])

  const resetFilters = () => {
    setActiveCategory('All')
    setSearch('')
    setSortBy('featured')
  }

  return (
    <main className="min-h-screen overflow-hidden bg-aura-blush">

      {/* PAGE INTRODUCTION */}
      <section className="relative bg-aura-ivory px-5 pb-16 pt-16 md:px-12 md:pb-20 md:pt-24">
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="mx-auto max-w-2xl text-center"
          >
            <div className="mb-5 flex items-center justify-center gap-3">
              <span className="h-px w-9 bg-aura-gold" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-gold">
                The AURA Collection
              </span>
              <span className="h-px w-9 bg-aura-gold" />
            </div>

            <h1 className="font-display text-6xl leading-none text-aura-burgundy sm:text-7xl md:text-8xl">
              Discover <span className="italic text-aura-gold">beauty.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-xs leading-8 text-aura-text/65 sm:text-sm">
              Explore our carefully selected collection of beautiful hair
              and captivating fragrances. Find something that feels
              uniquely you.
            </p>
          </motion.div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-3 text-[9px] uppercase tracking-[0.2em] text-aura-text/50">
          <Link to="/" className="transition hover:text-aura-burgundy">
            Home
          </Link>
          <span>/</span>
          <span className="text-aura-burgundy">Shop All</span>
        </div>
      </section>

      {/* SHOP CONTENT */}
      <section className="px-5 py-12 md:px-12 md:py-16">
        <div className="mx-auto max-w-[1440px]">

          {/* TOOLBAR */}
          <div className="flex flex-col gap-7 border-b border-aura-burgundy/10 pb-7">

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-aura-gold">
                  Curated for you
                </span>

                <h2 className="mt-2 font-display text-4xl text-aura-burgundy">
                  Shop all
                </h2>

                <p className="mt-2 text-[10px] text-aura-text/55">
                  {loading
                    ? 'Discovering our collection...'
                    : `${filteredProducts.length} products to explore`}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                {/* SEARCH */}
                <div className="relative flex items-center border border-aura-burgundy/15 bg-aura-ivory transition-colors focus-within:border-aura-gold">
                  <Search
                    size={15}
                    className="ml-4 text-aura-text/45"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search products..."
                    aria-label="Search products"
                    className="w-full bg-transparent px-3 py-3.5 text-[11px] text-aura-burgundy outline-none placeholder:text-aura-text/40 sm:w-52"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="mr-3 text-aura-text/50 transition hover:text-aura-burgundy"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* SORT */}
                <div className="flex items-center gap-3 border border-aura-burgundy/15 bg-aura-ivory px-4">
                  <SlidersHorizontal
                    size={14}
                    className="shrink-0 text-aura-gold"
                  />

                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort products"
                    className="w-full bg-transparent py-3.5 text-[10px] text-aura-burgundy outline-none sm:w-auto"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CATEGORY FILTERS */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.17em] transition-all duration-300 ${
                      activeCategory === category
                        ? 'bg-aura-burgundy text-aura-ivory'
                        : 'border border-aura-burgundy/15 text-aura-burgundy hover:border-aura-burgundy hover:bg-aura-ivory'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <button
                onClick={resetFilters}
                className="text-[9px] font-semibold uppercase tracking-[0.15em] text-aura-gold transition hover:text-aura-burgundy"
              >
                Clear filters
              </button>
            </div>
          </div>

          {/* PRODUCT GRID */}
          <div className="mt-10">

            {/* LOADING */}
            {loading ? (
              <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="animate-pulse">
                    <div className="aspect-[4/5] bg-aura-ivory" />
                    <div className="mt-4 h-3 w-1/3 bg-aura-gold/20" />
                    <div className="mt-3 h-6 w-3/4 bg-aura-gold/20" />
                    <div className="mt-3 h-3 w-1/4 bg-aura-gold/20" />
                  </div>
                ))}
              </div>

            ) : error ? (
              /* ERROR STATE */
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <Search size={30} className="text-aura-gold" />

                <h3 className="mt-6 font-display text-3xl text-aura-burgundy">
                  Unable to load products
                </h3>

                <p className="mt-3 max-w-sm text-xs leading-7 text-aura-text/60">
                  {error}
                </p>

                <button
                  onClick={fetchProducts}
                  className="mt-7 bg-aura-burgundy px-7 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-aura-ivory transition hover:bg-aura-wine"
                >
                  Try again
                </button>
              </div>

            ) : filteredProducts.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12"
              >
                {filteredProducts.map((product, index) => {
                  const productId = product._id || product.id
                  const image = product.images?.find((item) => item.url)?.url

                  return (
                    <motion.div
                      layout
                      key={productId}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: shouldReduceMotion ? 0 : index * 0.06,
                        ease,
                      }}
                      whileHover={shouldReduceMotion ? {} : { y: -5 }}
                    >
                      <Link
                        to={`/product/${productId}`}
                        className="group block"
                      >
                        <div className="relative aspect-[4/5] overflow-hidden bg-aura-ivory">

                          {image ? (
                            <img
                              src={image}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-aura-ivory to-aura-blush p-5 text-center">
                              <span className="font-display text-3xl italic text-aura-gold/70">
                                AURA
                              </span>
                              <span className="mt-2 text-[8px] uppercase tracking-[0.2em] text-aura-text/40">
                                Image coming soon
                              </span>
                            </div>
                          )}

                          {product.isFeatured && (
                            <span className="absolute left-2 top-2 bg-aura-ivory px-3 py-2 text-[7px] font-semibold tracking-[0.13em] text-aura-burgundy sm:left-3 sm:top-3 sm:text-[8px]">
                              BESTSELLER
                            </span>
                          )}

                          <div className="absolute inset-x-0 bottom-0 translate-y-full bg-aura-burgundy/95 px-3 py-4 text-center transition-transform duration-500 group-hover:translate-y-0">
                            <span className="inline-flex items-center justify-center gap-2 text-[8px] font-semibold uppercase tracking-[0.2em] text-aura-ivory sm:text-[9px]">
                              Discover product
                              <ArrowUpRight size={13} />
                            </span>
                          </div>
                        </div>

                        <div className="pt-4">
                          <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-aura-gold">
                            {product.category}
                          </p>

                          <h3 className="mt-2 font-display text-xl leading-tight text-aura-burgundy transition-colors duration-300 group-hover:text-aura-gold sm:text-2xl">
                            {product.name}
                          </h3>

                          <p className="mt-2 text-xs font-medium text-aura-text">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
              </motion.div>
            ) : (
              /* EMPTY STATE */
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <Search size={30} className="text-aura-gold" />

                <h3 className="mt-6 font-display text-3xl text-aura-burgundy">
                  No products found
                </h3>

                <p className="mt-3 max-w-sm text-xs leading-7 text-aura-text/60">
                  We couldn't find anything matching your search.
                  Try another name or explore our full collection.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-7 inline-flex items-center gap-3 bg-aura-burgundy px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-aura-ivory transition hover:-translate-y-1 hover:bg-aura-wine"
                >
                  View all products
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>

          {/* BOTTOM NOTE */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="mt-16 border-t border-aura-burgundy/10 pt-8 text-center">
              <p className="font-display text-2xl italic text-aura-burgundy">
                Beauty is in the details.
              </p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-aura-text/50">
                Discover your AURA
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default Shop
