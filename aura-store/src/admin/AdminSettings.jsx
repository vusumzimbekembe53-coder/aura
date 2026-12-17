
import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  Store,
  UserRound,
  Bell,
  ShieldCheck,
  Truck,
  Save,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  Sparkles,
  AlertCircle,
} from 'lucide-react'

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('store')
  const [saved, setSaved] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [store, setStore] = useState({
    name: 'AURA',
    tagline: 'Luxury in every detail — because you deserve more.',
    email: 'hello@aurabeauty.co.za',
    phone: '',
    whatsapp: '',
    address: 'Johannesburg, South Africa',
    currency: 'ZAR',
    language: 'English',
    timezone: 'Africa/Johannesburg',
  })

  const [profile, setProfile] = useState({
    firstName: 'Store',
    lastName: 'Administrator',
    email: 'admin@aurabeauty.co.za',
    phone: '',
    role: 'Administrator',
  })

  const [notifications, setNotifications] = useState({
    newOrders: true,
    lowStock: true,
    customerMessages: true,
    orderUpdates: true,
    promotions: false,
    weeklyReport: true,
  })

  const [delivery, setDelivery] = useState({
    deliveryFee: '100',
    freeDelivery: '1500',
    processingTime: '2–3 business days',
    deliveryTime: '3–7 business days',
    returns: true,
  })

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const tabs = [
    { id: 'store', label: 'Store information', icon: Store },
    { id: 'profile', label: 'Admin profile', icon: UserRound },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'delivery', label: 'Delivery & returns', icon: Truck },
    { id: 'security', label: 'Security', icon: ShieldCheck },
  ]

  const updateStore = (field, value) => {
    setStore((current) => ({ ...current, [field]: value }))
  }

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }))
  }

  const updateNotification = (field) => {
    setNotifications((current) => ({
      ...current,
      [field]: !current[field],
    }))
  }

  const updateDelivery = (field, value) => {
    setDelivery((current) => ({ ...current, [field]: value }))
  }

  const handleSave = (event) => {
    event.preventDefault()

    if (
      activeTab === 'security' &&
      security.newPassword !== security.confirmPassword
    ) {
      alert('Your new passwords do not match.')
      return
    }

    if (
      activeTab === 'security' &&
      security.newPassword &&
      security.newPassword.length < 8
    ) {
      alert('Your new password must contain at least 8 characters.')
      return
    }

    setSaved(true)
    window.setTimeout(() => setSaved(false), 3000)
  }

  const Field = ({
    label,
    value,
    onChange,
    placeholder,
    type = 'text',
  }) => (
    <div>
      <label className="mb-2 block text-xs font-semibold text-[#5D424C]">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-[#EEE3E0] bg-[#FFFCFB] px-4 py-3 text-sm text-[#38232D] outline-none transition placeholder:text-[#C0ADB2] focus:border-[#B98583]"
      />
    </div>
  )

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 border-b border-[#F2EAE8] py-5 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#4A192F]">
          {label}
        </p>

        <p className="mt-1 text-xs leading-5 text-[#806C73]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onChange}
        aria-label={label}
        aria-pressed={checked}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-[#4A192F]' : 'bg-[#DED1D0]'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#FAF7F5] px-4 py-8 text-[#38232D] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1250px]">

        {/* Back to Dashboard */}
        <div className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A192F] transition hover:text-[#8D5267]"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#B98583]">
              <Sparkles size={14} />
              Administration
            </div>

            <h1 className="font-display text-4xl font-semibold sm:text-5xl">
              Settings
            </h1>

            <p className="mt-2 text-sm text-[#927D83]">
              Manage your store preferences and administrator account.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#A18C92]">
            <ShieldCheck size={16} className="text-emerald-600" />
            Store configuration
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[260px_1fr]">

          {/* Sidebar */}
          <aside>
            <div className="border border-[#EEE3E0] bg-white p-5">
              <div className="mb-5 border-b border-[#F0E8E5] pb-5">
                <div className="flex h-12 w-12 items-center justify-center bg-[#4A192F] font-display text-2xl font-semibold text-white">
                  A
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold">
                  AURA Store
                </h3>

                <p className="mt-1 text-xs text-[#A9959A]">
                  Store administration
                </p>
              </div>

              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id

                  return (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id)
                        setSaved(false)
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs font-semibold transition ${
                        isActive
                          ? 'bg-[#4A192F] text-white'
                          : 'text-[#806C73] hover:bg-[#F8EDE8] hover:text-[#4A192F]'
                      }`}
                    >
                      <Icon size={16} />
                      {tab.label}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="mt-5 border border-[#EADBD8] bg-[#F8EDE8] p-5">
              <div className="mb-3 flex items-center gap-2 text-[#8D5267]">
                <AlertCircle size={17} />
                <span className="text-xs font-semibold">
                  Important
                </span>
              </div>

              <p className="text-xs leading-6 text-[#806C73]">
                These settings are currently a design preview. Changes will
                need backend integration before they are saved permanently.
              </p>
            </div>
          </aside>

          {/* Settings content */}
          <main>
            <form
              onSubmit={handleSave}
              className="border border-[#EEE3E0] bg-white"
            >

              {/* Store information */}
              {activeTab === 'store' && (
                <motion.div
                  key="store"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-7 border-b border-[#F0E8E5] pb-6">
                    <h2 className="font-display text-3xl font-semibold">
                      Store information
                    </h2>

                    <p className="mt-2 text-xs text-[#A9959A]">
                      Update the details customers see when visiting AURA.
                    </p>
                  </div>

                  <div className="mb-8 flex items-center gap-5">
                    <div className="flex h-20 w-20 items-center justify-center bg-[#4A192F] font-display text-4xl text-white">
                      A
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        AURA branding
                      </p>

                      <p className="mt-1 text-xs text-[#A9959A]">
                        Your store identity and brand information.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field
                        label="Store name"
                        value={store.name}
                        onChange={(e) => updateStore('name', e.target.value)}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Field
                        label="Store tagline"
                        value={store.tagline}
                        onChange={(e) => updateStore('tagline', e.target.value)}
                      />
                    </div>

                    <Field
                      label="Business email"
                      value={store.email}
                      onChange={(e) => updateStore('email', e.target.value)}
                      type="email"
                    />

                    <Field
                      label="Business phone"
                      value={store.phone}
                      onChange={(e) => updateStore('phone', e.target.value)}
                      placeholder="Enter business phone"
                    />

                    <Field
                      label="WhatsApp number"
                      value={store.whatsapp}
                      onChange={(e) => updateStore('whatsapp', e.target.value)}
                      placeholder="Enter WhatsApp number"
                    />

                    <Field
                      label="Business location"
                      value={store.address}
                      onChange={(e) => updateStore('address', e.target.value)}
                    />

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#5D424C]">
                        Currency
                      </label>

                      <select
                        value={store.currency}
                        onChange={(e) => updateStore('currency', e.target.value)}
                        className="w-full border border-[#EEE3E0] bg-[#FFFCFB] px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#B98583]"
                      >
                        <option value="ZAR">South African Rand (ZAR)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="GBP">British Pound (GBP)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#5D424C]">
                        Language
                      </label>

                      <select
                        value={store.language}
                        onChange={(e) => updateStore('language', e.target.value)}
                        className="w-full border border-[#EEE3E0] bg-[#FFFCFB] px-4 py-3 text-sm text-[#38232D] outline-none focus:border-[#B98583]"
                      >
                        <option>English</option>
                        <option>isiZulu</option>
                        <option>Sesotho</option>
                        <option>Afrikaans</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Admin profile */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-7 border-b border-[#F0E8E5] pb-6">
                    <h2 className="font-display text-3xl font-semibold">
                      Admin profile
                    </h2>

                    <p className="mt-2 text-xs text-[#A9959A]">
                      Manage your personal administrator information.
                    </p>
                  </div>

                  <div className="mb-7 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F6E4E3] font-display text-2xl text-[#4A192F]">
                      A
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        {profile.firstName} {profile.lastName}
                      </p>

                      <p className="mt-1 text-xs text-[#A9959A]">
                        {profile.role}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="First name"
                      value={profile.firstName}
                      onChange={(e) => updateProfile('firstName', e.target.value)}
                    />

                    <Field
                      label="Last name"
                      value={profile.lastName}
                      onChange={(e) => updateProfile('lastName', e.target.value)}
                    />

                    <Field
                      label="Email address"
                      value={profile.email}
                      onChange={(e) => updateProfile('email', e.target.value)}
                      type="email"
                    />

                    <Field
                      label="Phone number"
                      value={profile.phone}
                      onChange={(e) => updateProfile('phone', e.target.value)}
                      placeholder="Enter your phone number"
                    />

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold text-[#5D424C]">
                        Account role
                      </label>

                      <input
                        value={profile.role}
                        disabled
                        className="w-full border border-[#EEE3E0] bg-[#FAF7F5] px-4 py-3 text-sm text-[#806C73]"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-7 border-b border-[#F0E8E5] pb-6">
                    <h2 className="font-display text-3xl font-semibold">
                      Notifications
                    </h2>

                    <p className="mt-2 text-xs text-[#A9959A]">
                      Choose which store activities you want to be notified about.
                    </p>
                  </div>

                  <div className="divide-y divide-[#F2EAE8]">
                    <Toggle
                      label="New orders"
                      description="Receive a notification whenever a customer places an order."
                      checked={notifications.newOrders}
                      onChange={() => updateNotification('newOrders')}
                    />

                    <Toggle
                      label="Low stock alerts"
                      description="Get notified when products are running low."
                      checked={notifications.lowStock}
                      onChange={() => updateNotification('lowStock')}
                    />

                    <Toggle
                      label="Customer messages"
                      description="Receive updates when customers contact your store."
                      checked={notifications.customerMessages}
                      onChange={() => updateNotification('customerMessages')}
                    />

                    <Toggle
                      label="Order status updates"
                      description="Get notified when an order changes status."
                      checked={notifications.orderUpdates}
                      onChange={() => updateNotification('orderUpdates')}
                    />

                    <Toggle
                      label="Promotions and offers"
                      description="Receive reminders about upcoming promotional campaigns."
                      checked={notifications.promotions}
                      onChange={() => updateNotification('promotions')}
                    />

                    <Toggle
                      label="Weekly store report"
                      description="Receive a weekly overview of your store performance."
                      checked={notifications.weeklyReport}
                      onChange={() => updateNotification('weeklyReport')}
                    />
                  </div>
                </motion.div>
              )}

              {/* Delivery */}
              {activeTab === 'delivery' && (
                <motion.div
                  key="delivery"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-7 border-b border-[#F0E8E5] pb-6">
                    <h2 className="font-display text-3xl font-semibold">
                      Delivery & returns
                    </h2>

                    <p className="mt-2 text-xs text-[#A9959A]">
                      Configure the delivery information shown to customers.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Standard delivery fee (R)"
                      value={delivery.deliveryFee}
                      onChange={(e) => updateDelivery('deliveryFee', e.target.value)}
                      type="number"
                    />

                    <Field
                      label="Free delivery above (R)"
                      value={delivery.freeDelivery}
                      onChange={(e) => updateDelivery('freeDelivery', e.target.value)}
                      type="number"
                    />

                    <Field
                      label="Order processing time"
                      value={delivery.processingTime}
                      onChange={(e) => updateDelivery('processingTime', e.target.value)}
                    />

                    <Field
                      label="Estimated delivery time"
                      value={delivery.deliveryTime}
                      onChange={(e) => updateDelivery('deliveryTime', e.target.value)}
                    />
                  </div>

                  <div className="mt-8 border-t border-[#F0E8E5] pt-5">
                    <Toggle
                      label="Accept returns"
                      description="Allow customers to request eligible product returns."
                      checked={delivery.returns}
                      onChange={() =>
                        updateDelivery('returns', !delivery.returns)
                      }
                    />
                  </div>
                </motion.div>
              )}

              {/* Security */}
              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8"
                >
                  <div className="mb-7 border-b border-[#F0E8E5] pb-6">
                    <h2 className="font-display text-3xl font-semibold">
                      Security
                    </h2>

                    <p className="mt-2 text-xs text-[#A9959A]">
                      Keep your administrator account secure.
                    </p>
                  </div>

                  <div className="mb-7 flex gap-3 bg-[#F8EDE8] p-4">
                    <ShieldCheck size={20} className="shrink-0 text-[#8D5267]" />

                    <p className="text-xs leading-6 text-[#806C73]">
                      Use a strong password with at least eight characters.
                      Never share your administrator login details.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {[
                      {
                        label: 'Current password',
                        field: 'currentPassword',
                        placeholder: 'Enter current password',
                      },
                      {
                        label: 'New password',
                        field: 'newPassword',
                        placeholder: 'Enter new password',
                      },
                      {
                        label: 'Confirm new password',
                        field: 'confirmPassword',
                        placeholder: 'Confirm new password',
                      },
                    ].map((item) => (
                      <div key={item.field}>
                        <label className="mb-2 block text-xs font-semibold text-[#5D424C]">
                          {item.label}
                        </label>

                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={security[item.field]}
                            onChange={(e) =>
                              setSecurity((current) => ({
                                ...current,
                                [item.field]: e.target.value,
                              }))
                            }
                            placeholder={item.placeholder}
                            className="w-full border border-[#EEE3E0] bg-[#FFFCFB] px-4 py-3 pr-12 text-sm text-[#38232D] outline-none placeholder:text-[#C0ADB2] focus:border-[#B98583]"
                          />

                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#806C73] transition hover:text-[#4A192F]"
                            aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                          >
                            {showPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Save footer */}
              <div className="flex flex-col gap-3 border-t border-[#F0E8E5] bg-[#FFFCFB] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div>
                  {saved && (
                    <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                      <Check size={15} />
                      Changes applied in this preview.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 bg-[#4A192F] px-7 py-3.5 text-xs font-semibold text-white transition hover:bg-[#321020]"
                >
                  <Save size={16} />
                  Save changes
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  )
}

export default AdminSettings
