import { CastleComparer } from '../components/CastleComparer';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { dataset, formatFootprintShort, formatHeightShort, stylesMap } from '../data/db';
import { HOME_FAQS } from '../data/prose';
import { Link } from 'react-router-dom';

export function ComparePage() {
  const highlights = [
    dataset.castles.find((c) => c.id === 'himeji-castle'),
    dataset.castles.find((c) => c.id === 'malbork-castle'),
    dataset.castles.find((c) => c.id === 'krak-des-chevaliers'),
    dataset.castles.find((c) => c.id === 'castillo-san-felipe-de-barajas'),
    dataset.castles.find((c) => c.id === 'chittorgarh-fort'),
    dataset.castles.find((c) => c.id === 'neuschwanstein-castle'),
  ].filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Tactical Benchmark Tool</p>
        <h1>Compare Castles &amp; Fortresses</h1>
        <p className="hero-lead">
          Stack any two strongholds from the 100-site global atlas side by side. Measure Walls &amp; Masonry, Natural
          Terrain, Barrier Layers, and Siege Resilience on matched 25-point scales alongside a true-scale vertical wall
          and keep height comparison.
        </p>
      </header>

      <CastleComparer />

      <section className="section-block">
        <h2>Classic Archetype Benchmarks</h2>
        <ResponsiveTable
          caption="Representative fortification archetypes across Castle Index"
          headers={['Stronghold', 'Style', 'Defense', 'Walls', 'Terrain', 'Height', 'Footprint']}
          rows={highlights.map((c) => ({
            key: c.id,
            header: <Link to={`/castles/${c.id}/`}>{c.name}</Link>,
            numericIndices: [2, 3, 4, 5, 6],
            cells: [
              stylesMap.get(c.style_id)?.name ?? c.style_id,
              <span key="def" className="mono">{c.defense_score}/100</span>,
              <span key="wal" className="mono">{c.defense_walls}/25</span>,
              <span key="ter" className="mono">{c.defense_terrain}/25</span>,
              <span key="ht" className="mono">{formatHeightShort(c.wall_height_m)}</span>,
              <span key="fp" className="mono">{formatFootprintShort(c.footprint_ha)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Reading Cross-Era Fortification Matchups Fairly</h2>
        <p>
          Comparing a thirteenth-century concentric Crusader fortress like Krak des Chevaliers against an eighteenth-century
          Caribbean bastion fortress like Castillo San Felipe de Barajas highlights how military architecture always
          mirrors dominant offensive weapons. High vertical keeps defeat scaling ladders and medieval rams; low sloping
          coquina or earthen bastions swallow cast-iron roundshot without shattering into deadly stone splinters.
        </p>
        <p>
          Similarly, soaring Romantic Revival landmarks such as Neuschwanstein Castle or Pena Palace command spectacular
          mountainous terrain (scoring high on elevation command), yet deliberately trade thick curtain walls, moats, and
          battlefield resilience for bright tall windows and theatrical skylines. Our 4-axis breakdown separates natural
          setting from structural armor so travelers and historians can see exactly where every stronghold excels—and
          where it remained vulnerable.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
