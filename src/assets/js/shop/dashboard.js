// Dashboard page (index.html): KPI cards, revenue chart, category donut,
// top products, low-stock list and recent orders – all built from getStoreData().

import { getStoreData } from './api.js'
import { $, $$, showError, trendBadge, renderTopbar, chartTheme, onThemeChange } from './ui.js'
import { setLocale, money, compactMoney, number, date, monthLabel, percentChange, escapeHtml, statusBadge } from './format.js'

const LOW_STOCK_LIMIT = 8
const charts = { revenue: null, categories: null }
const state = { data: null, range: 12 }

// ---- KPI cards ------------------------------------------------------------------

function renderKpis({ monthlySales }) {
    const [prev, curr] = monthlySales.slice(-2)
    const aov = (m) => m.revenue / m.orders

    const kpis = [
        { label: 'Revenue this month', value: money(curr.revenue, 0), change: percentChange(curr.revenue, prev.revenue), icon: 'bi-cash-stack', color: 'teal' },
        { label: 'Orders', value: number(curr.orders), change: percentChange(curr.orders, prev.orders), icon: 'bi-bag-check', color: 'blue' },
        { label: 'New customers', value: number(curr.newCustomers), change: percentChange(curr.newCustomers, prev.newCustomers), icon: 'bi-person-plus', color: 'purple' },
        { label: 'Avg. order value', value: money(aov(curr)), change: percentChange(aov(curr), aov(prev)), icon: 'bi-receipt', color: 'amber' },
    ]

    $('#kpi-row').innerHTML = kpis.map((k) => `
        <div class="col-6 col-xl-3">
            <div class="card kpi-card">
                <div class="card-body d-flex flex-column flex-md-row align-items-md-center gap-3">
                    <div class="stats-icon ${k.color}"><i class="bi ${k.icon} d-flex"></i></div>
                    <div class="min-w-0">
                        <h6 class="text-muted kpi-label">${k.label}</h6>
                        <div class="kpi-value">${k.value}</div>
                        ${trendBadge(k.change)}
                    </div>
                </div>
            </div>
        </div>`).join('')
}

// ---- Charts (re-rendered on range or theme change) ---------------------------

