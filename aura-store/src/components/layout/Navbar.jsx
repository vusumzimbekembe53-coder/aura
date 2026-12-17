
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Menu,
  X,
  UserRound,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Logo from '../../assets/logo.png'

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Shop All', href: '/shop' },
  { name: 'Hair', href: '/hair' },
  { name: 'Perfumes', href: '/perfumes' },
  { name: 'About Us', href: '/about' },
  { name: 'Contact', href: '/contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    closeMenu()
  }, [location.pathname])

  useEffect(() => {
    const updateCartCount = () => {
      try {
        const savedBag = JSON.parse(
          localStorage.getItem('aura-bag') || '[]'
        )

        const total = savedBag.reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        )

        setCartCount(total)
      } catch {
        setCartCount(0)
      }
    }

    updateCartCount()

    window.addEventListener('storage', updateCartCount)
    window.addEventListener('aura-bag-updated', updateCartCount)

    return () => {
      window.removeEventListener('storage', updateCartCount)
      window.removeEventListener('aura-bag-updated', updateCartCount)
    }
  }, [])

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/', { replace: true })
  }

  const accountLink = user?.role === 'admin' ? '/admin' : '/account'

  return (
    <header className="relative z-50 w-full">
      {/* Announcement Bar */}
      <div className="bg-aura-burgundy px-4 py-2 text-center text-[10px] tracking-[0.2em] text-white sm:text-xs">
        LUXURY · BEAUTY · STYLE · MORE
      </div>

      {/* Main Navigation */}
      <div className="border-b border-aura-rose/40 bg-aura-blush">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-12">

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-start text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aura-burgundy md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Desktop Left Navigation */}
          <nav className="hidden flex-1 items-center gap-7 md:flex lg:gap-10">
            {navigation.slice(0, 3).map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-[11px] font-medium uppercase tracking-[0.13em] text-aura-text transition-colors hover:text-aura-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Brand Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center justify-center"
            aria-label="AURA Home"
          >
            <img
              src={Logo}
              alt="AURA Beauty and Luxury"
              className="h-12 w-auto object-contain sm:h-16"
            />
          </Link>

          {/* Desktop Right Navigation */}
          <nav className="hidden flex-1 items-center justify-end gap-7 md:flex lg:gap-10">
            {navigation.slice(3).map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-[11px] font-medium uppercase tracking-[0.13em] text-aura-text transition-colors hover:text-aura-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Account and Shopping Actions */}
          <div className="flex flex-1 items-center justify-end gap-4 md:ml-6 md:flex-none">

            {user ? (
              <>
                <Link
                  to={accountLink}
                  aria-label={
                    user.role === 'admin'
                      ? 'Admin dashboard'
                      : 'My account'
                  }
                  className="flex items-center gap-1.5 text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy"
                >
                  <UserRound size={19} strokeWidth={1.5} />
                  <span className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] sm:inline">
                    {user.role === 'admin' ? 'Admin' : 'My Account'}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden items-center gap-1.5 text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy lg:flex"
                  aria-label="Sign out"
                >
                  <LogOut size={17} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
                    Sign Out
                  </span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                aria-label="Login to your account"
                className="flex items-center gap-1.5 text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy"
              >
                <UserRound size={19} strokeWidth={1.5} />
                <span className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] sm:inline">
                  Login
                </span>
              </Link>
            )}

            {/* Shopping Bag */}
            <Link
              to="/cart"
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-burgundy"
            >
              <ShoppingBag size={21} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-aura-burgundy px-1 text-[9px] font-semibold text-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          id="mobile-navigation"
          className={`overflow-hidden border-t border-aura-rose/40 bg-aura-blush transition-all duration-300 md:hidden ${
            menuOpen
              ? 'max-h-[600px] opacity-100'
              : 'max-h-0 border-transparent opacity-0'
          }`}
        >
          <nav className="flex flex-col px-6 py-5">
            {navigation.map((item, index) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={closeMenu}
                className={`py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-aura-burgundy ${
                  index !== navigation.length - 1
                    ? 'border-b border-aura-rose/30'
                    : ''
                }`}
              >
                {item.name}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  to={accountLink}
                  onClick={closeMenu}
                  className="flex items-center gap-3 border-t border-aura-rose/30 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy transition-colors hover:text-aura-wine"
                >
                  <UserRound size={17} />
                  {user.role === 'admin' ? 'Admin Dashboard' : 'My Account'}
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t border-aura-rose/30 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy transition-colors hover:text-aura-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-aura-burgundy"
                >
                  <LogOut size={17} />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center gap-3 border-t border-aura-rose/30 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-aura-burgundy transition-colors hover:text-aura-wine"
              >
                <UserRound size={17} />
                Login / My Account
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Navbar
