// Data service: the only module that knows where data comes from.
// Pages call getStoreData() and receive the same normalised object whether the
// source is the static data.json file or the mock REST API.

import { config } from './config.js'

const COLLECTIONS = ['store', 'admin', 'categories', 'products', 'customers', 'orders', 'monthlySales', 'salesByCategory']

let cache = null

async function fetchJson(url, options = {}) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), config.timeoutMs)
    try {
        const res = await fetch(url, { ...options, signal: controller.signal })
        if (!res.ok) throw new Error(`Request failed (${res.status} ${res.statusText}): ${url}`)
        return await res.json()
    } catch (err) {
        if (err.name === 'AbortError') throw new Error(`Request timed out after ${config.timeoutMs / 1000}s: ${url}`)
        throw err
    } finally {
        clearTimeout(timer)
    }
}

async function loadRaw() {
    if (config.source === 'api') {
        // One request per collection, in parallel.
        const entries = await Promise.all(
            COLLECTIONS.map(async (name) => [name, await fetchJson(`${config.apiBaseUrl}/${name}`)])
        )
        return Object.fromEntries(entries)
    }
    return fetchJson(config.jsonUrl)
}

// Join orders to customers and products, and derive the numbers the UI needs
// (line totals, order totals, product revenue). Raw data stays "flat" like an API would return it.
function normalise(raw) {
    const missing = COLLECTIONS.filter((key) => raw[key] == null)
    if (missing.length) throw new Error(`Data is missing: ${missing.join(', ')}`)

    const categoriesById = new Map(raw.categories.map((c) => [c.id, c]))
    const customersById = new Map(raw.customers.map((c) => [c.id, c]))

    const products = raw.products.map((p) => {
        const category = categoriesById.get(p.category)
        return {
            ...p,
            categoryName: category?.name ?? p.category,
            icon: category?.icon ?? 'box',
            revenue: p.price * p.sold,
        }
    })
    const productsById = new Map(products.map((p) => [p.id, p]))

    const orders = raw.orders
        .map((o) => {
            const lines = o.items
                .map(({ productId, qty }) => {
                    const product = productsById.get(productId)
                    return product ? { product, qty, total: product.price * qty } : null
                })
                .filter(Boolean)
            const subtotal = lines.reduce((sum, l) => sum + l.total, 0)
            return {
                ...o,
                customer: customersById.get(o.customerId) ?? { name: 'Unknown customer', email: '', city: '' },
                lines,
                itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
                subtotal,
                total: subtotal + (o.shipping ?? 0),
            }
        })
        .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

    return {
        store: raw.store,
        admin: raw.admin,
        categories: raw.categories,
        customers: raw.customers,
        monthlySales: [...raw.monthlySales].sort((a, b) => a.month.localeCompare(b.month)),
        salesByCategory: raw.salesByCategory.map((s) => ({
            ...s,
            name: categoriesById.get(s.category)?.name ?? s.category,
        })),
        products,
        orders,
        source: config.source,
    }
}

/** Load (once) and return the normalised store data. Pass { refresh: true } to re-fetch. */
export function getStoreData({ refresh = false } = {}) {
    if (!cache || refresh) {
        cache = loadRaw()
            .then(normalise)
            .catch((err) => {
                cache = null // allow a retry after a failure
                throw err
            })
    }
    return cache
}

/**
 * Change an order's status.
 * API mode: PATCH /orders/:id (persisted by json-server).
 * JSON mode: a static file can't be written, so the change lives in memory until reload.
 * Returns true when the change was persisted.
 */
export async function updateOrderStatus(order, status) {
    if (config.source === 'api') {
        await fetchJson(`${config.apiBaseUrl}/orders/${encodeURIComponent(order.id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        })
    }
    order.status = status
    return config.source === 'api'
}
