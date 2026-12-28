import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://castleindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'castles.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtHeight(m) {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtFootprint(ha) {
  const ac = ha * 2.47105;
  return `${ha.toLocaleString('en-US', { maximumFractionDigits: 1 })} ha (${ac.toLocaleString('en-US', { maximumFractionDigits: 1 })} ac)`;
}

function fmtYear(year) {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const stylesMap = new Map(data.styles.map((s) => [s.id, s]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));
const statusesMap = new Map(data.statuses.map((s) => [s.id, s]));

const LIST_ROUTES = [
  ['highest-defense', 'Highest Defense Score — Top 10 Castles & Fortresses'],
  ['largest-footprint', 'Largest Fortress Footprint — Top 10 Strongholds'],
  ['tallest-keeps', 'Tallest Keeps & Walls — Top 10 Vertical Fortifications'],
  ['oldest-fortresses', 'Oldest Surviving Strongholds — Top 10 Foundations'],
  ['most-besieged', 'Most Besieged Fortresses — Top 10 Contested Sites'],
  ['cliff-and-island', 'Cliff, Rock & Island Strongholds — Top 10'],
  ['japanese-castles', 'Great Castles of Japan — Top 10 Tenshu & Gusuku'],
  ['unesco-fortresses', 'Iconic UNESCO World Heritage Fortresses — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Castles & Fortresses Index — World Strongholds Atlas & Defense Ratings',
    description: `Explore ${data.counts.castles} iconic castles, citadels, kremlins, and star forts across ${data.counts.countries} countries with Natural Earth maps and 4-axis Siege & Defense Ratings.`,
  },
  {
    path: '/castles/',
    title: 'All Castles & Fortresses — Castle Index Directory',
    description: `Filter and sort all ${data.counts.castles} castles, citadels, and star forts by region, style, era, status, UNESCO status, defense score, wall height, and footprint.`,
  },
  {
    path: '/compare/',
    title: 'Compare Castles & Fortresses — Stronghold Comparer',
    description: 'Side-by-side 4-axis Siege & Defense rating breakdown and true-scale keep/wall height comparison for any two castles worldwide.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Castle & Fortress Lists — Castle Index',
    description: 'Eight curated Top 10 collections spanning highest defense scores, largest footprints, tallest keeps, oldest strongholds, most besieged sites, and Japanese castles.',
  },
  {
    path: '/about/',
    title: 'About Castles & Fortresses Index — Methodology & Sources',
    description: 'How Castle Index compiles its normalized global atlas and 100-point 4-axis Siege & Defense Rating.',
  },
  {
    path: '/contact/',
    title: 'Contact Castles & Fortresses Index',
    description: 'Submit historical corrections, dimension updates, or stronghold nominations for Castle Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Castle Index',
    description: 'Privacy Policy for Castles & Fortresses Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Castle Index',
    description: 'Terms of Use for Castles & Fortresses Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Castle Index`,
    description: `Explore the ${title} ranking derived from Castle Index’s normalized database of ${data.counts.castles} global strongholds.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Castles & Fortresses — Castle Index`,
    description: r.description,
  });
}

for (const s of data.styles) {
  routes.push({
    path: `/styles/${s.id}/`,
    title: `${s.name} Fortifications — Castle Index`,
    description: s.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Castles & Fortresses — Castle Index`,
    description: e.description,
  });
}

for (const st of data.statuses) {
  routes.push({
    path: `/statuses/${st.id}/`,
    title: `${st.name} Castles & Fortresses — Castle Index`,
    description: st.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Castles & Fortresses — Castle Index`,
    description: `Profiled historic castles, citadels, and fortresses in ${co.name} with coordinates, Siege & Defense Ratings, and architectural notes.`,
  });
}

for (const c of data.castles) {
  const region = regionsMap.get(c.region_id);
  const style = stylesMap.get(c.style_id);
  const era = erasMap.get(c.era_id);
  const status = statusesMap.get(c.status_id);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Where is ${c.name} located and when was it built?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${c.name} stands in ${c.city_region}, ${c.country_name} (${region?.name ?? c.region_name}), at ${c.lat.toFixed(3)}°, ${c.lon.toFixed(3)}°. Its defining construction phase spans ${c.built_display}, anchored around ${fmtYear(c.built_year)} in the ${era?.name ?? c.era_id} era.`,
      },
    },
    {
      '@type': 'Question',
      name: `What is ${c.name}’s Siege & Defense Rating?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${c.name} earns ${c.defense_score}/100 (${c.defense_tier} tier), ranking #${c.defense_rank} out of ${data.counts.castles} profiled strongholds. Its four sub-scores are ${c.defense_walls}/25 for Walls & Masonry, ${c.defense_terrain}/25 for Natural Terrain, ${c.defense_barrier}/25 for Moat/Cliff/Curtain Barriers, and ${c.defense_record}/25 for Siege Resilience.`,
      },
    },
    {
      '@type': 'Question',
      name: `How tall and large is ${c.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Its primary documented wall or keep height reaches ${fmtHeight(c.wall_height_m)} (ranking #${c.height_rank} globally), while the fortified precinct covers approximately ${fmtFootprint(c.footprint_ha)} (#${c.footprint_rank} overall).`,
      },
    },
    {
      '@type': 'Question',
      name: `What architectural style defines ${c.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${c.name} is classified under ${style?.name ?? c.style_id} and currently carries a preservation status of ${status?.name ?? c.status_id}. ${c.architectural_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `What sieges or military conflicts shaped ${c.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${c.sieges_count === 0 ? 'There are no major recorded sieges against the current structure.' : `Historical chronicles record roughly ${c.sieges_count} notable siege${c.sieges_count === 1 ? '' : 's'} or major military assaults involving the site.`} ${c.siege_history}`,
      },
    },
    {
      '@type': 'Question',
      name: `Is ${c.name} a UNESCO World Heritage Site?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: c.unesco
          ? `Yes. ${c.name} holds UNESCO World Heritage recognition.`
          : `No. ${c.name} is not currently listed as an individual UNESCO World Heritage Site.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Castle Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: region?.name ?? c.region_name, item: `${SITE_URL}/regions/${c.region_id}/` },
    { '@type': 'ListItem', position: 3, name: c.country_name, item: `${SITE_URL}/countries/${c.country_id}/` },
    { '@type': 'ListItem', position: 4, name: c.name, item: `${SITE_URL}/castles/${c.id}/` },
  ];

  routes.push({
    path: `/castles/${c.id}/`,
    title: `${c.name} — Defense Rating, History, Map & Specs | Castle Index`,
    description: `${c.name} (${c.country_name}): ${style?.name ?? c.style_id}, Defense ${c.defense_score}/100 (${c.defense_tier}), ${fmtHeight(c.wall_height_m)} tall. ${c.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'LandmarksOrHistoricalBuildings',
            name: c.name,
            description: c.summary,
            url: `${SITE_URL}/castles/${c.id}/`,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: c.lat,
              longitude: c.lon,
            },
            sameAs: c.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${c.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
