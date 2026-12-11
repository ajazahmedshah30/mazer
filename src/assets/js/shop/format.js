// Formatting helpers. Locale and currency come from data.json → store.

let locale = 'en-US'
let currency = 'USD'

export function setLocale(store = {}) {
    locale = store.locale || locale
    currency = store.currency || currency
}

export const money = (value, digits = 2) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)

export const compactMoney = (value) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(value)

export const number = (value) => new Intl.NumberFormat(locale).format(value)

/** 'YYYY-MM-DD' → '10 Dec 2026' (parsed as a local date, so no timezone shift). */
export function date(iso) {
    const [y, m, d] = iso.split('-').map(Number)
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(y, m - 1, d))
}

export function dateTime(iso) {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}

/** 'YYYY-MM' → 'Dec' */
export function monthLabel(ym) {
    const [y, m] = ym.split('-').map(Number)
    return new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(y, m - 1, 1))
}

/** Percentage change from previous to current, e.g. 12.3 */
export const percentChange = (current, previous) => (previous ? ((current - previous) / previous) * 100 : 0)

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escape text before putting it into innerHTML. */
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch])

export const ORDER_STATUSES = {
    pending: { label: 'Pending', badge: 'text-bg-warning', icon: 'hourglass-split' },
    processing: { label: 'Processing', badge: 'text-bg-primary', icon: 'gear' },
    shipped: { label: 'Shipped', badge: 'text-bg-info', icon: 'truck' },
    delivered: { label: 'Delivered', badge: 'text-bg-success', icon: 'check2-circle' },
    cancelled: { label: 'Cancelled', badge: 'text-bg-secondary', icon: 'x-circle' },
    refunded: { label: 'Refunded', badge: 'text-bg-danger', icon: 'arrow-counterclockwise' },
}

export function statusBadge(status) {
    const s = ORDER_STATUSES[status] ?? { label: status, badge: 'text-bg-light' }
    return `<span class="badge ${s.badge}">${escapeHtml(s.label)}</span>`
}
