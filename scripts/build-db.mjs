// Builds db/castles.sqlite (foreign keys + CHECK constraints enforced) and src/data/castles.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

function getDefenseTier(score) {
  if (score >= 88) return 'Impregnable';
  if (score >= 78) return 'Bastion';
  if (score >= 65) return 'Formidable';
  return 'Palatial';
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/castles.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE styles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE castles (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  city_region TEXT NOT NULL,
  style_id TEXT NOT NULL REFERENCES styles(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  built_year INTEGER NOT NULL,
  built_display TEXT NOT NULL,
  wall_height_m REAL NOT NULL CHECK (wall_height_m > 0),
  footprint_ha REAL NOT NULL CHECK (footprint_ha > 0),
  unesco INTEGER NOT NULL CHECK (unesco IN (0, 1)),
  sieges_count INTEGER NOT NULL CHECK (sieges_count >= 0),
  defense_walls INTEGER NOT NULL CHECK (defense_walls BETWEEN 1 AND 25),
  defense_terrain INTEGER NOT NULL CHECK (defense_terrain BETWEEN 1 AND 25),
  defense_barrier INTEGER NOT NULL CHECK (defense_barrier BETWEEN 1 AND 25),
  defense_record INTEGER NOT NULL CHECK (defense_record BETWEEN 1 AND 25),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  summary TEXT NOT NULL,
  architectural_note TEXT NOT NULL,
  siege_history TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL
);
CREATE TABLE castle_crosslinks (
  castle_id TEXT NOT NULL REFERENCES castles(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('landmark', 'leader', 'mountain')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (castle_id, target_site, target_slug)
);
`);

const tables = ['regions', 'styles', 'eras', 'statuses', 'countries', 'castles', 'castle_crosslinks'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const styles = all('SELECT * FROM styles ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const castleRows = all('SELECT * FROM castles ORDER BY rank');
const crossRows = all('SELECT * FROM castle_crosslinks ORDER BY castle_id, target_site, target_name');

const scoredRows = castleRows.map((c) => ({
  ...c,
  unesco: Boolean(c.unesco),
  defense_score: c.defense_walls + c.defense_terrain + c.defense_barrier + c.defense_record,
}));

const byDefense = [...scoredRows].sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank);
const defenseRank = new Map(byDefense.map((c, i) => [c.id, i + 1]));
const byFootprint = [...scoredRows].sort((a, b) => b.footprint_ha - a.footprint_ha || a.rank - b.rank);
const footprintRank = new Map(byFootprint.map((c, i) => [c.id, i + 1]));
const byHeight = [...scoredRows].sort((a, b) => b.wall_height_m - a.wall_height_m || a.rank - b.rank);
const heightRank = new Map(byHeight.map((c, i) => [c.id, i + 1]));
const byAge = [...scoredRows].sort((a, b) => a.built_year - b.built_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((c, i) => [c.id, i + 1]));

const castles = scoredRows.map((c) => {
  const country = countryById.get(c.country_id);
  const regionId = country?.region_id ?? 'western-europe';
  const region = regionById.get(regionId);
  const crosslinks = crossRows
    .filter((x) => x.castle_id === c.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...c,
    country_name: country?.name ?? c.country_id,
    country_iso2: country?.iso2 ?? c.country_id.toUpperCase(),
    region_id: regionId,
    region_name: region?.name ?? regionId,
    defense_tier: getDefenseTier(c.defense_score),
    defense_rank: defenseRank.get(c.id),
    footprint_rank: footprintRank.get(c.id),
    height_rank: heightRank.get(c.id),
    age_rank: ageRank.get(c.id),
    crosslinks,
  };
});

// Verify every country has at least 1 castle
const usedCountries = new Set(castles.map((c) => c.country_id));
const unused = countries.filter((c) => !usedCountries.has(c.id)).map((c) => c.id);
if (unused.length > 0) {
  throw new Error(`Unused countries in countries.csv: ${unused.join(', ')}`);
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    castles: castles.length,
    regions: regions.length,
    styles: styles.length,
    eras: eras.length,
    statuses: statuses.length,
    countries: countries.length,
    unesco: castles.filter((c) => c.unesco).length,
    crosslinks: crossRows.length,
  },
  regions,
  styles,
  eras,
  statuses,
  countries,
  castles,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/castles.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/castles.sqlite and src/data/castles.json: ${castles.length} castles across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
