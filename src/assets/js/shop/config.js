// Where the dashboard reads its data from.
//
//   source: 'json' (default) – one static file, src/assets/static/data/data.json.
//                               Works on any static host (GitHub Pages, Netlify…).
//   source: 'api'            – REST endpoints served by json-server (`npm run api`),
//                               one endpoint per collection: /orders, /products, …
//
// Switch without touching code by adding ?source=api to any page URL.

const params = new URLSearchParams(window.location.search)

export const config = Object.freeze({
    source: params.get('source') === 'api' ? 'api' : 'json',
    jsonUrl: 'assets/static/data/data.json',
    apiBaseUrl: 'http://localhost:3001',
    timeoutMs: 8000,
})
