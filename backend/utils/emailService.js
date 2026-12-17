
const nodemailer = require('nodemailer')

let transporter = null

const escapeHtml = (value = '') => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[character]
  })
}

// Get a safe customer first name.
const getFirstName = (user) => {
  const name = String(user?.firstName || '').trim()
  return name ? name.split(/\s+/)[0] : 'there'
}

// Create Gmail SMTP transporter.
const getTransporter = () => {
  const {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASSWORD,
  } = process.env

  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASSWORD) {
    throw new Error(
      'Email service is not configured. Check your SMTP settings in .env.'
    )
  }

  if (!transporter) {
    const port = Number(EMAIL_PORT) || 587

    transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port,
      secure: port === 465,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD,
      },
    })
  }

  return transporter
}

const verifyEmailConnection = async () => {
  const mailer = getTransporter()
  return mailer.verify()
}

const sendEmail = async ({ to, subject, html, text }) => {
  if (!to) {
    throw new Error('A recipient email address is required.')
  }

  const mailer = getTransporter()

  const fromName = process.env.EMAIL_FROM_NAME || 'AURA'
  const from = process.env.EMAIL_FROM || {
    name: fromName,
    address: process.env.EMAIL_USER,
  }

  return mailer.sendMail({
    from,
    to,
    subject,
    text,
    html,
  })
}

// Shared email layout.
const emailLayout = (title, content) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #38232D; background: #FFFFFF;">
    <h1 style="text-align: center; color: #4A192F; letter-spacing: 4px;">AURA</h1>
    <div style="height: 2px; background: #D8A9A8; margin: 20px 0;"></div>
    <h2 style="color: #4A192F;">${title}</h2>
    ${content}
    <p style="margin-top: 35px;">With love,<br /><strong>The AURA Team</strong></p>
    <p style="font-size: 12px; color: #888888; text-align: center;">
      Thank you for choosing AURA.
    </p>
  </div>
