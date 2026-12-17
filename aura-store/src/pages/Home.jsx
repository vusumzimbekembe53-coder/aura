
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Sparkles,
  Star,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const collections = [
  {
    name: 'Luxury Hair',
    description: 'Beautiful hair. Effortless confidence.',
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=85',
    link: '/hair',
  },
  {
    name: 'Signature Perfumes',
    description: 'Fragrances that leave an impression.',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=85',
    link: '/perfumes',
  },
]

const testimonials = [
  {
    quote:
      'Absolutely beautiful quality. Everything feels so luxurious, from the product to the experience.',
    name: 'AURA Customer',
  },
  {
    quote:
      'I love the attention to detail. My order was exactly what I was looking for.',
    name: 'AURA Customer',
  },
  {
    quote:
      'A beautiful shopping experience. I will definitely be ordering again.',
    name: 'AURA Customer',
  },
]

const ease = [0.22, 1, 0.36, 1]

function Reveal({ children, delay = 0, className = '', direction = 'up' }) {
  const shouldReduceMotion = useReducedMotion()

  const directions = {
    up: { y: 28, x: 0 },
    left: { x: -35, y: 0 },
    right: { x: 35, y: 0 },
  }

  return (
    <motion.div
      className={className}
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, ...directions[direction] }
      }
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.75,
        delay: shouldReduceMotion ? 0 : delay,
        ease,
      }}
    >
      {children}
    </motion.div>
  )
}

