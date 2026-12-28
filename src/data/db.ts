import rawData from './castles.json';
import type {
  Castle,
  CastlesDataset,
  Country,
  CrosslinkSite,
  DefenseTier,
  Era,
  ListDef,
  Region,
  Status,
  Style,
} from '../types';

export const dataset = rawData as CastlesDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const stylesMap = new Map<string, Style>(dataset.styles.map((s) => [s.id, s]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const statusesMap = new Map<string, Status>(dataset.statuses.map((s) => [s.id, s]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const castlesMap = new Map<string, Castle>(dataset.castles.map((c) => [c.id, c]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmark-index.mac9001.workers.dev'
).replace(/\/$/, '');

export const LEADER_SITE_URL = (
  import.meta.env.VITE_LEADER_SITE_URL ?? 'https://leader-index.mac9001.workers.dev'
).replace(/\/$/, '');

export const MOUNTAIN_SITE_URL = (
  import.meta.env.VITE_MOUNTAIN_SITE_URL ?? 'https://mountain-index.mac9001.workers.dev'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'leader') return `${LEADER_SITE_URL}/leaders/${slug}/`;
  return `${MOUNTAIN_SITE_URL}/ranges/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'leader') return 'Leader Index';
  return 'Mountain Index';
}

export function getDefenseTier(score: number): DefenseTier {
  if (score >= 88) return 'Impregnable';
  if (score >= 78) return 'Bastion';
  if (score >= 65) return 'Formidable';
  return 'Palatial';
}

export function getDefenseTierSummary(tier: DefenseTier): string {
  if (tier === 'Impregnable') {
    return 'Elite multi-layered fortification combining sheer natural relief, redundant masonry rings, and formidable siege resilience.';
  }
  if (tier === 'Bastion') {
    return 'High-grade military stronghold built for sustained siege or artillery warfare with strong overlapping defensive lines.';
  }
  if (tier === 'Formidable') {
    return 'Substantial fortified seat able to deter regional raids and blockades while often balancing defense with civic or royal functions.';
  }
  return 'Architecturally grand residence or Revival silhouette prioritizing ceremonial prestige, sightlines, and comfort over prolonged siege survival.';
}

export function formatHeight(meters: number): string {
  const feet = Math.round(meters * 3.28084);
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${feet.toLocaleString('en-US')} ft)`;
}

export function formatHeightShort(meters: number): string {
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

export function formatFootprint(ha: number): string {
  const acres = ha * 2.47105;
  return `${ha.toLocaleString('en-US', { maximumFractionDigits: 1 })} ha (${acres.toLocaleString('en-US', { maximumFractionDigits: 1 })} ac)`;
}

export function formatFootprintShort(ha: number): string {
  return `${ha.toLocaleString('en-US', { maximumFractionDigits: 1 })} ha`;
}

export function formatBuiltYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return `${year} CE`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getCastleStandings(castle: Castle) {
  const byRegion = dataset.castles
    .filter((c) => c.region_id === castle.region_id)
    .sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank);
  const byStyle = dataset.castles
    .filter((c) => c.style_id === castle.style_id)
    .sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank);
  const byCountry = dataset.castles
    .filter((c) => c.country_id === castle.country_id)
    .sort((a, b) => a.rank - b.rank);

  return {
    defenseRank: castle.defense_rank,
    footprintRank: castle.footprint_rank,
    heightRank: castle.height_rank,
    ageRank: castle.age_rank,
    regionRank: byRegion.findIndex((c) => c.id === castle.id) + 1,
    regionTotal: byRegion.length,
    styleRank: byStyle.findIndex((c) => c.id === castle.id) + 1,
    styleTotal: byStyle.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalAverages() {
  const total = dataset.castles.length;
  return {
    defense: Math.round(dataset.castles.reduce((acc, c) => acc + c.defense_score, 0) / total),
    walls: Math.round(dataset.castles.reduce((acc, c) => acc + c.defense_walls, 0) / total),
    terrain: Math.round(dataset.castles.reduce((acc, c) => acc + c.defense_terrain, 0) / total),
    barrier: Math.round(dataset.castles.reduce((acc, c) => acc + c.defense_barrier, 0) / total),
    record: Math.round(dataset.castles.reduce((acc, c) => acc + c.defense_record, 0) / total),
    height: Math.round(dataset.castles.reduce((acc, c) => acc + c.wall_height_m, 0) / total),
    footprint: Number((dataset.castles.reduce((acc, c) => acc + c.footprint_ha, 0) / total).toFixed(1)),
  };
}

export const CLIFF_AND_ISLAND_IDS = new Set([
  'mont-saint-michel',
  'edinburgh-castle',
  'predjama-castle',
  'mehrangarh-fort',
  'sigiriya',
  'masada',
  'orava-castle',
  'suomenlinna',
  'trakai-island-castle',
  'chillon-castle',
  'potala-palace',
  'brimstone-hill-fortress',
  'hohensalzburg-fortress',
  'narikala-fortress',
  'stirling-castle',
]);

export const LIST_DEFS: ListDef[] = [
  {
    id: 'highest-defense',
    title: 'Highest Defense Score',
    shortTitle: 'Highest Defense',
    eyebrow: 'Top 10 Tactical Ratings',
    description:
      'The ten highest-scoring strongholds on the 100-point Siege & Defense index, combining masonry quality, natural terrain, moat or cliff barriers, and historic siege resilience.',
    metricLabel: 'Defense',
    getMetric: (c) => `${c.defense_score}/100`,
    filterSort: (castles) =>
      [...castles].sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'largest-footprint',
    title: 'Largest Fortress Footprint',
    shortTitle: 'Largest Footprint',
    eyebrow: 'Top 10 By Ground Area',
    description:
      'Expansive fortified plateaus, citadel-cities, and star-fort towns ranked by total enclosed hectares—from sprawling Rajput hill forts to monumental Mughal and Japanese complexes.',
    metricLabel: 'Footprint',
    getMetric: (c) => formatFootprintShort(c.footprint_ha),
    filterSort: (castles) =>
      [...castles].sort((a, b) => b.footprint_ha - a.footprint_ha || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'tallest-keeps',
    title: 'Tallest Keeps & Walls',
    shortTitle: 'Tallest Keeps',
    eyebrow: 'Top 10 Vertical Profile',
    description:
      'Castles, sky fortresses, and multi-tiered tenshu keeps ranked by maximum documented vertical fortification height or rock-coupled wall rise in meters.',
    metricLabel: 'Height',
    getMetric: (c) => formatHeightShort(c.wall_height_m),
    filterSort: (castles) =>
      [...castles].sort((a, b) => b.wall_height_m - a.wall_height_m || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'oldest-fortresses',
    title: 'Oldest Surviving Strongholds',
    shortTitle: 'Oldest Fortresses',
    eyebrow: 'Top 10 Earliest Foundations',
    description:
      'The oldest foundational fortresses in the atlas by earliest major surviving structural phase, spanning Roman mausoleum-citadels, desert mesas, and early medieval royal hills.',
    metricLabel: 'Founded',
    getMetric: (c) => formatBuiltYear(c.built_year),
    filterSort: (castles) =>
      [...castles].sort((a, b) => a.built_year - b.built_year || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'most-besieged',
    title: 'Most Besieged Fortresses',
    shortTitle: 'Most Besieged',
    eyebrow: 'Top 10 Contested Strongholds',
    description:
      'Europe’s and the Levant’s most fiercely fought-over castles and citadels, ranked by recorded historical sieges, blockades, and major assaults.',
    metricLabel: 'Sieges',
    getMetric: (c) => `${c.sieges_count} sieges`,
    filterSort: (castles) =>
      [...castles].sort((a, b) => b.sieges_count - a.sieges_count || b.defense_score - a.defense_score).slice(0, 10),
  },
  {
    id: 'cliff-and-island',
    title: 'Cliff, Rock & Island Strongholds',
    shortTitle: 'Cliff & Island',
    eyebrow: 'Top 10 Terrain-Locked Sites',
    description:
      'Natural geography turned into armor: tidal granite islands, volcanic basalt plugs, vertical karst caves, and razor-sharp mountain crags ranked by combined defensive strength.',
    metricLabel: 'Terrain / Total',
    getMetric: (c) => `${c.defense_terrain}/25 · ${c.defense_score}`,
    filterSort: (castles) =>
      castles
        .filter((c) => CLIFF_AND_ISLAND_IDS.has(c.id))
        .sort((a, b) => b.defense_score - a.defense_score || b.defense_terrain - a.defense_terrain)
        .slice(0, 10),
  },
  {
    id: 'japanese-castles',
    title: 'Great Castles of Japan',
    shortTitle: 'Japanese Castles',
    eyebrow: 'Top 10 Tenshu & Gusuku',
    description:
      'All ten iconic Japanese castles in the atlas—uniting original surviving wooden Edo-period keeps, battered ishigaki stone bases, water moats, and the crimson gusuku walls of Okinawa.',
    metricLabel: 'Height / Score',
    getMetric: (c) => `${formatHeightShort(c.wall_height_m)} · ${c.defense_score}`,
    filterSort: (castles) =>
      castles
        .filter((c) => c.country_id === 'jp')
        .sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'unesco-fortresses',
    title: 'Iconic UNESCO World Heritage Fortresses',
    shortTitle: 'UNESCO Fortresses',
    eyebrow: 'Top 10 Protected Icons',
    description:
      'Ten celebrated UNESCO-inscribed castles, star cities, citadels, and colonial sea forts ranked by global prominence and defensive engineering mastery.',
    metricLabel: 'Rank / Score',
    getMetric: (c) => `#${c.rank} · ${c.defense_score}/100`,
    filterSort: (castles) =>
      castles
        .filter((c) => c.unesco)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
