import { Link } from 'react-router-dom';
import { CastleCard } from '../components/CastleCard';
import { CastleMap } from '../components/CastleMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { dataset, getGlobalAverages, LIST_DEFS } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.castles.slice(0, 9);
  const globalAvg = getGlobalAverages();
  const strongest = [...dataset.castles]
    .sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank)
    .slice(0, 5);
  const mostBesieged = [...dataset.castles]
    .sort((a, b) => b.sieges_count - a.sieges_count || b.defense_score - a.defense_score)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Fortification Atlas &middot; 100 Strongholds</p>
        <h1>Castles &amp; Fortresses Index</h1>
        <p className="hero-lead">
          Explore 100 iconic castles, concentric Crusader citadels, Japanese hirayamajiro keeps, Vauban star forts,
          and megalithic cliff strongholds across {dataset.counts.countries} countries and seven world regions. Every
          dossier pairs Natural Earth vector geography with a transparent 4-axis Siege &amp; Defense Rating.
        </p>
        <div className="hero-actions">
          <Link to="/castles/" className="btn-primary">
            Browse All 100 Castles
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Strongholds
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Strongholds</dt>
            <dd>{dataset.counts.castles}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>UNESCO Sites</dt>
            <dd>{dataset.counts.unesco}</dd>
          </div>
          <div>
            <dt>Avg Defense</dt>
            <dd>{globalAvg.defense}/100</dd>
          </div>
          <div>
            <dt>Cross-Links</dt>
            <dd>{dataset.counts.crosslinks}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Historic Strongholds</h2>
          </div>
          <p className="muted">
            Select any diamond marker to open its dossier. Gold markers denote UNESCO World Heritage sites.
          </p>
        </div>
        <CastleMap castles={dataset.castles} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Strongholds</p>
            <h2>Highest-Profile Castles &amp; Citadels</h2>
          </div>
          <Link to="/castles/">View full directory &rarr;</Link>
        </div>
        <div className="castle-grid">
          {featured.map((c) => (
            <CastleCard key={c.id} castle={c} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Top Rated</p>
          <h2>Highest Siege &amp; Defense Scores</h2>
          <ol className="rank-list">
            {strongest.map((c) => (
              <li key={c.id}>
                <Link to={`/castles/${c.id}/`}>{c.name}</Link>
                <span className="mono amber-text">{c.defense_score}/100</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/highest-defense/">Open full Top 10 Defense list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Battle Tested</p>
          <h2>Most Besieged Strongholds</h2>
          <ol className="rank-list">
            {mostBesieged.map((c) => (
              <li key={c.id}>
                <Link to={`/castles/${c.id}/`}>{c.name}</Link>
                <span className="mono ivy-text">{c.sieges_count} sieges</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/most-besieged/">Open full Most Besieged list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Fortification Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.castles.filter((c) => c.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} strongholds</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Engineering</p>
        <h2>Eight Architectural Styles</h2>
        <div className="taxonomy-grid">
          {dataset.styles.map((s) => {
            const count = dataset.castles.filter((c) => c.style_id === s.id).length;
            return (
              <Link key={s.id} to={`/styles/${s.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} strongholds</span>
                <h3>{s.name}</h3>
                <p className="muted">{s.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Timeline</p>
          <h2>Browse By Historical Era</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.castles.filter((c) => c.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Condition</p>
          <h2>Browse By Preservation Status</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.statuses.map((st) => {
              const count = dataset.castles.filter((c) => c.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>How Castles &amp; Fortresses Evolved Across Millennia</h2>
        <p>
          From megalithic Inca terraces and Sasanian mountain walls to Edwardian concentric keeps, Edo-period dry-stone
          tenshu towers, and Vauban’s geometric star cities, every fortification represents a physical equation balancing
          terrain, materials, labor, and the weapons of its age. Before gunpowder, height and sheer vertical thickness
          dominated siege defense; after heavy cast-iron cannon appeared in the fifteenth century, low sloped earthworks,
          angular bastions, and overlapping enfilade fire reshaped military architecture worldwide.
        </p>
        <p>
          Castle Index organizes this global record inside a single normalized SQLite database covering 100 landmark
          sites across {dataset.counts.countries} modern nations. Each entry logs exact coordinates, documented keep or
          wall heights, fortified precinct area, UNESCO designation, recorded sieges, preservation status, and four
          independent 25-point tactical defense pillars—making direct cross-era and cross-regional comparison clear and
          transparent for students, travelers, game designers, and history enthusiasts alike.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
