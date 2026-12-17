import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  Eye,
  X,
  Upload,
  ImagePlus,
  Check,
  AlertTriangle,
  Sparkles,
  Tag,
  Boxes,
  XCircle,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '')

const emptyForm = {
  name: '',
  sku: '',
  category: 'hair',
  price: '',
  compareAtPrice: '',
  stock: '',
  status: 'Active',
  description: '',
  images: [],
  isFeatured: false,
  tags: '',
  texture: '',
  lengths: '16, 18, 20, 22, 24',
  laceType: '',
  colour: '',
  brand: '',
  scentProfile: '',
  fragranceFamily: '',
  sizes: '30, 50, 75, 100',
  gender: '',
}

const formatPrice = (price) =>
  `R${Number(price || 0).toLocaleString('en-ZA')}`

const getToken = () =>
  localStorage.getItem('aura-token') ||
  sessionStorage.getItem('aura-token')

const getProductImage = (product) => product.images?.[0]?.url || ''

const getProductStatus = (product) =>
  product.isActive ? 'Active' : 'Draft'

const getCategoryLabel = (category) =>
  category === 'hair' ? 'Hair' : 'Perfumes'

const parseNumberList = (value) =>
  value
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isFinite(item) && item > 0)

const getErrorMessage = (data, fallback) =>
  data?.message || fallback

