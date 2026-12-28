import { Link, useParams } from 'react-router-dom';
import { CastleMap } from '../components/CastleMap';
import { DefenseCard } from '../components/DefenseCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  castlesMap,
  dataset,
  erasMap,
  formatCoords,
  formatFootprint,
  formatFootprintShort,
  formatHeight,
  formatHeightShort,
  getCastleStandings,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  regionsMap,
  statusesMap,
  stylesMap,
} from '../data/db';
import { buildCastleEditorial, buildCastleFaqs } from '../data/prose';

export function CastleDetailPage() {
  const { id } = useParams();
  const castle = id ? castlesMap.get(id) : undefined;

  if (!castle) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Stronghold Not Found</h1>
          <p className="muted">We could not locate a castle matching “{id}” in the atlas.</p>
          <Link to="/castles/" className="btn-primary">
            Return to All Castles
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(castle.region_id);
  const style = stylesMap.get(castle.style_id);
  const era = erasMap.get(castle.era_id);
  const status = statusesMap.get(castle.status_id);
  const standings = getCastleStandings(castle);
  const editorial = buildCastleEditorial(castle);
  const faqs = buildCastleFaqs(castle);

  const regionalPeers = dataset.castles.filter((c) => c.region_id === castle.region_id);
  const stylePeers = dataset.castles
    .filter((c) => c.style_id === castle.style_id && c.id !== castle.id)
    .sort((a, b) => Math.abs(b.defense_score - castle.defense_score) - Math.abs(a.defense_score - castle.defense_score))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Castle Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${castle.region_id}/`}>{region?.name ?? castle.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${castle.country_id}/`}>{castle.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{castle.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{castle.rank}</span>
          <svg viewBox="0 0 64 64" width="68" height="68" aria-hidden="true">
            <path
              d="M12 10H52V31C52 44.5 42.8 52.2 32 56C21.2 52.2 12 44.5 12 31V10Z"
              fill="#17191e"
              stroke="#f59e0b"
              strokeWidth="2.2"
            />
            <path
              d="M20 20H24V25H28V20H36V25H40V20H44V31H41V44H35V37C35 35.34 33.66 34 32 34C30.34 34 29 35.34 29 37V44H23V31H20V20Z"
              fill="#f3f1ed"
            />
            <rect x="29.5" y="26.5" width="5" height="4.5" rx="1" fill="#f59e0b" />
          </svg>
          <span className={`tier-pill tier-${castle.defense_tier.toLowerCase()}`}>
            {castle.defense_tier} &middot; {castle.defense_score}/100
          </span>
          {castle.unesco && <span className="pill-tag unesco-pill">UNESCO Site</span>}
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {castle.city_region}, {castle.country_name}
          </p>
          <h1>{castle.name}</h1>
          <div className="detail-pills">
            <Link to={`/styles/${castle.style_id}/`} className="pill-tag link-pill">
              {style?.name ?? castle.style_id}
            </Link>
            <Link to={`/eras/${castle.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? castle.era_id}
            </Link>
            <Link to={`/statuses/${castle.status_id}/`} className="pill-tag link-pill">
              {status?.name ?? castle.status_id}
            </Link>
            <Link to={`/regions/${castle.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? castle.region_name}
            </Link>
          </div>
          <p className="detail-lead">{castle.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Construction Phase</dt>
              <dd>{castle.built_display}</dd>
            </div>
            <div>
              <dt>Wall / Keep Height</dt>
              <dd className="mono">{formatHeight(castle.wall_height_m)}</dd>
            </div>
            <div>
              <dt>Footprint Area</dt>
              <dd className="mono">{formatFootprint(castle.footprint_ha)}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(castle.lat, castle.lon)}</dd>
            </div>
            <div>
              <dt>Recorded Sieges</dt>
              <dd className="mono">{castle.sieges_count}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${castle.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings">
        <Link to="/lists/highest-defense/" className="standing-tile">
          <span>Defense Rank</span>
          <strong>#{standings.defenseRank}</strong>
          <small>of {dataset.counts.castles} strongholds</small>
        </Link>
        <Link to="/lists/largest-footprint/" className="standing-tile">
          <span>Footprint Rank</span>
          <strong>#{standings.footprintRank}</strong>
          <small>{formatFootprintShort(castle.footprint_ha)} enclosed</small>
        </Link>
        <Link to="/lists/tallest-keeps/" className="standing-tile">
          <span>Height Rank</span>
          <strong>#{standings.heightRank}</strong>
          <small>{formatHeightShort(castle.wall_height_m)} vertical</small>
        </Link>
        <Link to="/lists/oldest-fortresses/" className="standing-tile">
          <span>Foundation Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>oldest to newest</small>
        </Link>
        <Link to={`/regions/${castle.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
        <Link to={`/styles/${castle.style_id}/`} className="standing-tile">
          <span>Style Rank</span>
          <strong>
            #{standings.styleRank}/{standings.styleTotal}
          </strong>
          <small>{style?.name}</small>
        </Link>
      </section>

      <DefenseCard castle={castle} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Position</p>
            <h2>Location &amp; Regional Peers</h2>
          </div>
          <Link to="/compare/">Compare with another castle &rarr;</Link>
        </div>
        <CastleMap castles={regionalPeers} focusCastle={castle} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Architectural &amp; Tactical Dossier</p>
        <h2>Engineering, Masonry &amp; Siege Performance</h2>
        <p>{castle.architectural_note}</p>
        <p>{editorial.tacticalAnalysis}</p>
        <h3>{editorial.labels.style} Characteristics</h3>
        <p>{editorial.styleGuide.overview}</p>
        <p>{editorial.styleGuide.masonry}</p>
        <p>{editorial.styleGuide.weakness}</p>
        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Preservation Status: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>
        <h3>Regional Setting: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.geography}</p>
      </article>

      {stylePeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Other {style?.name ?? castle.style_id} Strongholds</h2>
            </div>
            <Link to={`/styles/${castle.style_id}/`}>View all in style &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${style?.name ?? castle.style_id} castles and fortresses`}
            headers={['Stronghold', 'Country', 'Defense', 'Walls', 'Terrain', 'Height', 'Footprint']}
            rows={stylePeers.map((p) => ({
              key: p.id,
              header: <Link to={`/castles/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 3, 4, 5, 6],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="def" className="mono">{p.defense_score}/100</span>,
                <span key="wal" className="mono">{p.defense_walls}/25</span>,
                <span key="ter" className="mono">{p.defense_terrain}/25</span>,
                <span key="ht" className="mono">{formatHeightShort(p.wall_height_m)}</span>,
                <span key="fp" className="mono">{formatFootprintShort(p.footprint_ha)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {castle.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {castle.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${castle.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
