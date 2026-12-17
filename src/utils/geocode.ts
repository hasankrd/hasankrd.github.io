import { normalizeForSearch } from './searchUtils';

/**
 * İstanbul içinde adres arama — OpenStreetMap Nominatim.
 * Kullanım kuralları gereği yalnızca kullanıcı "Ara" dediğinde sorgu gönderilir (yazarken değil)
 * ve art arda sorgular arasında en az 1 saniye beklenir.
 * https://operations.osmfoundation.org/policies/nominatim/
 */

export interface AddressResult {
  id: string;
  label: string;
  detail: string;
  position: [number, number]; // [lng, lat]
  precision: 'point' | 'street' | 'area';
}

const ISTANBUL_VIEWBOX = '27.9,41.6,29.95,40.75';

const DISTRICT_NAMES = [
  'Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa',
  'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt',
  'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane', 'Kartal', 'Küçükçekmece', 'Maltepe',
  'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye',
  'Üsküdar', 'Zeytinburnu',
];
const DISTRICT_KEYS = new Set(DISTRICT_NAMES.map(normalizeForSearch));

// Anahtarlar normalizeForSearch çıktısıdır
const ABBREVIATIONS: Record<string, string> = {
  mah: 'Mahallesi', mh: 'Mahallesi', mahalle: 'Mahallesi',
  cad: 'Caddesi', cd: 'Caddesi', cadde: 'Caddesi',
  sok: 'Sokak', sk: 'Sokak', sokagi: 'Sokak', 'sokaği': 'Sokak',
  blv: 'Bulvarı', bulv: 'Bulvarı', bul: 'Bulvarı',
  meyd: 'Meydanı', apt: 'Apartmanı',
};
const STREET_WORDS = new Set(['Caddesi', 'Sokak', 'Bulvarı', 'Meydanı', 'Yolu'].map(normalizeForSearch));

interface ParsedAddress {
  full: string;
  withoutNeighborhood: string;
  withoutNumber: string;
  neighborhood: string | null; // "Caferağa Mahallesi Kadıköy"
  neighborhoodName: string | null;
  hasNumber: boolean;
}

/** "Caferağa Mah. Moda Cad. No:50/3 Kadıköy/İstanbul" → Nominatim'in anlayacağı parçalar */
export function parseAddress(input: string): ParsedAddress {
  const cleaned = input
    .replace(/(^|[\s,;/])(?:kat|k|daire|d|blok)\s*[:.]\s*[\wçğıöşüÇĞİÖŞÜ]+/giu, '$1')
    .replace(/(^|[\s,;/])(?:no|numara)\s*[:.]?\s*(\d+)/giu, '$1$2')
    .replace(/(\d+[a-z]?)\s*\/\s*\d+/giu, '$1')
    .replace(/\b34\d{3}\b/g, ' ')
    .replace(/[,;/()]/g, ' ')
    .replace(/\.(?=\S)/g, '. ');

  const tokens = cleaned
    .split(/\s+/)
    .map((t) => {
      const bare = t.replace(/[.:]+$/, '');
      // "19. Sokak" gibi sıra sayılarında nokta korunur
      if (/^\d+\.$/.test(t)) return t;
      return ABBREVIATIONS[normalizeForSearch(bare)] ?? bare;
    })
    .filter((t) => t && !['istanbul', 'türkiye', 'turkiye'].includes(normalizeForSearch(t)));

  const isNumber = (t: string) => /^\d+[a-zA-Z]?$/.test(t);
  const isStreet = (t: string) => STREET_WORDS.has(normalizeForSearch(t));
  const isDistrict = (t: string) => DISTRICT_KEYS.has(normalizeForSearch(t));
  const isHouseNumber = (t: string, i: number) => isNumber(t) && i > 0 && !(tokens[i + 1] && isStreet(tokens[i + 1]));

  let rest = tokens;
  let neighborhoodName: string | null = null;
  const end = tokens.findIndex((t) => normalizeForSearch(t) === 'mahallesi');
  if (end > 0) {
    // Mahalle adı, kendinden önceki son cadde/sokak ya da kapı numarasından sonra başlar
    let start = 0;
    for (let i = 0; i < end; i++) if (isStreet(tokens[i]) || isHouseNumber(tokens[i], i)) start = i + 1;
    if (start < end) {
      neighborhoodName = tokens.slice(start, end).join(' ');
      rest = [...tokens.slice(0, start), ...tokens.slice(end + 1)];
    }
  }

  const district = [...rest].reverse().find(isDistrict) ?? tokens.find(isDistrict) ?? '';
  const hasStreet = rest.some((t) => !isDistrict(t) && !isNumber(t));
  return {
    full: tokens.join(' '),
    withoutNeighborhood: hasStreet ? rest.join(' ') : '',
    withoutNumber: hasStreet ? rest.filter((t) => !isHouseNumber(t, tokens.indexOf(t))).join(' ') : '',
    neighborhood: neighborhoodName ? `${neighborhoodName} Mahallesi ${district}`.trim() : null,
    neighborhoodName,
    hasNumber: tokens.some(isHouseNumber),
  };
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  place_rank: number;
  display_name: string;
}

