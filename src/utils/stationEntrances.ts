/** İstasyon girişleri: OpenStreetMap'ten (Overpass API) ziyaretçinin tarayıcısında anlık çekilir. */
export interface StationEntrance {
  id: number;
  lat: number;
  lng: number;
  ref?: string; // tabeladaki giriş numarası / harfi
  name?: string;
  wheelchair?: boolean;
}

export type EntranceState =
  | { status: 'loading' }
  | { status: 'ready'; items: StationEntrance[] }
  | { status: 'error' };

export const ENTRANCE_RADIUS_M = 300;
const ENDPOINT = 'https://overpass-api.de/api/interpreter';
const cache = new Map<string, StationEntrance[]>();

export async function fetchStationEntrances(
  lng: number,
  lat: number,
  signal?: AbortSignal
): Promise<StationEntrance[]> {
  const key = `${lng},${lat}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const query = `[out:json][timeout:20];node(around:${ENTRANCE_RADIUS_M},${lat},${lng})["railway"~"^(subway_entrance|train_station_entrance)$"];out body;`;
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    body: new URLSearchParams({ data: query }),
    signal,
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  const json = await res.json();
  // Sunucu zaman aşımında 200 + "remark" döndürebilir; boş sonucu "giriş yok" sanmayalım
  if (json.remark) throw new Error(json.remark);

  const items: StationEntrance[] = (json.elements ?? []).map((e: any) => ({
    id: e.id,
    lat: e.lat,
    lng: e.lon,
    ref: e.tags?.ref,
    name: e.tags?.name,
    wheelchair: e.tags?.wheelchair === 'yes',
  }));
  cache.set(key, items);
  return items;
}
