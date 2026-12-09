# Shopfront

A small e-commerce storefront built with **Next.js (App Router)**, **TypeScript** and **Tailwind CSS**. It covers the parts of a shop that are interesting on the frontend: a filterable catalog, product pages, a persistent cart and a multi-step checkout with validation. It is exported as a fully static site and hosted on GitHub Pages.

**Live demo:** https://ozgurvatandas.github.io/shopfront-next/

> This is a demo. No real orders are placed and no payment is processed. Use the test card `4242 4242 4242 4242` with any future expiry date.

## Features

- **Product catalog** of 20 products loaded from a typed local JSON file.
- **Filters and sorting** by category, price range and price/rating/name. Filter state lives in the URL query (`/?category=home&max=60&sort=price-asc`), so views can be bookmarked and shared, and the back button undoes a filter change.
- **Product detail pages** pre-rendered at build time with `generateStaticParams`, with breadcrumbs and related products.
- **Cart** built with React Context and `useReducer`, persisted to `localStorage` and kept in sync across browser tabs.
- **Multi-step checkout** (shipping, payment, review) with field-level validation, card number formatting and a Luhn check.
- **Light and dark mode** that follows the OS setting by default, can be toggled, and is applied before the first paint (no white flash).
- **Accessibility:** semantic landmarks, a skip link, labelled controls, visible focus styles, full keyboard support, `aria-invalid`/`aria-describedby` on form errors, focus management between checkout steps, and live regions for cart updates and result counts.
- **Responsive** layout from small phones to wide desktops.
- **Tests** for the cart reducer, the pure helper functions and the main interactive components.
- **CI/CD** with GitHub Actions: lint, type check, tests and build on every push and pull request, then deploy to GitHub Pages from `main`.

## Tech stack

| Area      | Choice                                                         |
| --------- | -------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, static export)                         |
| Language  | TypeScript (strict)                                            |
| Styling   | Tailwind CSS 4                                                 |
| State     | React Context + `useReducer` (no external state library)       |
| Testing   | Jest + React Testing Library + user-event                      |
| Linting   | ESLint (`eslint-config-next`)                                  |
| Hosting   | GitHub Pages via GitHub Actions                                |

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000/shopfront-next (the app uses a `basePath` because it is served from a sub-path on GitHub Pages).

### Scripts

| Command             | What it does                                         |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Start the development server                         |
| `npm run build`     | Build the static site into `./out`                   |
| `npm test`          | Run the Jest test suite                              |
| `npm run test:watch`| Run tests in watch mode                              |
| `npm run lint`      | Run ESLint                                           |
| `npm run typecheck` | Generate route types and run the TypeScript compiler |

## Project structure

```
src/
├── app/                      # Routes (App Router)
│   ├── layout.tsx            # Root layout: header, footer, providers, theme script
│   ├── page.tsx              # Home: hero + product catalog
│   ├── products/[slug]/      # Product detail pages (statically generated)
│   ├── cart/                 # Cart page
│   ├── checkout/             # Checkout page
│   └── not-found.tsx
├── components/               # UI components (+ __tests__)
│   ├── ProductCatalog.tsx    # Filters, sorting and results, driven by the URL
│   ├── CartView.tsx          # Cart line items and summary
│   ├── CheckoutFlow.tsx      # Multi-step checkout form
│   └── ...
├── context/
│   ├── cart-reducer.ts       # Pure cart reducer and selectors (+ __tests__)
│   └── CartContext.tsx       # Provider, localStorage persistence, useCart hook
├── data/
│   └── products.json         # Product catalog
├── lib/                      # Framework-free logic (+ __tests__)
│   ├── catalog.ts            # Catalog queries
│   ├── filters.ts            # Parse/serialize URL filters and apply them
│   ├── checkout-validation.ts
│   ├── pricing.ts            # Shipping rules
│   ├── format.ts             # Currency formatting
│   ├── theme.ts              # Theme store and no-flash init script
│   └── types.ts
└── test/fixtures.ts          # Shared test data
```

## Design decisions

**Static export.** The catalog is known at build time, so every page, including all product pages, is pre-rendered to plain HTML (`output: 'export'`). That means fast loads, free hosting on GitHub Pages and no server to maintain. The trade-off is that anything user-specific (cart, theme, URL filters) happens in the browser.

**URL as the source of truth for filters.** `ProductCatalog` has no filter state of its own. It reads `useSearchParams()`, derives the filtered list, and writes changes back with `router.push`. This keeps the UI and the URL from ever disagreeing. The parsing and filtering logic lives in `lib/filters.ts` as pure functions, so it is easy to test and ignores invalid query values instead of crashing. Because the query string only exists in the browser for a static site, the catalog is wrapped in `<Suspense>`, and the fallback renders the full, unfiltered product grid so the pre-rendered HTML still contains real content.

**Context + `useReducer` for the cart.** The cart has a handful of well-defined actions (add, remove, update quantity, clear, hydrate), which fits a reducer well. The reducer is a pure function in its own file, so most of the cart logic is tested without rendering anything. Derived values (item count, subtotal) are computed with selectors rather than stored, so they can't get out of sync. For an app this size a state library would add more concepts than it saves.

**Hydrating the cart after mount.** Pages are rendered at build time, where `localStorage` doesn't exist. Reading it during the first render would make the server and client HTML differ, so the provider loads the saved cart in an effect and exposes an `isHydrated` flag. The cart and checkout pages use it to show a short loading state instead of flashing "Your cart is empty". Persistence is skipped until hydration finishes so the initial empty state never overwrites a saved cart.

**Prices in cents.** Prices are stored as integers (`2400` = $24.00) and only formatted for display with `Intl.NumberFormat`. This avoids floating point errors such as `0.1 + 0.2 !== 0.3` when adding up totals.

**Validation as pure functions.** `validateShipping` and `validatePayment` take values and return an error map. The checkout component only decides *when* to show errors and where to move focus. The payment validator takes `today` as a parameter, which makes expiry-date tests deterministic.

**Dark mode without a flash.** A tiny inline script in `<head>` sets `data-theme` on `<html>` before the page paints, based on the saved choice or the OS preference. Tailwind's `dark:` variant is mapped to that attribute, and the colour palette is defined once as CSS variables. The toggle reads the attribute through `useSyncExternalStore`, which handles the server/client difference without hydration warnings.

**Placeholder artwork instead of image files.** Product images are generated with a CSS gradient and an inline SVG glyph per category. There are no copyrighted photos, nothing to download, and no layout shift.

**Accessibility as a default, not an add-on.** Native elements are preferred over ARIA (radio inputs for the category filter, a real `<select>` for sorting, `<form>` with submit buttons). Where native semantics aren't enough, the app adds live regions, `aria-current` for the active checkout step, and explicit focus management.

## License

[MIT](./LICENSE) © Özgür Vatandaş
