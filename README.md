# ShopPulse Admin

For this project, I customized the open-source [Mazer admin template](https://github.com/zuramai/mazer) into a small e-commerce dashboard called **ShopPulse**. I changed the theme and navigation, added Dashboard, Orders, and Products pages, and connected those pages to store data.

Mazer is built with Bootstrap 5 and is licensed under MIT. The original README is available in [README_MAZER.md](README_MAZER.md).

## Run the project

You’ll need Node.js 18 or newer and npm.

```bash
git clone https://github.com/ajazahmedshah30/mazer.git
cd mazer
git checkout feature/custom-dashboard
npm install
npm run dev
```

Vite will show the local address in the terminal (usually http://localhost:5173).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run api` | Start the local mock API on port 3001 |

### Use the mock API

The dashboard uses the local JSON file by default. To try the mock API, start it in one terminal and Vite in another:

```bash
npm run api
npm run dev
```

Then add `?source=api` to a page URL, for example:

```
http://localhost:5173/orders.html?source=api
```

In API mode, changing an order’s status is saved by json-server to the sample data file. In the default JSON mode, a status change lasts only until the page is reloaded.

The `.npmrc` file contains two settings that help install this project with current npm versions: `legacy-peer-deps=true` works around a Vite peer dependency mismatch in an existing plugin, and `ignore-scripts=true` skips an install script that expects Husky to be installed.

## What I changed

### Theme and navigation

- Changed Mazer’s blue theme to teal (`#0f7c70`) and updated the related light and dark theme colours.
- Added a ShopPulse logo, favicon, footer, and top bar.
- Added a **Store** section to the sidebar for Dashboard, Orders, and Products. The existing Mazer pages remain under **Mazer UI Kit**.
- Kept the existing Mazer layout and added a header block so the new store pages can use their own top bar.

### Dashboard

The dashboard displays four KPIs, a revenue and orders chart with 3, 6, and 12 month views, a sales-by-category chart, top products, low-stock items, and recent orders. The charts update when the light or dark theme changes.

### Orders

The Orders page has status filters, search, sortable columns, pagination, and a details modal. It also supports changing an order’s status, exporting the current results to CSV, and opening an order from a direct link.

### Products

The Products page has category filters, search by name or SKU, six sorting options, and a responsive product card grid with ratings and stock levels.

The store pages show loading placeholders while the data is being fetched. They also have error and empty states.

## Data and code structure

The sample store data is in `src/assets/static/data/data.json`. It includes store settings, products, customers, orders, monthly sales, and sales by category. The names and sales figures are fictional.

The pages use the same data service:

```
data.json or json-server
        ↓
      api.js
        ↓
  dashboard.js  → index.html
  orders.js     → orders.html
  products.js   → products.html
```

The main files for the new pages are:

| File | What it does |
| --- | --- |
| `src/assets/js/shop/config.js` | Chooses the JSON file or mock API |
| `src/assets/js/shop/api.js` | Fetches and prepares the store data |
| `src/assets/js/shop/format.js` | Formats dates, numbers, and currency |
| `src/assets/js/shop/ui.js` | Shared interface helpers, alerts, and theme colours |
| `src/assets/js/shop/dashboard.js` | Renders the dashboard |
| `src/assets/js/shop/orders.js` | Handles order search, filters, sorting, pagination, modal, and CSV export |
| `src/assets/js/shop/products.js` | Handles product filters, search, sorting, and cards |
| `src/assets/scss/pages/_shop.scss` | Styles for the ShopPulse pages |

Orders refer to customers and products by ID. The data service joins those records and calculates order totals for the interface. Currency and date formatting use the store’s `currency` and `locale` settings.

The layout uses Bootstrap’s responsive grid and table classes. I also added labels for controls and status updates, and the pages support keyboard-friendly buttons and reduced-motion preferences.

## Build

To create a production build:

```bash
npm run build
npm run preview
```

The build output goes into `dist/`. The original Mazer pages are still included in the project.

## Credits

Mazer is an open-source admin dashboard template by [zuramai](https://github.com/zuramai). Its MIT license and existing copyright notices are included with the project.
