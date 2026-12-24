import { MAYOR_LINE_EVENTS } from './mayorLineEvents';
import { FutureProjectLine, UNDER_CONSTRUCTION_LINES } from './futureProjectsData';
import { ISTANBUL_LINES_DATA } from './linesData';
import { INITIAL_SAMPLE_LAYERS } from './sampleLayers';
import { getOfficialMetroColor } from './metroColors';

// "İnşaası Devam Edenler" listesinin geçmiş yılları: her kesimin inşaat başlangıcı ve açılışı
// mayorLineEvents'teki kaynaklı olaylardan, duruş dönemleri hat kronolojilerinden gelir.

type YM = { year: number; month: number };
type Source = { label: string; url?: string };

export interface ConstructionPause {
  from: YM;
  /** Yeniden başlama; hâlâ duruyorsa yok */
  to?: YM;
  text: string;
  sources: Source[];
}

export interface ConstructionSegment {
  id: string;
  code: string;
  section: string;
  color: string;
  km: number | null;
  authority: 'İBB' | 'UAB';
  start: YM;
  startText: string;
  /** Tamamının açıldığı tarih; süren inşaatta yok */
  end?: YM;
  openings: { date: YM; text: string }[];
  pauses: ConstructionPause[];
  note?: string;
  source: Source;
  futureLineId?: string;
  paths: [number, number][][];
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const monthText = (d: YM) => `${MONTHS[d.month - 1]} ${d.year}`;
const index = (d: YM) => d.year * 12 + d.month;
const ym = (year: number, month: number): YM => ({ year, month });

const layerPaths = (ids: string[]): [number, number][][] =>
  ids.flatMap((id) => {
    const layer = INITIAL_SAMPLE_LAYERS.find((l) => l.id === `rail-${id}`);
    return (layer?.geoJson?.features ?? []).flatMap((f: any) =>
      f.geometry?.type === 'LineString'
        ? [f.geometry.coordinates as [number, number][]]
        : f.geometry?.type === 'MultiLineString'
        ? (f.geometry.coordinates as [number, number][][])
        : []
    );
  });

// Haritada kesim kimliği yerine km ile yazılan ve sonradan açılan inşaatlar
const BUILT_BY_LAYERS: Record<string, { layers: string[]; openings: { date: YM; text: string }[]; end: YM }> = {
  'M1|Aksaray – Esenler (hattın ilk kesimi)': {
    layers: ['m1-emniyet-kocatepe-1989-03', 'm1-aksaray-extension-1989-09'],
    openings: [
      { date: ym(1989, 3), text: 'Emniyet – Kocatepe' },
      { date: ym(1989, 9), text: 'Aksaray – Emniyet' },
      { date: ym(1989, 12), text: 'Kocatepe – Esenler' },
    ],
    end: ym(1989, 12),
  },
  'M9|Ataköy – İkitelli': {
    layers: ['m9-bahariye-atakoy-2024-03'],
    openings: [
      { date: ym(2021, 5), text: 'Bahariye – Olimpiyat' },
      { date: ym(2024, 3), text: 'Ataköy – Bahariye' },
    ],
    end: ym(2024, 3),
  },
};

/** Süren inşaat kaydının kronolojisinden, tarihi verilen satırın metni ve kaynakları */
function fromChronology(lineId: string, date: string) {
  const entry = UNDER_CONSTRUCTION_LINES.find((l) => l.id === lineId)?.chronology?.find((c) => c.date === date);
  return { text: entry?.text ?? '', sources: entry?.sources ?? [] };
}

const pause = (lineId: string, date: string, from: YM, to?: YM): ConstructionPause => ({
  from,
  to,
  ...fromChronology(lineId, date),
});

const M10_ID = 'const-m10-pendik-fevzi-cakmak';
const M4_ID = 'const-m4-tavsantepe-kaynarca';
const kaynarcaPauses = (id: string) => [
  pause(id, '29 Aralık 2017', ym(2017, 12), ym(2020, 2)),
  pause(id, 'Nisan 2022', ym(2022, 4), ym(2022, 9)),
];

const m12Stop = ISTANBUL_LINES_DATA['M12']?.milestones.find((m) => m.title === 'Çalışmalar durdu');

const PAUSES: Record<string, ConstructionPause[]> = {
  'const-m1b-kirazli-halkali-universite': [
    pause('const-m1b-kirazli-halkali-universite', 'Aralık 2017 – Ocak 2018', ym(2017, 12), ym(2021, 2)),
    pause('const-m1b-kirazli-halkali-universite', '2022', ym(2022, 6), ym(2025, 1)),
  ],
  'const-m7-mahmutbey-hastane': [pause('const-m7-mahmutbey-hastane', '29 Aralık 2017', ym(2017, 12), ym(2021, 8))],
  'const-m13-yenidogan-emek': [pause('const-m13-yenidogan-emek', '29 Aralık 2017', ym(2017, 12), ym(2024, 3))],
  'const-m7-yildiz-kabatas': [pause('const-m7-yildiz-kabatas', 'Temmuz – Ağustos 2026', ym(2026, 7))],
  [M10_ID]: kaynarcaPauses(M10_ID),
  'M12|Göztepe – Ümraniye': m12Stop
    ? [{ from: ym(2018, 6), to: ym(2019, 9), text: m12Stop.description, sources: m12Stop.sources ?? [] }]
    : [],
};

const NOTES: Record<string, string> = {
  'M5|Çekmeköy – Sultanbeyli': 'Duran yapım Mart 2018 ve Aralık 2019’da yeniden başlatıldı; duruş tarihleri kaynaklarda bulunamadı.',
};

const colorOf = (code: string) => getOfficialMetroColor(code) ?? ISTANBUL_LINES_DATA[code]?.color ?? '#a3a3a3';

const openings = MAYOR_LINE_EVENTS.filter((e) => e.kind === 'opening');

// mayorLineEvents kesim kimliklerini km'ye çevirip sakladığı için kimlikler burada ayrıca tutulur
const SEGMENT_LAYERS: Record<string, string[]> = {
  'T1|Hattın ilk kesimi (Sirkeci – Topkapı)': ['t1-yusufpasa-beyazit-1992-06', 't1-beyazit-sirkeci-1992-07', 't1-yusufpasa-topkapi-1992-12'],
  'M2|Taksim – 4. Levent': ['m2-taksim-levent-2000-09', 'm2-levent-4levent-2000-10'],
  'M2|Taksim – Yenikapı': ['m2-taksim-sishane-2009-01', 'm2-sishane-yenikapi-2014-02'],
  'T4|Edirnekapı – Sultançiftliği': ['t4-sehitlik-mescid-2007-09'],
  'T1|Zeytinburnu – Bağcılar': ['t2-zeytinburnu-bagcilar-2006-09'],
  'F1|Taksim – Kabataş': ['f1-taksim-kabatas-2006-06'],
  'T1|Eminönü – Kabataş': ['t1-eminonu-findikli-2005-01', 't1-findikli-kabatas-2006-06'],
  'B1|Marmaray': ['marmaray-kazlicesme-ayrilik-cesmesi-2013-10', 'marmaray-halkali-kazlicesme-2019-03', 'marmaray-ayrilik-cesmesi-gebze-2019-03'],
  'M2|4. Levent – Hacıosman (Seyrantepe dahil)': ['m2-levent4-ataturk-oto-2009-01', 'm2-oto-darussafaka-2010-09', 'm2-sanayi-seyrantepe-2010-11', 'm2-darussafaka-haciosman-2011-07'],
  'M4|Kadıköy – Kartal': ['m4-kadikoy-kartal-2012-08'],
  'M1B|Otogar – Bağcılar (Kirazlı)': ['m1b-otogar-esenler-2012-02', 'm1b-esenler-kirazli-2013-06'],
  'M3|Bağcılar – Başakşehir': ['m3-kirazli-metrokent-2013-06', 'm3-ikitelli-olimpiyat-2013-06'],
  'T4|Edirnekapı – Topkapı': ['t4-sehitlik-topkapi-2009-03'],
  'M5|Üsküdar – Çekmeköy': ['m5-uskudar-yamanevler-2017-12', 'm5-yamanevler-cekmekoy-2018-10'],
  'M6|Levent – Hisarüstü': ['m6-levent-hisarustu-2015-04'],
  'M4|Kartal – Tavşantepe': ['m4-kartal-tavsantepe-2016-10'],
  'M7|Mecidiyeköy – Mahmutbey': ['m7-mecidiyekoy-mahmutbey-2020-10'],
  'M3|Kirazlı – Bakırköy Sahil': ['m3-kirazli-bakirkoy-sahil-2024-03'],
  'M4|Tavşantepe – Sabiha Gökçen Havalimanı': ['m4-tavsantepe-saw-2022-10'],
  'M8|Bostancı – Dudullu – Parseller': ['m8-bostanci-parseller-2023-01'],
  'T5|Eminönü – Alibeyköy': ['t5-cibali-alibeykoy-2021-01', 't5-cibali-eminonu-2023-08'],
  'M11|Gayrettepe – İstanbul Havalimanı': ['m11-kagithane-kargo-terminali-2023-01', 'm11-gayrettepe-kagithane-2024-01'],
  'M3|Başakşehir – Kayaşehir': ['m3-metrokent-kayasehir-2023-04'],
  'M5|Çekmeköy – Sultanbeyli': ['m5-cekmekoy-samandira-2024-03', 'm5-samandira-sultanbeyli-2026-05'],
  'M12|Göztepe – Ümraniye': ['m12-goztepe-umraniye-2026-12'],
  'F4|Hisarüstü – Aşiyan': ['f4-bogazici-asiyan-2022-10'],
  'M11|İstanbul Havalimanı – Halkalı': ['m11-kargo-arnavutkoy-2024-03', 'm11-arnavutkoy-halkali-2026-06'],
  'T6|Sirkeci – Kazlıçeşme': ['t6-sirkeci-kazlicesme-2024-02'],
};

// Kesimin açılış tarihleri: aynı koddaki, kesimin parçası olan açılışlar (kimliklerin sonundaki yıl-ay)
function openingsOfLayers(code: string, ids: string[]) {
  return ids.flatMap((id) => {
    const [, y, m] = id.match(/(\d{4})-(\d{2})$/)!;
    const date = ym(Number(y), Number(m));
    const event = openings.find((o) => index(o.date) === index(date) && (o.code === code || (code === 'T1' && id.startsWith('t2-'))));
    // m1b-otogar-esenler-2012-02 için ayrı açılış olayı yok
    return event ? [{ date, text: event.section }] : [];
  });
}

const fromEvents: ConstructionSegment[] = MAYOR_LINE_EVENTS.filter((e) => e.kind === 'construction').map((e) => {
  const key = `${e.code}|${e.section}`;
  const manual = BUILT_BY_LAYERS[key];
  const ids = SEGMENT_LAYERS[key];
  const future = UNDER_CONSTRUCTION_LINES.find((l) => l.id === e.futureLineId);
  const opened = manual ? manual.openings : ids ? openingsOfLayers(e.code, ids) : [];
  const unique = opened
    .filter((o, i) => opened.findIndex((x) => x.text === o.text && index(x.date) === index(o.date)) === i)
    .sort((a, b) => index(a.date) - index(b.date));
  const end = manual?.end ?? (ids ? unique[unique.length - 1]?.date : undefined);
  return {
    id: `hist-${e.code}-${e.date.year}-${e.date.month}-${e.section}`,
    code: e.code,
    section: e.section,
    color: colorOf(e.code),
    km: e.km === null ? null : Math.round(e.km * 10) / 10,
    authority: e.builder === 'UAB' ? 'UAB' : 'İBB',
    start: ym(e.date.year, e.date.month),
    startText: e.dateText ?? monthText(e.date),
    end,
    // Kabataş paketinin Mecidiyeköy – Yıldız bölümü 2023'te ayrı açıldı
    openings: e.futureLineId === 'const-m7-yildiz-kabatas' ? [{ date: ym(2023, 1), text: 'Mecidiyeköy – Yıldız' }] : unique,
    pauses: PAUSES[e.futureLineId ?? ''] ?? PAUSES[key] ?? [],
    note: NOTES[key] ?? e.note,
    source: e.source,
    futureLineId: e.futureLineId,
    paths: manual ? layerPaths(manual.layers) : ids
      ? layerPaths(ids)
      : future
      ? [future.coordinates, ...(future.id === 'const-m7-yildiz-kabatas' ? layerPaths(['m7-fulya-yildiz-2023-01']) : [])]
      : [],
  };
});

// M4 Tavşantepe – Kaynarca Merkez: başkan olaylarında M10 sözleşmesinin içinde sayıldığı için ayrıca eklenir
const m4Line = UNDER_CONSTRUCTION_LINES.find((l) => l.id === M4_ID);
const m4Segment: ConstructionSegment[] = m4Line
  ? [
      {
        id: 'hist-M4-kaynarca',
        code: 'M4',
        section: 'Tavşantepe – Kaynarca Merkez',
        color: colorOf('M4'),
        km: m4Line.lengthKm ?? null,
        authority: 'İBB',
        start: ym(2017, 4),
        startText: 'Nisan 2017 (sözleşme)',
        openings: [],
        pauses: kaynarcaPauses(M4_ID),
        source: fromChronology(M4_ID, '14 Nisan 2017').sources[0] ?? { label: 'Uygulamadaki hat kronolojisi' },
        futureLineId: M4_ID,
        paths: [m4Line.coordinates],
      },
    ]
  : [];

export const CONSTRUCTION_SEGMENTS: ConstructionSegment[] = [...fromEvents, ...m4Segment].sort(
  (a, b) => a.code.localeCompare(b.code, 'tr', { numeric: true }) || index(a.start) - index(b.start)
);

export const FIRST_CONSTRUCTION_YEAR = Math.min(...CONSTRUCTION_SEGMENTS.map((s) => s.start.year));

export const isBuiltInYear = (s: ConstructionSegment, year: number) =>
  s.start.year <= year && (!s.end || s.end.year >= year);

export interface SegmentYearInfo {
  segment: ConstructionSegment;
  /** Yıl sonunda (içinde bulunulan yılda bugün) çalışma duruyor muydu */
  stopped: boolean;
  badges: string[];
  openedThisYear: { date: YM; text: string }[];
  pauses: ConstructionPause[];
}

export function getSegmentsInYear(year: number, today: YM): SegmentYearInfo[] {
  const at = index(ym(year, year === today.year ? today.month : 12));
  return CONSTRUCTION_SEGMENTS.filter((s) => isBuiltInYear(s, year)).map((segment) => {
    const stopped = segment.pauses.some((p) => index(p.from) <= at && (!p.to || at < index(p.to)));
    const badges: string[] = [];
    if (segment.start.year === year) badges.push('Bu yıl başladı');
    if (segment.pauses.some((p) => p.from.year === year)) badges.push('Bu yıl durdu');
    if (segment.pauses.some((p) => p.to?.year === year)) badges.push('Bu yıl yeniden başladı');
    if (segment.end?.year === year) badges.push('Bu yıl açıldı');
    return {
      segment,
      stopped: stopped && !(segment.end && segment.end.year === year),
      badges,
      openedThisYear: segment.openings.filter((o) => o.date.year === year),
      pauses: segment.pauses.filter((p) => p.from.year <= year && (!p.to || p.to.year >= year)),
    };
  });
}

/** Geçmiş kesimi haritada göstermek için süren inşaat kayıtlarıyla aynı biçime çevirir */
export function toMapLine(s: ConstructionSegment): FutureProjectLine {
  return {
    id: s.id,
    code: s.code,
    name: s.section,
    shortName: s.section,
    category: 'construction',
    color: s.color,
    statusText: 'İnşaat dönemi',
    authority: s.authority,
    authorityFullName: s.authority,
    lengthKm: s.km ?? undefined,
    description: '',
    coordinates: s.paths.flat(),
    paths: s.paths,
    stations: [],
    historical: true,
  };
}
