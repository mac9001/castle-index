import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CastleCard } from '../components/CastleCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatFootprintShort,
  formatHeightShort,
  statusesMap,
  stylesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'defense' | 'height' | 'footprint' | 'oldest' | 'sieges' | 'name';

export function CastlesPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [styleId, setStyleId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [unescoOnly, setUnescoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.castles.filter((c) => {
      if (regionId !== 'all' && c.region_id !== regionId) return false;
      if (styleId !== 'all' && c.style_id !== styleId) return false;
      if (eraId !== 'all' && c.era_id !== eraId) return false;
      if (statusId !== 'all' && c.status_id !== statusId) return false;
      if (unescoOnly && !c.unesco) return false;
      if (q) {
        const hay = `${c.name} ${c.country_name} ${c.city_region} ${c.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'defense') return b.defense_score - a.defense_score || a.rank - b.rank;
      if (sortBy === 'height') return b.wall_height_m - a.wall_height_m || a.rank - b.rank;
      if (sortBy === 'footprint') return b.footprint_ha - a.footprint_ha || a.rank - b.rank;
      if (sortBy === 'oldest') return a.built_year - b.built_year || a.rank - b.rank;
      if (sortBy === 'sieges') return b.sieges_count - a.sieges_count || b.defense_score - a.defense_score;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, regionId, styleId, eraId, statusId, unescoOnly, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.castles} Strongholds</p>
        <h1>All Castles, Citadels &amp; Fortresses</h1>
        <p className="hero-lead">
          Filter all 100 profiled castles, Crusader concentric fortresses, star bastions, palace châteaux, and hilltop
          citadels by region, architectural style, historical era, preservation status, or UNESCO inscription—then switch
          freely between visual cards and a sortable responsive comparison table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter castles and fortresses">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search castles
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search name, city, country, or feature..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="defense">Sort: Highest Defense</option>
            <option value="height">Sort: Tallest Keep / Wall</option>
            <option value="footprint">Sort: Largest Footprint</option>
            <option value="oldest">Sort: Oldest Foundation</option>
            <option value="sieges">Sort: Most Besieged</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by architectural style"
            className="select-input"
            value={styleId}
            onChange={(e) => setStyleId(e.target.value)}
          >
            <option value="all">All Styles (8)</option>
            {dataset.styles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by historical era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (6)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by preservation status"
            className="select-input"
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
          >
            <option value="all">All Statuses (4)</option>
            {dataset.statuses.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          <label className="checkbox-label" htmlFor={`${uid}-unesco`}>
            <input
              id={`${uid}-unesco`}
              type="checkbox"
              className="brand-checkbox"
              checked={unescoOnly}
              onChange={(e) => setUnescoOnly(e.target.checked)}
            />
            <span>UNESCO only ({dataset.counts.unesco})</span>
          </label>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.castles} strongholds.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="castle-grid" aria-label="Filtered castles grid">
          {filtered.map((c) => (
            <CastleCard key={c.id} castle={c} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} castles and fortresses`}
          headers={['Castle', 'Country', 'Style', 'Era', 'Status', 'Defense', 'Height', 'Footprint']}
          rows={filtered.map((c) => ({
            key: c.id,
            header: <Link to={`/castles/${c.id}/`}>{c.name}</Link>,
            numericIndices: [5, 6, 7],
            cells: [
              <Link key="country" to={`/countries/${c.country_id}/`}>{c.country_name}</Link>,
              stylesMap.get(c.style_id)?.name ?? c.style_id,
              erasMap.get(c.era_id)?.name ?? c.era_id,
              statusesMap.get(c.status_id)?.name ?? c.status_id,
              <span key="def" className="mono">{c.defense_score}/100</span>,
              <span key="ht" className="mono">{formatHeightShort(c.wall_height_m)}</span>,
              <span key="fp" className="mono">{formatFootprintShort(c.footprint_ha)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Global Fortification Taxonomy</h2>
        <p>
          Every castle listed above carries linked geographic, structural, and conservation metadata stored inside our
          normalized relational database. Use the architectural style selector to compare pure concentric Crusader
          strongholds against Japanese hirayamajiro castles or polygonal trace italienne star forts. Toggle the UNESCO
          filter to isolate globally protected heritage monuments, or sort by recorded sieges to trace history’s most
          heavily contested border chokepoints.
        </p>
        <p>
          Looking to compare exact sub-scores side by side? Open the <Link to="/compare/">Stronghold Comparer</Link> to
          view 4-axis Siege &amp; Defense meters alongside true-scale vertical height bars, or browse the eight curated{' '}
          <Link to="/lists/">Top 10 Lists</Link> for instant deep dives into tallest keeps, oldest surviving stone
          citadels, cliffside fortresses, and Japan’s iconic tenshu keeps.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
