import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  castlesMap,
  dataset,
  erasMap,
  formatFootprint,
  formatHeight,
  statusesMap,
  stylesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function CastleComparer({
  initialLeftId = 'himeji-castle',
  initialRightId = 'malbork-castle',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(castlesMap.has(initialLeftId) ? initialLeftId : dataset.castles[0].id);
  const [rightId, setRightId] = useState(castlesMap.has(initialRightId) ? initialRightId : dataset.castles[1].id);

  const left = castlesMap.get(leftId) ?? dataset.castles[0];
  const right = castlesMap.get(rightId) ?? dataset.castles[1];

  const sorted = [...dataset.castles].sort((a, b) => a.name.localeCompare(b.name));
  const maxHeight = Math.max(left.wall_height_m, right.wall_height_m, 10);

  const axes = [
    { key: 'walls', label: 'Walls & Masonry', l: left.defense_walls, r: right.defense_walls },
    { key: 'terrain', label: 'Natural Terrain', l: left.defense_terrain, r: right.defense_terrain },
    { key: 'barrier', label: 'Barrier Layers', l: left.defense_barrier, r: right.defense_barrier },
    { key: 'record', label: 'Siege Resilience', l: left.defense_record, r: right.defense_record },
  ];

  const presets = [
    ['himeji-castle', 'malbork-castle', 'Himeji vs. Malbork'],
    ['krak-des-chevaliers', 'dover-castle', 'Krak vs. Dover'],
    ['alhambra', 'neuschwanstein-castle', 'Alhambra vs. Neuschwanstein'],
    ['castillo-san-felipe-de-barajas', 'citadel-of-aleppo', 'Cartagena vs. Aleppo'],
    ['red-fort-delhi', 'moscow-kremlin', 'Red Fort vs. Kremlin'],
  ];

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Analysis</p>
          <h2>Stronghold Comparer</h2>
          <p className="muted">
            Select any two castles or fortresses to compare 4-axis siege defense scores, true-scale keep or wall height, ground area, and historical endurance.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Stronghold A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Stronghold B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.rank}</span>
            <span className={`tier-pill tier-${left.defense_tier.toLowerCase()}`}>{left.defense_tier}</span>
          </div>
          <h3>
            <Link to={`/castles/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.city_region}, {left.country_name}
          </p>
          <p className="cmp-big-score mono">{left.defense_score}/100</p>
          <dl className="cmp-specs">
            <div><dt>Style</dt><dd>{stylesMap.get(left.style_id)?.name}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Built</dt><dd>{left.built_display}</dd></div>
            <div><dt>Height</dt><dd>{formatHeight(left.wall_height_m)}</dd></div>
            <div><dt>Footprint</dt><dd>{formatFootprint(left.footprint_ha)}</dd></div>
            <div><dt>Sieges</dt><dd>{left.sieges_count}</dd></div>
            <div><dt>UNESCO</dt><dd>{left.unesco ? 'Yes' : 'No'}</dd></div>
            <div><dt>Status</dt><dd>{statusesMap.get(left.status_id)?.name}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-ivy">#{right.rank}</span>
            <span className={`tier-pill tier-${right.defense_tier.toLowerCase()}`}>{right.defense_tier}</span>
          </div>
          <h3>
            <Link to={`/castles/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.city_region}, {right.country_name}
          </p>
          <p className="cmp-big-score mono ivy-text">{right.defense_score}/100</p>
          <dl className="cmp-specs">
            <div><dt>Style</dt><dd>{stylesMap.get(right.style_id)?.name}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Built</dt><dd>{right.built_display}</dd></div>
            <div><dt>Height</dt><dd>{formatHeight(right.wall_height_m)}</dd></div>
            <div><dt>Footprint</dt><dd>{formatFootprint(right.footprint_ha)}</dd></div>
            <div><dt>Sieges</dt><dd>{right.sieges_count}</dd></div>
            <div><dt>UNESCO</dt><dd>{right.unesco ? 'Yes' : 'No'}</dd></div>
            <div><dt>Status</dt><dd>{statusesMap.get(right.status_id)?.name}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Four-axis defense rating comparison">
        <h3>4-Axis Defense Breakdown</h3>
        {axes.map((axis) => (
          <div key={axis.key} className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono amber-text">{axis.l}/25</span>
              <strong>{axis.label}</strong>
              <span className="mono ivy-text">{axis.r}/25</span>
            </div>
            <div className="cmp-axis-bars">
              <progress className="defense-progress progress-amber" max={25} value={axis.l}>
                {left.name}: {axis.l} out of 25
              </progress>
              <progress className="defense-progress progress-ivy" max={25} value={axis.r}>
                {right.name}: {axis.r} out of 25
              </progress>
            </div>
          </div>
        ))}
      </section>

      <section className="cmp-height-box" aria-label="True-scale wall and keep height comparison">
        <h3>True-Scale Wall / Keep Height Comparison</h3>
        <svg viewBox="0 0 640 220" className="comparer-svg" role="img" aria-label={`Scale comparison of ${left.name} (${left.wall_height_m} m) and ${right.name} (${right.wall_height_m} m)`}>
          <line x1="56" y1="184" x2="610" y2="184" stroke="rgba(168,162,158,0.3)" strokeWidth="1" />
          <line x1="56" y1="104" x2="610" y2="104" stroke="rgba(168,162,158,0.12)" strokeDasharray="4 4" />
          <line x1="56" y1="24" x2="610" y2="24" stroke="rgba(168,162,158,0.12)" strokeDasharray="4 4" />
          <text x="48" y="187" textAnchor="end" className="cmp-axis">0 m</text>
          <text x="48" y="107" textAnchor="end" className="cmp-axis">{Math.round(maxHeight / 2)} m</text>
          <text x="48" y="27" textAnchor="end" className="cmp-axis">{Math.round(maxHeight)} m</text>

          {(() => {
            const lh = Math.max(8, (left.wall_height_m / maxHeight) * 160);
            const rh = Math.max(8, (right.wall_height_m / maxHeight) * 160);
            return (
              <>
                <rect x="148" y={184 - lh} width="120" height={lh} rx="4" fill="#d97706" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="208" y={176 - lh} textAnchor="middle" className="cmp-val">{left.wall_height_m} m</text>
                <text x="208" y="206" textAnchor="middle" className="cmp-label">{left.name.slice(0, 26)}</text>

                <rect x="388" y={184 - rh} width="120" height={rh} rx="4" fill="#4d7c0f" stroke="#84cc16" strokeWidth="1.5" />
                <text x="448" y={176 - rh} textAnchor="middle" className="cmp-val">{right.wall_height_m} m</text>
                <text x="448" y="206" textAnchor="middle" className="cmp-label">{right.name.slice(0, 26)}</text>
              </>
            );
          })()}
        </svg>
      </section>
    </div>
  );
}
