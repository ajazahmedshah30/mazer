// Orders page: status pills, search, sortable columns, pagination,
// details modal with status update, and CSV export of the current view.
//
// URL support: orders.html?status=pending  → opens with that filter
//              orders.html#SP-10460        → opens that order's details

import { getStoreData, updateOrderStatus } from './api.js'
import { $, $$, debounce, showError, renderTopbar, toast } from './ui.js'
import { setLocale, money, date, escapeHtml, statusBadge, ORDER_STATUSES } from './format.js'

const state = {
    orders: [],
    query: '',
    status: new URLSearchParams(window.location.search).get('status') || 'all',
    sortKey: 'date',
    sortDir: 'desc',
    page: 1,
    pageSize: 10,
}

let activeOrder = null

// ---- Pure data helpers -------------------------------------------------------

const SORTERS = {
    id: (o) => o.id,
    customer: (o) => o.customer.name,
    date: (o) => o.date,
    items: (o) => o.itemCount,
    total: (o) => o.total,
    status: (o) => o.status,
}

function visibleOrders() {
    const q = state.query.trim().toLowerCase()
    const getter = SORTERS[state.sortKey]
    const dir = state.sortDir === 'asc' ? 1 : -1

    return state.orders
        .filter((o) => state.status === 'all' || o.status === state.status)
        .filter((o) => !q || [o.id, o.customer.name, o.customer.email, o.customer.city].some((v) => v?.toLowerCase().includes(q)))
        .sort((a, b) => {
            const x = getter(a)
            const y = getter(b)
            return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir
        })
}

/** Page numbers to show, e.g. [1, '…', 4, 5, 6, '…', 12] */
function pageWindow(current, total) {
    const pages = new Set([1, total, current - 1, current, current + 1])
    const list = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
    return list.flatMap((p, i) => (i && p - list[i - 1] > 1 ? ['…', p] : [p]))
}

// ---- Rendering ------------------------------------------------------------------

function renderStatusPills() {
    const counts = state.orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] || 0) + 1 }), {})
    const pills = [['all', 'All orders', state.orders.length], ...Object.entries(ORDER_STATUSES).map(([key, s]) => [key, s.label, counts[key] || 0])]

    $('#status-pills').innerHTML = pills.map(([key, label, count]) => `
        <li class="nav-item">
            <button type="button" class="nav-link ${state.status === key ? 'active' : ''}" data-status="${key}"
                aria-pressed="${state.status === key}">
                ${label} <span class="badge ${state.status === key ? 'bg-white text-primary' : 'bg-light-secondary'} ms-1">${count}</span>
            </button>
        </li>`).join('')
}

