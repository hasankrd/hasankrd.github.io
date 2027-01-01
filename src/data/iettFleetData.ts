import { LIST_VEHICLES } from './iettVehicleList';
// Hasan’ın “İETT araç sayıları 2017–2025” tablosundan (İETT faaliyet raporları; 22 Aralık 2026 tarihli kopya).
export const FLEET_YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025] as const;

export type CapacityClass = 'Solo' | 'Körüklü' | 'Adalar elektrikli';
export const CAPACITY_CLASSES: CapacityClass[] = ['Solo', 'Körüklü', 'Adalar elektrikli'];

/** “Yıllık araç sayıları” sayfası; dizin FLEET_YEARS ile aynı. null = tabloda boş */
export const FLEET_SUMMARY = {
  bus: [2537, 2477, 2462, 2625, 2540, 2613, 2704, 2814, 2814],
  metrobus: [593, 593, 603, 603, 672, 696, 702, 702, 702],
  islandElectric: [null, 0, 0, 60, 120, 120, 170, 250, 250],
  service: [38, 32, 16, 12, null, 11, 11, 11, 11],
  nostalgicBus: [10, 10, 10, 10, null, 10, 10, 10, 10],
  tunnelCar: [2, 2, 2, 2, 2, 2, 2, 2, 2],
  tramCar: [4, 4, 4, 4, 4, 4, 4, 4, 4],
} as const;

export interface FleetModel {
  brand: string;
  model: string;
  fuel: string;
  cls: CapacityClass;
  counts: number[]; // FLEET_YEARS sırasıyla
}

const m = (brand: string, model: string, fuel: string, cls: CapacityClass, ...counts: number[]): FleetModel => ({
  brand, model, fuel, cls, counts,
});

/** “Marka-model” sayfası (boş hücre = 0) */
export const FLEET_MODELS: FleetModel[] = [
  m('Mercedes', 'Citaro O530', 'Euro III', 'Solo', 392, 392, 389, 388, 387, 387, 373, 355, 355),
  m('Mercedes', 'Citaro O530G', 'Euro III', 'Körüklü', 99, 99, 98, 98, 98, 98, 98, 88, 88),
  m('Mercedes', 'O345 Solo', 'Euro III', 'Solo', 0, 0, 0, 34, 29, 0, 0, 0, 0),
  m('Mercedes', 'Capacity', 'Euro IV', 'Körüklü', 50, 50, 50, 50, 50, 50, 50, 50, 50),
  m('Mercedes', 'Capacity', 'Euro V', 'Körüklü', 199, 199, 199, 199, 199, 199, 199, 199, 199),
  m('Mercedes', 'Conecto G', 'Euro V', 'Körüklü', 391, 390, 390, 389, 389, 389, 389, 389, 389),
  m('Mercedes', 'Conecto', 'Euro V', 'Solo', 0, 0, 0, 0, 0, 0, 13, 13, 13),
  m('Mercedes', 'Citaro O530 elektrikli', 'Elektrikli', 'Solo', 0, 0, 0, 0, 0, 0, 0, 1, 1),
  m('APTS', 'Phileas', 'Euro IV', 'Körüklü', 49, 49, 49, 44, 34, 0, 0, 0, 0),
  m('Otokar', 'Kent 290 LF', 'EEV', 'Solo', 897, 912, 911, 934, 934, 934, 934, 933, 933),
  m('Otokar', 'Kent 290 LF', 'Euro VI', 'Solo', 0, 0, 0, 0, 0, 0, 8, 0, 0),
  m('Otokar', 'Kent XL', 'Euro VI', 'Körüklü', 0, 0, 0, 0, 0, 100, 120, 120, 120),
  m('Karsan', 'Avancity CNG', 'CNG (EEV)', 'Solo', 239, 247, 247, 247, 247, 247, 245, 245, 245),
  m('Karsan', 'Avancity / S Plus', 'EEV', 'Körüklü', 299, 309, 309, 309, 309, 309, 309, 305, 305),
  m('Karsan', 'E-Jest', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 0, 0, 0, 0, 60, 60),
  m('BMC', 'Procity', 'Euro V', 'Solo', 48, 48, 0, 48, 48, 48, 48, 48, 48),
  m('BMC', 'Procity TR', 'Euro VI', 'Solo', 375, 375, 0, 381, 381, 381, 381, 381, 381),
  m('BMC', 'BMC (2019 raporunda tek satır)', 'Euro V + VI', 'Solo', 0, 0, 423, 0, 0, 0, 0, 0, 0),
  m('Temsa', 'Avenue LF CNG', 'CNG (EEV)', 'Solo', 92, 0, 0, 107, 107, 107, 107, 107, 107),
  m('AKIA', 'Ultra LF25', 'Euro VI', 'Körüklü', 0, 0, 0, 0, 0, 60, 132, 132, 132),
  m('AKIA', 'Ultra LF12', 'Euro VI', 'Solo', 0, 0, 0, 0, 0, 0, 0, 150, 150),
  m('Green Car', 'Shuttle14 / S14', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 40, 40, 40, 40, 40, 40),
  m('Green Car', 'LSV4', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 20, 20, 20, 20, 20, 20),
  m('SGMS', 'Mastiff M4', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 0, 60, 60, 60, 60, 60),
  m('Cleanvac', 'Emicro', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 0, 0, 0, 50, 60, 60),
  m('Pilotcar', 'Premium PC-4 SL', 'Elektrikli', 'Adalar elektrikli', 0, 0, 0, 0, 0, 0, 0, 10, 10),
];

