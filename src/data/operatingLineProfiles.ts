// İşletmedeki hatlar için yeni detay paneli şablonu verileri.
// Bir hat için burada kayıt varsa LineDetailsPanel yeni şablonu kullanır; yoksa eski görünüm kalır.
// Kural: her bilgi kaynağıyla birlikte girilir; kaynağı olmayan rakam yazılmaz.

export interface ProfileSource {
  label: string;
  url: string;
}

export interface MonthlyRidershipYear {
  year: number;
  /** Ocak → Aralık, 12 değer (yolcu). */
  months: number[];
  /** Kaynaktaki yıllık toplam (ayların toplamıyla doğrulandı). */
  total: number;
}

export interface OperatingLineProfile {
  heroImage: {
    url: string;
    caption: string;
    credit: string; // yazar + lisans
    sourceUrl: string;
  };
  overview: {
    /** Hizmet süresinin hesaplandığı açılış tarihi (YYYY-MM-DD). */
    serviceStart: string;
    serviceStartLabel: string;
    lengthKm: number;
    lengthNote?: string;
    stationCount: number;
    travelTimeMin: number; // tek yönde
    headwayMin: number;
    headwayNote?: string;
    source: ProfileSource;
  };
  ridership?: {
    /** Verinin hangi işletmeyi kapsadığı (ör. M1A + M1B toplamı). */
    scopeNote: string;
    years: MonthlyRidershipYear[]; // yeniden eskiye
    sources: ProfileSource[];
  };
}

const METRO_ISTANBUL_STATS: ProfileSource[] = [
  {
    label: 'Metro İstanbul — Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)',
    url: 'https://www.metro.istanbul/Content/assets/uploaded/YILLARA%20G%C3%96RE%20HAT%20BAZLI%20AYLIK%20YOLCU%20SAYILARI%20(SAYISAL)%20EN.pdf',
  },
  {
    label: 'Metro İstanbul — Yolcu İstatistikleri sayfası',
    url: 'https://www.metro.istanbul/yolcuhizmetleri/yolcuistatistikleri',
  },
];

// Metro İstanbul, M1A ve M1B'yi yolcu istatistiklerinde tek satırda ("M1") veriyor.
const M1_RIDERSHIP: MonthlyRidershipYear[] = [
    { year: 2024, months: [11384950, 11258179, 11368103, 10726234, 11608943, 10744934, 10789194, 9505399, 9969933, 11381462, 10916875, 11050149], total: 130704355 },
    { year: 2023, months: [11713482, 9671061, 11221042, 11317500, 11856982, 10954300, 10397795, 10314637, 10885536, 12628438, 11708547, 12163823], total: 134833143 },
    { year: 2022, months: [9560378, 9435673, 11411368, 10594703, 11889649, 11430066, 10124491, 10640696, 11369032, 12940618, 12248488, 12433601], total: 134078763 },
    { year: 2021, months: [4878475, 5278766, 7409209, 5529247, 3927121, 7509615, 8456815, 8530566, 9426612, 9561601, 10911200, 10975974], total: 92395201 },
    { year: 2020, months: [12150118, 12083527, 7887978, 1441190, 1833621, 5819072, 7452001, 7611430, 7378377, 7856622, 6388907, 5229400], total: 83132243 },
    { year: 2019, months: [12672664, 11858209, 13666754, 12739273, 11975235, 11491621, 11835554, 10951303, 12521786, 13503198, 13181093, 13133142], total: 149529832 },
    { year: 2018, months: [13122579, 11638067, 12710629, 12777712, 13187812, 12183363, 12474724, 11518529, 12884957, 14390879, 13607130, 13561333], total: 154057714 },
    { year: 2017, months: [12434819, 11811235, 13523919, 13252489, 13295440, 11755107, 10986827, 11522897, 12011361, 13888665, 13679843, 13759913], total: 151922515 },
    { year: 2016, months: [12123969, 12175759, 12791931, 12961810, 13118212, 11666346, 12452499, 12202016, 11678624, 13683935, 13458473, 13208920], total: 151522494 },
    { year: 2015, months: [11083179, 10441873, 11973546, 12169195, 12423002, 11610214, 11206250, 11514148, 11543734, 13200640, 12842415, 13466898], total: 143475094 },
    { year: 2014, months: [8752755, 8278876, 9541687, 9526936, 9638389, 9279378, 8637462, 8930868, 9811719, 10248652, 10883742, 11901880], total: 115432344 },
    { year: 2013, months: [6394469, 6017658, 6839233, 6726283, 7020201, 7185599, 7253319, 7322405, 8112214, 8477989, 8716783, 8898678], total: 88964831 },
    { year: 2012, months: [5873959, 5689431, 6454313, 6464803, 6608138, 6638926, 6024342, 6020792, 6388861, 6812544, 6504657, 6602483], total: 76083249 },
];

const M1_RIDERSHIP_BLOCK = {
  scopeNote: 'Metro İstanbul yolcu sayılarını M1A ve M1B için ayrı değil, M1 hattı toplamı olarak yayımlıyor.',
  years: M1_RIDERSHIP,
  sources: METRO_ISTANBUL_STATS,
};

export const OPERATING_LINE_PROFILES: Record<string, OperatingLineProfile> = {
  M1A: {
    heroImage: {
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/M1%28IstanbulMetro%29_%281%29.jpg/1280px-M1%28IstanbulMetro%29_%281%29.jpg',
      caption: 'Davutpaşa istasyonunda Atatürk Havalimanı yönüne giden M1 treni (2019)',
      credit: 'CeeGee · CC BY-SA 4.0 · Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:M1(IstanbulMetro)_(1).jpg',
    },
    overview: {
      serviceStart: '1989-09-03',
      serviceStartLabel: '3 Eylül 1989 (Aksaray istasyonu, 1. etap)',
      lengthKm: 26.8,
      lengthNote: 'M1A ve M1B sisteminin toplam uzunluğu',
      stationCount: 18,
      travelTimeMin: 35,
      headwayMin: 6,
      headwayNote: 'pik saatte',
      source: { label: 'Metro İstanbul — M1A hat sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M1A' },
    },
    ridership: M1_RIDERSHIP_BLOCK,
  },
  M1B: {
    heroImage: {
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Kirazl%C4%B1_Metro_%C4%B0stasyonu_M1%CA%99_2024_2.jpg/1280px-Kirazl%C4%B1_Metro_%C4%B0stasyonu_M1%CA%99_2024_2.jpg',
      caption: 'Kirazlı metro istasyonu (2024)',
      credit: 'Kayra · CC BY 4.0 · Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kirazl%C4%B1_Metro_%C4%B0stasyonu_M1%CA%99_2024_2.jpg',
    },
    overview: {
      serviceStart: '2013-06-14',
      serviceStartLabel: '14 Haziran 2013 (M1B Aksaray–Kirazlı işletmesinin açılışı)',
      lengthKm: 26.8,
      lengthNote: 'M1A ve M1B sisteminin toplam uzunluğu',
      stationCount: 13,
      travelTimeMin: 25,
      headwayMin: 4,
      headwayNote: 'pik saatte',
      source: { label: 'Metro İstanbul — M1B hat sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M1B' },
    },
    ridership: M1_RIDERSHIP_BLOCK,
  },
};

export const getOperatingLineProfile = (code: string): OperatingLineProfile | undefined =>
  OPERATING_LINE_PROFILES[code.trim().toUpperCase()];
