
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const getTexture = (product) =>
  product.hairDetails?.texture || ''

const getLengths = (product) =>
  product.hairDetails?.lengths || []

const formatLengths = (lengths) =>
  lengths.map((length) => `${length} inch`).join(' / ')

function Reveal({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function Hair() {
  const [hairProducts, setHairProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [texture, setTexture] = useState('All textures')
  const [length, setLength] = useState('All lengths')
  const [sort, setSort] = useState('featured')
  const [showFilters, setShowFilters] = useState(false)

  // FETCH HAIR PRODUCTS FROM MONGODB
  useEffect(() => {
    let isMounted = true

    const fetchHairProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/products`)
        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load hair products.')
        }

        if (isMounted) {
          const products = (data.products || []).filter(
            (product) =>
              product.category?.toLowerCase() === 'hair' &&
              product.isActive !== false
          )

          setHairProducts(products)
        }
      } catch (err) {
        console.error('Hair products fetch error:', err)

        if (isMounted) {
          setError(
            err.message || 'Something went wrong while loading hair products.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchHairProducts()

    return () => {
      isMounted = false
    }
  }, [])

  // GET AVAILABLE TEXTURES AND LENGTHS FROM PRODUCTS
  const textures = useMemo(() => {
    const availableTextures = [
      ...new Set(
        hairProducts
          .map(getTexture)
          .filter(Boolean)
      ),
    ]

    return ['All textures', ...availableTextures]
  }, [hairProducts])

  const lengths = useMemo(() => {
    const availableLengths = [
      ...new Set(
        hairProducts.flatMap(getLengths)
      ),
    ].sort((a, b) => a - b)

    return [
      'All lengths',
      ...availableLengths.map((item) => `${item} inch`),
    ]
  }, [hairProducts])

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = [...hairProducts]

    if (search.trim()) {
      const term = search.toLowerCase()

      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.description,
          product.sku,
          getTexture(product),
          product.hairDetails?.laceType,
          product.hairDetails?.colour,
          ...(product.tags || []),
          ...getLengths(product).map((item) => `${item} inch`),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return searchableText.includes(term)
      })
    }

    if (texture !== 'All textures') {
      result = result.filter(
        (product) => getTexture(product) === texture
      )
    }

    if (length !== 'All lengths') {
      const selectedLength = Number.parseInt(length, 10)

      result = result.filter((product) =>
        getLengths(product).includes(selectedLength)
      )
    }

    if (sort === 'low-high') {
      result.sort((a, b) => a.price - b.price)
    } else if (sort === 'high-low') {
      result.sort((a, b) => b.price - a.price)
    } else if (sort === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    } else {
      result.sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
      )
    }

    return result
  }, [hairProducts, search, texture, length, sort])

  const clearFilters = () => {
    setSearch('')
    setTexture('All textures')
    setLength('All lengths')
    setSort('featured')
  }

  const activeFilters =
    search ||
    texture !== 'All textures' ||
    length !== 'All lengths'

  return (
    <main className="bg-aura-blush min-h-screen">

      {/* PAGE INTRODUCTION */}
      <section className="px-5 sm:px-8 lg:px-14 pt-12 lg:pt-20 pb-12">
        <div className="max-w-[1400px] mx-auto">
          <Reveal>
            <p className="text-[10px] uppercase tracking-[0.35em] text-aura-gold mb-5">
              The AURA Hair Collection
            </p>

            <div className="grid lg:grid-cols-[1fr_0.55fr] gap-8 lg:gap-20 items-end">
              <div>
                <h1 className="font-display text-6xl sm:text-7xl lg:text-[100px] leading-[0.88] text-aura-burgundy">
                  Your hair.
                  <br />
                  Your <span className="italic">signature.</span>
                </h1>
              </div>

              <div className="lg:pb-2">
                <p className="text-sm leading-7 text-aura-text/65 max-w-md">
                  Discover hair made to complement your beauty. From soft,
                  flowing waves to sleek, timeless styles, find the look that
                  feels like you.
                </p>

                <p className="text-[10px] uppercase tracking-[0.2em] text-aura-gold mt-7">
                  Explore the collection — Find your style
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* COLLECTION BANNER */}
      <section className="px-5 sm:px-8 lg:px-14">
        <Reveal>
          <div className="relative min-h-[340px] sm:min-h-[420px] overflow-hidden bg-aura-wine">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1800&q=90"
              alt="AURA luxury hair collection"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-aura-wine/90 via-aura-wine/40 to-transparent" />

            <div className="relative z-10 min-h-[340px] sm:min-h-[420px] flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl">
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/70 mb-6">
                Made to make an impression
              </p>

              <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] text-white">
                Beauty begins
                <br />
                with <span className="italic">confidence.</span>
              </h2>

              <p className="text-sm leading-7 text-white/75 max-w-md mt-6">
                Find your next favourite look in our curated hair collection.
              </p>

              <a
                href="#hair-products"
                className="inline-flex items-center gap-4 mt-8 text-[10px] uppercase tracking-[0.2em] text-white group w-fit"
              >
                Explore hair
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* HAIR COLLECTION */}
      <section
        id="hair-products"
        className="px-5 sm:px-8 lg:px-14 py-20 lg:py-28"
      >
        <div className="max-w-[1400px] mx-auto">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-3">
                  Find your look
                </p>

                <h2 className="font-display text-5xl sm:text-6xl text-aura-burgundy">
                  Shop hair
                </h2>
              </div>

              <p className="text-xs text-aura-text/50">
                {loading
                  ? 'Loading styles...'
                  : `${filteredProducts.length} styles to discover`}
              </p>
            </div>
          </Reveal>

          {/* SEARCH AND FILTER CONTROLS */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between border-y border-aura-burgundy/10 py-5 mb-8">
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={16}
                className="absolute left-0 top-1/2 -translate-y-1/2 text-aura-text/40"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search hair styles..."
                className="w-full bg-transparent border-b border-aura-burgundy/20 py-3 pl-7 pr-3 text-xs outline-none placeholder:text-aura-text/35 focus:border-aura-burgundy"
              />
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] border border-aura-burgundy/20 px-4 py-3 hover:bg-aura-burgundy hover:text-white transition-colors"
              >
                <SlidersHorizontal size={14} />
                Filters
              </button>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="bg-transparent border border-aura-burgundy/20 px-4 py-3 text-[10px] uppercase tracking-[0.1em] outline-none"
              >
                <option value="featured">Featured</option>
                <option value="low-high">Price: Low to high</option>
                <option value="high-low">Price: High to low</option>
                <option value="name">Name: A–Z</option>
              </select>

              {activeFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] uppercase tracking-[0.15em] text-aura-burgundy underline underline-offset-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* EXPANDABLE FILTERS */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="grid sm:grid-cols-2 gap-6 bg-aura-ivory p-6 mb-8"
            >
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-gold mb-3">
                  Hair texture
                </label>

                <select
                  value={texture}
                  onChange={(event) => setTexture(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-burgundy/20 py-3 text-xs outline-none"
                >
                  {textures.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-gold mb-3">
                  Hair length
                </label>

                <select
                  value={length}
                  onChange={(event) => setLength(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-burgundy/20 py-3 text-xs outline-none"
                >
                  {lengths.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div className="py-24 text-center">
              <div className="w-8 h-8 border-2 border-aura-burgundy/20 border-t-aura-burgundy rounded-full animate-spin mx-auto mb-5" />

              <p className="text-[10px] uppercase tracking-[0.2em] text-aura-text/50">
                Finding your perfect style...
              </p>
            </div>
          )}

          {/* ERROR STATE */}
          {!loading && error && (
            <div className="py-20 text-center bg-aura-ivory px-6">
              <h3 className="font-display text-4xl text-aura-burgundy">
                Something went wrong
              </h3>

              <p className="text-xs text-aura-text/55 mt-3">
                {error}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-3 mt-7 bg-aura-burgundy text-white px-7 py-4 text-[10px] uppercase tracking-[0.15em]"
              >
                Try again
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* PRODUCT GRID */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-7 gap-y-12">
              {filteredProducts.map((product, index) => {
                const image = product.images?.[0]?.url
                const productTexture = getTexture(product)
                const productLengths = getLengths(product)

                return (
                  <motion.article
                    key={product._id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.06,
                    }}
                    className="group"
                  >
                    <Link to={`/product/${product._id}`} className="block">
                      <div className="relative aspect-[3/4] overflow-hidden bg-aura-ivory">
                        {image ? (
                          <img
                            src={image}
                            alt={product.images?.[0]?.alt || product.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="font-display text-4xl italic text-aura-gold">
                              AURA
                            </span>
                          </div>
                        )}

                        {product.isFeatured && (
                          <span className="absolute top-3 left-3 bg-aura-ivory/95 px-3 py-2 text-[8px] sm:text-[9px] uppercase tracking-[0.15em] text-aura-burgundy">
                            Featured
                          </span>
                        )}

                        <div className="absolute bottom-0 left-0 right-0 bg-aura-burgundy text-white py-4 px-3 sm:px-5 flex items-center justify-between translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                          <span className="text-[9px] uppercase tracking-[0.15em]">
                            Discover product
                          </span>

                          <ArrowUpRight size={15} />
                        </div>
                      </div>

                      <div className="pt-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-xl sm:text-2xl text-aura-burgundy">
                              {product.name}
                            </h3>

                            <p className="text-[9px] uppercase tracking-[0.12em] text-aura-text/45 mt-2">
                              {productTexture || 'Hair'}
                              {productLengths.length > 0 &&
                                ` · ${formatLengths(productLengths)}`}
                            </p>
                          </div>

                          <span className="text-xs text-aura-burgundy whitespace-nowrap pt-1">
                            {formatPrice(product.price)}
                          </span>
                        </div>

                        <p className="text-[10px] leading-5 text-aura-text/55 mt-3 max-w-xs">
                          {product.description}
                        </p>
                      </div>
                    </Link>
                  </motion.article>
                )
              })}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="py-24 text-center">
              <h3 className="font-display text-4xl text-aura-burgundy">
                {hairProducts.length === 0
                  ? 'Our hair collection is growing.'
                  : 'No styles found'}
              </h3>

              <p className="text-xs text-aura-text/55 mt-3">
                {hairProducts.length === 0
                  ? 'Please check back soon for our latest hair collection.'
                  : 'Try changing your search or filters.'}
              </p>

              {hairProducts.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-3 mt-7 bg-aura-burgundy text-white px-7 py-4 text-[10px] uppercase tracking-[0.15em] hover:bg-aura-wine transition-colors"
                >
                  Clear filters
                  <X size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CLOSING STATEMENT */}
      <section className="bg-aura-ivory px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
        <Reveal>
          <div className="max-w-[900px] mx-auto text-center">
            <Sparkles className="mx-auto text-aura-gold mb-6" size={20} />

            <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-5">
              A little more you
            </p>

            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl text-aura-burgundy leading-[0.95]">
              Find the hair that
              <br />
              <span className="italic">feels like you.</span>
            </h2>

            <p className="text-xs leading-6 text-aura-text/55 max-w-md mx-auto mt-6">
              Your next signature look is waiting. Explore the collection and
              discover something beautiful.
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-4 mt-8 !bg-[#4A192F] !text-white px-8 py-4 text-[10px] uppercase tracking-[0.2em] hover:!bg-[#321020] transition-colors"
            >
              Explore all products
              <ArrowRight size={15} className="text-white" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  )
}
