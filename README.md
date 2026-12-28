# Castles & Fortresses Index

An open, normalized reference atlas of 100 iconic castles, fortresses, citadels, kremlins, and star forts worldwide. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring 4-axis Siege & Defense Ratings, architectural style/era/status taxonomy, eight curated Top 10 lists, side-by-side comparison, and cross-links to Landmark Index, Leader Index, and Mountain Index.

Part of the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/castles.sqlite` and `src/data/castles.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset validation tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LANDMARK_SITE_URL`, `VITE_LEADER_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`.

## License
MIT © Maciej (mac9001).
