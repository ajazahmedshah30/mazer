// Small UI helpers shared by the ShopPulse pages.

import { config } from './config.js'
import { escapeHtml, dateTime } from './format.js'

export const $ = (selector, root = document) => root.querySelector(selector)
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]

export function debounce(fn, ms = 250) {
    let timer
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => fn(...args), ms)
    }
}

/** Replace a container's content with an error alert and a Retry button. */
export function showError(container, err, onRetry) {
    console.error(err)
    container.innerHTML = `
        <div class="alert alert-light-danger d-flex flex-wrap align-items-center gap-3" role="alert">
            <i class="bi bi-exclamation-triangle-fill fs-4"></i>
            <div class="me-auto">
                <strong>Could not load the store data.</strong><br>
                <small>${escapeHtml(err.message)}</small>
                ${config.source === 'api' ? '<br><small>Is the mock API running? Start it with <code>npm run api</code>.</small>' : ''}
            </div>
            <button type="button" class="btn btn-sm btn-danger" data-retry>Retry</button>
        </div>`
    container.querySelector('[data-retry]')?.addEventListener('click', onRetry)
}

/** Green ▲ / red ▼ pill for a percentage change. */
export function trendBadge(change) {
    const up = change >= 0
    return `<span class="trend ${up ? 'up' : 'down'}" title="vs previous month">
        <i class="bi bi-arrow-${up ? 'up' : 'down'}-short"></i>${Math.abs(change).toFixed(1)}%</span>`
}

/** Fill the shared top bar (admin dropdown + data-source note). */
export function renderTopbar({ admin, store, source }) {
    $('#admin-name').textContent = admin.name
    $('#admin-role').textContent = admin.role
    $('#admin-email').textContent = admin.email
    const avatar = $('#admin-avatar')
    avatar.src = admin.avatar
    avatar.alt = admin.name
    const subtitle = $('#topbar-subtitle')
    if (subtitle) {
        const label = source === 'api' ? `API (${config.apiBaseUrl})` : 'data.json'
        subtitle.textContent = `${store.name} · data updated ${dateTime(store.updatedAt)} · source: ${label}`
    }
}

// ---- Charts ------------------------------------------------------------------

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/** Colours for ApexCharts, read from the current Bootstrap theme. */
export function chartTheme() {
    const dark = document.documentElement.getAttribute('data-bs-theme') === 'dark'
    return {
        mode: dark ? 'dark' : 'light',
        text: cssVar('--bs-secondary-color') || (dark ? '#a3a3bd' : '#6c757d'),
        grid: cssVar('--bs-border-color') || (dark ? '#2b2b40' : '#e9ecef'),
        palette: ['#0f7c70', '#f2a93b', '#5b8def', '#e86a6a', '#8e6fd8'],
    }
}

/** Call `callback` whenever the light/dark toggle changes the theme. */
export function onThemeChange(callback) {
    new MutationObserver(callback).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-bs-theme'],
    })
}

/** Show a Toastify-free Bootstrap toast in the bottom-right corner. */
export function toast(message, variant = 'success') {
    let host = $('#toast-host')
    if (!host) {
        host = document.createElement('div')
        host.id = 'toast-host'
        host.className = 'toast-container position-fixed bottom-0 end-0 p-3'
        document.body.append(host)
    }
    const el = document.createElement('div')
    el.className = `toast align-items-center text-bg-${variant} border-0`
    el.setAttribute('role', 'status')
    el.setAttribute('aria-live', 'polite')
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`
    host.append(el)
    el.addEventListener('hidden.bs.toast', () => el.remove())
    window.bootstrap.Toast.getOrCreateInstance(el, { delay: 3500 }).show()
}
