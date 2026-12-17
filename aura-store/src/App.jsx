
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

// Customer layout
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Customer pages
import Home from './pages/Home'
import Shop from './pages/Shop'
import Hair from './pages/Hair'
import Perfumes from './pages/Perfumes'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import Account from './pages/Account'
import MyOrders from './pages/MyOrders'
import OrderDetails from './pages/OrderDetails'
import About from './pages/About'
import Contact from './pages/Contact'

// Admin pages
import AdminDashboard from './admin/AdminDashboard'
import AdminProducts from './admin/AdminProducts'
import AdminCustomers from './admin/AdminCustomers'
import AdminInventory from './admin/AdminInventory'
import AdminOrders from './admin/AdminOrders'
import AdminSettings from './admin/AdminSettings'

function App() {
  const location = useLocation()

  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="flex min-h-screen flex-col">
      {!isAdminRoute && <Navbar />}

      <main className="flex-1">
        <Routes>
          {/* Customer storefront */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/hair" element={<Hair />} />
          <Route path="/perfumes" element={<Perfumes />} />

          {/* Products */}
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* Shopping */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />

          {/* Customer account */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/account" element={<Account />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/order/:id" element={<OrderDetails />} />

          {/* Information pages */}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Admin dashboard */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/inventory" element={<AdminInventory />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/settings" element={<AdminSettings />} />

          {/* Unknown pages */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  )
}

export default App
