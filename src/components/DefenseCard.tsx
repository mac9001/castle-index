import { useId } from 'react';
import { getDefenseTierSummary } from '../data/db';
import type { Castle } from '../types';

interface Props {
  castle: Castle;
}

export function DefenseCard({ castle }: Props) {
  const uid = useId();
  const tierClass = `tier-pill tier-${castle.defense_tier.toLowerCase()}`;

  const metrics = [
    {
      id: `${uid}-walls`,
      label: 'Walls & Masonry',
      value: castle.defense_walls,
      note: 'Rampart thickness, glacis slope, flanking towers, stone or brick mass.',
    },
    {
      id: `${uid}-terrain`,
      label: 'Natural Terrain',
      value: castle.defense_terrain,
      note: 'Elevation command, sheer cliffs, volcanic rock plugs, mountain passes.',
    },
    {
      id: `${uid}-barrier`,
      label: 'Barrier Layers',
      value: castle.defense_barrier,
      note: 'Moats, concentric curtain rings, tidal water flats, dry ditches, blind lanes.',
    },
    {
      id: `${uid}-record`,
      label: 'Siege Resilience',
      value: castle.defense_record,
      note: 'Documented defensive survival across historical assaults and bombardments.',
    },
  ];

  return (
    <section className="defense-card" aria-labelledby={`${uid}-heading`}>
      <div className="defense-head">
        <div>
          <p className="eyebrow">Siege &amp; Defense Rating</p>
          <h2 id={`${uid}-heading`}>Tactical Fortification Profile</h2>
        </div>
        <div className="defense-score-box">
          <div className="defense-total">
            <strong>{castle.defense_score}</strong>
            <span>/100</span>
          </div>
          <span className={tierClass}>{castle.defense_tier}</span>
        </div>
      </div>

      <p className="muted defense-tier-summary">{getDefenseTierSummary(castle.defense_tier)}</p>

      <div className="defense-meters">
        {metrics.map((m) => (
          <div key={m.id} className="meter-row">
            <div className="meter-label-line">
              <label htmlFor={m.id}>{m.label}</label>
              <span className="mono">{m.value}/25</span>
            </div>
            <progress id={m.id} className="defense-progress" max={25} value={m.value}>
              {m.value} out of 25
            </progress>
            <p className="meter-note muted">{m.note}</p>
          </div>
        ))}
      </div>

      <div className="siege-briefing">
        <h3>Historic Siege Briefing</h3>
        <p className="muted">
          <strong>{castle.sieges_count}</strong> recorded historic{' '}
          {castle.sieges_count === 1 ? 'siege or major assault' : 'sieges or major assaults'}.{' '}
          {castle.siege_history}
        </p>
      </div>
    </section>
  );
}