`

// 1. CUSTOMER EMAIL VERIFICATION
const sendVerificationEmail = async (user, code) => {
  const firstName = getFirstName(user)
  const safeFirstName = escapeHtml(firstName)

  const html = emailLayout(
    'Verify your email address',
    `
      <p>Hello ${safeFirstName},</p>
      <p>Thank you for creating an AURA account. Use the verification code below to confirm your email address.</p>
      <div style="background: #F6E4E3; padding: 24px; text-align: center; margin: 25px 0;">
        <h1 style="letter-spacing: 8px; color: #4A192F; margin: 0;">${escapeHtml(code)}</h1>
      </div>
      <p>This code expires in <strong>10 minutes</strong>.</p>
      <p>If you did not create an AURA account, you can ignore this email.</p>
    `
  )

  return sendEmail({
    to: user.email,
    subject: 'Verify your AURA account',
    text: `Hello ${firstName}, your AURA verification code is ${code}. It expires in 10 minutes.`,
    html,
  })
}

// 2. WELCOME EMAIL AFTER VERIFICATION
const sendWelcomeEmail = async (user) => {
  const firstName = getFirstName(user)
  const safeFirstName = escapeHtml(firstName)

  return sendEmail({
    to: user.email,
    subject: 'Welcome to AURA!',
    text: `Hello ${firstName}, welcome to AURA. Your email has been verified and your account is ready.`,
    html: emailLayout(
      'Welcome to AURA!',
      `
        <p>Hello ${safeFirstName},</p>
        <p>Your email address has been successfully verified.</p>
        <p>Your AURA account is ready. We're excited to have you shopping with us.</p>
        <p>Luxury in every detail — because you deserve more.</p>
      `
    ),
  })
}

// Format South African Rand.
const formatMoney = (amount) => {
  return `R${Number(amount || 0).toFixed(2)}`
}

// Build an order summary for emails.
const buildOrderSummary = (order) => {
  const items = (order.items || []).map((item) => {
    const name = escapeHtml(item.name)
    const option = item.selectedOption
      ? ` (${escapeHtml(item.selectedOption)})`
      : ''

    return `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #EEEEEE;">
          ${name}${option} x ${item.quantity}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #EEEEEE; text-align: right;">
          ${formatMoney(item.price * item.quantity)}
        </td>
      </tr>
    `
  }).join('')

  return `
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
      ${items}
    </table>
    <p>Subtotal: <strong>${formatMoney(order.subtotal)}</strong></p>
    <p>Delivery: <strong>${formatMoney(order.shippingFee)}</strong></p>
    <p>Discount: <strong>${formatMoney(order.discount)}</strong></p>
    <h3 style="color: #4A192F;">Total: ${formatMoney(order.total)}</h3>
  `
}

// 3. CUSTOMER ORDER CONFIRMATION
const sendOrderConfirmationEmail = async (order) => {
  const customer = order.shippingAddress
  const firstName = getFirstName(customer)
  const safeFirstName = escapeHtml(firstName)

  return sendEmail({
    to: customer.email,
    subject: `AURA Order Confirmation - ${order.orderNumber}`,
    text: `Hello ${firstName}, we have received your order ${order.orderNumber}. Your total is ${formatMoney(order.total)}.`,
    html: emailLayout(
      'Thank you for your order!',
      `
        <p>Hello ${safeFirstName},</p>
        <p>We've received your order and are getting it ready.</p>
        <p><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}</p>
        ${buildOrderSummary(order)}
        <p>We'll keep you updated as your order progresses.</p>
      `
    ),
  })
}

// 4. ADMIN NEW ORDER NOTIFICATION
const sendAdminNewOrderEmail = async (order) => {
  const adminEmail = process.env.ADMIN_EMAIL

  if (!adminEmail) {
    console.warn('ADMIN_EMAIL is not configured. Admin notification skipped.')
    return
  }

  const customer = order.shippingAddress

  return sendEmail({
    to: adminEmail,
    subject: `New AURA Order - ${order.orderNumber}`,
    text: `A new order has been placed. Order: ${order.orderNumber}. Customer: ${customer.firstName} ${customer.lastName}. Total: ${formatMoney(order.total)}.`,
    html: emailLayout(
      'A new order has been received',
      `
        <p>A customer has placed a new order.</p>
        <p><strong>Order:</strong> ${escapeHtml(order.orderNumber)}</p>
        <p><strong>Customer:</strong> ${escapeHtml(customer.firstName)} ${escapeHtml(customer.lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(customer.email)}</p>
        ${buildOrderSummary(order)}
      `
    ),
  })
}

// 5. ORDER STATUS UPDATE EMAIL
const sendOrderStatusEmail = async (order, status, cancellationReason = '') => {
  const customer = order.shippingAddress
  const firstName = getFirstName(customer)
  const safeFirstName = escapeHtml(firstName)

  const messages = {
    confirmed: 'Your order has been confirmed. Thank you for shopping with AURA.',
    processing: 'Your order is now being prepared.',
    shipped: 'Great news! Your order has been shipped.',
    delivered: 'Your order has been delivered. We hope you love your purchase!',
    cancelled: 'Unfortunately, your order has been cancelled.',
    pending: 'Your order is awaiting confirmation.',
  }

  const message = messages[status]

  if (!message) {
    throw new Error('Unsupported order status email.')
  }

  const reason = status === 'cancelled' && cancellationReason
    ? `<p><strong>Reason:</strong> ${escapeHtml(cancellationReason)}</p>`
    : ''

  return sendEmail({
    to: customer.email,
    subject: `AURA Order Update - ${order.orderNumber}`,
    text: `Hello ${firstName}, ${message} Order number: ${order.orderNumber}. Status: ${status}.`,
    html: emailLayout(
      'Your order has been updated',
      `
        <p>Hello ${safeFirstName},</p>
        <p>${message}</p>
        <p><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}</p>
        <p><strong>Order status:</strong> ${escapeHtml(status.toUpperCase())}</p>
        ${reason}
      `
    ),
  })
}

module.exports = {
  sendEmail,
  verifyEmailConnection,
  sendVerificationEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendAdminNewOrderEmail,
  sendOrderStatusEmail,
}