function Home() {
  const shouldReduceMotion = useReducedMotion()

  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [productError, setProductError] = useState('')

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoadingProducts(true)
        setProductError('')

        const response = await fetch(`${API_URL}/products`)
        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load featured products.')
        }

        const featuredProducts = (data.products || [])
          .filter((product) => product.isFeatured && product.isActive !== false)
          .slice(0, 4)

        setProducts(featuredProducts)
      } catch (error) {
        console.error('Featured products error:', error)
        setProductError(error.message || 'Unable to load featured products.')
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchFeaturedProducts()
  }, [])

  return (
    <main className="overflow-hidden bg-aura-blush">

      {/* HERO */}
      <section className="relative">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-12 md:grid-cols-2 md:px-12 lg:gap-16 lg:py-16">

          <motion.div
            className="order-2 max-w-xl md:order-1"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease }}
          >
            <motion.div
              className="mb-6 flex items-center gap-3"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.7 }}
            >
              <span className="h-px w-10 bg-aura-gold" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-burgundy">
                The AURA Experience
              </span>
            </motion.div>

            <motion.h1
              className="font-display text-6xl leading-[0.98] text-aura-burgundy sm:text-7xl lg:text-[88px]"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.85, ease }}
            >
              Beauty that
              <br />
              speaks <span className="italic text-aura-gold">luxury.</span>
            </motion.h1>

            <motion.p
              className="mt-7 max-w-md text-sm leading-8 text-aura-text/75"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.75, ease }}
            >
              Discover beauty without compromise. From beautiful hair
              to captivating fragrances, find the little luxuries that
              make every moment feel extraordinary.
            </motion.p>

            <motion.div
              className="mt-9 flex flex-wrap items-center gap-6"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.75, ease }}
            >
              <Link
                to="/shop"
                style={{ color: '#F8EDE8', backgroundColor: '#4A192F' }}
                className="group inline-flex items-center gap-4 px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition duration-300 hover:-translate-y-1 hover:bg-aura-wine hover:shadow-lg"
              >
                Shop Collection
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/about"
                className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-aura-burgundy transition hover:text-aura-gold"
              >
                Discover AURA
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </motion.div>

            <motion.div
              className="mt-12 flex items-center gap-3"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              <Sparkles size={16} className="text-aura-gold" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-aura-text/60">
                Luxury in every detail
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            className="relative order-1 h-[420px] overflow-hidden md:order-2 md:h-[580px]"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease }}
          >
            <motion.img
              src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=85"
              alt="Beauty editorial portrait"
              className="h-full w-full object-cover object-center"
              initial={shouldReduceMotion ? false : { scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5, ease }}
            />

            <motion.div
              className="absolute bottom-6 left-6 bg-aura-ivory/95 px-6 py-5"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.7, ease }}
            >
              <p className="font-display text-3xl italic text-aura-burgundy">
                Feel beautiful.
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-aura-text/65">
                Every day. Every moment.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* COLLECTIONS */}
      <section className="bg-aura-ivory px-5 py-20 md:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="mb-12 text-center">
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-gold">
              Explore AURA
            </span>

            <h2 className="mt-4 font-display text-5xl text-aura-burgundy md:text-6xl">
              A world of beauty
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-xs leading-7 text-aura-text/65">
              Everything you need to express your beauty, confidence
              and individuality.
            </p>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">
            {collections.map((collection, index) => (
              <Reveal key={collection.name} delay={index * 0.15}>
                <Link
                  to={collection.link}
                  className="group relative block h-[390px] overflow-hidden sm:h-[500px]"
                >
                  <img
                    src={collection.image}
                    alt={collection.name}
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent transition-colors duration-500 group-hover:from-black/75" />

                  <div className="absolute bottom-0 left-0 p-8 text-white sm:p-12">
                    <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-white/80">
                      Discover the collection
                    </p>

                    <h3 className="font-display text-4xl sm:text-5xl">
                      {collection.name}
                    </h3>

                    <p className="mt-3 text-xs text-white/80">
                      {collection.description}
                    </p>

                    <span className="mt-7 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em]">
                      Explore now
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-2"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-aura-blush px-5 py-20 md:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-gold">
                Handpicked for you
              </span>

              <h2 className="mt-3 font-display text-5xl text-aura-burgundy md:text-6xl">
                The AURA edit
              </h2>

              <p className="mt-3 text-xs text-aura-text/65">
                Discover a few of our beauty favourites.
              </p>
            </div>

            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-aura-burgundy transition hover:text-aura-gold"
            >
              View all products
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </Reveal>

          {loadingProducts ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[4/5] bg-aura-ivory" />
                  <div className="mt-4 h-3 w-1/2 bg-aura-rose/40" />
                  <div className="mt-3 h-6 w-3/4 bg-aura-rose/40" />
                  <div className="mt-3 h-3 w-1/3 bg-aura-rose/40" />
                </div>
              ))}
            </div>
          ) : productError ? (
            <div className="bg-aura-ivory px-6 py-12 text-center">
              <p className="text-sm text-aura-burgundy">
                Featured products could not be loaded.
              </p>
              <Link
                to="/shop"
                className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy hover:text-aura-gold"
              >
                Browse all products <ArrowRight size={14} />
              </Link>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-aura-ivory px-6 py-12 text-center">
              <p className="font-display text-3xl text-aura-burgundy">
                Something beautiful is coming.
              </p>
              <p className="mt-3 text-xs text-aura-text/65">
                Our featured collection will be available here soon.
              </p>
              <Link
                to="/shop"
                className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy hover:text-aura-gold"
              >
                Explore the shop <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-6">
              {products.map((product, index) => {
                const image = product.images?.[0]?.url

                return (
                  <Reveal key={product._id} delay={index * 0.1}>
                    <motion.div
                      whileHover={shouldReduceMotion ? {} : { y: -7 }}
                      transition={{ duration: 0.3, ease }}
                    >
                      <Link
                        to={`/product/${product._id}`}
                        className="group block"
                      >
                        <div className="relative aspect-[4/5] overflow-hidden bg-aura-ivory">
                          {image ? (
                            <img
                              src={image}
                              alt={product.images?.[0]?.alt || product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-4 text-center">
                              <span className="font-display text-2xl text-aura-burgundy">
                                AURA
                              </span>
                            </div>
                          )}

                          <span className="absolute left-3 top-3 bg-aura-ivory px-3 py-2 text-[8px] font-semibold tracking-[0.15em] text-aura-burgundy transition-colors duration-300 group-hover:bg-aura-burgundy group-hover:text-aura-ivory">
                            AURA EDIT
                          </span>
                        </div>

                        <div className="pt-4">
                          <p className="text-[8px] font-semibold tracking-[0.18em] text-aura-gold">
                            {product.category === 'hair'
                              ? 'HAIR COLLECTION'
                              : 'PERFUME COLLECTION'}
                          </p>

                          <h3 className="mt-2 font-display text-xl text-aura-burgundy transition-colors duration-300 group-hover:text-aura-gold sm:text-2xl">
                            {product.name}
                          </h3>

                          <p className="mt-2 text-xs font-medium text-aura-text">
                            R {Number(product.price).toLocaleString('en-ZA', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  </Reveal>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* CAMPAIGN BANNER */}
      <section className="relative min-h-[430px] overflow-hidden bg-aura-wine">
        <motion.img
          src="https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=1600&q=85"
          alt="Luxury beauty products"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          initial={false}
          animate={
            shouldReduceMotion
              ? { scale: 1 }
              : { scale: [1, 1.06, 1] }
          }
          transition={{
            duration: 18,
            repeat: shouldReduceMotion ? 0 : Infinity,
            ease: 'easeInOut',
          }}
        />

        <div className="relative mx-auto flex min-h-[430px] max-w-[1440px] items-center justify-center px-6 py-20 text-center">
          <Reveal className="max-w-2xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-aura-ivory">
              A little more luxury
            </span>

            <h2 className="mt-6 font-display text-5xl leading-tight text-white sm:text-6xl md:text-7xl">
              Your beauty.
              <br />
              Your signature.
            </h2>

            <p className="mx-auto mt-6 max-w-md text-xs leading-7 text-white/80">
              Make every detail count. Find the pieces that make
              you feel like the best version of yourself.
            </p>

            <Link
              to="/shop"
              style={{ color: '#4A192F', backgroundColor: '#F8EDE8' }}
              className="group mt-9 inline-flex items-center gap-4 px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
            >
              Find your favourite
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ABOUT AURA */}
      <section className="bg-aura-ivory px-5 py-20 md:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 md:grid-cols-2 lg:gap-20">
          <Reveal direction="left">
            <div className="group relative h-[420px] overflow-hidden sm:h-[520px]">
              <img
                src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=1000&q=85"
                alt="AURA beauty inspiration"
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
          </Reveal>

          <Reveal direction="right" delay={0.1}>
            <div className="max-w-lg">
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-gold">
                A little about us
              </span>

              <h2 className="mt-5 font-display text-5xl leading-[1.05] text-aura-burgundy md:text-6xl">
                More than beauty.
                <br />
                It's a feeling.
              </h2>

              <p className="mt-7 text-sm leading-8 text-aura-text/75">
                At AURA, we believe beauty is found in the details.
                Our world brings together carefully selected hair
                and fragrances to help you express your own style.
              </p>

              <p className="mt-4 text-sm leading-8 text-aura-text/75">
                Because feeling good about yourself should never
                be an occasional thing. It should be part of every day.
              </p>

              <Link
                to="/about"
                className="group mt-9 inline-flex items-center gap-4 border-b border-aura-burgundy pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy transition hover:text-aura-gold"
              >
                Get to know AURA
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-aura-blush px-5 py-20 md:px-12 lg:py-28">
        <div className="mx-auto max-w-[1200px]">
          <Reveal className="mb-12 text-center">
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-gold">
              Kind words
            </span>

            <h2 className="mt-4 font-display text-5xl text-aura-burgundy md:text-6xl">
              The AURA feeling
            </h2>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Reveal key={index} delay={index * 0.12}>
                <motion.div
                  className="h-full bg-aura-ivory px-7 py-9 sm:px-9"
                  whileHover={shouldReduceMotion ? {} : { y: -6 }}
                  transition={{ duration: 0.3, ease }}
                >
                  <div className="flex gap-1 text-aura-gold">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={13} fill="currentColor" />
                    ))}
                  </div>

                  <p className="mt-7 font-display text-2xl leading-snug text-aura-burgundy">
                    “{testimonial.quote}”
                  </p>

                  <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-aura-gold">
                    {testimonial.name}
                  </p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-aura-burgundy px-5 py-20 text-center md:py-24">
        <Reveal className="mx-auto max-w-xl">
          <motion.div
            animate={shouldReduceMotion ? {} : { y: [0, -5, 0] }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Mail className="mx-auto text-aura-rose" size={25} />
          </motion.div>

          <span className="mt-5 block text-[10px] font-semibold uppercase tracking-[0.3em] text-aura-rose">
            Stay in the know
          </span>

          <h2 className="mt-4 font-display text-5xl text-aura-ivory sm:text-6xl">
            A little note from AURA
          </h2>

          <p className="mx-auto mt-5 max-w-md text-xs leading-7 text-aura-ivory/70">
            Be the first to discover new arrivals, exclusive offers
            and a little inspiration for your everyday beauty.
          </p>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="mx-auto mt-9 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="Enter your email address"
              className="min-w-0 flex-1 border border-aura-rose/40 bg-white/10 px-5 py-4 text-xs text-white outline-none transition-colors duration-300 placeholder:text-white/50 focus:border-aura-rose"
            />

            <button
              type="submit"
              style={{ color: '#4A192F', backgroundColor: '#F8EDE8' }}
              className="px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg"
            >
              Subscribe
            </button>
          </form>

          <p className="mt-4 text-[9px] text-aura-ivory/50">
            Newsletter signup will be connected to the backend later.
          </p>
        </Reveal>
      </section>

    </main>
  )
}

export default Home