const AdminProducts = () => {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadProducts = async () => {
    const token = getToken()

    if (!token) {
      setPageError('Your admin session has expired. Please log in again.')
      setLoading(false)
      return
    }

    setLoading(true)
    setPageError('')

    try {
      const response = await fetch(`${API_URL}/products/admin/all`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Unable to load products.')
        )
      }

      setProducts(Array.isArray(data.products) ? data.products : [])
    } catch (error) {
      setPageError(
        error.message || 'Unable to connect to the products service.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productName = (product.name || '').toLowerCase()
      const productSku = (product.sku || '').toLowerCase()
      const searchTerm = search.toLowerCase()

      const matchesSearch =
        productName.includes(searchTerm) ||
        productSku.includes(searchTerm)

      const matchesCategory =
        category === 'All' || product.category === category

      const matchesStatus =
        status === 'All' || getProductStatus(product) === status

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, search, category, status])

  const activeCount = products.filter(
    (product) => product.isActive
  ).length

  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= 5
  ).length

  const outOfStockCount = products.filter(
    (product) => Number(product.stock) === 0
  ).length

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.price || 0) * Number(product.stock || 0),
    0
  )

  const openAddModal = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingId(product._id)

    setForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || 'hair',
      price: String(product.price ?? ''),
      compareAtPrice:
        product.compareAtPrice == null
          ? ''
          : String(product.compareAtPrice),
      stock: String(product.stock ?? 0),
      status: product.isActive ? 'Active' : 'Draft',
      description: product.description || '',
      images: Array.isArray(product.images)
        ? product.images.map((image) => ({ ...image }))
        : [],
      isFeatured: Boolean(product.isFeatured),
      tags: Array.isArray(product.tags)
        ? product.tags.join(', ')
        : '',
      texture: product.hairDetails?.texture || '',
      lengths: Array.isArray(product.hairDetails?.lengths)
        ? product.hairDetails.lengths.join(', ')
        : '',
      laceType: product.hairDetails?.laceType || '',
      colour: product.hairDetails?.colour || '',
      brand: product.perfumeDetails?.brand || '',
      scentProfile: product.perfumeDetails?.scentProfile || '',
      fragranceFamily: product.perfumeDetails?.fragranceFamily || '',
      sizes: Array.isArray(product.perfumeDetails?.sizes)
        ? product.perfumeDetails.sizes.join(', ')
        : '',
      gender: product.perfumeDetails?.gender || '',
    })

    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving || uploading) return

    setModalOpen(false)
    setEditingId(null)
    setForm({ ...emptyForm })
    setFormError('')
  }

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files || [])

    // Reset the input so the same file can be selected again if needed.
    event.target.value = ''

    if (files.length === 0) return

    const remainingSlots = 8 - form.images.length

    if (remainingSlots <= 0) {
      setFormError('A product can have a maximum of 8 images.')
      return
    }

    if (files.length > remainingSlots) {
      setFormError(
        `You can upload ${remainingSlots} more image(s). A maximum of 8 is allowed.`
      )
      return
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith('image/')
    )

    if (invalidFile) {
      setFormError('Please select valid image files.')
      return
    }

    const oversizedFile = files.find(
      (file) => file.size > 5 * 1024 * 1024
    )

    if (oversizedFile) {
      setFormError('Each image must be smaller than 5MB.')
      return
    }

    const token = getToken()

    if (!token) {
      setFormError('Your admin session has expired. Please log in again.')
      return
    }

    const formData = new FormData()

    files.forEach((file) => {
      formData.append('images', file)
    })

    setUploading(true)
    setFormError('')

    try {
      const response = await fetch(
        `${API_URL}/upload/product-images`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Unable to upload product images.')
        )
      }

      const uploadedImages = Array.isArray(data.images)
        ? data.images.map((image) => ({
            url: image.url,
            publicId: image.publicId || '',
            alt: form.name.trim() || 'AURA product image',
          }))
        : []

      if (uploadedImages.length === 0) {
        throw new Error('The image upload did not return any images.')
      }

      setForm((current) => ({
        ...current,
        images: [...current.images, ...uploadedImages],
      }))
    } catch (error) {
      setFormError(error.message || 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const addImageUrl = (event) => {
    event.preventDefault()

    const urlInput = event.currentTarget.elements.imageUrl
    const url = urlInput.value.trim()

    if (!url) return

    try {
      const parsedUrl = new URL(url)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Invalid image URL')
      }
    } catch {
      setFormError('Please enter a valid image URL.')
      return
    }

    if (form.images.length >= 8) {
      setFormError('A product can have a maximum of 8 images.')
      return
    }

    setForm((current) => ({
      ...current,
      images: [
        ...current.images,
        {
          url,
          publicId: '',
          alt: current.name.trim() || 'AURA product image',
        },
      ],
    }))

    urlInput.value = ''
    setFormError('')
  }

  const removeImage = (indexToRemove) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter(
        (_, index) => index !== indexToRemove
      ),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setNotice('')

    if (!form.name.trim() || !form.sku.trim()) {
      setFormError('Please enter the product name and SKU.')
      return
    }

    if (!form.description.trim()) {
      setFormError('Please enter a product description.')
      return
    }

    if (
      form.price === '' ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setFormError('Please enter a valid product price.')
      return
    }

    if (
      form.stock === '' ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setFormError('Please enter a valid whole-number stock quantity.')
      return
    }

    if (
      form.compareAtPrice !== '' &&
      (!Number.isFinite(Number(form.compareAtPrice)) ||
        Number(form.compareAtPrice) < 0)
    ) {
      setFormError('Please enter a valid compare-at price.')
      return
    }

    if (form.images.length === 0) {
      setFormError('Please upload or add at least one product image.')
      return
    }

    if (form.category === 'hair') {
      const lengths = parseNumberList(form.lengths)

      if (form.lengths.trim() && lengths.length === 0) {
        setFormError('Please enter valid hair lengths separated by commas.')
        return
      }
    }

    if (form.category === 'perfumes') {
      const sizes = parseNumberList(form.sizes)

      if (form.sizes.trim() && sizes.length === 0) {
        setFormError('Please enter valid perfume sizes separated by commas.')
        return
      }
    }

    const token = getToken()

    if (!token) {
      setFormError('Your admin session has expired. Please log in again.')
      return
    }

    const productData = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice:
        form.compareAtPrice === ''
          ? null
          : Number(form.compareAtPrice),
      images: form.images.map((image) => ({
        url: image.url,
        publicId: image.publicId || '',
        alt: image.alt || form.name.trim(),
      })),
      stock: Number(form.stock),
      isFeatured: Boolean(form.isFeatured),
      isActive: form.status === 'Active',
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    }

    if (form.category === 'hair') {
      productData.hairDetails = {
        texture: form.texture.trim(),
        lengths: parseNumberList(form.lengths),
        laceType: form.laceType.trim(),
        colour: form.colour.trim(),
      }

      productData.perfumeDetails = {
        brand: '',
        scentProfile: '',
        fragranceFamily: '',
        sizes: [],
        gender: '',
      }
    } else {
      productData.perfumeDetails = {
        brand: form.brand.trim(),
        scentProfile: form.scentProfile.trim(),
        fragranceFamily: form.fragranceFamily.trim(),
        sizes: parseNumberList(form.sizes),
        gender: form.gender,
      }

      productData.hairDetails = {
        texture: '',
        lengths: [],
        laceType: '',
        colour: '',
      }
    }

    setSaving(true)

    try {
      const isEditing = Boolean(editingId)
      const endpoint = isEditing
        ? `${API_URL}/products/${editingId}`
        : `${API_URL}/products`

      const response = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            isEditing
              ? 'Unable to update this product.'
              : 'Unable to create this product.'
          )
        )
      }

      await loadProducts()
      setModalOpen(false)
      setEditingId(null)
      setForm({ ...emptyForm })
      setNotice(
        data.message ||
          (isEditing
            ? 'Product updated successfully.'
            : 'Product created successfully.')
      )
    } catch (error) {
      setFormError(error.message || 'Unable to save this product.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    const token = getToken()

    if (!token) {
      setPageError('Your admin session has expired. Please log in again.')
      setDeleteId(null)
      return
    }

    setDeleting(true)

    try {
      const response = await fetch(
        `${API_URL}/products/${deleteId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Unable to delete this product.')
        )
      }

      setProducts((current) =>
        current.filter((product) => product._id !== deleteId)
      )

      if (selectedProduct?._id === deleteId) {
        setSelectedProduct(null)
      }

      setNotice(data.message || 'Product deleted successfully.')
      setDeleteId(null)
    } catch (error) {
      setPageError(error.message || 'Unable to delete this product.')
      setDeleteId(null)
    } finally {
      setDeleting(false)
    }
  }

  const statusStyle = (value) => {
    if (value === 'Active') return 'bg-emerald-50 text-emerald-700'
    return 'bg-stone-100 text-stone-700'
  }

  return (
    <div className="min-h-screen bg-[#FAF7F5] px-4 py-8 text-[#38232D] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        {/* Page heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#B98583]">
              <Sparkles size={14} />
              Store management
            </div>

            <h1 className="font-display text-4xl font-semibold sm:text-5xl">
              Products
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#927D83]">
              Manage your collections, product details, pricing and
              availability from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-[#4A192F] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#321020] focus:outline-none focus:ring-2 focus:ring-[#B98583] focus:ring-offset-2"
          >
            <Plus size={17} />
            Add new product
          </button>
  <Link
    to="/admin"
    className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A192F] transition hover:text-[#8D5267]"
  >
    <ArrowLeft size={17} />
    Back to Dashboard
  </Link>
        </div>

        {/* Notifications */}
        {notice && (
          <div className="mb-5 flex items-center justify-between gap-3 border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-800">
            <span className="flex items-center gap-2">
              <Check size={17} />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="p-1 text-emerald-800 hover:bg-emerald-100"
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {pageError && (
          <div className="mb-6 flex flex-col gap-3 border border-rose-200 bg-rose-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={19}
                className="mt-0.5 shrink-0 text-rose-600"
              />
              <p className="text-sm text-rose-800">{pageError}</p>
            </div>

            <button
              type="button"
              onClick={loadProducts}
              className="inline-flex items-center justify-center gap-2 bg-[#4A192F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#321020]"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total products',
              value: products.length,
              icon: Package,
              detail: 'Across all collections',
            },
            {
              label: 'Active products',
              value: activeCount,
              icon: Check,
              detail: 'Visible in the store',
            },
            {
              label: 'Low stock',
              value: lowStockCount,
              icon: AlertTriangle,
              detail: 'Five units or fewer',
            },
            {
              label: 'Inventory value',
              value: formatPrice(inventoryValue),
              icon: Tag,
              detail: 'Based on current stock',
            },
          ].map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="border border-[#EEE3E0] bg-white p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#927D83]">
                    {stat.label}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center bg-[#F8EDE8] text-[#8D5267]">
                    <Icon size={18} />
                  </div>
                </div>

                <p className="font-display text-3xl font-semibold">
                  {stat.value}
                </p>

                <p className="mt-1 text-[11px] text-[#806C73]">
                  {stat.detail}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* Stock alert */}
        {outOfStockCount > 0 && (
          <div className="mb-6 flex items-center gap-3 border border-rose-200 bg-rose-50 px-5 py-4">
            <AlertTriangle size={19} className="shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-semibold text-rose-800">
                Stock attention required
              </p>
              <p className="mt-1 text-xs text-rose-700">
                {outOfStockCount} product(s) currently have no stock available.
              </p>
            </div>
          </div>
        )}

        {/* Product management */}
        <div className="border border-[#EEE3E0] bg-white">
          <div className="flex flex-col gap-4 border-b border-[#F0E8E5] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                All products
              </h2>
              <p className="mt-1 text-xs text-[#806C73]">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#806C73]"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products or SKU..."
                  className="h-11 w-full border border-[#EEE3E0] bg-[#FFFCFB] pl-10 pr-4 text-xs text-[#38232D] outline-none transition placeholder:text-[#927D83] focus:border-[#B98583] sm:w-64"
                />
              </div>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-11 border border-[#EEE3E0] bg-[#FFFCFB] px-4 text-xs text-[#38232D] outline-none focus:border-[#B98583]"
              >
                <option value="All">All categories</option>
                <option value="hair">Hair</option>
                <option value="perfumes">Perfumes</option>
              </select>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-11 border border-[#EEE3E0] bg-[#FFFCFB] px-4 text-xs text-[#38232D] outline-none focus:border-[#B98583]"
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-[#F0E8E5] bg-[#FFFCFB] text-[10px] uppercase tracking-[0.16em] text-[#806C73]">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Stock</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F5EEEC]">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <LoaderCircle
                        size={28}
                        className="mx-auto mb-3 animate-spin text-[#8D5267]"
                      />
                      <p className="text-sm font-semibold">
                        Loading products...
                      </p>
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="transition hover:bg-[#FFFCFB]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {getProductImage(product) ? (
                              <img
                                src={getProductImage(product)}
                                alt={product.name}
                                className="h-14 w-12 shrink-0 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-12 shrink-0 items-center justify-center bg-[#F8EDE8] text-[#8D5267]">
                                <ImagePlus size={18} />
                              </div>
                            )}

                            <div>
                              <p className="text-sm font-semibold text-[#4A192F]">
                                {product.name}
                              </p>
                              <p className="mt-1 text-[10px] tracking-wide text-[#806C73]">
                                {product.sku}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-xs text-[#806C73]">
                            {getCategoryLabel(product.category)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm font-semibold">
                            {formatPrice(product.price)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`text-xs font-semibold ${
                              product.stock === 0
                                ? 'text-rose-600'
                                : product.stock <= 5
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }`}
                          >
                            {product.stock} units
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex px-3 py-1.5 text-[10px] font-semibold ${statusStyle(getProductStatus(product))}`}
                          >
                            {getProductStatus(product)}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              title="View product"
                              aria-label={`View ${product.name}`}
                              className="p-2 text-[#806C73] transition hover:bg-[#F8EDE8] hover:text-[#4A192F]"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                              className="p-2 text-[#806C73] transition hover:bg-[#F8EDE8] hover:text-[#4A192F]"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteId(product._id)}
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                              className="p-2 text-[#806C73] transition hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan="6" className="px-6 py-16 text-center">
                          <Package
                            size={30}
                            className="mx-auto mb-3 text-[#C7AFB5]"
                          />
                          <p className="text-sm font-semibold">
                            No products found
                          </p>
                          <p className="mt-1 text-xs text-[#806C73]">
                            Try changing your search or filters.
                          </p>
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / edit product modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#21121A]/60 p-4">
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20 }}
                className="my-auto max-h-[95vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F0E8E5] bg-white px-6 py-5">
                  <div>
                    <h3 className="font-display text-2xl font-semibold">
                      {editingId ? 'Edit product' : 'Add new product'}
                    </h3>
                    <p className="mt-1 text-xs text-[#806C73]">
                      Enter the product information below.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving || uploading}
                    aria-label="Close product form"
                    className="p-2 text-[#806C73] transition hover:bg-[#F8EDE8] disabled:opacity-50"
                  >
                    <X size={19} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold">
                        Product name *
                      </label>
                      <input
                        required
                        value={form.name}
                        onChange={(event) =>
                          updateForm('name', event.target.value)
                        }
                        placeholder="e.g. Body Wave HD Lace Wig"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        SKU *
                      </label>
                      <input
                        required
                        value={form.sku}
                        onChange={(event) =>
                          updateForm('sku', event.target.value)
                        }
                        placeholder="AURA-HAIR-004"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        Category *
                      </label>
                      <select
                        value={form.category}
                        onChange={(event) =>
                          updateForm('category', event.target.value)
                        }
                        className="w-full border border-[#EEE3E0] bg-white px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#B98583]"
                      >
                        <option value="hair">Hair</option>
                        <option value="perfumes">Perfumes</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        Price (ZAR) *
                      </label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={(event) =>
                          updateForm('price', event.target.value)
                        }
                        placeholder="1850"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        Compare-at price (optional)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.compareAtPrice}
                        onChange={(event) =>
                          updateForm('compareAtPrice', event.target.value)
                        }
                        placeholder="2200"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        Stock quantity *
                      </label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="1"
                        value={form.stock}
                        onChange={(event) =>
                          updateForm('stock', event.target.value)
                        }
                        placeholder="20"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold">
                        Product status
                      </label>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          updateForm('status', event.target.value)
                        }
                        className="w-full border border-[#EEE3E0] bg-white px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#B98583]"
                      >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                      </select>
                    </div>

                    {/* Hair details */}
                    {form.category === 'hair' && (
                      <div className="sm:col-span-2">
                        <div className="mb-4 flex items-center gap-2 border-b border-[#F0E8E5] pb-3">
                          <Boxes size={17} className="text-[#8D5267]" />
                          <h4 className="text-sm font-semibold text-[#4A192F]">
                            Hair product details
                          </h4>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Hair texture
                            </label>
                            <input
                              value={form.texture}
                              onChange={(event) =>
                                updateForm('texture', event.target.value)
                              }
                              placeholder="e.g. Body Wave"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Lace type
                            </label>
                            <input
                              value={form.laceType}
                              onChange={(event) =>
                                updateForm('laceType', event.target.value)
                              }
                              placeholder="e.g. HD Lace"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Colour
                            </label>
                            <input
                              value={form.colour}
                              onChange={(event) =>
                                updateForm('colour', event.target.value)
                              }
                              placeholder="e.g. Natural Black"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Available lengths (inches)
                            </label>
                            <input
                              value={form.lengths}
                              onChange={(event) =>
                                updateForm('lengths', event.target.value)
                              }
                              placeholder="16, 18, 20, 22, 24"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                            <p className="mt-1 text-[10px] text-[#806C73]">
                              Separate each length with a comma.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Perfume details */}
                    {form.category === 'perfumes' && (
                      <div className="sm:col-span-2">
                        <div className="mb-4 flex items-center gap-2 border-b border-[#F0E8E5] pb-3">
                          <Sparkles size={17} className="text-[#8D5267]" />
                          <h4 className="text-sm font-semibold text-[#4A192F]">
                            Perfume product details
                          </h4>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Brand
                            </label>
                            <input
                              value={form.brand}
                              onChange={(event) =>
                                updateForm('brand', event.target.value)
                              }
                              placeholder="Perfume brand"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Scent profile
                            </label>
                            <input
                              value={form.scentProfile}
                              onChange={(event) =>
                                updateForm('scentProfile', event.target.value)
                              }
                              placeholder="e.g. Floral, Woody, Fresh"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Fragrance family
                            </label>
                            <input
                              value={form.fragranceFamily}
                              onChange={(event) =>
                                updateForm('fragranceFamily', event.target.value)
                              }
                              placeholder="e.g. Oriental"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Available sizes (ml)
                            </label>
                            <input
                              value={form.sizes}
                              onChange={(event) =>
                                updateForm('sizes', event.target.value)
                              }
                              placeholder="30, 50, 75, 100"
                              className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                            />
                            <p className="mt-1 text-[10px] text-[#806C73]">
                              Separate each size with a comma.
                            </p>
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold">
                              Fragrance for
                            </label>
                            <select
                              value={form.gender}
                              onChange={(event) =>
                                updateForm('gender', event.target.value)
                              }
                              className="w-full border border-[#EEE3E0] bg-white px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#B98583]"
                            >
                              <option value="">Not specified</option>
                              <option value="women">Women</option>
                              <option value="men">Men</option>
                              <option value="unisex">Unisex</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Images */}
                    <div className="sm:col-span-2">
                      <div className="mb-3 flex items-center justify-between">
                        <label className="block text-xs font-semibold">
                          Product images *
                        </label>
                        <span className="text-[10px] text-[#806C73]">
                          {form.images.length}/8 images
                        </span>
                      </div>

                      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
                        <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#DCCBC8] bg-[#FFFCFB] px-4 py-3 text-xs font-semibold text-[#4A192F] transition hover:bg-[#F8EDE8]">
                          {uploading ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Upload size={16} />
                          )}
                          {uploading ? 'Uploading images...' : 'Upload images to Cloudinary'}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={uploading || form.images.length >= 8}
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <form
                        onSubmit={addImageUrl}
                        className="flex flex-col gap-2 sm:flex-row"
                      >
                        <input
                          name="imageUrl"
                          type="url"
                          placeholder="Or paste an image URL..."
                          className="min-w-0 flex-1 border border-[#EEE3E0] px-4 py-3 text-xs text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                        />
                        <button
                          type="submit"
                          disabled={form.images.length >= 8}
                          className="bg-[#F8EDE8] px-5 py-3 text-xs font-semibold text-[#4A192F] transition hover:bg-[#F1DDDA] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Add image URL
                        </button>
                      </form>

                      <p className="mt-2 text-[10px] leading-5 text-[#806C73]">
                        Upload up to 8 images. Each file must be an image
                        smaller than 5MB. Uploaded images are stored in
                        Cloudinary.
                      </p>

                      {form.images.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {form.images.map((image, index) => (
                            <div
                              key={`${image.publicId || image.url}-${index}`}
                              className="relative border border-[#EEE3E0] bg-[#FFFCFB] p-2"
                            >
                              <img
                                src={image.url}
                                alt={image.alt || 'Product preview'}
                                className="h-28 w-full object-cover"
                              />
                              {index === 0 && (
                                <span className="mt-2 block text-[10px] font-semibold text-[#4A192F]">
                                  Main product image
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                aria-label={`Remove image ${index + 1}`}
                                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center bg-white text-rose-700 shadow transition hover:bg-rose-50"
                              >
                                <XCircle size={17} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Featured and tags */}
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold">
                        Product tags
                      </label>
                      <input
                        value={form.tags}
                        onChange={(event) =>
                          updateForm('tags', event.target.value)
                        }
                        placeholder="e.g. luxury, bestseller, new"
                        className="w-full border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                      <p className="mt-1 text-[10px] text-[#806C73]">
                        Separate tags with commas.
                      </p>
                    </div>

                    <label className="sm:col-span-2 flex cursor-pointer items-center gap-3 border border-[#EEE3E0] bg-[#FFFCFB] px-4 py-3">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(event) =>
                          updateForm('isFeatured', event.target.checked)
                        }
                        className="h-4 w-4 accent-[#4A192F]"
                      />
                      <span>
                        <span className="block text-xs font-semibold text-[#4A192F]">
                          Feature this product
                        </span>
                        <span className="mt-1 block text-[10px] text-[#806C73]">
                          Featured products can appear in the store's
                          featured collection.
                        </span>
                      </span>
                    </label>

                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold">
                        Product description *
                      </label>
                      <textarea
                        required
                        rows="4"
                        value={form.description}
                        onChange={(event) =>
                          updateForm('description', event.target.value)
                        }
                        placeholder="Describe this product..."
                        className="w-full resize-none border border-[#EEE3E0] px-4 py-3 text-sm text-[#38232D] outline-none placeholder:text-[#927D83] focus:border-[#B98583]"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 border-t border-[#F0E8E5] pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving || uploading}
                      className="border border-[#E9DCD9] px-6 py-3 text-xs font-semibold text-[#4A192F] transition hover:bg-[#FFFCFB] disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="flex items-center justify-center gap-2 bg-[#4A192F] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <LoaderCircle size={15} className="animate-spin" />
                      ) : (
                        <Check size={15} />
                      )}
                      {saving
                        ? 'Saving product...'
                        : editingId
                          ? 'Save changes'
                          : 'Create product'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Product details modal */}
        <AnimatePresence>
          {selectedProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#21121A]/60 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl"
              >
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold">
                    Product details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="Close product details"
                    className="p-2 text-[#806C73] transition hover:bg-[#F8EDE8]"
                  >
                    <X size={18} />
                  </button>
                </div>

                {getProductImage(selectedProduct) ? (
                  <img
                    src={getProductImage(selectedProduct)}
                    alt={selectedProduct.name}
                    className="mb-5 h-56 w-full object-cover"
                  />
                ) : (
                  <div className="mb-5 flex h-56 items-center justify-center bg-[#F8EDE8] text-[#8D5267]">
                    <ImagePlus size={32} />
                  </div>
                )}

                <h4 className="font-display text-2xl font-semibold">
                  {selectedProduct.name}
                </h4>
                <p className="mt-1 text-xs text-[#806C73]">
                  {selectedProduct.sku}
                </p>
                <p className="mt-2 text-xs text-[#806C73]">
                  {getCategoryLabel(selectedProduct.category)} ·{' '}
                  {getProductStatus(selectedProduct)}
                </p>

                <p className="mt-4 text-sm leading-6 text-[#806C73]">
                  {selectedProduct.description || 'No description provided.'}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="bg-[#FAF7F5] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-[#806C73]">
                      Price
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatPrice(selectedProduct.price)}
                    </p>
                  </div>
                  <div className="bg-[#FAF7F5] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-[#806C73]">
                      Available stock
                    </p>
                    <p className="mt-1 font-semibold">
                      {selectedProduct.stock} units
                    </p>
                  </div>
                  <div className="bg-[#FAF7F5] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-[#806C73]">
                      Compare-at price
                    </p>
                    <p className="mt-1 font-semibold">
                      {selectedProduct.compareAtPrice
                        ? formatPrice(selectedProduct.compareAtPrice)
                        : 'Not set'}
                    </p>
                  </div>
                  <div className="bg-[#FAF7F5] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-[#806C73]">
                      Units sold
                    </p>
                    <p className="mt-1 font-semibold">
                      {selectedProduct.sold || 0}
                    </p>
                  </div>
                </div>

                {selectedProduct.category === 'hair' && (
                  <div className="mt-5 border-t border-[#F0E8E5] pt-4">
                    <h5 className="mb-3 text-xs font-semibold text-[#4A192F]">
                      Hair details
                    </h5>
                    <div className="space-y-2 text-xs text-[#806C73]">
                      <p>Texture: {selectedProduct.hairDetails?.texture || '—'}</p>
                      <p>Lace type: {selectedProduct.hairDetails?.laceType || '—'}</p>
                      <p>Colour: {selectedProduct.hairDetails?.colour || '—'}</p>
                      <p>
                        Lengths:{' '}
                        {selectedProduct.hairDetails?.lengths?.length
                          ? `${selectedProduct.hairDetails.lengths.join(', ')} inches`
                          : '—'}
                      </p>
                    </div>
                  </div>
                )}

                {selectedProduct.category === 'perfumes' && (
                  <div className="mt-5 border-t border-[#F0E8E5] pt-4">
                    <h5 className="mb-3 text-xs font-semibold text-[#4A192F]">
                      Perfume details
                    </h5>
                    <div className="space-y-2 text-xs text-[#806C73]">
                      <p>Brand: {selectedProduct.perfumeDetails?.brand || '—'}</p>
                      <p>
                        Scent profile:{' '}
                        {selectedProduct.perfumeDetails?.scentProfile || '—'}
                      </p>
                      <p>
                        Fragrance family:{' '}
                        {selectedProduct.perfumeDetails?.fragranceFamily || '—'}
                      </p>
                      <p>
                        Sizes:{' '}
                        {selectedProduct.perfumeDetails?.sizes?.length
                          ? `${selectedProduct.perfumeDetails.sizes.join(', ')} ml`
                          : '—'}
                      </p>
                      <p>
                        For:{' '}
                        {selectedProduct.perfumeDetails?.gender || '—'}
                      </p>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const product = selectedProduct
                    setSelectedProduct(null)
                    openEditModal(product)
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 bg-[#4A192F] py-3 text-xs font-semibold text-white transition hover:bg-[#321020]"
                >
                  <Pencil size={15} />
                  Edit product
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Delete confirmation */}
        <AnimatePresence>
          {deleteId && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#21121A]/60 p-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="w-full max-w-sm bg-white p-7 text-center shadow-2xl"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center bg-rose-50 text-rose-700">
                  <Trash2 size={21} />
                </div>

                <h3 className="font-display text-2xl font-semibold">
                  Delete product?
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#806C73]">
                  This will permanently remove this product from your
                  inventory. Its Cloudinary images will also be cleaned up
                  when they are no longer used by another product.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setDeleteId(null)}
                    disabled={deleting}
                    className="flex-1 border border-[#EEE3E0] py-3 text-xs font-semibold text-[#4A192F] transition hover:bg-[#FFFCFB] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex flex-1 items-center justify-center gap-2 bg-rose-700 py-3 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleting && (
                      <LoaderCircle size={14} className="animate-spin" />
                    )}
                    {deleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AdminProducts