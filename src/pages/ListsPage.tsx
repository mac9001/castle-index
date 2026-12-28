import { Link, useParams } from 'react-router-dom';
import { CastleCard } from '../components/CastleCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatFootprintShort,
  formatHeightShort,
  LIST_DEFS,
  listsMap,
  stylesMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Castle &amp; Fortress Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings computed directly from the normalized Castle Index database—from
            highest-scoring defensive fortresses and sprawling multi-hundred-hectare plateaus to history’s most besieged
            chokepoints and all ten Japanese castles.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.castles)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Rank Historic Strongholds Across Multiple Metrics?</h2>
          <p>
            No single measurement captures the full ambition of historical fortification. Footprint rewards sprawling
            urban citadels and hilltop refuge plateaus like Chittorgarh or Gwalior Fort that sheltered entire kingdoms;
            vertical height highlights volcanic-plug sky palaces like Sigiriya and multi-story Japanese tenshu keeps;
            siege count spotlights relentless geopolitical crossroads such as Edinburgh Castle, Stirling Castle, and
            Krak des Chevaliers.
          </p>
          <p>
            Pairing eight distinct rankings side by side reveals how engineering priorities shifted across regions and
            centuries. Browse any list above for full ranked cards, a responsive metric table, regional distribution
            notes, and methodology FAQs—or jump to the <Link to="/compare/">Stronghold Comparer</Link> to inspect any
            two entries directly.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.castles);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Castle Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="castle-grid">
        {items.map((c, idx) => (
          <CastleCard
            key={c.id}
            castle={c}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(c)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Stronghold', 'Country', 'Style', 'Era', list.metricLabel, 'Defense', 'Height', 'Footprint']}
        rows={items.map((c) => ({
          key: c.id,
          header: <Link to={`/castles/${c.id}/`}>{c.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <Link key="country" to={`/countries/${c.country_id}/`}>{c.country_name}</Link>,
            stylesMap.get(c.style_id)?.name ?? c.style_id,
            erasMap.get(c.era_id)?.name ?? c.era_id,
            <span key="metric" className="mono amber-text">{list.getMetric(c)}</span>,
            <span key="def" className="mono">{c.defense_score}/100</span>,
            <span key="ht" className="mono">{formatHeightShort(c.wall_height_m)}</span>,
            <span key="fp" className="mono">{formatFootprintShort(c.footprint_ha)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Historical Perspective</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