function renderTable() {
    const rows = visibleOrders()
    const pageCount = Math.max(1, Math.ceil(rows.length / state.pageSize))
    state.page = Math.min(state.page, pageCount)
    const start = (state.page - 1) * state.pageSize
    const pageRows = rows.slice(start, start + state.pageSize)

    $('#orders-tbody').innerHTML = pageRows.length
        ? pageRows.map((o) => `
            <tr data-order="${escapeHtml(o.id)}">
                <td class="fw-bold text-nowrap">#${escapeHtml(o.id)}</td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="avatar avatar-xs d-none d-sm-inline-flex"><img src="${escapeHtml(o.customer.avatar)}" alt=""></div>
                        <div class="lh-sm">
                            <span class="d-block text-nowrap">${escapeHtml(o.customer.name)}</span>
                            <small class="text-muted">${escapeHtml(o.customer.city)}</small>
                        </div>
                    </div>
                </td>
                <td class="text-nowrap">${date(o.date)}</td>
                <td class="d-none d-lg-table-cell">${o.itemCount}</td>
                <td class="text-end text-nowrap">${money(o.total)}</td>
                <td>${statusBadge(o.status)}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-light-primary" data-view="${escapeHtml(o.id)}" aria-label="View order ${escapeHtml(o.id)}">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>`).join('')
        : `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-inbox"></i>No orders match your filters.</div></td></tr>`

    $('#orders-summary').textContent = rows.length
        ? `Showing ${start + 1}–${start + pageRows.length} of ${rows.length} orders`
        : ''

    // Pagination
    const item = (label, page, { disabled = false, active = false, aria = '' } = {}) => `
        <li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
            ${label === '…'
                ? '<span class="page-link">…</span>'
                : `<button type="button" class="page-link" data-page="${page}" ${aria ? `aria-label="${aria}"` : ''} ${active ? 'aria-current="page"' : ''}>${label}</button>`}
        </li>`
    $('#orders-pagination').innerHTML = pageCount > 1
        ? [
            item('<i class="bi bi-chevron-left"></i>', state.page - 1, { disabled: state.page === 1, aria: 'Previous page' }),
            ...pageWindow(state.page, pageCount).map((p) => item(p, p, { active: p === state.page })),
            item('<i class="bi bi-chevron-right"></i>', state.page + 1, { disabled: state.page === pageCount, aria: 'Next page' }),
        ].join('')
        : ''

    // Sort indicators
    $$('.th-sort').forEach((btn) => {
        const active = btn.dataset.sort === state.sortKey
        btn.classList.toggle('active', active)
        btn.querySelector('.bi').className = `bi bi-${active ? (state.sortDir === 'asc' ? 'sort-up' : 'sort-down') : 'arrow-down-up'}`
        btn.closest('th').setAttribute('aria-sort', active ? (state.sortDir === 'asc' ? 'ascending' : 'descending') : 'none')
    })
}

function render() {
    renderStatusPills()
    renderTable()
}

// ---- Order modal -------------------------------------------------------------

function openOrder(id) {
    const order = state.orders.find((o) => o.id === id)
    if (!order) return
    activeOrder = order

    $('#order-modal-title').innerHTML = `Order #${escapeHtml(order.id)} ${statusBadge(order.status)}`
    $('#order-modal-body').innerHTML = `
        <div class="row g-3 mb-3">
            <div class="col-sm-6">
                <h6 class="text-muted small text-uppercase mb-2">Customer</h6>
                <div class="d-flex align-items-center gap-2">
                    <div class="avatar avatar-md"><img src="${escapeHtml(order.customer.avatar)}" alt=""></div>
                    <div class="lh-sm">
                        <div class="fw-bold">${escapeHtml(order.customer.name)}</div>
                        <small class="text-muted">${escapeHtml(order.customer.email)} · ${escapeHtml(order.customer.city)}</small>
                    </div>
                </div>
            </div>
            <div class="col-6 col-sm-3">
                <h6 class="text-muted small text-uppercase mb-2">Placed</h6>${date(order.date)}
            </div>
            <div class="col-6 col-sm-3">
                <h6 class="text-muted small text-uppercase mb-2">Payment</h6>${escapeHtml(order.payment)}
            </div>
        </div>
        <div class="table-responsive">
            <table class="table table-sm align-middle mb-0">
                <thead><tr><th>Product</th><th class="text-end">Price</th><th class="text-end">Qty</th><th class="text-end">Total</th></tr></thead>
                <tbody>
                    ${order.lines.map((l) => `
                        <tr>
                            <td><span class="fw-bold">${escapeHtml(l.product.name)}</span><br><small class="text-muted">${escapeHtml(l.product.sku)}</small></td>
                            <td class="text-end">${money(l.product.price)}</td>
                            <td class="text-end">${l.qty}</td>
                            <td class="text-end">${money(l.total)}</td>
                        </tr>`).join('')}
                </tbody>
                <tfoot>
                    <tr><td colspan="3" class="text-end text-muted">Subtotal</td><td class="text-end">${money(order.subtotal)}</td></tr>
                    <tr><td colspan="3" class="text-end text-muted">Shipping</td><td class="text-end">${order.shipping ? money(order.shipping) : 'Free'}</td></tr>
                    <tr><td colspan="3" class="text-end fw-bold">Total</td><td class="text-end fw-bold">${money(order.total)}</td></tr>
                </tfoot>
            </table>
        </div>`

    $('#order-status-select').innerHTML = Object.entries(ORDER_STATUSES)
        .map(([key, s]) => `<option value="${key}" ${key === order.status ? 'selected' : ''}>${s.label}</option>`)
        .join('')

    history.replaceState(null, '', `#${encodeURIComponent(order.id)}`)
    window.bootstrap.Modal.getOrCreateInstance($('#order-modal')).show()
}

