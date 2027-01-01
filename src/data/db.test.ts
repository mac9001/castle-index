import { describe, expect, it } from 'vitest';
import {
  castlesMap,
  countriesMap,
  dataset,
  erasMap,
  formatBuiltYear,
  formatCoords,
  formatFootprint,
  formatHeight,
  getDefenseTier,
  LIST_DEFS,
  regionsMap,
  statusesMap,
  stylesMap,
} from './db';

const REQUIRED_FLAGSHIPS = [
  'neuschwanstein-castle',
  'mont-saint-michel',
  'tower-of-london',
  'himeji-castle',
  'alhambra',
  'edinburgh-castle',
  'windsor-castle',
  'prague-castle',
  'malbork-castle',
  'krak-des-chevaliers',
  'chateau-de-chambord',
  'carcassonne',
  'matsumoto-castle',
  'osaka-castle',
  'mehrangarh-fort',
  'red-fort-delhi',
  'amber-fort',
  'chittorgarh-fort',
  'citadel-of-aleppo',
  'cairo-citadel',
  'castillo-san-felipe-del-morro',
  'castillo-de-san-marcos',
  'citadelle-of-quebec',
  'buda-castle',
  'bran-castle',
  'corvin-castle',
  'hohenzollern-castle',
  'eltz-castle',
  'conwy-castle',
  'caernarfon-castle',
  'dover-castle',
  'bodiam-castle',
  'stirling-castle',
  'alcazar-of-segovia',
  'pena-palace',
  'castel-del-monte',
  'castel-sant-angelo',
  'kronborg-castle',
  'trakai-island-castle',
  'spis-castle',
  'predjama-castle',
  'chillon-castle',
  'bourtange',
  'suomenlinna',
  'moscow-kremlin',
  'rumeli-hisari',
  'bodrum-castle',
  'masada',
  'arg-e-bam',
  'nizwa-fort',
  'lahore-fort',
  'gwalior-fort',
  'golconda-fort',
  'sigiriya',
  'galle-fort',
  'hwaseong-fortress',
  'jiayuguan-pass',
  'potala-palace',
  'fasil-ghebbi',
  'elmina-castle',
  'fort-jesus',
  'castle-of-good-hope',
  'ait-benhaddou',
  'castillo-san-felipe-de-barajas',
  'sacsayhuaman',
  'fort-mchenry',
  'fort-ticonderoga',
  'fortress-of-louisbourg',
];

describe('Castle Index normalized dataset', () => {
  it('contains exactly 300 unique castles ranked 1..300', () => {
    expect(dataset.castles).toHaveLength(300);
    expect(dataset.counts.castles).toBe(300);
    const ids = new Set(dataset.castles.map((c) => c.id));
    expect(ids.size).toBe(300);
    const ranks = dataset.castles.map((c) => c.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 300 }, (_, i) => i + 1));
  });

  it('includes all required flagship castles and fortresses', () => {
    for (const id of REQUIRED_FLAGSHIPS) {
      expect(castlesMap.has(id), `Missing required castle: ${id}`).toBe(true);
    }
  });

  it('covers 7 regions, 8 styles, 6 eras, 4 statuses, and 45+ countries with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.styles).toHaveLength(8);
    expect(dataset.eras).toHaveLength(6);
    expect(dataset.statuses).toHaveLength(4);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(45);

    const usedCountries = new Set(dataset.castles.map((c) => c.country_id));
    expect(usedCountries.size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and defense score math', () => {
    for (const c of dataset.castles) {
      expect(countriesMap.has(c.country_id), `${c.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(c.region_id), `${c.id} invalid region_id`).toBe(true);
      expect(stylesMap.has(c.style_id), `${c.id} invalid style_id`).toBe(true);
      expect(erasMap.has(c.era_id), `${c.id} invalid era_id`).toBe(true);
      expect(statusesMap.has(c.status_id), `${c.id} invalid status_id`).toBe(true);

      expect(c.wall_height_m).toBeGreaterThan(0);
      expect(c.footprint_ha).toBeGreaterThan(0);
      expect(c.sieges_count).toBeGreaterThanOrEqual(0);
      expect(c.lat).toBeGreaterThanOrEqual(-90);
      expect(c.lat).toBeLessThanOrEqual(90);
      expect(c.lon).toBeGreaterThanOrEqual(-180);
      expect(c.lon).toBeLessThanOrEqual(180);

      for (const score of [c.defense_walls, c.defense_terrain, c.defense_barrier, c.defense_record]) {
        expect(score).toBeGreaterThanOrEqual(1);
        expect(score).toBeLessThanOrEqual(25);
        expect(Number.isInteger(score)).toBe(true);
      }

      const expectedTotal = c.defense_walls + c.defense_terrain + c.defense_barrier + c.defense_record;
      expect(c.defense_score).toBe(expectedTotal);
      expect(c.defense_tier).toBe(getDefenseTier(expectedTotal));
      expect(c.defense_rank).toBeGreaterThanOrEqual(1);
      expect(c.defense_rank).toBeLessThanOrEqual(300);
      expect(c.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 8 Top 10 lists with 10 entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.castles);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslink targets', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(50);
    for (const c of dataset.castles) {
      for (const link of c.crosslinks) {
        expect(['landmark', 'leader', 'mountain']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }
  });

  it('formats measurements and coordinates cleanly', () => {
    expect(formatHeight(46.4)).toContain('46.4 m');
    expect(formatHeight(46.4)).toContain('152 ft');
    expect(formatFootprint(10)).toContain('10 ha');
    expect(formatFootprint(10)).toContain('24.7 ac');
    expect(formatBuiltYear(1078)).toBe('1078 CE');
    expect(formatBuiltYear(-30)).toBe('30 BCE');
    expect(formatCoords(47.5576, 10.7498)).toBe('47.558° N, 10.750° E');
    expect(formatCoords(-13.5078, -71.9817)).toBe('13.508° S, 71.982° W');
  });
});