let lastRequestAt = 0;

async function query(q: string, signal: AbortSignal): Promise<NominatimItem[]> {
  const wait = lastRequestAt + 1100 - Date.now();
  if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  lastRequestAt = Date.now();
  const params = new URLSearchParams({
    format: 'jsonv2',
    countrycodes: 'tr',
    viewbox: ISTANBUL_VIEWBOX,
    bounded: '1',
    limit: '5',
    'accept-language': 'tr',
    q,
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  return res.json();
}

function toResult(item: NominatimItem): AddressResult {
  const parts = item.display_name
    .split(', ')
    .filter((p) => !/^\d{5}$/.test(p) && !['Türkiye', 'Marmara Bölgesi', 'İstanbul'].includes(p));
  // "50, Moda Caddesi, …" → "Moda Caddesi 50"
  if (parts.length > 1 && /^\d+[a-zA-Z]?$/.test(parts[0])) parts.splice(0, 2, `${parts[1]} ${parts[0]}`);
  return {
    id: String(item.place_id),
    label: parts[0] ?? item.display_name,
    detail: parts.slice(1).join(', '),
    position: [Number(item.lon), Number(item.lat)],
    precision: item.place_rank >= 28 ? 'point' : item.place_rank >= 26 ? 'street' : 'area',
  };
}

export interface AddressSearch {
  results: AddressResult[];
  /** Tam adres yerine daha geniş bir yer bulunduysa kullanıcıya gösterilecek açıklama */
  note: string | null;
}

export async function searchAddress(input: string, signal: AbortSignal): Promise<AddressSearch> {
  const a = parseAddress(input);
  const attempts: { q: string; note: string | null }[] = [
    { q: a.full, note: null },
    { q: a.withoutNeighborhood, note: null },
    { q: a.withoutNumber, note: 'Kapı numarası bulunamadı; cadde/sokak gösteriliyor.' },
    { q: a.neighborhood ?? '', note: 'Cadde/sokak bulunamadı; mahallenin merkezi gösteriliyor.' },
  ];
  const tried = new Set<string>();
  for (const { q, note } of attempts) {
    if (!q || tried.has(q)) continue;
    tried.add(q);
    const items = await query(q, signal);
    if (items.length === 0) continue;
    const seen = new Set<string>();
    let results = items.map(toResult).filter((r) => {
      const key = `${r.label}|${r.detail}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    // Yazılan mahalleyle eşleşen sonuçlar öne alınır
    if (a.neighborhoodName) {
      const key = normalizeForSearch(a.neighborhoodName);
      const inIt = (r: AddressResult) => (normalizeForSearch(`${r.label}, ${r.detail}`).includes(key) ? 0 : 1);
      results = [...results].sort((x, y) => inIt(x) - inIt(y));
    }
    const missingNumber = a.hasNumber && results[0].precision === 'street';
    return { results, note: note ?? (missingNumber ? attempts[2].note : null) };
  }
  return { results: [], note: null };
}

export class LocationError extends Error {}

/**
 * Cihazın konumu (tarayıcı izin ister). Konum hiçbir servise gönderilmez;
 * yakındaki hatlar tarayıcıda hesaplanır.
 */
export function locateDevice(): Promise<AddressSearch> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new LocationError('Tarayıcınız konum özelliğini desteklemiyor. Adresinizi yazabilirsiniz.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { longitude, latitude, accuracy } = coords;
        const [west, north, east, south] = ISTANBUL_VIEWBOX.split(',').map(Number);
        if (longitude < west || longitude > east || latitude < south || latitude > north) {
          reject(new LocationError('Konumunuz İstanbul dışında görünüyor. İstanbul içinden bir adres yazabilirsiniz.'));
          return;
        }
        const margin =
          accuracy < 1000
            ? `${Math.max(5, Math.round(accuracy / 5) * 5)} m`
            : `${(accuracy / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km`;
        resolve({
          results: [
            {
              id: `device-${Date.now()}`,
              label: 'Konumunuz',
              detail: `Yaklaşık ${margin} hata payıyla`,
              position: [longitude, latitude],
              precision: accuracy <= 100 ? 'point' : accuracy <= 500 ? 'street' : 'area',
            },
          ],
          note:
            accuracy > 500
              ? 'Cihazınız konumu kabaca verdi; mesafeler yanıltıcı olabilir. Daha doğru sonuç için adresinizi yazın.'
              : null,
        });
      },
      (error) =>
        reject(
          new LocationError(
            error.code === error.PERMISSION_DENIED
              ? 'Konum izni verilmedi. Tarayıcı ayarlarından bu siteye izin verebilir veya adresinizi yazabilirsiniz.'
              : error.code === error.TIMEOUT
              ? 'Konum zamanında alınamadı. Yeniden deneyin veya adresinizi yazın.'
              : 'Konum alınamadı. Cihazınızda konum servisinin açık olduğundan emin olun veya adresinizi yazın.'
          )
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  });
}