async function saveStatus() {
    if (!activeOrder) return
    const status = $('#order-status-select').value
    if (status === activeOrder.status) return

    const btn = $('#order-status-save')
    btn.disabled = true
    try {
        const persisted = await updateOrderStatus(activeOrder, status)
        toast(persisted
            ? `Order #${activeOrder.id} updated to ${ORDER_STATUSES[status].label}.`
            : `Order #${activeOrder.id} set to ${ORDER_STATUSES[status].label} (this session only, static JSON is read-only).`)
        render()
        openOrder(activeOrder.id) // refresh modal header badge
    } catch (err) {
        console.error(err)
        toast(`Could not update the order: ${err.message}`, 'danger')
    } finally {
        btn.disabled = false
    }
}

// ---- CSV export ----------------------------------------------------------------

function exportCsv() {
    const rows = visibleOrders()
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`
    const csv = [
        ['Order', 'Date', 'Customer', 'Email', 'City', 'Items', 'Total', 'Status', 'Payment'],
        ...rows.map((o) => [o.id, o.date, o.customer.name, o.customer.email, o.customer.city, o.itemCount, o.total.toFixed(2), o.status, o.payment]),
    ].map((r) => r.map(cell).join(',')).join('\r\n')

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `orders-${state.status}-${new Date().toISOString().slice(0, 10)}.csv` })
    document.body.append(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    toast(`Exported ${rows.length} orders.`)
}

// ---- Events ----------------------------------------------------------------------

function bindEvents() {
    $('#status-pills').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-status]')
        if (!btn) return
        state.status = btn.dataset.status
        state.page = 1
        const url = new URL(window.location)
        state.status === 'all' ? url.searchParams.delete('status') : url.searchParams.set('status', state.status)
        history.replaceState(null, '', url)
        render()
    })

    $('#order-search').addEventListener('input', debounce((e) => {
        state.query = e.target.value
        state.page = 1
        renderTable()
    }, 200))

    $('#page-size').addEventListener('change', (e) => {
        state.pageSize = Number(e.target.value)
        state.page = 1
        renderTable()
    })

    $('thead').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sort]')
        if (!btn) return
        const key = btn.dataset.sort
        state.sortDir = state.sortKey === key && state.sortDir === 'desc' ? 'asc' : 'desc'
        state.sortKey = key
        renderTable()
    })

    $('#orders-pagination').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page]')
        if (!btn) return
        state.page = Number(btn.dataset.page)
        renderTable()
        $('#orders-page').scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    // Click anywhere on a row (or its "view" button) to open the order.
    $('#orders-tbody').addEventListener('click', (e) => {
        const row = e.target.closest('[data-order]')
        if (row) openOrder(row.dataset.order)
    })

    $('#export-csv').addEventListener('click', exportCsv)
    $('#order-status-save').addEventListener('click', saveStatus)
    $('#order-modal').addEventListener('hidden.bs.modal', () => {
        activeOrder = null
        history.replaceState(null, '', window.location.pathname + window.location.search)
    })
}

async function init() {
    try {
        const data = await getStoreData()
        setLocale(data.store)
        renderTopbar(data)
        state.orders = data.orders
        if (state.status !== 'all' && !ORDER_STATUSES[state.status]) state.status = 'all'
        render()

        const hashId = decodeURIComponent(window.location.hash.slice(1))
        if (hashId) openOrder(hashId)
    } catch (err) {
        showError($('#orders-page'), err, () => window.location.reload())
    }
}

bindEvents()
init()