/** Yıllık model tablosunda henüz olmayan, ayrı kaynakla girilen alımlar */
export const NEW_ACQUISITIONS: { year: number; label: string; /** Katalogdaki araç adı, label’dan farklıysa */ key?: string; tag?: string; cls: CapacityClass; count: number; source: { label: string; url: string } }[] = [
  {
    year: 2026,
    label: 'AKIA Ultra LF25',
    key: 'AKIA Ultra LF25 · Euro VI',
    tag: 'METROBÜS',
    cls: 'Körüklü',
    count: 45,
    source: { label: 'İBB TV, 21 Aralık 2026 hizmete alım töreni (10:29)', url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g&t=629s' },
  },
  {
    year: 2026,
    label: 'AKIA Ultra LF12 (kırmızı)',
    key: 'AKIA Ultra LF12 · Euro VI',
    cls: 'Solo',
    count: 20,
    source: { label: 'İBB TV, 21 Aralık 2026 hizmete alım töreni (10:38)', url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g&t=638s' },
  },
];

const PDF = 'https://iett.istanbul/BBImages/Slider/Image/';
export const FLEET_SOURCES: { year: number; label: string; url: string }[] = [
  { year: 2017, label: 'FR 2017, s.42', url: PDF + 'iett-2017-faaliyet-raporu.pdf' },
  { year: 2018, label: 'FR 2018, s.36', url: PDF + 'iett_faali%CC%87yet_2018.pdf' },
  { year: 2019, label: 'FR 2019, s.36', url: PDF + '2019faaliyetraporu.pdf' },
  { year: 2020, label: 'FR 2020, s.46', url: PDF + 'iett_2020_faaliyet-raporu.pdf' },
  { year: 2021, label: 'FR 2021 (elle girildi); toplam: FR 2024, s.47', url: 'https://iett.istanbul/icerik/Raporlar' },
  { year: 2022, label: 'FR 2022, s.50', url: PDF + '2022-i%CC%87ett-faali%CC%87yet-raporu.pdf' },
  { year: 2023, label: 'FR 2023, s.50–51', url: PDF + '2023-i%CC%87ett-faali%CC%87yet-raporu.pdf' },
  { year: 2024, label: 'FR 2024, s.46–47', url: PDF + 'i%CC%87ett-genel-mu%CC%88du%CC%88rlu%CC%88g%CC%86u%CC%88_2024-faaliyet-raporu-1.pdf' },
  { year: 2025, label: 'FR 2025, s.50–51', url: PDF + '2025_iett_faaliyet_raporu_-16923.pdf' },
];
export const CLASS_SOURCE = { label: 'Stratejik Plan 2026–2030, Tablo 9', url: PDF + 'sp20262030-5104.pdf' };

/** “Yıllık araç sayıları” sayfası. bus/metrobus null = kaynakta ayrım yok. other = toplama dahil nostaljik otobüs */
export interface YearTotal {
  year: number;
  total: number;
  bus: number | null;
  metrobus: number | null;
  electric: number | null;
  other: number;
  nostalgicBus: number | null;
  source: string;
}

const FR2011 = '2011 Faaliyet Raporu, İETT tablosu, “Araç Sayısı”';
const TABLO = 'İETT araç sayıları tablosu (rapor ve sayfa henüz yazılmadı)';
const old = (year: number, total: number): YearTotal =>
  ({ year, total, bus: null, metrobus: null, electric: null, other: 0, nostalgicBus: null, source: FR2011 });
const mid = (year: number, total: number, bus: number, metrobus: number, nostalgicBus: number): YearTotal =>
  ({ year, total, bus, metrobus, electric: null, other: total - bus - metrobus, nostalgicBus, source: TABLO });

export const YEARLY_TOTALS: YearTotal[] = [
  old(2007, 2824), old(2008, 2841), old(2009, 2824), { ...old(2010, 2759), source: '2009 - 2010 Faaliyet Raporları' }, old(2011, 2609),
  { ...mid(2012, 2695, 2285, 410, 0), source: 'İBB 2012 Faaliyet Raporu' }, { ...mid(2013, 3059, 2524, 535, 0), source: 'İBB 2013 Faaliyet Raporu' }, mid(2014, 3007, 2472, 535, 0),
  mid(2015, 2772, 2156, 610, 6), mid(2016, 2719, 2120, 593, 6),
  ...FLEET_YEARS.map((year, i): YearTotal => {
    const bus = FLEET_SUMMARY.bus[i], metrobus = FLEET_SUMMARY.metrobus[i], electric = FLEET_SUMMARY.islandElectric[i];
    return { year, total: bus + metrobus + (electric ?? 0), bus, metrobus, electric, other: 0, nostalgicBus: FLEET_SUMMARY.nostalgicBus[i], source: `İETT faaliyet raporu ${year}` };
  }),
];

export const MAN_IKARUS_NOTE = '2013 Faaliyet Raporu’na göre tüm MAN ve Ikarus otobüsler hizmetten çıkarıldı.';

// 2017 öncesi: yalnız hizmet dönemi kaynakla belli olan araçlar
const KATALOG = {
  label: 'İETT, Omnibüsten Metrobüse sergi kataloğu (2012)',
  url: 'https://iett.istanbul/BBImages/Slider/Image/omnibusten-metrobuse---sergi-katalogu--2012.pdf',
};

export interface HistoricVehicle {
  brand: string;
  model: string;
  fuel: string;
  cls: CapacityClass;
  count: number;
  /** Hizmette olduğu ilk ve son ay (dahil) */
  from: { year: number; month: number };
  to: { year: number; month: number };
  note: string;
  source: { label: string; url?: string };
}

const CATALOG_VEHICLES: HistoricVehicle[] = [
  {
    brand: 'Renault-Scémia',
    model: 'TN-06',
    fuel: '',
    cls: 'Solo',
    count: 4,
    from: { year: 1927, month: 6 },
    to: { year: 1942, month: 9 },
    note: 'Kapı no 1–4. İlk deneme seferi 2 Haziran 1927, düzenli sefer 21 Ekim 1927. 1942 sonbaharında seferden alındı.',
    source: KATALOG,
  },
  // Katalog Scania’lar için yalnız yıl veriyor: giriş yılının Ocak ayından çekilme yılının Aralık ayına kadar gösterilir
  {
    brand: 'Scania Vabis', model: '(modifiye kamyon şasisi)', fuel: '', cls: 'Solo', count: 15,
    from: { year: 1943, month: 1 }, to: { year: 1949, month: 12 },
    note: 'Kapı no 5–33 (tek). Kamyon şasisinden otobüse çevrildi; 1943–1949.',
    source: KATALOG,
  },
  {
    brand: 'Scania Vabis', model: 'B-41', fuel: '', cls: 'Solo', count: 5,
    from: { year: 1945, month: 1 }, to: { year: 1950, month: 12 },
    note: 'Kapı no 24–32. 1945–1950.',
    source: KATALOG,
  },
  {
    brand: 'Scania Vabis', model: 'Bulldog-41', fuel: '', cls: 'Solo', count: 50,
    from: { year: 1947, month: 1 }, to: { year: 1956, month: 12 },
    note: 'Kapı no 34–132 (çift). 1947–48’de geldi; 1956’ya kadar.',
    source: KATALOG,
  },
  {
    brand: 'Scania Vabis', model: 'B-42', fuel: '', cls: 'Solo', count: 2,
    from: { year: 1949, month: 1 }, to: { year: 1957, month: 12 },
    note: 'Kapı no 134–136. 1949–50’de geldi; 1957’ye kadar.',
    source: KATALOG,
  },
];

export const HISTORIC_VEHICLES: HistoricVehicle[] = [...CATALOG_VEHICLES, ...LIST_VEHICLES]
  .sort((a, b) => a.from.year - b.from.year);
