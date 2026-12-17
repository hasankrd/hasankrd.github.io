import { KmlLayerItem } from '../types';
import { FutureProjectLine, PLANNED_PROJECT_LINES, UNDER_CONSTRUCTION_LINES } from '../data/futureProjectsData';
import { ISTANBUL_LINES_DATA, LineDetail, getLineDetail } from '../data/linesData';
import { getOfficialMetroColor } from '../data/metroColors';
import { isLayerActiveAtDate } from './dateUtils';
import { haversineDistanceKm } from './lineStats';
import { normalizeForSearch } from './searchUtils';

type Position = [number, number]; // [lng, lat]

export interface NearbyLine {
  key: string;
  category: 'operating' | 'construction' | 'project';
  code: string;
  name: string;
  color: string;
  /** Kuş uçuşu en kısa mesafe */
  distanceKm: number;
  /** En yakın istasyon; istasyon konumları eksik hatlarda null (mesafe güzergaha ölçülür) */
  station: string | null;
  operatingLine?: LineDetail;
  futureLine?: FutureProjectLine;
}

export interface NearbyLines {
  operating: NearbyLine[];
  construction: NearbyLine[];
  project: NearbyLine[];
  /** Güzergahı açıklanmadığı için mesafesi hesaplanamayan proje hatları */
  projectsWithoutRoute: FutureProjectLine[];
}

const cleanStationName = (name: string) =>
  name
    .replace(/\s+Station(\s*\([A-Za-z0-9]+\))?$/i, '')
    .replace(/\s*\([A-Za-z0-9]+\)$/i, '')
    .replace(/\s+(?:(?:Tramvay|Metro|Füniküler)\s+)?İstasyonu$/, '')
    .trim();

/** Noktanın çok parçalı çizgiye kuş uçuşu uzaklığı (km); şehir ölçeğinde düzlem yaklaşımı yeterli */
function distanceToRouteKm([lng, lat]: Position, route: Position[]): number {
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180);
  const ky = 110.57;
  const pts = route.map(([x, y]) => [(x - lng) * kx, (y - lat) * ky]);
  if (pts.length === 1) return Math.hypot(pts[0][0], pts[0][1]);
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const dx = pts[i][0] - ax;
    const dy = pts[i][1] - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

const byDistance = (a: NearbyLine, b: NearbyLine) => a.distanceKm - b.distanceKm;

function nearestStation(from: Position, stations: { name: string; position: Position }[]) {
  let best: { name: string; km: number } | null = null;
  for (const s of stations) {
    const km = haversineDistanceKm(from, s.position);
    if (!best || km < best.km) best = { name: s.name, km };
  }
  return best;
}

function operatingLines(from: Position, layers: KmlLayerItem[]): NearbyLine[] {
  const now = new Date();
  const today = { year: now.getFullYear(), month: now.getMonth() + 1 };
  const stations = new Map<string, { name: string; position: Position }[]>();
  const add = (code: string, s: { name: string; position: Position }) =>
    stations.set(code, [...(stations.get(code) ?? []), s]);

  // M1A ile M1B'nin ortak bölümündeki istasyonlar veride yalnızca "M1" olarak geçer
  const m1bNames = new Set((ISTANBUL_LINES_DATA.M1B?.stations ?? []).map((s) => normalizeForSearch(s.name)));

  for (const layer of layers) {
    if (!isLayerActiveAtDate(layer, today, 'cumulative')) continue;
    for (const f of layer.geoJson?.features ?? []) {
      if (f.geometry?.type !== 'Point') continue;
      const line = getLineDetail(f.properties?.lineCode || layer.category || layer.name);
      if (!line) continue;
      const [lng, lat] = f.geometry.coordinates;
      const station = { name: cleanStationName(f.properties?.name ?? ''), position: [lng, lat] as Position };
      add(line.code, station);
      if (line.code === 'M1A' && m1bNames.has(normalizeForSearch(station.name))) add('M1B', station);
    }
  }

  return [...stations].flatMap(([code, list]) => {
    const line = getLineDetail(code);
    const nearest = nearestStation(from, list);
    if (!line || !nearest) return [];
    return [
      {
        key: `operating-${code}`,
        category: 'operating' as const,
        code,
        name: line.shortName,
        color: getOfficialMetroColor(code) ?? line.color,
        distanceKm: nearest.km,
        station: nearest.name,
        operatingLine: line,
      },
    ];
  });
}

function futureLine(from: Position, line: FutureProjectLine): NearbyLine | null {
  const located = line.stations.flatMap((s) => (s.coordinates ? [{ name: s.name, position: s.coordinates }] : []));
  // İstasyonlarının çoğunun konumu bilinmiyorsa "en yakın istasyon" yanıltıcı olur; güzergaha ölçülür
  const useStations = located.length > 0 && (located.length >= line.stations.length * 0.75 || line.coordinates.length === 0);
  const nearest = useStations ? nearestStation(from, located) : null;
  if (!nearest && line.coordinates.length === 0) return null;
  return {
    key: line.id,
    category: line.category,
    code: line.code,
    name: line.shortName,
    color: line.color,
    distanceKm: nearest ? nearest.km : distanceToRouteKm(from, line.coordinates),
    station: nearest ? nearest.name : null,
    futureLine: line,
  };
}

export function findNearbyLines(from: Position, layers: KmlLayerItem[]): NearbyLines {
  const future = (lines: FutureProjectLine[]) =>
    lines.map((l) => futureLine(from, l)).filter((l): l is NearbyLine => l !== null).sort(byDistance);
  return {
    operating: operatingLines(from, layers).sort(byDistance),
    construction: future(UNDER_CONSTRUCTION_LINES),
    project: future(PLANNED_PROJECT_LINES),
    projectsWithoutRoute: PLANNED_PROJECT_LINES.filter((l) => futureLine(from, l) === null),
  };
}

export const formatDistance = (km: number): string =>
  km < 1
    ? `${Math.max(10, Math.round(km * 100) * 10)} m`
    : `${km.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
