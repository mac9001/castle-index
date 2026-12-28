import { Link, useParams } from 'react-router-dom';
import { CastleCard } from '../components/CastleCard';
import { CastleMap } from '../components/CastleMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  countriesMap,
  dataset,
  erasMap,
  formatFootprintShort,
  formatHeightShort,
  regionsMap,
  statusesMap,
  stylesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'style' | 'era' | 'status' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.castles;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Fortification Atlas';
    description = r.description;
    items = dataset.castles.filter((c) => c.region_id === r.id);
    peers = dataset.regions.filter((x) => x.id !== r.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/regions/${x.id}/`,
    }));
  } else if (kind === 'style') {
    const s = id ? stylesMap.get(id) : undefined;
    if (!s) return <NotFound label="architectural style" id={id} />;
    title = s.name;
    eyebrow = 'Architectural Style';
    description = s.description;
    items = dataset.castles.filter((c) => c.style_id === s.id);
    peers = dataset.styles.filter((x) => x.id !== s.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/styles/${x.id}/`,
    }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="era" id={id} />;
    title = e.name;
    eyebrow = 'Historical Era';
    description = e.description;
    items = dataset.castles.filter((c) => c.era_id === e.id);
    peers = dataset.eras.filter((x) => x.id !== e.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/eras/${x.id}/`,
    }));
  } else if (kind === 'status') {
    const st = id ? statusesMap.get(id) : undefined;
    if (!st) return <NotFound label="preservation status" id={id} />;
    title = st.name;
    eyebrow = 'Preservation Status';
    description = st.description;
    items = dataset.castles.filter((c) => c.status_id === st.id);
    peers = dataset.statuses.filter((x) => x.id !== st.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/statuses/${x.id}/`,
    }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Profiled castles, citadels, and historic fortresses located in ${c.name}, with coordinates, defense scores, architectural notes, and siege histories.`;
    items = dataset.castles.filter((x) => x.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({
        id: x.id,
        name: x.name,
        href: `/countries/${x.id}/`,
      }));
  }

  const sortedItems = [...items].sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapCastles =
    kind === 'country' && parentRegion
      ? dataset.castles.filter((c) => c.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Castle Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/castles/">Castles</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Castles &amp; Fortresses</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Strongholds</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Avg Defense</dt>
            <dd>{stats.avgDefense}/100</dd>
          </div>
          <div>
            <dt>UNESCO Sites</dt>
            <dd>{stats.unescoCount}</dd>
          </div>
          <div>
            <dt>Total Sieges</dt>
            <dd>{stats.totalSieges}</dd>
          </div>
          <div>
            <dt>Total Area</dt>
            <dd>{stats.totalFootprintHa} ha</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <CastleMap
          castles={mapCastles}
          focusCastle={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="castle-grid">
        {sortedItems.map((c) => (
          <CastleCard key={c.id} castle={c} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} strongholds ranked by Siege & Defense Score`}
        headers={['Stronghold', 'Country', 'Style', 'Era', 'Status', 'Defense', 'Height', 'Footprint']}
        rows={sortedItems.map((c) => ({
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

      <article className="editorial-card">
        <h2>Strategic &amp; Architectural Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Castle Index.</p>
        <Link to="/castles/" className="btn-primary">
          Browse All Castles
        </Link>
      </div>
    </div>
  );
}
