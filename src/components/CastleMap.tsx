import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords } from '../data/db';
import type { Castle } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  castles: Castle[];
  focusCastle?: Castle;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function CastleMap({
  castles,
  focusCastle,
  height = 410,
  defaultZoom = Boolean(focusCastle),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusCastle);
  const canZoomCollection = !focusCastle && castles.length > 0 && castles.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `ci-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusCastle) {
      const spanLat = 16;
      const spanLon = 28;
      const s = Math.max(-80, focusCastle.lat - spanLat);
      const n = Math.min(82, focusCastle.lat + spanLat);
      const w = Math.max(-178, focusCastle.lon - spanLon);
      const e = Math.min(178, focusCastle.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && castles.length > 0 && canZoomCollection) {
      const lats = castles.map((c) => c.lat);
      const lons = castles.map((c) => c.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusCastle, castles, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusCastle
    ? `https://www.openstreetmap.org/?mlat=${focusCastle.lat}&mlon=${focusCastle.lon}#map=15/${focusCastle.lat}/${focusCastle.lon}`
    : '';

  const focusXY = focusCastle ? project(focusCastle.lon, focusCastle.lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusCastle
              ? `Centered on ${focusCastle.name} with regional peers`
              : `${castles.length} stronghold${castles.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusCastle
              ? `Natural Earth location map centered on ${focusCastle.name} in ${focusCastle.country_name}`
              : `Natural Earth world map showing ${castles.length} castles and fortresses`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {castles
                .filter((c) => c.id !== focusCastle?.id)
                .map((c) => {
                  const xy = project(c.lon, c.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const size = 4.2;
                  return (
                    <Link key={c.id} to={`/castles/${c.id}/`}>
                      <rect
                        className={c.unesco ? 'map-pin-unesco' : 'map-pin-peer'}
                        x={xy[0] - size}
                        y={xy[1] - size}
                        width={size * 2}
                        height={size * 2}
                        rx={1.2}
                        transform={`rotate(45 ${xy[0]} ${xy[1]})`}
                      >
                        <title>{`${c.name} (${c.country_name}) — Defense ${c.defense_score}/100`}</title>
                      </rect>
                    </Link>
                  );
                })}
            </g>

            {focusCastle && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={18} />
                <circle className="map-pin-ring" r={11} />
                <path
                  className="map-pin-active"
                  d="M-6,-6 H-3 V-3.5 H-1.5 V-6 H1.5 V-3.5 H3 V-6 H6 V5 H-6 Z"
                >
                  <title>{`${focusCastle.name} — ${formatCoords(focusCastle.lat, focusCastle.lon)}`}</title>
                </path>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusCastle && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusCastle.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusCastle.city_region}, {focusCastle.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusCastle.lat, focusCastle.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusCastle.region_name}</span>
              <span> &middot; Built {focusCastle.built_display}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
