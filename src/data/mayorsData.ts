// İstanbul belediye başkanları (1923 – bugün; 1984'ten itibaren Büyükşehir)
// Her kaydın görev tarihleri, yanındaki kaynak bağlantısından doğrulanmıştır.
// Başkanlar açıkken zaman çizelgesi 1923'e kadar uzar.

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

const WIKI_LISTE: MayorSource = {
  label: 'Wikipedia – Mayor of Istanbul',
  url: 'https://en.wikipedia.org/wiki/Mayor_of_Istanbul',
};
const ISTANBUL_TARIHI: MayorSource = {
  label: 'İstanbul Tarihi – İstanbul seçimleri',
  url: 'https://istanbultarihi.ist/87-istanbul-secimleri-1950-2014',
};

// 1923–1984: tarihler Wikipedia listesi ve Biyografiler ile karşılaştırıldı
const PARTIES: Record<string, string> = {
  CHP: 'Cumhuriyet Halk Partisi',
  AP: 'Adalet Partisi',
  DP: 'Demokrat Parti',
  Vali: 'Vali ve belediye başkanı (atanmış)',
  Askerî: 'Askerî yönetim dönemi',
  Bağımsız: 'Bağımsız',
  Vekil: 'Vekâleten görev',
};
const COLORS = ['#94a3b8', '#38bdf8', '#a78bfa', '#2dd4bf', '#fbbf24', '#fb7185'];

type Ymd = [number, number, number];
const old = (
  id: string, name: string, shortName: string, party: keyof typeof PARTIES,
  [y, m, d]: Ymd, [ey, em, ed]: Ymd, extra: { acting?: boolean; role?: string; sources?: MayorSource[] } = {}
): Omit<MayorTerm, 'color'> => ({
  id, name, shortName, party, partyFull: PARTIES[party],
  start: { year: y, month: m, day: d },
  end: { year: ey, month: em, day: ed },
  sources: [WIKI_LISTE, BIYOGRAFILER],
  ...extra,
});

const EARLY_MAYORS: MayorTerm[] = [
  old('yulug', 'Haydar Yuluğ', 'Yuluğ', 'Vali', [1923, 4, 15], [1924, 6, 8]),
  old('erkul', 'Emin Erkul', 'Erkul', 'Vali', [1924, 6, 8], [1928, 10, 12]),
  old('ustundag', 'Muhittin Üstündağ', 'Üstündağ', 'Vali', [1928, 10, 14], [1938, 12, 4]),
  old('kirdar', 'Lütfi Kırdar', 'Kırdar', 'Vali', [1938, 12, 8], [1949, 10, 16]),
  old('gokay', 'Fahrettin Kerim Gökay', 'Gökay', 'Vali', [1949, 10, 24], [1957, 10, 26]),
  old('hadimli', 'Kemal Hadımlı', 'Hadımlı', 'Vekil', [1957, 7, 12], [1957, 10, 5],
    { acting: true, role: 'Vali yardımcısı; tarihleri kaynakta Gökay dönemiyle çakışıyor' }),
  old('tarhan', 'Mümtaz Tarhan', 'Tarhan', 'Vali', [1957, 11, 29], [1958, 5, 11]),
  old('yetkiner', 'Ethem Yetkiner', 'Yetkiner', 'Vali', [1958, 5, 14], [1958, 12, 24]),
  old('aygun', 'Kemal Aygün', 'Aygün', 'DP', [1958, 12, 25], [1960, 5, 27], {
    role: 'Bazı kaynaklar başlangıcı 11 Temmuz 1958 verir',
    sources: [WIKI_LISTE, BIYOGRAFILER, ISTANBUL_TARIHI],
  }),
  old('tulga-1', 'Refik Tulga', 'Tulga', 'Askerî', [1960, 5, 27], [1960, 6, 14]),
  old('erensu', 'Şefik Erensü', 'Erensü', 'Askerî', [1960, 6, 14], [1960, 9, 24]),
  old('tulga-2', 'Refik Tulga', 'Tulga', 'Askerî', [1960, 9, 24], [1962, 2, 26]),
  old('ertug', 'Turan Ertuğ', 'Ertuğ', 'Vekil', [1962, 2, 27], [1962, 3, 16], { acting: true, sources: [WIKI_LISTE] }),
  old('gorgun', 'Kamuran Görgün', 'Görgün', 'Askerî', [1962, 3, 18], [1963, 1, 30]),
  old('ilkay', 'Kadri İlkay', 'İlkay', 'Vekil', [1963, 1, 30], [1963, 1, 31], { acting: true, sources: [WIKI_LISTE] }),
  old('aki', 'Niyazi Akı', 'Akı', 'Vekil', [1963, 1, 31], [1963, 2, 28], { acting: true }),
  old('ugur', 'Necdet Uğur', 'Uğur', 'Askerî', [1963, 2, 28], [1963, 12, 9]),
  old('iscan', 'Haşim İşcan', 'İşcan', 'CHP', [1963, 12, 10], [1968, 3, 11]),
  old('ilgaz', 'Faruk Ilgaz', 'Ilgaz', 'AP', [1968, 3, 12], [1968, 6, 6], { acting: true, sources: [WIKI_LISTE] }),
  old('atabey', 'Fahri Atabey', 'Atabey', 'AP', [1968, 6, 8], [1973, 12, 9]),
  old('isvan', 'Ahmet İsvan', 'İsvan', 'CHP', [1973, 12, 14], [1977, 12, 11]),
  old('kotil', 'Aytekin Kotil', 'Kotil', 'CHP', [1977, 12, 14], [1980, 9, 12]),
  old('akansel', 'İsmail Hakkı Akansel', 'Akansel', 'Askerî', [1980, 9, 12], [1981, 8, 30]),
  old('kutay', 'Ecmel Kutay', 'Kutay', 'Askerî', [1981, 8, 30], [1982, 9, 24]),
  old('tirtil', 'Abdullah Tırtıl', 'Tırtıl', 'Askerî', [1982, 9, 24], [1984, 3, 26]),
].map((m, i) => ({ ...m, color: COLORS[i % COLORS.length] }));

/** Listedeki ilk başkanın göreve başladığı yıl */
export const FIRST_MAYOR_YEAR = 1923;

export const ISTANBUL_MAYORS: MayorTerm[] = [
  ...EARLY_MAYORS,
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
