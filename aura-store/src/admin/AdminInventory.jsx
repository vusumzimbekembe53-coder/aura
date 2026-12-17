
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Boxes,
  Download,
  Eye,
  Package,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const PAGE_SIZE = 8

const getToken = () =>
  localStorage.getItem('aura-token') ||
  sessionStorage.getItem('aura-token')

const getStockStatus = (stock) => {
  if (stock <= 0) return 'Out of stock'
  if (stock <= 5) return 'Low stock'
  return 'In stock'
}

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)

const formatCategory = (category) =>
  category === 'hair' ? 'Hair' : 'Perfumes'

function AdminInventory() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [restockQuantity, setRestockQuantity] = useState('1')
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const token = getToken()

      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await fetch(`${API_URL}/products/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load inventory.')
      }

      setProducts(Array.isArray(data.products) ? data.products : [])
    } catch (err) {
      setError(err.message || 'Unable to load inventory.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts, refreshKey])

  const stats = useMemo(() => {
    const totalUnits = products.reduce(
      (total, product) => total + (Number(product.stock) || 0),
      0
    )

    const lowStock = products.filter(
      (product) => product.stock > 0 && product.stock <= 5
    ).length

    const outOfStock = products.filter(
      (product) => product.stock <= 0
    ).length

    const stockValue = products.reduce(
      (total, product) =>
        total +
        (Number(product.stock) || 0) *
          (Number(product.price) || 0),
      0
    )

    return {
      totalProducts: products.length,
      totalUnits,
      lowStock,
      outOfStock,
      stockValue,
    }
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query)

      const matchesCategory =
        category === 'all' || product.category === category

      const status = getStockStatus(Number(product.stock) || 0)

      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'in-stock' && status === 'In stock') ||
        (stockFilter === 'low-stock' && status === 'Low stock') ||
        (stockFilter === 'out-of-stock' && status === 'Out of stock')

      return matchesSearch && matchesCategory && matchesStock
    })
  }, [products, search, category, stockFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  )

  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search, category, stockFilter])

  const openRestockModal = (product) => {
    setSelectedProduct(product)
    setRestockQuantity('1')
    setActionError('')
  }

  const closeRestockModal = () => {
    if (saving) return
    setSelectedProduct(null)
    setActionError('')
  }

  const handleRestock = async (event) => {
    event.preventDefault()

    if (!selectedProduct) return

    const quantity = Number(restockQuantity)

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      setActionError('Enter a valid whole number greater than zero.')
      return
    }

    const currentStock = Number(selectedProduct.stock) || 0
    const newStock = currentStock + quantity

    if (!Number.isSafeInteger(newStock)) {
      setActionError('The resulting stock quantity is too large.')
      return
    }

    setSaving(true)
    setActionError('')

    try {
      const token = getToken()

      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await fetch(
        `${API_URL}/products/${selectedProduct._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            stock: newStock,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update stock.')
      }

      if (!data.product) {
        throw new Error('Stock update could not be confirmed.')
      }

      setProducts((previousProducts) =>
        previousProducts.map((product) =>
          product._id === data.product._id
            ? data.product
            : product
        )
      )

      setSelectedProduct(null)
      setRestockQuantity('1')
    } catch (err) {
      setActionError(err.message || 'Unable to update stock.')
    } finally {
      setSaving(false)
    }
  }

  const exportInventory = () => {
    const headers = [
      'Product',
      'SKU',
      'Category',
      'Available Stock',
      'Units Sold',
      'Price',
      'Stock Value',
      'Status',
    ]

    const rows = filteredProducts.map((product) => [
      product.name,
      product.sku || '',
      formatCategory(product.category),
      product.stock,
      product.sold || 0,
      product.price,
      (Number(product.stock) || 0) * (Number(product.price) || 0),
      getStockStatus(Number(product.stock) || 0),
    ])

    const escapeCSV = (value) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'aura-inventory.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const stockBadge = (stock) => {
    const status = getStockStatus(Number(stock) || 0)

    const styles = {
      'In stock': 'bg-green-100 text-green-800',
      'Low stock': 'bg-amber-100 text-amber-800',
      'Out of stock': 'bg-red-100 text-red-800',
    }

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      >
        {status}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8EDE8] px-4 py-8 text-[#38232D] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B98583]">
              AURA Administration
            </p>

            <h1 className="mt-2 font-serif text-4xl text-[#4A192F]">
              Inventory
            </h1>

            <p className="mt-2 text-sm text-[#806A72]">
              Monitor product quantities and manage your stock.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8A9A8] bg-white px-4 py-3 text-sm font-semibold text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportInventory}
              disabled={filteredProducts.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A192F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm font-medium text-red-800">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total products',
              value: stats.totalProducts,
              icon: Package,
              detail: 'Products in your catalogue',
            },
            {
              label: 'Available units',
              value: stats.totalUnits.toLocaleString('en-ZA'),
              icon: Boxes,
              detail: 'Total physical stock',
            },
            {
              label: 'Low stock alerts',
              value: stats.lowStock,
              icon: AlertTriangle,
              detail: 'Products with 1–5 units',
            },
            {
              label: 'Stock value',
              value: formatCurrency(stats.stockValue),
              icon: ArrowUpRight,
              detail: `${stats.outOfStock} products out of stock`,
            },
          ].map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-[#EAD8D5] bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-[#806A72]">
                      {stat.label}
                    </p>

                    <h2 className="mt-3 break-words text-2xl font-bold text-[#4A192F]">
                      {loading ? '—' : stat.value}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-[#F6E4E3] p-3 text-[#4A192F]">
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#9B858D]">
                  {stat.detail}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* FILTERS */}
        <div className="rounded-2xl border border-[#EAD8D5] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-[#4A192F]" />
            <h2 className="font-semibold text-[#4A192F]">
              Find products
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B858D]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or SKU..."
                className="w-full rounded-xl border border-[#EAD8D5] bg-[#FFFCFA] py-3 pl-11 pr-4 text-sm text-[#38232D] outline-none placeholder:text-[#AA979D] focus:border-[#4A192F] focus:ring-2 focus:ring-[#4A192F]/10"
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-xl border border-[#EAD8D5] bg-[#FFFCFA] px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#4A192F]"
            >
              <option value="all">All categories</option>
              <option value="hair">Hair</option>
              <option value="perfumes">Perfumes</option>
            </select>

            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
              className="rounded-xl border border-[#EAD8D5] bg-[#FFFCFA] px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#4A192F]"
            >
              <option value="all">All stock levels</option>
              <option value="in-stock">In stock</option>
              <option value="low-stock">Low stock</option>
              <option value="out-of-stock">Out of stock</option>
            </select>
          </div>
        </div>

        {/* INVENTORY TABLE */}
        <div className="overflow-hidden rounded-2xl border border-[#EAD8D5] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-[#F0E5E2] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-[#4A192F]">
                Product stock
              </h2>

              <p className="mt-1 text-xs text-[#806A72]">
                {filteredProducts.length} matching products
              </p>
            </div>

            <button
              type="button"
              onClick={exportInventory}
              disabled={filteredProducts.length === 0}
              className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-semibold text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:opacity-50 sm:self-auto"
            >
              <Download size={16} />
              Download report
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-20">
              <RefreshCw size={28} className="animate-spin text-[#4A192F]" />
              <p className="text-sm text-[#806A72]">
                Loading your inventory...
              </p>
            </div>
          ) : error ? (
            <div className="px-6 py-16 text-center">
              <Package size={35} className="mx-auto text-[#B98583]" />
              <p className="mt-3 text-sm text-[#806A72]">
                Inventory could not be displayed.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Package size={35} className="mx-auto text-[#B98583]" />

              <h3 className="mt-3 font-semibold text-[#4A192F]">
                No products found
              </h3>

              <p className="mt-1 text-sm text-[#806A72]">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead className="bg-[#FCF7F5]">
                    <tr className="text-xs uppercase tracking-wider text-[#806A72]">
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">SKU</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Available</th>
                      <th className="px-5 py-4">Sold</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0E5E2]">
                    {visibleProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="transition hover:bg-[#FFFCFA]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F6E4E3]">
                              {product.images?.[0]?.url ? (
                                <img
                                  src={product.images[0].url}
                                  alt={product.images[0].alt || product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[#B98583]">
                                  <Package size={21} />
                                </div>
                              )}
                            </div>

                            <div>
                              <p className="max-w-[220px] truncate text-sm font-semibold text-[#4A192F]">
                                {product.name}
                              </p>

                              {!product.isActive && (
                                <span className="mt-1 inline-block text-xs font-medium text-red-700">
                                  Inactive product
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#806A72]">
                          {product.sku || '—'}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#806A72]">
                          {formatCategory(product.category)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-semibold text-[#4A192F]">
                            {product.stock}
                          </span>
                          <span className="ml-1 text-xs text-[#9B858D]">
                            units
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#806A72]">
                          {product.sold || 0}
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-[#4A192F]">
                          {formatCurrency(product.price)}
                        </td>

                        <td className="px-5 py-4">
                          {stockBadge(product.stock)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => openRestockModal(product)}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#4A192F] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#321020]"
                            >
                              <Plus size={15} />
                              Restock
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col justify-between gap-3 border-t border-[#F0E5E2] px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-xs text-[#806A72]">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(
                    currentPage * PAGE_SIZE,
                    filteredProducts.length
                  )} of {filteredProducts.length}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    className="rounded-lg border border-[#EAD8D5] px-3 py-2 text-sm font-semibold text-[#4A192F] hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-2 text-sm text-[#806A72]">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    className="rounded-lg border border-[#EAD8D5] px-3 py-2 text-sm font-semibold text-[#4A192F] hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* RESTOCK MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#321020]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeRestockModal()
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B98583]">
                  Inventory management
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#4A192F]">
                  Restock product
                </h2>
              </div>

              <button
                type="button"
                onClick={closeRestockModal}
                disabled={saving}
                aria-label="Close restock window"
                className="rounded-lg p-2 text-[#4A192F] hover:bg-[#F6E4E3] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-[#FCF7F5] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6E4E3] text-[#4A192F]">
                  <Package size={22} />
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#4A192F]">
                    {selectedProduct.name}
                  </p>

                  <p className="mt-1 text-xs text-[#806A72]">
                    SKU: {selectedProduct.sku || '—'}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[#806A72]">
                    Current stock
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#4A192F]">
                    {selectedProduct.stock}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#806A72]">
                    Stock after restock
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#4A192F]">
                    {(Number(selectedProduct.stock) || 0) +
                      (Number(restockQuantity) || 0)}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleRestock} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="restockQuantity"
                  className="mb-2 block text-sm font-semibold text-[#4A192F]"
                >
                  Quantity to add
                </label>

                <input
                  id="restockQuantity"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={restockQuantity}
                  onChange={(event) =>
                    setRestockQuantity(event.target.value)
                  }
                  className="w-full rounded-xl border border-[#EAD8D5] px-4 py-3 text-[#38232D] outline-none focus:border-[#4A192F] focus:ring-2 focus:ring-[#4A192F]/10"
                />
              </div>

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                  {actionError}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeRestockModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#D8A9A8] px-4 py-3 text-sm font-semibold text-[#4A192F] hover:bg-[#F6E4E3] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#4A192F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Confirm restock'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminInventory
