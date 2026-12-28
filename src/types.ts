export type CrosslinkSite = 'landmark' | 'leader' | 'mountain';
export type DefenseTier = 'Impregnable' | 'Bastion' | 'Formidable' | 'Palatial';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Style {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Status {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface CastleCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Castle {
  rank: number;
  id: string;
  name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  city_region: string;
  style_id: string;
  era_id: string;
  status_id: string;
  built_year: number;
  built_display: string;
  wall_height_m: number;
  footprint_ha: number;
  unesco: boolean;
  sieges_count: number;
  defense_walls: number;
  defense_terrain: number;
  defense_barrier: number;
  defense_record: number;
  defense_score: number;
  defense_tier: DefenseTier;
  defense_rank: number;
  footprint_rank: number;
  height_rank: number;
  age_rank: number;
  lat: number;
  lon: number;
  summary: string;
  architectural_note: string;
  siege_history: string;
  wikipedia_slug: string;
  crosslinks: CastleCrosslink[];
}

export interface CastlesDataset {
  generatedAt: string;
  counts: {
    castles: number;
    regions: number;
    styles: number;
    eras: number;
    statuses: number;
    countries: number;
    unesco: number;
    crosslinks: number;
  };
  regions: Region[];
  styles: Style[];
  eras: Era[];
  statuses: Status[];
  countries: Country[];
  castles: Castle[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (c: Castle) => string;
  filterSort: (castles: Castle[]) => Castle[];
}