function renderRevenueChart() {
    const t = chartTheme()
    const months = state.data.monthlySales.slice(-state.range)
    charts.revenue?.destroy()
    $('#chart-revenue').innerHTML = ''

    charts.revenue = new ApexCharts($('#chart-revenue'), {
        chart: { height: 320, type: 'line', toolbar: { show: false }, foreColor: t.text, background: 'transparent', fontFamily: 'inherit' },
        theme: { mode: t.mode },
        colors: [t.palette[0], t.palette[1]],
        series: [
            { name: 'Revenue', type: 'area', data: months.map((m) => m.revenue) },
            { name: 'Orders', type: 'column', data: months.map((m) => m.orders) },
        ],
        stroke: { width: [3, 0], curve: 'smooth' },
        // Solid fills with per-series opacity: a translucent area for revenue, opaque bars for orders.
        fill: { type: 'solid', opacity: [0.2, 0.9] },
        plotOptions: { bar: { columnWidth: '35%', borderRadius: 4 } },
        dataLabels: { enabled: false },
        grid: { borderColor: t.grid, strokeDashArray: 4 },
        xaxis: { categories: months.map((m) => monthLabel(m.month)), axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: [
            { title: { text: 'Revenue' }, labels: { formatter: compactMoney } },
            { opposite: true, title: { text: 'Orders' }, labels: { formatter: (v) => number(Math.round(v)) } },
        ],
        tooltip: { shared: true, intersect: false, y: { formatter: (v, { seriesIndex }) => (seriesIndex === 0 ? money(v, 0) : `${number(v)} orders`) } },
        legend: { position: 'top', horizontalAlign: 'right' },
    })
    charts.revenue.render()
}

function renderCategoryChart() {
    const t = chartTheme()
    const rows = [...state.data.salesByCategory].sort((a, b) => b.revenue - a.revenue)
    charts.categories?.destroy()
    $('#chart-categories').innerHTML = ''

    charts.categories = new ApexCharts($('#chart-categories'), {
        chart: { type: 'donut', height: 320, foreColor: t.text, background: 'transparent', fontFamily: 'inherit' },
        theme: { mode: t.mode },
        colors: t.palette,
        series: rows.map((r) => r.revenue),
        labels: rows.map((r) => r.name),
        stroke: { width: 2, colors: [getComputedStyle(document.body).backgroundColor] },
        dataLabels: { enabled: false },
        legend: { position: 'bottom' },
        tooltip: { y: { formatter: (v) => money(v, 0) } },
        plotOptions: {
            pie: { donut: { size: '68%', labels: { show: true, total: { show: true, label: 'Total', formatter: (w) => compactMoney(w.globals.seriesTotals.reduce((a, b) => a + b, 0)) } } } },
        },
    })
    charts.categories.render()
}

// ---- Lists & table -----------------------------------------------------------------

function renderTopProducts({ products }) {
    const top = [...products].sort((a, b) => b.revenue - a.revenue).slice(0, 5)
    const max = top[0]?.revenue || 1
    $('#top-products').innerHTML = top.map((p) => `
        <div class="mb-3">
            <div class="d-flex justify-content-between small mb-1">
                <span class="fw-bold text-body-emphasis text-truncate me-2"><i class="bi bi-${p.icon} me-1 text-primary"></i>${escapeHtml(p.name)}</span>
                <span class="text-nowrap">${money(p.revenue, 0)}</span>
            </div>
            <div class="progress progress-sm" role="progressbar" aria-label="${escapeHtml(p.name)} revenue"
                aria-valuenow="${Math.round((p.revenue / max) * 100)}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar" style="width:${(p.revenue / max) * 100}%"></div>
            </div>
        </div>`).join('')
}

function renderLowStock({ products }) {
    const low = products.filter((p) => p.stock <= LOW_STOCK_LIMIT).sort((a, b) => a.stock - b.stock)
    const shown = low.slice(0, 5)
    const more = low.length - shown.length
    $('#low-stock').innerHTML = low.length
        ? shown.map((p) => `
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span class="text-truncate me-2">
                    <span class="d-block fw-bold text-body-emphasis text-truncate">${escapeHtml(p.name)}</span>
                    <small class="text-muted">${escapeHtml(p.sku)}</small>
                </span>
                ${p.stock === 0
                    ? '<span class="badge text-bg-danger">Out of stock</span>'
                    : `<span class="badge text-bg-warning">${p.stock} left</span>`}
            </li>`).join('') +
          (more > 0 ? `<li class="list-group-item px-0 small"><a href="products.html">+ ${more} more low-stock products</a></li>` : '')
        : '<li class="list-group-item empty-state"><i class="bi bi-check2-circle"></i>All products are well stocked.</li>'
}

function renderRecentOrders({ orders }) {
    $('#recent-orders').innerHTML = orders.slice(0, 6).map((o) => `
        <tr>
            <td><a href="orders.html#${encodeURIComponent(o.id)}" class="fw-bold">#${escapeHtml(o.id)}</a></td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="avatar avatar-xs"><img src="${escapeHtml(o.customer.avatar)}" alt=""></div>
                    <span class="text-nowrap">${escapeHtml(o.customer.name)}</span>
                </div>
            </td>
            <td class="d-none d-md-table-cell text-nowrap">${date(o.date)}</td>
            <td class="text-end text-nowrap">${money(o.total)}</td>
            <td>${statusBadge(o.status)}</td>
        </tr>`).join('')
}

// ---- Wiring --------------------------------------------------------------------------

function bindEvents() {
    $('#range-buttons').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-range]')
        if (!btn) return
        state.range = Number(btn.dataset.range)
        $$('[data-range]').forEach((b) => {
            b.classList.toggle('active', b === btn)
            b.setAttribute('aria-pressed', String(b === btn))
        })
        renderRevenueChart()
    })

    onThemeChange(() => {
        if (!state.data) return
        renderRevenueChart()
        renderCategoryChart()
    })
}

async function init() {
    try {
        const data = await getStoreData()
        state.data = data
        setLocale(data.store)
        renderTopbar(data)
        renderKpis(data)
        renderRevenueChart()
        renderCategoryChart()
        renderTopProducts(data)
        renderLowStock(data)
        renderRecentOrders(data)
    } catch (err) {
        showError($('#dashboard'), err, () => window.location.reload())
    }
}

bindEvents()
init()
