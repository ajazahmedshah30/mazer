// Products page: category filter (with counts), search, sort and a responsive card grid.

import { getStoreData } from './api.js'
import { $, debounce, showError, renderTopbar } from './ui.js'
import { setLocale, money, number, escapeHtml } from './format.js'

const LOW_STOCK_LIMIT = 8

const state = { products: [], categories: [], category: 'all', query: '', sort: 'popular' }

const SORTS = {
    popular: (a, b) => b.sold - a.sold,
    revenue: (a, b) => b.revenue - a.revenue,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    stock: (a, b) => a.stock - b.stock,
}

function stars(rating) {
    const full = Math.floor(rating)
    const half = rating - full >= 0.5
    return Array.from({ length: 5 }, (_, i) =>
        `<i class="bi bi-star${i < full ? '-fill' : i === full && half ? '-half' : ''}"></i>`).join('')
}

function stockBadge(stock) {
    if (stock === 0) return '<span class="badge text-bg-danger">Out of stock</span>'
    if (stock <= LOW_STOCK_LIMIT) return `<span class="badge text-bg-warning">Low · ${stock} left</span>`
    return `<span class="badge bg-light-success">In stock · ${stock}</span>`
}

function renderFilter() {
    const counts = state.products.reduce((acc, p) => ({ ...acc, [p.category]: (acc[p.category] || 0) + 1 }), {})
    const buttons = [{ id: 'all', name: 'All', icon: 'grid' }, ...state.categories]
    $('#category-filter').innerHTML = buttons.map((c) => {
        const active = state.category === c.id
        return `<button type="button" class="btn btn-sm ${active ? 'btn-primary' : 'btn-light-primary'}" data-category="${c.id}" aria-pressed="${active}">
            <i class="bi bi-${c.icon} me-1"></i>${escapeHtml(c.name)}
            <span class="badge ${active ? 'bg-white text-primary' : 'bg-primary'} ms-1">${c.id === 'all' ? state.products.length : counts[c.id] || 0}</span>
        </button>`
    }).join('')
}

function renderGrid() {
    const q = state.query.trim().toLowerCase()
    const list = state.products
        .filter((p) => state.category === 'all' || p.category === state.category)
        .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .sort(SORTS[state.sort])

    $('#product-count').textContent = `${list.length} of ${state.products.length} products`

    $('#product-grid').innerHTML = list.length
        ? list.map((p) => `
            <div class="col-12 col-sm-6 col-lg-4 col-xxl-3">
                <article class="card product-card mb-0">
                    <div class="card-body d-flex flex-column">
                        <div class="product-thumb mb-3" aria-hidden="true"><i class="bi bi-${p.icon}"></i></div>
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                            <small class="text-muted">${escapeHtml(p.categoryName)}</small>
                            <small class="text-muted">${escapeHtml(p.sku)}</small>
                        </div>
                        <h5 class="product-name">${escapeHtml(p.name)}</h5>
                        <div class="rating mb-2" aria-label="Rated ${p.rating} out of 5">${stars(p.rating)}
                            <span class="text-muted ms-1">${p.rating.toFixed(1)}</span></div>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <span class="fs-5 fw-bold text-body-emphasis">${money(p.price)}</span>
                            ${stockBadge(p.stock)}
                        </div>
                        <hr class="my-2">
                        <div class="d-flex justify-content-between small text-muted">
                            <span><i class="bi bi-bag me-1"></i>${number(p.sold)} sold</span>
                            <span>${money(p.revenue, 0)} revenue</span>
                        </div>
                    </div>
                </article>
            </div>`).join('')
        : '<div class="col-12"><div class="card"><div class="empty-state"><i class="bi bi-search"></i>No products match your filters.</div></div></div>'
}

function bindEvents() {
    $('#category-filter').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]')
        if (!btn) return
        state.category = btn.dataset.category
        renderFilter()
        renderGrid()
    })
    $('#product-search').addEventListener('input', debounce((e) => {
        state.query = e.target.value
        renderGrid()
    }, 200))
    $('#product-sort').addEventListener('change', (e) => {
        state.sort = e.target.value
        renderGrid()
    })
}

async function init() {
    try {
        const data = await getStoreData()
        setLocale(data.store)
        renderTopbar(data)
        state.products = data.products
        state.categories = data.categories
        renderFilter()
        renderGrid()
    } catch (err) {
        showError($('#products-page'), err, () => window.location.reload())
    }
}

bindEvents()
init()
