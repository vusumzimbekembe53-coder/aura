
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Sparkles,
  Star,
} from 'lucide-react'

const values = [
  {
    number: '01',
    icon: Heart,
    title: 'Beauty in Every Detail',
    description:
      'We believe beauty is found in the little things. Every choice should make you feel confident, elegant and uniquely yourself.',
  },
  {
    number: '02',
    icon: Sparkles,
    title: 'Everyday Luxury',
    description:
      'Luxury should feel personal. We bring together carefully selected beauty essentials that add something special to your everyday life.',
  },
  {
    number: '03',
    icon: Star,
    title: 'Confidence First',
    description:
      'Our goal is simple: to help you express your style, embrace your individuality and feel beautiful in your own way.',
  },
]

function About() {
  return (
    <main className="overflow-hidden bg-aura-blush">

      {/* Hero */}
      <section className="relative grid min-h-[620px] items-center lg:min-h-[700px] lg:grid-cols-2">

        <div className="relative z-10 px-6 py-20 sm:px-12 lg:px-16 xl:px-24">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-aura-gold">
              The world of AURA
            </p>

            <h1 className="mt-7 max-w-xl font-display text-6xl leading-[0.95] text-aura-burgundy sm:text-7xl lg:text-[82px]">
              More than beauty.
              <span className="mt-2 block italic text-aura-gold">
                It's a feeling.
              </span>
            </h1>

            <p className="mt-8 max-w-md text-sm leading-8 text-aura-text/70">
              AURA is a beauty and lifestyle destination created for
              those who appreciate elegance, individuality and the
              little luxuries that make every day feel special.
            </p>

            <Link
              to="/shop"
              className="mt-10 inline-flex items-center gap-4 bg-aura-burgundy px-8 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-aura-wine"
            >
              Discover AURA
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1 }}
          className="relative min-h-[480px] lg:h-full"
        >
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1400&q=90"
            alt="Elegant fashion and beauty editorial"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-aura-burgundy/10" />

          <div className="absolute bottom-8 left-8 border border-white/50 bg-aura-blush/90 px-6 py-5 backdrop-blur-sm sm:bottom-12 sm:left-12">
            <p className="font-display text-3xl italic text-aura-burgundy">
              Feel beautiful.
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-aura-text/60">
              Feel like yourself.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Brand Introduction */}
      <section className="bg-white px-6 py-24 sm:px-12 lg:px-20 lg:py-32">
        <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2 lg:gap-24">

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=1000&q=85"
              alt="Luxury beauty and fashion inspiration"
              className="h-[480px] w-full object-cover sm:h-[580px]"
            />

            <div className="absolute -bottom-7 -right-4 bg-aura-blush px-7 py-6 sm:-right-8 sm:px-10">
              <p className="font-display text-4xl italic text-aura-burgundy">
                AURA
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-aura-text/60">
                Luxury in every detail
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
              Our Story
            </p>

            <h2 className="mt-5 font-display text-5xl leading-tight text-aura-burgundy sm:text-6xl">
              A little luxury goes a long way.
            </h2>

            <div className="mt-8 space-y-5 text-sm leading-8 text-aura-text/65">
              <p>
                AURA was created around a simple idea: feeling beautiful
                should never have to be complicated. We believe the
                products you choose can be more than everyday essentials.
                They can be an expression of who you are.
              </p>

              <p>
                From beautiful hair to captivating fragrances, AURA
                brings together products that celebrate personal style,
                confidence and self-expression.
              </p>

              <p>
                Whether you're refreshing your look, discovering a new
                fragrance or treating yourself to something special,
                we're here to make every experience feel a little more
                luxurious.
              </p>
            </div>

            <div className="mt-9 h-px w-20 bg-aura-gold" />

            <p className="mt-6 font-display text-2xl italic text-aura-burgundy">
              Because you deserve more.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Brand Statement */}
      <section className="relative overflow-hidden bg-aura-burgundy px-6 py-24 text-center sm:px-12 lg:py-32">
        <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-white/10" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-3xl"
        >
          <Sparkles className="mx-auto text-aura-rose" size={25} strokeWidth={1} />

          <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.3em] text-aura-rose">
            The AURA Philosophy
          </p>

          <h2 className="mt-8 font-display text-5xl leading-tight text-white sm:text-6xl lg:text-7xl">
            Luxury isn't just what you wear.
            <span className="block italic text-aura-rose">
              It's how you feel.
            </span>
          </h2>

          <p className="mx-auto mt-8 max-w-xl text-sm leading-8 text-white/65">
            Every woman deserves to feel confident, appreciated and
            beautiful. That's the feeling we want every AURA experience
            to leave behind.
          </p>
        </motion.div>
      </section>

      {/* Values */}
      <section className="px-6 py-24 sm:px-12 lg:px-20 lg:py-32">
        <div className="mx-auto max-w-[1200px]">

          <div className="mx-auto mb-16 max-w-xl text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
              What matters to us
            </p>

            <h2 className="mt-5 font-display text-5xl text-aura-burgundy sm:text-6xl">
              The AURA Difference
            </h2>

            <p className="mt-5 text-sm leading-7 text-aura-text/60">
              Everything we do is guided by the feeling we want you
              to experience.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map((value, index) => {
              const Icon = value.icon

              return (
                <motion.div
                  key={value.number}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12, duration: 0.6 }}
                  className="border border-aura-rose/40 bg-white p-8 transition-colors hover:border-aura-burgundy/40 sm:p-10"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl italic text-aura-gold">
                      {value.number}
                    </span>

                    <Icon size={23} strokeWidth={1.2} className="text-aura-burgundy" />
                  </div>

                  <h3 className="mt-10 font-display text-3xl text-aura-burgundy">
                    {value.title}
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-aura-text/60">
                    {value.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Editorial Image Banner */}
      <section className="relative h-[440px] overflow-hidden sm:h-[550px]">
        <img
          src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&q=90"
          alt="Fashion and beauty editorial"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-aura-wine/45" />

        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/80">
            Your beauty. Your style. Your AURA.
          </p>

          <h2 className="mt-6 font-display text-5xl text-white sm:text-7xl">
            Make every detail count.
          </h2>

          <Link
            to="/shop"
            className="mt-9 inline-flex items-center gap-3 border border-white px-8 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-aura-burgundy"
          >
            Shop the Collection
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-aura-blush px-6 py-24 text-center sm:px-12 lg:py-28">
        <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
          Your AURA moment starts here
        </p>

        <h2 className="mx-auto mt-6 max-w-2xl font-display text-5xl leading-tight text-aura-burgundy sm:text-6xl">
          Discover something beautiful.
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-aura-text/60">
          Explore our collections and find the little luxuries
          that make you feel like you.
        </p>

        <Link
          to="/shop"
          className="mt-9 inline-flex items-center gap-3 bg-aura-burgundy px-9 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-aura-wine"
        >
          Explore the Collection
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  )
}

export default About
