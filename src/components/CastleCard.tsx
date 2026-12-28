import { Link } from 'react-router-dom';
import { formatFootprintShort, formatHeightShort, stylesMap } from '../data/db';
import type { Castle } from '../types';

interface Props {
  castle: Castle;
  showMetricBadge?: string;
}

export function CastleCard({ castle, showMetricBadge }: Props) {
  const style = stylesMap.get(castle.style_id);
  const tierClass = `tier-pill tier-${castle.defense_tier.toLowerCase()}`;

  return (
    <Link to={`/castles/${castle.id}/`} className="castle-card">
      <div className="card-top">
        <span className="rank-badge">#{castle.rank}</span>
        <span className={tierClass}>{showMetricBadge ?? `${castle.defense_tier} · ${castle.defense_score}`}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{castle.name}</h3>
        <p className="card-location">
          {castle.city_region} &middot; {castle.country_name}
        </p>
        <p className="card-subtitle">{style?.name ?? castle.style_id}</p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Defense</dt>
          <dd>{castle.defense_score}/100</dd>
        </div>
        <div>
          <dt>Wall / Keep</dt>
          <dd>{formatHeightShort(castle.wall_height_m)}</dd>
        </div>
        <div>
          <dt>Footprint</dt>
          <dd>{formatFootprintShort(castle.footprint_ha)}</dd>
        </div>
      </dl>
    </Link>
  );
}
