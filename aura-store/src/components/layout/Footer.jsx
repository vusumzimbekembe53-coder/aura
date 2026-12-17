
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import Logo from '../../assets/logo.png'

function Footer() {
  return (
    <footer className="bg-aura-wine text-aura-ivory">

      {/* Main Footer */}
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-16 sm:px-10 md:grid-cols-2 lg:grid-cols-4 lg:px-12 lg:py-20">

        {/* Brand */}
        <div className="lg:col-span-1">
          <Link to="/" className="inline-block">
            <img
              src={Logo}
              alt="AURA"
              className="h-16 w-auto object-contain brightness-0 invert"
            />
          </Link>

          <p className="mt-6 max-w-xs text-sm leading-7 text-aura-ivory/65">
            Luxury in every detail — because you deserve more.
            Discover beauty, elegance and style with AURA.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-3 border-b border-aura-rose pb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-aura-ivory transition-colors hover:text-aura-rose"
          >
            Explore AURA
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-7 text-xs font-semibold uppercase tracking-[0.2em] text-aura-rose">
            Explore
          </h3>

          <ul className="space-y-4 text-sm text-aura-ivory/70">
            <li>
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to="/shop" className="transition-colors hover:text-white">
                Shop All
              </Link>
            </li>
            <li>
              <Link to="/hair" className="transition-colors hover:text-white">
                Luxury Hair
              </Link>
            </li>
            <li>
              <Link to="/perfumes" className="transition-colors hover:text-white">
                Perfumes
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h3 className="mb-7 text-xs font-semibold uppercase tracking-[0.2em] text-aura-rose">
            Customer Care
          </h3>

          <ul className="space-y-4 text-sm text-aura-ivory/70">
            <li>
              <Link to="/contact" className="transition-colors hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/faq" className="transition-colors hover:text-white">
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link to="/shipping" className="transition-colors hover:text-white">
                Shipping Information
              </Link>
            </li>
            <li>
              <Link to="/returns" className="transition-colors hover:text-white">
                Returns & Exchanges
              </Link>
            </li>
          </ul>
        </div>

        {/* Brand Message */}
        <div>
          <h3 className="mb-7 text-xs font-semibold uppercase tracking-[0.2em] text-aura-rose">
            The AURA Experience
          </h3>

          <p className="text-sm leading-7 text-aura-ivory/65">
            A little luxury goes a long way. Find pieces that make you
            feel confident, beautiful and effortlessly elegant.
          </p>

          <Link
            to="/about"
            className="mt-6 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-aura-ivory transition-colors hover:text-aura-rose"
          >
            Discover Our Story
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-6 py-6 text-center sm:px-10 md:flex-row md:text-left lg:px-12">

          <p className="text-[10px] tracking-[0.12em] text-aura-ivory/50">
            © {new Date().getFullYear()} AURA. ALL RIGHTS RESERVED.
          </p>

          <p className="text-[10px] tracking-[0.15em] text-aura-ivory/50">
            LUXURY · BEAUTY · STYLE
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
