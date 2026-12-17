
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react'

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const contactDetails = [
  {
    icon: Mail,
    title: 'Email Us',
    description: 'For general enquiries and assistance.',
    value: 'hello@aurabeauty.co.za',
    href: 'mailto:hello@aurabeauty.co.za',
  },
  {
    icon: Phone,
    title: 'Call Us',
    description: 'Speak to us about your enquiry.',
    value: 'Contact our team',
    href: 'mailto:hello@aurabeauty.co.za',
  },
  {
    icon: Clock,
    title: 'Business Hours',
    description: 'Our expected customer support hours.',
    value: 'Monday – Friday, 9am – 5pm',
    href: null,
  },
]

function Contact() {
  const [form, setForm] = useState(initialForm)
  const [submitted, setSubmitted] = useState(false)

  const whatsappNumber = '' // Add the business WhatsApp number with country code, without + or spaces.

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const subject = encodeURIComponent(
      form.subject || 'AURA Website Enquiry'
    )

    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
    )

    window.location.href =
      `mailto:hello@aurabeauty.co.za?subject=${subject}&body=${body}`

    setSubmitted(true)
  }

  const whatsappMessage = encodeURIComponent(
    'Hello AURA! I would like to make an enquiry.'
  )

  return (
    <main className="overflow-hidden bg-aura-blush">

      {/* Hero */}
      <section className="relative grid min-h-[440px] items-center lg:min-h-[520px] lg:grid-cols-2">

        <div className="px-6 py-20 sm:px-12 lg:px-16 xl:px-24">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-aura-gold">
              We're here for you
            </p>

            <h1 className="mt-7 font-display text-6xl leading-[0.95] text-aura-burgundy sm:text-7xl lg:text-[82px]">
              Let's talk.
              <span className="mt-2 block italic text-aura-gold">
                We'd love to hear from you.
              </span>
            </h1>

            <p className="mt-7 max-w-md text-sm leading-8 text-aura-text/65">
              Have a question about a product, an order or simply
              want to say hello? Our team would love to assist.
            </p>
          </motion.div>
        </div>

        <div className="relative min-h-[350px] lg:h-full">
          <img
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=85"
            alt="Elegant lifestyle details"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-aura-burgundy/10" />

          <div className="absolute bottom-8 left-8 bg-aura-blush/90 px-6 py-5 backdrop-blur-sm">
            <p className="font-display text-2xl italic text-aura-burgundy">
              Every conversation matters.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section className="bg-white px-6 py-16 sm:px-12 lg:px-20 lg:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-3">
          {contactDetails.map((detail, index) => {
            const Icon = detail.icon

            return (
              <motion.div
                key={detail.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
                className="border-b border-aura-rose/40 pb-8 md:border-b-0 md:border-r md:pb-0 md:pr-7 last:border-0"
              >
                <div className="flex h-12 w-12 items-center justify-center bg-aura-blush text-aura-burgundy">
                  <Icon size={21} strokeWidth={1.4} />
                </div>

                <h2 className="mt-6 font-display text-2xl text-aura-burgundy">
                  {detail.title}
                </h2>

                <p className="mt-2 text-xs leading-6 text-aura-text/55">
                  {detail.description}
                </p>

                {detail.href ? (
                  <a
                    href={detail.href}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-aura-burgundy transition-colors hover:text-aura-gold"
                  >
                    {detail.value}
                    <ArrowUpRight size={13} />
                  </a>
                ) : (
                  <p className="mt-4 text-xs font-medium text-aura-burgundy">
                    {detail.value}
                  </p>
                )}
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Contact Form */}
      <section className="px-6 py-20 sm:px-12 lg:px-20 lg:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">

          {/* Left Content */}
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-aura-gold">
              Get in touch
            </p>

            <h2 className="mt-5 font-display text-5xl leading-tight text-aura-burgundy sm:text-6xl">
              We're only a message away.
            </h2>

            <p className="mt-7 text-sm leading-8 text-aura-text/65">
              Whether you need help choosing the perfect product,
              have a question about your delivery or need assistance
              with an order, we're happy to help.
            </p>

            <div className="mt-12 border border-aura-rose/40 bg-white p-7">
              <div className="flex h-12 w-12 items-center justify-center bg-aura-blush text-aura-burgundy">
                <MessageCircle size={22} />
              </div>

              <h3 className="mt-6 font-display text-2xl text-aura-burgundy">
                Prefer WhatsApp?
              </h3>

              <p className="mt-3 text-xs leading-6 text-aura-text/55">
                Send us a message directly. We're happy to assist
                with your questions.
              </p>

              {whatsappNumber ? (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-3 bg-aura-burgundy px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-aura-wine"
                >
                  Chat on WhatsApp
                  <ArrowUpRight size={15} />
                </a>
              ) : (
                <p className="mt-6 text-xs leading-6 text-aura-gold">
                  WhatsApp contact details will be added once the
                  business number is provided.
                </p>
              )}
            </div>
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white p-6 shadow-sm sm:p-10"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-aura-gold">
              Send us a message
            </p>

            <h3 className="mt-3 font-display text-3xl text-aura-burgundy">
              How can we help?
            </h3>

            {submitted && (
              <div className="mt-6 border border-aura-rose/50 bg-aura-blush p-4 text-xs leading-6 text-aura-burgundy">
                Your email application should open with your enquiry.
                Please send the email to complete your message.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em] text-aura-text"
                >
                  Your Name *
                </label>

                <input
                  id="contact-name"
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full border border-aura-rose/40 bg-aura-blush/30 px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em] text-aura-text"
                >
                  Email Address *
                </label>

                <input
                  id="contact-email"
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full border border-aura-rose/40 bg-aura-blush/30 px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em] text-aura-text"
                >
                  Subject *
                </label>

                <select
                  id="contact-subject"
                  required
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  className="w-full border border-aura-rose/40 bg-aura-blush/30 px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                >
                  <option value="">Select an enquiry</option>
                  <option value="Product Enquiry">Product Enquiry</option>
                  <option value="Order Assistance">Order Assistance</option>
                  <option value="Delivery Enquiry">Delivery Enquiry</option>
                  <option value="Returns and Exchanges">Returns & Exchanges</option>
                  <option value="Other Enquiry">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-[10px] font-medium uppercase tracking-[0.15em] text-aura-text"
                >
                  Your Message *
                </label>

                <textarea
                  id="contact-message"
                  required
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Tell us how we can help..."
                  className="w-full resize-none border border-aura-rose/40 bg-aura-blush/30 px-4 py-4 text-sm outline-none transition focus:border-aura-burgundy"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 bg-aura-burgundy px-8 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-aura-wine"
              >
                Send Enquiry
                <Send size={15} />
              </button>

              <p className="text-center text-[10px] leading-5 text-aura-text/45">
                By sending this enquiry, you agree that AURA may use
                your details to respond to your message.
              </p>
            </form>
          </motion.div>
        </div>
      </section>

      {/* FAQ CTA */}
      <section className="bg-aura-burgundy px-6 py-20 text-center sm:px-12 lg:py-24">
        <Sparkles className="mx-auto text-aura-rose" size={24} strokeWidth={1.2} />

        <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.25em] text-aura-rose">
          Need a quick answer?
        </p>

        <h2 className="mt-5 font-display text-4xl text-white sm:text-5xl">
          We may already have the answer.
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/60">
          Visit our frequently asked questions page for helpful
          information about shopping, orders and delivery.
        </p>

        <Link
          to="/faq"
          className="mt-8 inline-flex items-center gap-3 border border-white/60 px-8 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-aura-burgundy"
        >
          Visit FAQs
          <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  )
}

export default Contact
