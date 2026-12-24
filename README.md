# Taka Counter

A lightweight, **fully offline** Bangladesh banknote counter and calculator built as a Progressive Web App (PWA).

## Live Demo
https://devfaysal.github.io/taka-counter/

## Features
- All Bangladesh banknotes: `৳1000`, `৳500`, `৳200`, `৳100`, `৳50`, `৳20`, `৳10`, `৳5`, `৳2`, and `৳1`
- Instant per-note subtotals and live **Grand Total** with total note count
- Bangladeshi lakh/crore number formatting (e.g., `৳1,25,500`)
- **Works 100% offline** via Service Worker caching
- Saves entered counts locally in `localStorage` with a one-tap **Clear** button
- Compact mobile-first layout with automatic **light/dark mode**

## Install on Phone (Offline App)
- **iPhone (Safari):** Open the link once while online → tap **Share** → **Add to Home Screen**.
- **Android (Chrome):** Open the link → tap **Menu (⋮)** → **Add to Home screen** / **Install app**.

## Deploy to Cloudflare Pages
1. Connect this GitHub repo in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Use these build settings:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
3. Deploy — Cloudflare Pages automatically serves it over HTTPS with the included `_headers` config.

## Run Locally
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
