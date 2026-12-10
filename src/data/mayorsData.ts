// İstanbul Büyükşehir Belediye Başkanları (1984 – bugün)
// Her kaydın görev tarihleri, yanındaki kaynak bağlantısından doğrulanmıştır.
// Zaman çizelgesi 1989'dan başladığı için Bedrettin Dalan dönemi yalnızca 1989'un ilk aylarında görünür.

export interface MayorDay {
  year: number;
  month: number; // 1-12
  day: number;
}

export interface MayorSource {
  label: string;
  url: string;
}

export interface MayorTerm {
  id: string;
  name: string;
  shortName: string;
  party: string;
  /** Partinin tam adı (detay kartında gösterilir) */
  partyFull: string;
  /** Vekil / atanmış başkan ise true */
  acting?: boolean;
  role?: string;
  start: MayorDay;
  /** Görevi sürüyorsa boş bırakılır */
  end?: MayorDay;
  color: string;
  sources: MayorSource[];
}

const BIYOGRAFILER: MayorSource = {
  label: 'Biyografiler – İBB Başkanları listesi',
  url: 'https://www.biyografiler.com/bilgi/istanbul-buyuksehir-belediye-baskanlari',
};

export const ISTANBUL_MAYORS: MayorTerm[] = [
  {
    id: 'dalan',
    name: 'Bedrettin Dalan',
    shortName: 'Dalan',
    party: 'ANAP',
    partyFull: 'Anavatan Partisi',
    start: { year: 1984, month: 3, day: 26 },
    end: { year: 1989, month: 3, day: 28 },
    color: '#64748b',
    sources: [BIYOGRAFILER],
  },
  {
    id: 'sozen',
    name: 'Nurettin Sözen',
    shortName: 'Sözen',
    party: 'SHP',
    partyFull: 'Sosyaldemokrat Halkçı Parti',
    start: { year: 1989, month: 3, day: 28 },
    end: { year: 1994, month: 3, day: 27 },
    color: '#0ea5e9',
    sources: [
      BIYOGRAFILER,
      { label: 'Wikipedia – Nurettin Sözen', url: 'https://en.wikipedia.org/wiki/Nurettin_S%C3%B6zen' },
    ],
  },
  {
    id: 'erdogan',
    name: 'Recep Tayyip Erdoğan',
    shortName: 'Erdoğan',
    party: 'RP / FP',
    partyFull: 'Refah Partisi / Fazilet Partisi',
    start: { year: 1994, month: 3, day: 27 },
    end: { year: 1998, month: 11, day: 6 },
    color: '#8b5cf6',
    sources: [BIYOGRAFILER],
  },
  {
    id: 'gurtuna',
    name: 'Ali Müfit Gürtuna',
    shortName: 'Gürtuna',
    party: 'FP',
    partyFull: 'Fazilet Partisi',
    start: { year: 1998, month: 11, day: 12 },
    end: { year: 2004, month: 4, day: 1 },
    color: '#14b8a6',
    sources: [
      BIYOGRAFILER,
      { label: 'Wikipedia – Ali Müfit Gürtuna', url: 'https://en.wikipedia.org/wiki/Ali_M%C3%BCfit_G%C3%BCrtuna' },
    ],
  },
  {
    id: 'topbas',
    name: 'Kadir Topbaş',
    shortName: 'Topbaş',
    party: 'AK Parti',
    partyFull: 'Adalet ve Kalkınma Partisi',
    start: { year: 2004, month: 4, day: 1 },
    end: { year: 2017, month: 9, day: 22 },
    color: '#f59e0b',
    sources: [
      BIYOGRAFILER,
      { label: 'Wikipedia – Kadir Topbaş', url: 'https://en.wikipedia.org/wiki/Kadir_Topba%C5%9F' },
      {
        label: 'Memurlar.net – mazbata tarihleri',
        url: 'https://www.memurlar.net/haber/821082/istanbul-un-baskanlari-9-gune-varan-surelerde-mazbata-alabildi.html',
      },
    ],
  },
  {
    id: 'uysal',
    name: 'Mevlüt Uysal',
    shortName: 'Uysal',
    party: 'AK Parti',
    partyFull: 'Adalet ve Kalkınma Partisi',
    start: { year: 2017, month: 9, day: 28 },
    end: { year: 2019, month: 4, day: 17 },
    color: '#f97316',
    sources: [{ label: 'Wikipedia – Mevlüt Uysal', url: 'https://en.wikipedia.org/wiki/Mevl%C3%BCt_Uysal' }],
  },
  {
    id: 'imamoglu-1',
    name: 'Ekrem İmamoğlu',
    shortName: 'İmamoğlu',
    party: 'CHP',
    partyFull: 'Cumhuriyet Halk Partisi',
    start: { year: 2019, month: 4, day: 17 },
    end: { year: 2019, month: 5, day: 6 },
    color: '#ef4444',
    sources: [{ label: 'Wikiwand – Ekrem İmamoğlu', url: 'https://wikiwand.com/en/articles/Ekrem_Imamoglu' }],
  },
  {
    id: 'yerlikaya',
    name: 'Ali Yerlikaya',
    shortName: 'Yerlikaya',
    party: 'Bağımsız',
    partyFull: 'Bağımsız',
    acting: true,
    role: 'İstanbul Valisi, başkanvekili olarak atandı',
    start: { year: 2019, month: 5, day: 7 },
    end: { year: 2019, month: 6, day: 27 },
    color: '#a3a3a3',
    sources: [
      BIYOGRAFILER,
      { label: 'Wikiwand – Ekrem İmamoğlu', url: 'https://wikiwand.com/en/articles/Ekrem_Imamoglu' },
    ],
  },
  {
    id: 'imamoglu-2',
    name: 'Ekrem İmamoğlu',
    shortName: 'İmamoğlu',
    party: 'CHP',
    partyFull: 'Cumhuriyet Halk Partisi',
    start: { year: 2019, month: 6, day: 27 },
    end: { year: 2025, month: 3, day: 23 },
    color: '#ef4444',
    sources: [
      BIYOGRAFILER,
      { label: 'Wikiwand – Ekrem İmamoğlu', url: 'https://wikiwand.com/en/articles/Ekrem_Imamoglu' },
    ],
  },
  {
    id: 'aslan',
    name: 'Nuri Aslan',
    shortName: 'Aslan',
    party: 'CHP',
    partyFull: 'Cumhuriyet Halk Partisi',
    acting: true,
    role: 'Başkanvekili (İBB Meclisi tarafından seçildi)',
    start: { year: 2025, month: 3, day: 26 },
    color: '#ec4899',
    sources: [
      {
        label: 'NTV – İBB\'de başkanvekili Nuri Aslan oldu (26.03.2025)',
        url: 'https://www.ntv.com.tr/turkiye/ibbde-baskanvekili-nuri-aslan-oldu,ObNp--39H0afWqsIEU6Mxg',
      },
      {
        label: 'NTV – İBB\'nin 2027 bütçesi (Kasım 2026)',
        url: 'https://www.ntv.com.tr/gundem/ibbnin-565-milyar-liralik-2027-butcesi-kabul-edildi-1751833',
      },
    ],
  },
];

/** Gün hassasiyetli sürekli ay indeksi (dateToMonthIndex ile aynı ölçek) */
export function mayorDayToIndex(d: MayorDay): number {
  return d.year * 12 + (d.month - 1) + (d.day - 1) / 31;
}

export function formatMayorDay(d: MayorDay): string {
  const months = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ];
  return `${d.day} ${months[d.month - 1]} ${d.year}`;
}
