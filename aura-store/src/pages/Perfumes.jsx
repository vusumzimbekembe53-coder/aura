
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const categories = ['All fragrances', 'Women', 'Men', 'Unisex']
const scentProfiles = ['All scents', 'Floral', 'Woody', 'Fresh', 'Oriental']

const formatPrice = (price) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(price || 0)

const formatGender = (gender) => {
  if (!gender) return 'Unisex'

  return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase()
}

const getScent = (product) =>
  product.perfumeDetails?.fragranceFamily ||
  product.perfumeDetails?.scentProfile ||
  ''

const getSizes = (product) => {
  const sizes = product.perfumeDetails?.sizes || []

  return sizes.length
    ? sizes.map((size) => `${size}ml`).join(' / ')
    : ''
}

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

export default function Perfumes() {
  const [perfumes, setPerfumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All fragrances')
  const [scent, setScent] = useState('All scents')
  const [sort, setSort] = useState('featured')
  const [showFilters, setShowFilters] = useState(false)

  // FETCH PERFUMES FROM MONGODB
  useEffect(() => {
    let isMounted = true

    const fetchPerfumes = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/products`)
        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load fragrances.')
        }

        if (isMounted) {
          const perfumeProducts = (data.products || []).filter(
            (product) =>
              product.category?.toLowerCase() === 'perfumes' &&
              product.isActive !== false
          )

          setPerfumes(perfumeProducts)
        }
      } catch (err) {
        console.error('Perfumes fetch error:', err)

        if (isMounted) {
          setError(err.message || 'Something went wrong while loading fragrances.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchPerfumes()

    return () => {
      isMounted = false
    }
  }, [])

  // FILTER AND SORT PRODUCTS
  const filteredPerfumes = useMemo(() => {
    let result = [...perfumes]

    if (search.trim()) {
      const term = search.toLowerCase()

      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.description,
          product.sku,
          product.perfumeDetails?.brand,
          product.perfumeDetails?.gender,
          product.perfumeDetails?.scentProfile,
          product.perfumeDetails?.fragranceFamily,
          ...(product.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return searchableText.includes(term)
      })
    }

    if (category !== 'All fragrances') {
      result = result.filter(
        (product) =>
          formatGender(product.perfumeDetails?.gender) === category
      )
    }

    if (scent !== 'All scents') {
      result = result.filter(
        (product) => getScent(product).toLowerCase() === scent.toLowerCase()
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
  }, [perfumes, search, category, scent, sort])

  const clearFilters = () => {
    setSearch('')
    setCategory('All fragrances')
    setScent('All scents')
    setSort('featured')
  }

  const hasActiveFilters =
    search ||
    category !== 'All fragrances' ||
    scent !== 'All scents'

  return (
    <main className="min-h-screen bg-aura-blush">

      {/* INTRODUCTION */}
      <section className="px-5 sm:px-8 lg:px-14 pt-12 lg:pt-20 pb-14">
        <div className="max-w-[1400px] mx-auto">
          <Reveal>
            <p className="text-[10px] uppercase tracking-[0.35em] text-aura-gold mb-5">
              The AURA Fragrance Collection
            </p>

            <div className="grid lg:grid-cols-[1fr_0.55fr] gap-8 lg:gap-20 items-end">
              <h1 className="font-display text-6xl sm:text-7xl lg:text-[100px] leading-[0.88] text-aura-burgundy">
                A scent
                <br />
                to <span className="italic">remember.</span>
              </h1>

              <div className="lg:pb-2">
                <p className="text-sm leading-7 text-aura-text/65 max-w-md">
                  Discover fragrances that say something without saying a
                  word. From delicate florals to rich, captivating notes,
                  find your signature scent.
                </p>

                <p className="text-[10px] uppercase tracking-[0.2em] text-aura-gold mt-7">
                  Discover your signature fragrance
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FRAGRANCE CAMPAIGN */}
      <section className="px-5 sm:px-8 lg:px-14">
        <Reveal>
          <div className="relative min-h-[360px] sm:min-h-[460px] overflow-hidden bg-aura-wine">
            <img
              src="https://images.unsplash.com/photo-1541643600914-78b084683601?w=1800&q=90"
              alt="Luxury fragrance collection"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-aura-wine/90 via-aura-wine/45 to-transparent" />

            <div className="relative z-10 min-h-[360px] sm:min-h-[460px] flex flex-col justify-center px-7 sm:px-14 lg:px-20 max-w-3xl">
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/70 mb-6">
                The art of fragrance
              </p>

              <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] text-white">
                Leave a little
                <br />
                <span className="italic">of you behind.</span>
              </h2>

              <p className="text-sm leading-7 text-white/75 max-w-md mt-6">
                The right fragrance becomes part of your story. Find the one
                that feels unmistakably yours.
              </p>

              <a
                href="#fragrance-products"
                className="inline-flex items-center gap-4 mt-8 text-[10px] uppercase tracking-[0.2em] text-white group w-fit"
              >
                Explore fragrances
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SCENT PROFILES */}
      <section className="px-5 sm:px-8 lg:px-14 py-20 lg:py-24">
        <div className="max-w-[1400px] mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-3">
                Find your fragrance family
              </p>

              <h2 className="font-display text-5xl sm:text-6xl text-aura-burgundy">
                What speaks to you?
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              {
                name: 'Floral',
                description: 'Soft, romantic and delicate.',
                image:
                  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700&q=85',
              },
              {
                name: 'Woody',
                description: 'Warm, rich and distinctive.',
                image:
                  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700&q=85',
              },
              {
                name: 'Fresh',
                description: 'Light, clean and refreshing.',
                image:
                  'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=700&q=85',
              },
              {
                name: 'Oriental',
                description: 'Deep, bold and captivating.',
                image:
                  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=700&q=85',
              },
            ].map((profile, index) => (
              <motion.button
                key={profile.name}
                type="button"
                onClick={() => {
                  setScent(profile.name)
                  document.getElementById('fragrance-products')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="relative text-left group overflow-hidden aspect-[4/5] bg-aura-wine"
              >
                <img
                  src={profile.image}
                  alt={`${profile.name} scent inspiration`}
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-aura-wine/90 via-aura-wine/10 to-transparent" />

                <div className="absolute bottom-0 left-0 p-4 sm:p-6 text-white">
                  <h3 className="font-display text-3xl sm:text-4xl">
                    {profile.name}
                  </h3>

                  <p className="text-[9px] sm:text-[10px] text-white/75 mt-2">
                    {profile.description}
                  </p>

                  <span className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.15em] mt-5">
                    Explore
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section
        id="fragrance-products"
        className="px-5 sm:px-8 lg:px-14 pb-20 lg:pb-28"
      >
        <div className="max-w-[1400px] mx-auto">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-3">
                  Curated for you
                </p>

                <h2 className="font-display text-5xl sm:text-6xl text-aura-burgundy">
                  Shop fragrances
                </h2>
              </div>

              <p className="text-xs text-aura-text/50">
                {loading ? 'Loading fragrances...' : `${filteredPerfumes.length} fragrances to discover`}
              </p>
            </div>
          </Reveal>

          {/* SEARCH AND CONTROLS */}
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
                placeholder="Search fragrances..."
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

              {hasActiveFilters && (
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
                  Fragrance category
                </label>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-burgundy/20 py-3 text-xs outline-none"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-gold mb-3">
                  Scent profile
                </label>

                <select
                  value={scent}
                  onChange={(event) => setScent(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-burgundy/20 py-3 text-xs outline-none"
                >
                  {scentProfiles.map((item) => (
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
                Discovering your fragrances...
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
          {!loading && !error && filteredPerfumes.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-7 gap-y-12">
              {filteredPerfumes.map((product, index) => {
                const image = product.images?.[0]?.url
                const productScent = getScent(product)
                const sizes = getSizes(product)
                const gender = formatGender(product.perfumeDetails?.gender)

                return (
                  <motion.article
                    key={product._id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, delay: index * 0.06 }}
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
                            Discover fragrance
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
                              {gender}
                              {productScent && ` · ${productScent}`}
                              {sizes && ` · ${sizes}`}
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
          {!loading && !error && filteredPerfumes.length === 0 && (
            <div className="py-24 text-center">
              <h3 className="font-display text-4xl text-aura-burgundy">
                {perfumes.length === 0
                  ? 'Our fragrance collection is growing.'
                  : 'No fragrances found'}
              </h3>

              <p className="text-xs text-aura-text/55 mt-3">
                {perfumes.length === 0
                  ? 'Please check back soon for our latest fragrances.'
                  : 'Try another search or change your filters.'}
              </p>

              {perfumes.length > 0 && (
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

      {/* CLOSING CAMPAIGN */}
      <section className="bg-aura-ivory px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
        <Reveal>
          <div className="max-w-[900px] mx-auto text-center">
            <Sparkles className="mx-auto text-aura-gold mb-6" size={20} />

            <p className="text-[10px] uppercase tracking-[0.3em] text-aura-gold mb-5">
              Your signature awaits
            </p>

            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl text-aura-burgundy leading-[0.95]">
              More than a fragrance.
              <br />
              <span className="italic">A feeling.</span>
            </h2>

            <p className="text-xs leading-6 text-aura-text/55 max-w-md mx-auto mt-6">
              Find the fragrance that captures your personality and makes
              every moment feel special.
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
