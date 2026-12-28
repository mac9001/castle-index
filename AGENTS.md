# AGENTS.md: Castles & Fortresses Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 castles, fortresses, citadels, kremlins, and star forts. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`). Hub id: `castles`. Default `SITE_URL`: `https://castleindex.fun`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`LandmarksOrHistoricalBuildings`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `regions.csv` (7), `styles.csv` (8), `eras.csv` (6), `statuses.csv` (4), `countries.csv`, `castles.csv` (100 ranked strongholds), and `castle_crosslinks.csv` (links to Landmark Index, Leader Index, and Mountain Index). `scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`.

## Env
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_LEADER_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`. About, Contact, Privacy, and Terms pages are included for AdSense readiness.
