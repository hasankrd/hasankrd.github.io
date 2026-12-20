// İşletmedeki hatlar için detay paneli şablonu verileri.
// Bir hat için burada kayıt varsa LineDetailsPanel yeni şablonu kullanır; yoksa eski görünüm kalır.
// Kural: her bilgi kaynağıyla birlikte girilir; kaynağı olmayan rakam yazılmaz.
// Not: Bu dosyanın yolcu verileri Hasan'ın "Metro İstanbul hat bazlı aylık yolcu sayıları" tablosundan
// (faaliyet raporlarından derlenmiş) üretilmiştir; her yılın ay toplamı tablodaki toplamla doğrulanmıştır.

export interface ProfileSource {
  label: string;
  url: string;
}

export interface RidershipYear {
  year: number;
  /** Ocak → Aralık, 12 değer (yolcu). null: o ay için veri yok. Dizi null ise raporda aylık döküm yok. */
  months: (number | null)[] | null;
  /** Ayların toplamı (aylık döküm yoksa null). */
  sum: number | null;
  /** Raporda verilen yıllık toplam (verilmemişse null). */
  reportedTotal: number | null;
  /** Rakamların alındığı rapor ve sayfa. */
  source: string;
  /** Raporun kendisindeki tutarsızlıklar vb. */
  note?: string;
  /** Hattın yalnızca yılın bir kısmında işlediği yıl (değişim yüzdesi gösterilmez). */
  partial?: boolean;
}

/** Yıllık grafikte ve başlıkta gösterilen toplam: raporun verdiği toplam, yoksa ayların toplamı. */
export const yearTotal = (y: RidershipYear): number => y.reportedTotal ?? y.sum ?? 0;

/** Araçlar sekmesi: özet filo, teknik özellikler ve yıl yıl araç sayıları. */
export interface VehicleCount {
  /** Raporda geçen araç tipi / üretici (ör. ABB, ROTEM). */
  type: string;
  count: number;
}

export interface VehicleSpec {
  label: string;
  /** Kaynaklı değer; yoksa panelde "resmi kaynakta bulunamadı" yazar (kaynaksız rakam yazılmaz). */
  value?: string;
  note?: string;
  /** url yoksa (ör. bilgisayardaki basılı bülten) kaynak düz metin gösterilir. */
  source?: { label: string; url?: string };
  /** Resmi olmayan, geçici kaynak (daha iyisi bulunana kadar). */
  provisional?: boolean;
  /** Hasan'ın istediği temel alan değil, önerilen ek özellik. */
  extra?: boolean;
}

export interface FleetYear {
  year: number;
  items: VehicleCount[];
  source: string;
  note?: string;
}

export interface VehiclePhoto {
  /** 1280 px görsel. */
  url: string;
  /** Küçük önizleme (500 px; Wikimedia yalnızca standart boyutları veriyor). */
  thumb: string;
  caption: string;
  credit: string; // yazar + lisans
  sourceUrl: string;
}

export interface VehiclePhotoGroup {
  /** Filo özetindeki araç tipiyle aynı ad (renk eşlemesi için). */
  type: string;
  title: string;
  photos: VehiclePhoto[];
}

export interface OperatingLineVehicles {
  /** Araç tiplerine göre fotoğraflar (Wikimedia Commons, lisanslı). */
  photos?: VehiclePhotoGroup[];
  /** Özet kartının dayandığı yıl (en güncel rapor). */
  summaryYear: number;
  /** Özet kartının sağ üstündeki etiket; yoksa "<yıl> raporu". */
  summaryLabel?: string;
  summary: VehicleCount[];
  unit: string; // ör. 'vagon'
  summaryNote?: string;
  specs: VehicleSpec[];
  fleetByYear: FleetYear[]; // eskiden yeniye
  scopeNote: string;
  sourceLinks?: ProfileSource[];
  /** Şematik 3D model (VehicleModel3D). Ölçüler yaklaşık oranlardır, panelde rakam yazılmaz. */
  model3d?: {
    cars: number;
    carLength: number;
    width: number;
    height: number;
    doorsPerSide: number;
    pantographCars: number[];
    overhead: boolean;
    bodyColor: string;
    stripeColor: string;
    note: string;
  };
}

export interface OperatingLineProfile {
  heroImage?: {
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
    stationNote?: string;
    travelTime: string;
    travelTimeNote?: string;
    headway?: string;
    headwayNote?: string;
    source: ProfileSource;
  };
  vehicles?: OperatingLineVehicles;
  ridership?: {
    /** Verinin kapsamı / nereden geldiği. */
    scopeNote: string;
    /** Varsa kaynak dosyaların bağlantıları. */
    sourceLinks?: ProfileSource[];
    years: RidershipYear[]; // yeniden eskiye
  };
}

// Metro İstanbul, M1A ve M1B'yi yolcu istatistiklerinde tek satırda ("M1") veriyor.
// M1 rakamları Metro İstanbul'un "Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" dosyasından okundu.
const M1_RIDERSHIP: NonNullable<OperatingLineProfile['ridership']> = {
  scopeNote:
    'Metro İstanbul yolcu sayılarını M1A ve M1B için ayrı değil, M1 hattı toplamı olarak yayımlıyor. Rakamlar Metro İstanbul\'un "Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" dosyasından alınmıştır.',
  sourceLinks: [
    {
      label: 'Metro İstanbul — Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)',
      url: 'https://www.metro.istanbul/Content/assets/uploaded/YILLARA%20G%C3%96RE%20HAT%20BAZLI%20AYLIK%20YOLCU%20SAYILARI%20(SAYISAL)%20EN.pdf',
    },
    { label: 'Metro İstanbul — Yolcu İstatistikleri sayfası', url: 'https://www.metro.istanbul/yolcuhizmetleri/yolcuistatistikleri' },
  ],
  years: [
      { year: 2024, months: [11384950, 11258179, 11368103, 10726234, 11608943, 10744934, 10789194, 9505399, 9969933, 11381462, 10916875, 11050149], sum: 130704355, reportedTotal: 130704355, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2023, months: [11713482, 9671061, 11221042, 11317500, 11856982, 10954300, 10397795, 10314637, 10885536, 12628438, 11708547, 12163823], sum: 134833143, reportedTotal: 134833143, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2022, months: [9560378, 9435673, 11411368, 10594703, 11889649, 11430066, 10124491, 10640696, 11369032, 12940618, 12248488, 12433601], sum: 134078763, reportedTotal: 134078763, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2021, months: [4878475, 5278766, 7409209, 5529247, 3927121, 7509615, 8456815, 8530566, 9426612, 9561601, 10911200, 10975974], sum: 92395201, reportedTotal: 92395201, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2020, months: [12150118, 12083527, 7887978, 1441190, 1833621, 5819072, 7452001, 7611430, 7378377, 7856622, 6388907, 5229400], sum: 83132243, reportedTotal: 83132243, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2019, months: [12672664, 11858209, 13666754, 12739273, 11975235, 11491621, 11835554, 10951303, 12521786, 13503198, 13181093, 13133142], sum: 149529832, reportedTotal: 149529832, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2018, months: [13122579, 11638067, 12710629, 12777712, 13187812, 12183363, 12474724, 11518529, 12884957, 14390879, 13607130, 13561333], sum: 154057714, reportedTotal: 154057714, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2017, months: [12434819, 11811235, 13523919, 13252489, 13295440, 11755107, 10986827, 11522897, 12011361, 13888665, 13679843, 13759913], sum: 151922515, reportedTotal: 151922515, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2016, months: [12123969, 12175759, 12791931, 12961810, 13118212, 11666346, 12452499, 12202016, 11678624, 13683935, 13458473, 13208920], sum: 151522494, reportedTotal: 151522494, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2015, months: [11083179, 10441873, 11973546, 12169195, 12423002, 11610214, 11206250, 11514148, 11543734, 13200640, 12842415, 13466898], sum: 143475094, reportedTotal: 143475094, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2014, months: [8752755, 8278876, 9541687, 9526936, 9638389, 9279378, 8637462, 8930868, 9811719, 10248652, 10883742, 11901880], sum: 115432344, reportedTotal: 115432344, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2013, months: [6394469, 6017658, 6839233, 6726283, 7020201, 7185599, 7253319, 7322405, 8112214, 8477989, 8716783, 8898678], sum: 88964831, reportedTotal: 88964831, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
      { year: 2012, months: [5873959, 5689431, 6454313, 6464803, 6608138, 6638926, 6024342, 6020792, 6388861, 6812544, 6504657, 6602483], sum: 76083249, reportedTotal: 76083249, source: "Metro İstanbul, Yıllara Göre Hat Bazlı Aylık Yolcu Sayıları (Sayısal)" },
  ],
};

// M1 araçları: yıl yıl sayılar Hasan'ın "Metro İstanbul hat bazlı aylık yolcu sayıları" tablosunun
// "Araçlar" sekmesinden (faaliyet raporlarındaki "Hatlarda Kullanılan Araç(lar) Bilgileri" tabloları) alınmıştır.
// Raporlar M1A ve M1B'yi tek satırda veriyor; filo iki işletme için ortaktır.
const AR = (y: number, page: string, prefix = 'Metro İstanbul') =>
  `${prefix} ${y} Faaliyet Raporu, PDF s.${page} — Hatlarda Kullanılan Araç(lar) Bilgileri`;
const UIC_M1: ProfileSource = {
  label: 'Metro İstanbul (M. Demir) — Conversion of İstanbul M1 Metro Line from GoA1 to GoA4, UIC sunumu, 2022',
  url: 'https://uic.org/medias/4-conversion-istanbul-m1-metro-line-goa1-grade-automation-goa4-mehmet-demir-consultancy',
};
const WIKI_M1: ProfileSource = {
  label: 'Wikipedia — M1 (Istanbul Metro) [geçici kaynak]',
  url: 'https://en.wikipedia.org/wiki/M1_(Istanbul_Metro)',
};
const M1_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: 'ABB', count: 105 }],
  unit: 'vagon',
  summaryNote: 'Metro İstanbul M1A hat sayfası da araç sayısını 105 veriyor.',
  specs: [
    {
      label: 'Maksimum hız',
      value: '80 km/sa',
      note: 'Wikipedia işletme hızını 70 km/sa veriyor. İstanbul Ulaşım bülteninde hattaki gürültü ölçümleri 80 km/sa tren hızında yapılmış (Kent İçi Raylı Sistemler Bülteni, dosya 0107, PDF s.10).',
      source: WIKI_M1,
      provisional: true,
    },
    {
      label: 'Güç / besleme',
      value: '750 V DC, katener (havai hat)',
      note: 'Aksaray–Havalimanı hattının simülasyon verisi: nominal gerilim 750 VDC, katener sistemi; boş/tam yük tren ağırlığı 116/186 ton.',
      source: {
        label: 'S. Açıkbaş (İstanbul Ulaşım), M. T. Söylemez — "Raylı Toplu Taşımada Enerji Tüketim Değerine Etki Eden Bazı Parametrelerin İncelenmesi", Kent İçi Raylı Sistemler Bülteni, dosya 0307, PDF s.10',
      },
    },
    {
      label: 'Dizi formasyonu',
      value: "4'lü dizi",
      note: 'Aksaray–Havalimanı hafif metro hattı "4\'lü dizi çalışan" hat olarak geçiyor.',
      source: {
        label: 'V. Arlı (İstanbul Ulaşım) — "Kentsel Raylı Sistemlerde Malzeme Seçiminde Önemli Hususlar", Kent İçi Raylı Sistemler Bülteni, dosya 0309, PDF s.21',
      },
    },
    {
      label: 'Otomasyon seviyesi',
      value: 'GoA1 (ATP, sürücülü)',
      note: 'GoA4 (sürücüsüz) dönüşüm projesi var; sunumdaki hedef: 90 sn sefer aralığı ve peron ayırıcı kapılar.',
      source: UIC_M1,
    },
    {
      label: 'Ray açıklığı',
      value: '1.435 mm (normal hat)',
      source: WIKI_M1,
      provisional: true,
    },
    {
      label: 'Ray profili',
      value: 'S49',
      note: 'Aynı makale: Aksaray–Havalimanı hattında S49 rayı bulunuyor.',
      source: {
        label: 'V. Arlı (İstanbul Ulaşım) — Kent İçi Raylı Sistemler Bülteni, dosya 0309, PDF s.21',
      },
      extra: true,
    },
    {
      label: 'Pik saat kapasitesi',
      value: '18.000 yolcu/saat',
      note: 'Mevcut işletme, 180 sn sefer aralığıyla.',
      source: UIC_M1,
      extra: true,
    },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: 'ABB', count: 92 }], source: AR(2012, '27', 'İstanbul Ulaşım'), note: 'Hat o yıl yalnızca Aksaray–Atatürk Havalimanı.' },
    { year: 2013, items: [{ type: 'ABB', count: 98 }], source: AR(2013, '36', 'İstanbul Ulaşım'), note: 'M1B Aksaray–Kirazlı işletmesi 14 Haziran 2013\'te açıldı.' },
    { year: 2014, items: [{ type: 'ABB', count: 105 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: 'ABB', count: 105 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: 'ABB', count: 105 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: 'ABB', count: 105 }, { type: 'ROTEM', count: 6 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: 'ABB', count: 105 }, { type: 'ROTEM', count: 6 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: 'ABB', count: 105 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: 'ABB', count: 105 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: 'ABB', count: 105 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: 'ABB', count: 105 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: 'ABB', count: 105 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: 'ABB', count: 105 }], source: AR(2024, '31') },
  ],
  model3d: {
    cars: 4,
    carLength: 22,
    width: 2.65,
    height: 3.6,
    doorsPerSide: 3,
    pantographCars: [0, 1, 2, 3],
    overhead: true,
    bodyColor: '#d6dadf',
    stripeColor: '#f28c1b',
    note: "Şematik model: 4'lü dizi ve katenerden pantografla besleme kaynaklı bilgilerdir (bkz. Teknik Özellikler). Görünüm (gümüş gövde, mavi–turuncu şeritler, ön yüz, pencere ve kapı düzeni) Wikimedia Commons'taki M1 fotoğraflarından yaklaşık olarak çıkarılmıştır; ölçüler yaklaşıktır, resmi kaynak bulunduğunda güncellenecek.",
  },
  scopeNote:
    'Faaliyet raporları araçları M1A ve M1B için tek satırda (ortak filo) veriyor. 2017–2018\'de listelenen 6 ROTEM vagonu raporlarda yalnızca bu iki yıl geçiyor. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).',
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
    { label: 'Metro İstanbul — M1A hat sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M1A' },
  ],
};

const M2_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }],
  unit: 'vagon',
  summaryNote: "M2 ve M6 ortak filo (2024 raporu).",
  specs: [
    { label: "Maksimum hız" },
    { label: "Güç / besleme", value: "750 V DC, üçüncü ray", source: { label: 'Wikipedia — M2 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M2_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "8'li dizi (hafta içi), 4'lü dizi (hafta sonu)", source: { label: 'Wikipedia — M2 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M2_(Istanbul_Metro)' }, provisional: true },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M2 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M2_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "ROTEM", count: 92 }, { type: "ALSTOM", count: 32 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "ROTEM", count: 92 }, { type: "ALSTOM", count: 32 }], source: AR(2013, '36', 'İstanbul Ulaşım') },
    { year: 2014, items: [{ type: "ROTEM", count: 92 }, { type: "ALSTOM", count: 32 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "ROTEM", count: 92 }, { type: "ALSTOM", count: 32 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "ROTEM", count: 92 }, { type: "ALSTOM", count: 32 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2024, '31') },
  ],
  scopeNote: "2017'den itibaren raporlar M2 ve M6 için ortak filo veriyor; sayılar iki hattın toplamıdır. Raporlar 2017'den itibaren iki ayrı ROTEM satırı veriyor (92 ve 68); grafikte ayrı gösterildi. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M6_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }],
  unit: 'vagon',
  summaryNote: "M2 ve M6 ortak filo (2024 raporu).",
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", source: { label: 'Wikipedia — M6 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M6_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "750 V DC, üçüncü ray", source: { label: 'Wikipedia — M6 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M6_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "4'lü dizi", note: "Wikipedia: hatta genellikle iki adet 4'lü Alstom treni çalışıyor.", source: { label: 'Wikipedia — M6 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M6_(Istanbul_Metro)' }, provisional: true },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M6 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M6_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2017, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ROTEM", count: 92 }, { type: "ROTEM (2. satır)", count: 68 }, { type: "ALSTOM", count: 32 }], source: AR(2024, '31') },
  ],
  scopeNote: "2017'den itibaren raporlar M2 ve M6 için ortak filo veriyor; sayılar iki hattın toplamıdır. 2015–2016 raporlarında M6 satırı boş. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M3_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ALSTOM", count: 80 }],
  unit: 'vagon',
  summaryNote: "M3 ve M9 ortak filo (2024 raporu).",
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", note: "Wikipedia bunu işletme hızı olarak veriyor.", source: { label: 'Wikipedia — M3 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M3_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "1.500 V DC, katener (havai hat)", source: { label: 'Wikipedia — M3 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M3_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "4'lü dizi", note: "Pik saatlerde 4'lü dizilerle çift işletme yapılıyor.", source: { label: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.92 — M3 Hattı Sefer Optimizasyonu" } },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M3 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M3_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2013, items: [{ type: "ALSTOM", count: 80 }], source: AR(2013, '36', 'İstanbul Ulaşım') },
    { year: 2014, items: [{ type: "ALSTOM", count: 80 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "ALSTOM", count: 80 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "ALSTOM", count: 80 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "ALSTOM", count: 80 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "ALSTOM", count: 80 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "ALSTOM", count: 80 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "ALSTOM", count: 80 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "ALSTOM", count: 80 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "ALSTOM", count: 80 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ALSTOM", count: 80 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ALSTOM", count: 80 }], source: AR(2024, '31') },
  ],
  scopeNote: "Hat 2013'te açıldı. 2021'den itibaren raporlar M3 ve M9 için ortak filo veriyor; sayılar iki hattın toplamıdır. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M9_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ALSTOM", count: 80 }],
  unit: 'vagon',
  summaryNote: "M3 ve M9 ortak filo (2024 raporu).",
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", note: "Wikipedia bunu işletme hızı olarak veriyor.", source: { label: 'Wikipedia — M9 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M9_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "1.500 V DC, katener (havai hat)", source: { label: 'Wikipedia — M9 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M9_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu" },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M9 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M9_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2021, items: [{ type: "ALSTOM", count: 80 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "ALSTOM", count: 80 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ALSTOM", count: 80 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ALSTOM", count: 80 }], source: AR(2024, '31') },
  ],
  scopeNote: "2021'den itibaren raporlar M3 ve M9 için ortak filo veriyor; sayılar iki hattın toplamıdır. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M4_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "CAF", count: 144 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", source: { label: 'Wikipedia — M4 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M4_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "1.500 V DC, katener (havai hat)", source: { label: 'Wikipedia — M4 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M4_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "4'lü dizi", source: { label: 'Wikipedia — M4 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M4_(Istanbul_Metro)' }, provisional: true },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M4 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M4_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "CAF", count: 144 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "CAF", count: 144 }], source: AR(2013, '36', 'İstanbul Ulaşım'), note: "Raporda araç satırında 36, hat toplamında 144 yazıyor; tablonun genel toplamı 144 ile tuttuğu için 144 alındı." },
    { year: 2014, items: [{ type: "CAF", count: 144 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "CAF", count: 144 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "CAF", count: 144 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "CAF", count: 144 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "CAF", count: 144 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "CAF", count: 144 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "CAF", count: 144 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "CAF", count: 144 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "CAF", count: 144 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "CAF", count: 144 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "CAF", count: 144 }], source: AR(2024, '31') },
  ],
  scopeNote: "Faaliyet raporlarındaki \"Hatlarda Kullanılan Araç(lar) Bilgileri\" tablolarından. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M5_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "MITSUBISHI", count: 150 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "90 km/sa", note: "Wikipedia bunu işletme hızı olarak veriyor.", source: { label: 'Wikipedia — M5 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M5_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "750 V DC, katener (havai hat)", source: { label: 'Wikipedia — M5 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M5_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "6'lı dizi", source: { label: 'Wikipedia — M5 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M5_(Istanbul_Metro)' }, provisional: true },
    { label: "Otomasyon seviyesi", value: "Sürücüsüz", note: "Rapor M5'i Türkiye'nin ilk sürücüsüz metrosu olarak tanıtıyor.", source: { label: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.6" } },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M5 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M5_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2017, items: [{ type: "MITSUBISHI", count: 126 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "MITSUBISHI", count: 126 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "MITSUBISHI", count: 126 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "MITSUBISHI", count: 126 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "MITSUBISHI", count: 126 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "MITSUBISHI", count: 150 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "MITSUBISHI", count: 150 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "MITSUBISHI", count: 150 }], source: AR(2024, '31') },
  ],
  scopeNote: "Hat 2017 sonunda açıldı. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M7_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ROTEM", count: 80 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", note: "Wikipedia bunu işletme hızı olarak veriyor.", source: { label: 'Wikipedia — M7 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M7_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "1.500 V DC, katener (havai hat)", source: { label: 'Wikipedia — M7 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M7_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "4'lü dizi", note: "Rapor Kabataş uzatmasını da kapsayan hat için 4'lü dizili tren setlerinden söz ediyor.", source: { label: "İBB 2025 Faaliyet Raporu, PDF s.136 — Kabataş–Mecidiyeköy–Mahmutbey Metro Hattı" } },
    { label: "Otomasyon seviyesi", value: "GoA4 (UTO, refakatsiz)", note: "Avrupa Yakası'nın ilk tam otomatik sürücüsüz metro hattı; ilk kez tam boy peron ayırıcı kapı kullanıldı.", source: { label: "İBB 2025 Faaliyet Raporu, PDF s.136 — Kabataş–Mecidiyeköy–Mahmutbey Metro Hattı" } },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M7 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M7_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2020, items: [{ type: "ROTEM", count: 80 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "ROTEM", count: 80 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "ROTEM", count: 80 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ROTEM", count: 80 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ROTEM", count: 80 }], source: AR(2024, '31') },
  ],
  scopeNote: "Hat 2020'de açıldı. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const M8_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "ROTEM", count: 40 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "80 km/sa", note: "Wikipedia bunu işletme hızı olarak veriyor.", source: { label: 'Wikipedia — M8 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M8_(Istanbul_Metro)' }, provisional: true },
    { label: "Güç / besleme", value: "1.500 V DC, katener (havai hat)", source: { label: 'Wikipedia — M8 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M8_(Istanbul_Metro)' }, provisional: true },
    { label: "Dizi formasyonu", value: "4'lü dizi", source: { label: 'Wikipedia — M8 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M8_(Istanbul_Metro)' }, provisional: true },
    { label: "Otomasyon seviyesi", value: "Sürücüsüz", note: "Rapor M8'i Anadolu Yakası'nın ikinci sürücüsüz metrosu olarak tanıtıyor.", source: { label: "İBB 2025 Faaliyet Raporu, PDF s.143" } },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — M8 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M8_(Istanbul_Metro)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2022, items: [{ type: "ROTEM", count: 40 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "ROTEM", count: 40 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "ROTEM", count: 40 }], source: AR(2024, '31') },
  ],
  scopeNote: "Raporlarda 2022'den itibaren yer alıyor (hat 6 Ocak 2023'te açıldı). 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const T1_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "70 km/sa", source: { label: 'Wikipedia — T1 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T1_(Istanbul_Tram)' }, provisional: true },
    { label: "Güç / besleme", value: "750 V DC, havai hat", source: { label: 'Wikipedia — Istanbul Tram [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Istanbul_Tram' }, provisional: true },
    { label: "Dizi formasyonu", value: "Genellikle iki araç birleşik", source: { label: 'Wikipedia — T1 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T1_(Istanbul_Tram)' }, provisional: true },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — T1 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T1_(Istanbul_Tram)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2013, '36', 'İstanbul Ulaşım') },
    { year: 2014, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "BOMBARDIER", count: 55 }, { type: "ALSTOM", count: 37 }], source: AR(2024, '31') },
  ],
  scopeNote: "Faaliyet raporlarındaki \"Hatlarda Kullanılan Araç(lar) Bilgileri\" tablolarından. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const T3_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "GOTHA", count: 6 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız" },
    { label: "Güç / besleme" },
    { label: "Dizi formasyonu" },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.000 mm (metre hat)", source: { label: 'Wikipedia — T3 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T3_(Istanbul_Tram)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "GOTHA", count: 6 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "GOTHA", count: 6 }], source: AR(2013, '36', 'İstanbul Ulaşım'), note: "Raporda 37 yazıyor (baskı hatası); diğer yıllar ve tablonun genel toplamı 6 ile tutuyor." },
    { year: 2014, items: [{ type: "GOTHA", count: 6 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "GOTHA", count: 6 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "GOTHA", count: 6 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "GOTHA", count: 6 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "GOTHA", count: 6 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "GOTHA", count: 6 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "GOTHA", count: 6 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "GOTHA", count: 6 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "GOTHA", count: 6 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "GOTHA", count: 6 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "GOTHA", count: 6 }], source: AR(2024, '31') },
  ],
  scopeNote: "Faaliyet raporlarındaki \"Hatlarda Kullanılan Araç(lar) Bilgileri\" tablolarından. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const T4_VEHICLES: OperatingLineVehicles = {
  photos: [
    {
      type: 'ROTEM',
      title: 'Hyundai Rotem',
      photos: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/T4_Topkap%C4%B1_station%2C_%C4%B0stanbul_Turkey_2023.jpg/1280px-T4_Topkap%C4%B1_station%2C_%C4%B0stanbul_Turkey_2023.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/T4_Topkap%C4%B1_station%2C_%C4%B0stanbul_Turkey_2023.jpg/500px-T4_Topkap%C4%B1_station%2C_%C4%B0stanbul_Turkey_2023.jpg',
        caption: 'Hyundai Rotem LRV34, 329 numaralı araç — Topkapı (Eylül 2023)',
        credit: 'Zach1055 · CC BY-SA 4.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:T4_Topkap%C4%B1_station%2C_%C4%B0stanbul_Turkey_2023.jpg',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Hyundai_Rotem_LRV34_%40_Rami%2C_Istanbul_Turkey_2024.jpg/1280px-Hyundai_Rotem_LRV34_%40_Rami%2C_Istanbul_Turkey_2024.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Hyundai_Rotem_LRV34_%40_Rami%2C_Istanbul_Turkey_2024.jpg/500px-Hyundai_Rotem_LRV34_%40_Rami%2C_Istanbul_Turkey_2024.jpg',
        caption: 'Hyundai Rotem LRV34 dizisi Rami istasyonuna giriyor (Mayıs 2024)',
        credit: 'Zach1055 · CC BY-SA 4.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hyundai_Rotem_LRV34_%40_Rami%2C_Istanbul_Turkey_2024.jpg',
      },
      ],
    },
    {
      type: 'KTA',
      title: 'Düwag KTA',
      photos: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Istanbul_T4_-_D%C3%BCwag_KTA_Tram.jpg/1280px-Istanbul_T4_-_D%C3%BCwag_KTA_Tram.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Istanbul_T4_-_D%C3%BCwag_KTA_Tram.jpg/500px-Istanbul_T4_-_D%C3%BCwag_KTA_Tram.jpg',
        caption: 'Düwag KTA, 238 numaralı araç — Topkapı (Nisan 2014)',
        credit: 'flickr.com/photos/52086447@N00 · CC BY-SA 2.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Istanbul_T4_-_D%C3%BCwag_KTA_Tram.jpg',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/D%C3%BCwag_KTA_%40_Topkap%C4%B1_T4%2C_%C4%B0stanbul_Turkey_2024.jpg/1280px-D%C3%BCwag_KTA_%40_Topkap%C4%B1_T4%2C_%C4%B0stanbul_Turkey_2024.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/D%C3%BCwag_KTA_%40_Topkap%C4%B1_T4%2C_%C4%B0stanbul_Turkey_2024.jpg/500px-D%C3%BCwag_KTA_%40_Topkap%C4%B1_T4%2C_%C4%B0stanbul_Turkey_2024.jpg',
        caption: 'Düwag KTA, 227 numaralı araç — Topkapı (Mayıs 2024)',
        credit: 'Zach1055 · CC BY-SA 4.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:D%C3%BCwag_KTA_%40_Topkap%C4%B1_T4%2C_%C4%B0stanbul_Turkey_2024.jpg',
      },
      ],
    },
    {
      type: 'İSTANBUL',
      title: 'İstanbul (yerli tramvay, RTE 2014)',
      photos: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/RTE_2014_%28Yerli_Tramvay%29_%40_Rami_T4%2C_Istanbul_Turkey_2024.jpg/1280px-RTE_2014_%28Yerli_Tramvay%29_%40_Rami_T4%2C_Istanbul_Turkey_2024.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/RTE_2014_%28Yerli_Tramvay%29_%40_Rami_T4%2C_Istanbul_Turkey_2024.jpg/500px-RTE_2014_%28Yerli_Tramvay%29_%40_Rami_T4%2C_Istanbul_Turkey_2024.jpg',
        caption: 'RTE 2014 yerli tramvay dizisi Rami istasyonuna giriyor (Mayıs 2024)',
        credit: 'Zach1055 · CC BY-SA 4.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:RTE_2014_%28Yerli_Tramvay%29_%40_Rami_T4%2C_Istanbul_Turkey_2024.jpg',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/T4_%C4%B0stanbul_Tram.jpg/1280px-T4_%C4%B0stanbul_Tram.jpg',
        thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/T4_%C4%B0stanbul_Tram.jpg/500px-T4_%C4%B0stanbul_Tram.jpg',
        caption: '"İstanbul" markalı yerli tramvay — Kiptaş Venezia (Ekim 2021)',
        credit: 'Krnzysf · CC BY-SA 4.0 · Wikimedia Commons',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:T4_%C4%B0stanbul_Tram.jpg',
      },
      ],
    },
  ],
  summaryYear: 2024,
  summary: [{ type: "ROTEM", count: 34 }, { type: "KTA", count: 30 }, { type: "İSTANBUL", count: 18 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız" },
    { label: "Güç / besleme", value: "750 V DC, havai hat", source: { label: 'Wikipedia — Istanbul Tram [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Istanbul_Tram' }, provisional: true },
    { label: "Dizi formasyonu" },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — Istanbul Tram [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Istanbul_Tram' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 34 }, { type: "ABB", count: 13 }, { type: "RTE", count: 3 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 34 }, { type: "ABB", count: 7 }, { type: "RTE", count: 3 }], source: AR(2013, '36', 'İstanbul Ulaşım') },
    { year: 2014, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 34 }, { type: "RTE", count: 3 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 34 }, { type: "RTE", count: 21 }], source: AR(2015, '53', 'İstanbul Ulaşım'), note: "Raporda RTE (2000-2009-2014) 21 araç; satırlar toplamı 87, hat toplamı 84 yazıyor." },
    { year: 2016, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2016, '37'), note: "Raporda 'ITA' olarak geçiyor (İstanbul Ulaşım'ın yerli tramvay aracı)." },
    { year: 2017, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 28 }, { type: "İSTANBUL", count: 18 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "KTA", count: 32 }, { type: "ROTEM", count: 28 }, { type: "İSTANBUL", count: 18 }, { type: "RTE", count: 3 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "KTA", count: 31 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "KTA", count: 30 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "KTA", count: 30 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "KTA", count: 30 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "KTA", count: 30 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "KTA", count: 30 }, { type: "ROTEM", count: 34 }, { type: "İSTANBUL", count: 18 }], source: AR(2024, '31') },
  ],
  scopeNote: "Raporlarda araç tipi adları yıllara göre değişiyor: 2016'da 'ITA', sonraki yıllarda 'İSTANBUL' olarak geçen yerli tramvay aynı satır kabul edildi. RTE, İstanbul Ulaşım'ın yerli tramvay prototipleri. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const T5_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "DURMAZLAR", count: 30 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız", value: "20–45 km/sa (işletme)", source: { label: 'Wikipedia — T5 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T5_(Istanbul_Tram)' }, provisional: true },
    { label: "Güç / besleme", value: "Zeminden besleme (Alstom APS, raylar arasında üçüncü ray)", source: { label: 'Wikipedia — T5 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T5_(Istanbul_Tram)' }, provisional: true },
    { label: "Dizi formasyonu" },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — T5 (Istanbul Tram) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/T5_(Istanbul_Tram)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2021, items: [{ type: "DURMAZLAR", count: 10 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "DURMAZLAR", count: 30 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "DURMAZLAR", count: 30 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "DURMAZLAR", count: 30 }], source: AR(2024, '31') },
  ],
  scopeNote: "Raporlarda 2021'den itibaren yer alıyor. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const F1_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "GARAVENTA", count: 4 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız" },
    { label: "Güç / besleme" },
    { label: "Dizi formasyonu", value: "2 araç (toplam 4 vagon)", source: { label: 'Wikipedia — Kabataş–Taksim funicular [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Kabataş–Taksim_funicular' }, provisional: true },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — Kabataş–Taksim funicular [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Kabataş–Taksim_funicular' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2012, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2012, '27', 'İstanbul Ulaşım') },
    { year: 2013, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2013, '36', 'İstanbul Ulaşım') },
    { year: 2014, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2014, '45', 'İstanbul Ulaşım') },
    { year: 2015, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2015, '53', 'İstanbul Ulaşım') },
    { year: 2016, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2016, '37') },
    { year: 2017, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2017, '35') },
    { year: 2018, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2018, '39') },
    { year: 2019, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2019, '22') },
    { year: 2020, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2020, '48') },
    { year: 2021, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2021, '31') },
    { year: 2022, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "GARAVENTA", count: 4 }], source: AR(2024, '31') },
  ],
  scopeNote: "Faaliyet raporlarındaki \"Hatlarda Kullanılan Araç(lar) Bilgileri\" tablolarından. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const F4_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2024,
  summary: [{ type: "GARAVENTA", count: 2 }],
  unit: 'vagon',
  specs: [
    { label: "Maksimum hız" },
    { label: "Güç / besleme" },
    { label: "Dizi formasyonu" },
    { label: "Otomasyon seviyesi" },
    { label: "Ray açıklığı", value: "1.435 mm (normal hat)", source: { label: 'Wikipedia — F4 (Istanbul funicular) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/F4_(Istanbul_funicular)' }, provisional: true },
  ],
  fleetByYear: [
    { year: 2022, items: [{ type: "GARAVENTA", count: 2 }], source: AR(2022, '33') },
    { year: 2023, items: [{ type: "GARAVENTA", count: 2 }], source: AR(2023, '32') },
    { year: 2024, items: [{ type: "GARAVENTA", count: 2 }], source: AR(2024, '31') },
  ],
  scopeNote: "Raporlarda 2022'den itibaren yer alıyor. 2025 için hat bazlı araç tablosu yok (İBB 2025 Faaliyet Raporu).",
  sourceLinks: [
    { label: 'Metro İstanbul — Faaliyet Raporları', url: 'https://www.metro.istanbul/icerik/faaliyet_raporlari' },
  ],
};

const B1_RIDERSHIP: NonNullable<OperatingLineProfile['ridership']> = {
  scopeNote:
    'Marmaray yolcu sayıları TCDD Taşımacılık faaliyet raporlarından alınmıştır. Raporlar aylık döküm vermiyor, yalnızca yıllık toplam var. 2013–2021 değerleri 2025 raporundaki grafikten (milyon, iki ondalık) okunmuştur.',
  sourceLinks: [
    { label: 'TCDD Taşımacılık — 2025 Faaliyet Raporu', url: 'https://adminapi.tcddtasimacilik.gov.tr/files/pdfs/Faaliyet%20Raporu%202025.pdf' },
    { label: 'TCDD Taşımacılık — 2024 Faaliyet Raporu', url: 'https://adminapi.tcddtasimacilik.gov.tr/files/pdfs/2024%20Faaliyet%20Raporu.pdf' },
    { label: 'TCDD Taşımacılık — 2023 Faaliyet Raporu', url: 'https://adminapi.tcddtasimacilik.gov.tr/files/pdfs/TCDD-Tasimacilik-2023-Faaliyet-Raporu.pdf' },
  ],
  years: [
      { year: 2025, months: null, sum: null, reportedTotal: 221489874, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, PDF s.38", note: "Raporun Tablo 15'inde (s.33) 221.491 bin olarak geçiyor; metindeki sayı alındı." },
      { year: 2024, months: null, sum: null, reportedTotal: 220186948, source: "TCDD Taşımacılık 2024 Faaliyet Raporu, PDF s.39" },
      { year: 2023, months: null, sum: null, reportedTotal: 207811366, source: "TCDD Taşımacılık 2023 Faaliyet Raporu, PDF s.50" },
      { year: 2022, months: null, sum: null, reportedTotal: 190754000, source: "TCDD Taşımacılık 2023 Faaliyet Raporu, Tablo 15 (PDF s.44)", note: "Raporda bin yolcu olarak (190.754 bin) verilmiş." },
      { year: 2021, months: null, sum: null, reportedTotal: 115320000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (115,32 milyon)." },
      { year: 2020, months: null, sum: null, reportedTotal: 85180000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Covid-19 salgını yılı. Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (85,18 milyon)." },
      { year: 2019, months: null, sum: null, reportedTotal: 124270000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Gebze–Halkalı hattının tamamı 12 Mart 2019'da açıldı. Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (124,27 milyon)." },
      { year: 2018, months: null, sum: null, reportedTotal: 67800000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (67,80 milyon)." },
      { year: 2017, months: null, sum: null, reportedTotal: 63060000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (63,06 milyon)." },
      { year: 2016, months: null, sum: null, reportedTotal: 62610000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (62,61 milyon)." },
      { year: 2015, months: null, sum: null, reportedTotal: 60960000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (60,96 milyon)." },
      { year: 2014, months: null, sum: null, reportedTotal: 43650000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (43,65 milyon)." },
      { year: 2013, months: null, sum: null, reportedTotal: 3690000, source: "TCDD Taşımacılık 2025 Faaliyet Raporu, Şekil 3 (Marmaray yolcu sayıları, PDF s.39)", note: "Hat 29 Ekim 2013'te açıldı; yalnızca yılın son iki ayı. Raporun grafiğinde milyon olarak, iki ondalıkla verilmiş (3,69 milyon).", partial: true },
  ],
};

const UAB_M11_OPENING: ProfileSource = {
  label: 'UAB — Halkalı-Arnavutköy Hattı 31 Temmuz\'a Kadar Ücretsiz! (19 Haziran 2026)',
  url: 'https://www.uab.gov.tr/haberler/halkali-arnavutkoey-hatti-31-temmuz-a-kadar-uecretsiz/',
};
const TCDD25_MARMARAY = { label: 'TCDD Taşımacılık 2025 Faaliyet Raporu, PDF s.38', url: 'https://adminapi.tcddtasimacilik.gov.tr/files/pdfs/Faaliyet%20Raporu%202025.pdf' };
const WIKI_B1: ProfileSource = { label: 'Wikipedia — Marmaray [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/Marmaray' };
const WIKI_M11: ProfileSource = { label: 'Wikipedia — M11 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M11_(Istanbul_Metro)' };

const UAB_MARMARAY_2023: ProfileSource = {
  label: 'UAB — Marmaray Avrupa Kıtası Nüfusundan Daha Fazla Yolcu Taşıdı (25 Temmuz 2023)',
  url: 'https://www.uab.gov.tr/haberler/marmaray-avrupa-kitasi-nuefusundan-daha-fazla-yolcu-tasidi/',
};

const B1_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2023,
  summaryLabel: 'UAB, Temmuz 2023',
  summary: [
    { type: "E32000 — 10 vagonlu set (34 adet)", count: 340 },
    { type: "E32000 — 5 vagonlu set (20 adet)", count: 100 },
  ],
  unit: 'vagon',
  summaryNote: 'UAB: toplam 54 tren setinde 440 vagonluk araç filosu.',
  specs: [
    { label: 'Maksimum hız', value: '100 km/sa', note: 'Wikipedia ticari hızı 45 km/sa olarak veriyor.', source: WIKI_B1, provisional: true },
    { label: 'Güç / besleme', value: '25 kV, 50 Hz AC, katener (havai hat)', source: WIKI_B1, provisional: true },
    { label: 'Dizi formasyonu', value: "10'lu ve 5'li diziler", note: "Filo 34 adet 10 vagonlu ve 20 adet 5 vagonlu setten oluşuyor. TCDD 2025 raporu: 16.12.2015'ten itibaren 10 vagonlu işletmeye ve 10 dakikalık sefer aralığına geçildi.", source: UAB_MARMARAY_2023 },
    { label: 'Otomasyon seviyesi' },
    { label: 'Ray açıklığı', value: '1.435 mm (normal hat)', source: WIKI_B1, provisional: true },
    { label: 'Araç tipi', value: 'TCDD E32000 (Hyundai Rotem)', source: WIKI_B1, provisional: true, extra: true },
    { label: 'Günlük sefer', value: '287 sefer', note: 'Günlük yolcu kapasitesi 877.072.', source: UAB_MARMARAY_2023, extra: true },
  ],
  fleetByYear: [],
  scopeNote: 'Filo özeti UAB\'ın Temmuz 2023 açıklamasından alınmıştır. TCDD Taşımacılık faaliyet raporları Marmaray için yıllara göre araç sayısı vermediği için yıllık araç grafiği yok.',
  sourceLinks: [UAB_MARMARAY_2023, TCDD25_MARMARAY],
};

const M11_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2025,
  summary: [],
  unit: 'vagon',
  specs: [
    { label: 'Maksimum hız', value: '120 km/sa', note: 'Açılış konuşmasında trenin 120 km/sa hıza ulaştığı söyleniyor; Wikipedia da işletme hızını 120 km/sa veriyor.', source: UAB_M11_OPENING },
    { label: 'Güç / besleme', value: '1.500 V DC, katener (havai hat)', source: WIKI_M11, provisional: true },
    { label: 'Dizi formasyonu' },
    { label: 'Otomasyon seviyesi', value: 'Sürücüsüz', note: 'Wikipedia: hat 3 Ocak 2024\'te tam otomatik ve sürücüsüz işletmeye geçti.', source: WIKI_M11, provisional: true },
    { label: 'Ray açıklığı', value: '1.435 mm (normal hat)', source: WIKI_M11, provisional: true },
    { label: 'Sinyalizasyon', value: 'ASELSAN ve TÜBİTAK', note: 'Açılış konuşmasında sinyalizasyon sistemini ASELSAN ve TÜBİTAK\'ın geliştirdiği belirtiliyor.', source: UAB_M11_OPENING, extra: true },
    { label: 'Araç tipi', value: 'CRRC Zhuzhou', note: 'Wikipedia hat için 176 metro aracı tedarik edildiğini yazıyor; resmi raporlarda hat bazlı araç sayısı yok.', source: WIKI_M11, provisional: true, extra: true },
  ],
  fleetByYear: [],
  scopeNote: 'TCDD Taşımacılık faaliyet raporları M11 için araç sayısı vermiyor; yıllara göre araç grafiği bu yüzden yok.',
  sourceLinks: [UAB_M11_OPENING],
};

// M12 (açılış 19 Aralık 2026): faaliyet raporlarında henüz yok; metro.istanbul hat sayfası eklenince resmi kaynakla değiştirilecek.
const M12_VEHICLES: OperatingLineVehicles = {
  summaryYear: 2026,
  summaryLabel: 'Aralık 2026',
  summary: [{ type: 'ROTEM', count: 40 }],
  unit: 'vagon',
  summaryNote: "10 dizi. Hyundai Eurotem'in Sakarya fabrikasında üretildi.",
  specs: [
    { label: 'Maksimum hız' },
    { label: 'Güç / besleme', value: '1.500 V DC, katener (havai hat)', source: { label: 'Wikipedia — M12 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M12_(Istanbul_Metro)' }, provisional: true },
    { label: 'Dizi formasyonu', value: "4'lü dizi", source: { label: 'Milli Gazete (İBB açıklaması)', url: "https://www.milligazete.com.tr/m12-umraniye-atasehir-goztepe-metro-duraklari-m12-metro-duraklari-hangileri" } },
    { label: 'Otomasyon seviyesi', value: 'Sürücüsüz', source: { label: 'Milli Gazete (İBB açıklaması)', url: "https://www.milligazete.com.tr/m12-umraniye-atasehir-goztepe-metro-duraklari-m12-metro-duraklari-hangileri" } },
    { label: 'Ray açıklığı', value: '1.435 mm (normal hat)', source: { label: 'Wikipedia — M12 (Istanbul Metro) [geçici kaynak]', url: 'https://en.wikipedia.org/wiki/M12_(Istanbul_Metro)' }, provisional: true },
    { label: 'Kapasite', value: 'Saatte tek yönde 44 bin yolcu', source: { label: 'Milli Gazete (İBB açıklaması)', url: "https://www.milligazete.com.tr/m12-umraniye-atasehir-goztepe-metro-duraklari-m12-metro-duraklari-hangileri" }, extra: true },
    { label: 'Sefer aralığı (planlanan)', value: 'Pik saatte 5 dk', note: 'Açılış öncesi haber; işletmedeki sefer sıklığı henüz açıklanmadı.', source: { label: 'Nefes', url: 'https://www.nefes.com.tr/istanbula-144-yeni-metro-araci-3311' }, provisional: true, extra: true },
  ],
  fleetByYear: [],
  scopeNote: "Hat 19 Aralık 2026'da açıldığı için faaliyet raporlarında henüz araç ve yolcu verisi yok.",
  sourceLinks: [
    { label: 'Milli Gazete (İBB açıklaması)', url: "https://www.milligazete.com.tr/m12-umraniye-atasehir-goztepe-metro-duraklari-m12-metro-duraklari-hangileri" },
    { label: 'Pelin Alpkökin (X) — 40 aracın üretimi', url: 'https://x.com/alpkokin_pelin/status/1979389034884374836' },
  ],
};

export const OPERATING_LINE_PROFILES: Record<string, OperatingLineProfile> = {
  B1: {
    heroImage: {
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Rolling_stock_of_Marmaray.jpg/1280px-Rolling_stock_of_Marmaray.jpg',
      caption: 'Marmaray treni (2024)',
      credit: 'Painjet · CC BY-SA 4.0 · Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rolling_stock_of_Marmaray.jpg',
    },
    overview: {
      serviceStart: '2013-10-29',
      serviceStartLabel: '29 Ekim 2013 (Ayrılık Çeşmesi–Kazlıçeşme); tamamı 12 Mart 2019',
      lengthKm: 76.6,
      lengthNote: 'Gebze–Halkalı',
      stationCount: 43,
      travelTime: '108 dk',
      travelTimeNote: 'Gebze–Halkalı, tek yönde',
      source: UAB_MARMARAY_2023,
    },
    vehicles: B1_VEHICLES,
    ridership: B1_RIDERSHIP,
  },
  M11: {
    heroImage: {
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/M11_2024.jpg/1280px-M11_2024.jpg',
      caption: 'M11 treni (2024)',
      credit: 'Kayra · CC BY 4.0 · Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:M11_2024.jpg',
    },
    overview: {
      serviceStart: '2023-01-22',
      serviceStartLabel: '22 Ocak 2023 (Kağıthane–İstanbul Havalimanı); Halkalı\'ya kadar 19 Haziran 2026',
      lengthKm: 69,
      lengthNote: 'Gayrettepe–İstanbul Havalimanı (37,5 km) ve Halkalı–İstanbul Havalimanı (31,5 km)',
      stationCount: 16,
      travelTime: '57 dk',
      travelTimeNote: 'Halkalı–Gayrettepe, tek yönde',
      source: UAB_M11_OPENING,
    },
    vehicles: M11_VEHICLES,
  },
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
      travelTime: '35 dk',
      travelTimeNote: 'tek yönde',
      headway: '6 dk',
      headwayNote: 'pik saatte',
      source: { label: 'Metro İstanbul — M1A hat sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M1A' },
    },
    vehicles: M1_VEHICLES,
    ridership: M1_RIDERSHIP,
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
      travelTime: '25 dk',
      travelTimeNote: 'tek yönde',
      headway: '4 dk',
      headwayNote: 'pik saatte',
      source: { label: 'Metro İstanbul — M1B hat sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M1B' },
    },
    vehicles: M1_VEHICLES,
    ridership: M1_RIDERSHIP,
  },
  M2: {
    vehicles: M2_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/GoldenHornMetroBridge_02.JPG/1280px-GoldenHornMetroBridge_02.JPG", caption: "Haliç Metro Köprüsü üzerindeki Haliç istasyonu (2014)", credit: "CeeGee · CC BY-SA 3.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:GoldenHornMetroBridge_02.JPG" },
    overview: { serviceStart: "2000-09-16", serviceStartLabel: "16 Eylül 2000 (1. etap Taksim–Levent)", lengthKm: 23.49, stationCount: 16, travelTime: "32 dk", travelTimeNote: "tek yönde", headway: "3 dk 55 sn", headwayNote: "Yenikapı–Hacıosman arası", source: { label: "Metro İstanbul — M2 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M2" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [14374442, 13964497, 14630197, 13219514, 15289308, 11508334, 11790526, 11285856, 12412329, 15313100, 14325144, 14325144], sum: 162438391, reportedTotal: 163149116, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35", note: "Raporda Kasım ve Aralık aynı sayıyla (14.325.144) basılmış. Aylar toplamı (162.438.391) raporun verdiği yıllık toplamdan (163.149.116) 710.725 eksik; fark raporun kendisinde." },
        { year: 2023, months: [14069257, 10925776, 13093230, 12313061, 13252951, 12040550, 11574950, 11749430, 12977253, 16127961, 15154802, 15711334], sum: 158990555, reportedTotal: 158990555, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [10516123, 10842686, 13581606, 12905537, 13577734, 13578320, 10772821, 12042294, 13676283, 16191651, 15089751, 15527518], sum: 158302324, reportedTotal: 158302324, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [4283353, 4709625, 6910277, 4825054, 3271264, 7182204, 7578449, 8304300, 9819379, 10866680, 12767272, 13153933], sum: 93671790, reportedTotal: 93671790, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [14374039, 13918491, 7975273, 847118, 1112014, 4094515, 5381247, 5734316, 6152757, 6875580, 5737649, 4509206], sum: 76712205, reportedTotal: 76712205, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [12667990, 12335048, 14096273, 14116730, 13327726, 11038438, 12398542, 10798421, 13405833, 15734674, 15343155, 15758262], sum: 161021092, reportedTotal: 161021092, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [12687054, 12066859, 13950704, 13582841, 12998158, 10626081, 11018807, 9497183, 11833090, 14205655, 14014697, 14223951], sum: 150705080, reportedTotal: 150705080, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [11185026, 11252191, 13050696, 12305065, 12319284, 10070986, 9710609, 9900782, 10766820, 13679714, 13717911, 13880405], sum: 141839489, reportedTotal: 141839489, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [11761218, 12227432, 12231836, 11930024, 11924765, 10389993, 9066910, 9938439, 9319080, 12735493, 12767849, 13103627], sum: 137396666, reportedTotal: 137396666, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [10945977, 10703754, 12095792, 12071750, 11721762, 10746171, 9426750, 9688175, 9945690, 12512577, 12658295, 14045178], sum: 136561871, reportedTotal: 136561871, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
        { year: 2014, months: [8231501, 8079648, 9399625, 9724623, 9313995, 8755615, 7622726, 7905901, 9693814, 10081976, 11250282, 12577015], sum: 112636721, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 89822035, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [6886040, 6851476, 7682243, 7163459, 7370352, 6977610, 6266149, 5670712, 6509560, 7070439, 7861433, 8034494], sum: 84343967, reportedTotal: 84344576, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.38", note: "Aylar toplamı (84.343.967) raporun verdiği yıllık toplamdan (84.344.576) 609 eksik; fark raporun kendisinde." },
      ],
    },
  },
  M3: {
    vehicles: M3_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/M3-Kayasehir-Peron.jpg/1280px-M3-Kayasehir-Peron.jpg", caption: "Kayaşehir Merkez istasyonunda M3 treni (2023)", credit: "Krnzysf · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M3-Kayasehir-Peron.jpg" },
    overview: { serviceStart: "2013-06-14", serviceStartLabel: "14 Haziran 2013 (1. etap Kirazlı–Başakşehir Metrokent)", lengthKm: 26.7, stationCount: 20, travelTime: "44 dk", travelTimeNote: "tek yönde", headway: "7 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M3 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M3" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [2853939, 2851618, 3849003, 4040126, 4689347, 4560570, 4873003, 4009755, 4332094, 5009727, 4775791, 4993695], sum: 50838668, reportedTotal: 50808668, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35", note: "Aylar toplamı (50.838.668) raporun verdiği yıllık toplamdan (50.808.668) 30.000 fazla; fark raporun kendisinde." },
        { year: 2023, months: [1818027, 1596899, 1952420, 1928741, 2384365, 2019414, 1986492, 2016801, 2611331, 2948082, 2879014, 2972170], sum: 27113756, reportedTotal: 27113756, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [1548649, 1479580, 1731605, 1609482, 1665202, 1660705, 1442864, 1668882, 1779769, 1904012, 1862507, 1931720], sum: 20284977, reportedTotal: 20284977, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [1327764, 1442069, 1827432, 1279304, 678106, 1097854, 1061883, 1156997, 1309948, 1257136, 1451721, 1751001], sum: 15641215, reportedTotal: 15641215, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [2097934, 2056329, 1495111, 417754, 453410, 1203306, 1427459, 1413647, 1503893, 1595124, 1541371, 1401969], sum: 16607307, reportedTotal: 16607307, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [1888377, 1800464, 2052016, 1978567, 2018547, 1735904, 1961692, 1688545, 1965097, 2200519, 2182766, 2200885], sum: 23673379, reportedTotal: 23673379, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [1972304, 1804224, 2075055, 2045775, 2006667, 1762885, 1860738, 1596538, 1898371, 2133084, 2027516, 2010377], sum: 23193534, reportedTotal: 23193534, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [1844640, 1707819, 1946321, 1853513, 1834259, 1624836, 1602397, 1708614, 1752088, 2035377, 1995623, 2065126], sum: 21970613, reportedTotal: 21970613, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [1695722, 1704789, 1807557, 1799886, 1818128, 1632971, 1877484, 1833931, 1547601, 1880566, 1793126, 1872933], sum: 21264694, reportedTotal: 21264694, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [1371252, 1356315, 1551942, 1558795, 1585287, 1536021, 1467152, 1558294, 1497253, 1757006, 1763561, 1882323], sum: 18885201, reportedTotal: 18885201, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
        { year: 2014, months: [952379, 953582, 1174683, 1199905, 1229327, 1101748, 1072641, 1178592, 1269451, 1258463, 1402380, 1545151], sum: 14338302, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 4261827, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
      ],
    },
  },
  M4: {
    vehicles: M4_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/M4-Pendik.jpg/1280px-M4-Pendik.jpg", caption: "Pendik istasyonunda Kadıköy yönüne giden M4 treni (2021)", credit: "Krnzysf · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M4-Pendik.jpg" },
    overview: { serviceStart: "2012-08-17", serviceStartLabel: "17 Ağustos 2012 (1. etap Kadıköy–Kartal)", lengthKm: 33.5, stationCount: 23, travelTime: "52 dk", travelTimeNote: "tek yönde", headway: "5 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M4 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M4" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [9413824, 9526108, 9756292, 8989980, 9974867, 7919264, 7897588, 7505770, 8365675, 10226364, 9807393, 10292174], sum: 109675299, reportedTotal: 109675299, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [8645151, 6749370, 8108099, 7653478, 8294796, 7484350, 7052550, 7178366, 8436482, 10353438, 9701155, 10332337], sum: 99989572, reportedTotal: 99989572, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [5248590, 5512818, 6549970, 6470904, 6896631, 6814521, 5316366, 5742166, 6636451, 9043925, 8844420, 9284084], sum: 82360846, reportedTotal: 82360846, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [2148173, 2421369, 3611627, 2528357, 1740839, 3754903, 3843918, 4178818, 5034415, 5437079, 6280909, 6620437], sum: 47600844, reportedTotal: 47600844, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [7556741, 7261688, 4204623, 492611, 625126, 2324910, 3111000, 3297862, 3399425, 3787061, 2897812, 2208759], sum: 41167618, reportedTotal: 41167618, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [8235695, 7501347, 8371854, 7540661, 7012660, 6267853, 6458138, 5619020, 7030438, 8182586, 8139020, 8263123], sum: 88622395, reportedTotal: 88622395, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [8708144, 8169914, 9263739, 9251579, 8772844, 7598777, 7511530, 6449203, 8099075, 9582262, 9199065, 9216715], sum: 101822847, reportedTotal: 101822847, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [7881998, 8121054, 9282218, 8797324, 8638203, 7183362, 6809213, 6763111, 7768284, 9581061, 9407837, 9453438], sum: 99687103, reportedTotal: 99687103, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [7219355, 7355062, 7452193, 7439629, 7308411, 6374748, 5825491, 6214582, 5993017, 8605997, 8855262, 8896870], sum: 87540617, reportedTotal: 87540617, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [6716769, 6469088, 7267061, 7283083, 7228371, 6538848, 5744479, 5700709, 6004566, 7694720, 7752105, 8443007], sum: 82842806, reportedTotal: 82842806, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
        { year: 2014, months: [5516520, 5369480, 6065896, 6045081, 6009096, 5478446, 4726336, 4851626, 5787433, 6292273, 6812147, 7467479], sum: 70421813, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 49101425, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [null, null, null, null, null, null, null, 830873, 2793190, 3041905, 3129710, 3321328], sum: 13117006, reportedTotal: null, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.40", note: "Raporda yalnızca Ağustos–Aralık ayları var, yıllık toplam verilmemiş." },
      ],
    },
  },
  M5: {
    vehicles: M5_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/%C3%9Cmraniye_metro.jpg/1280px-%C3%9Cmraniye_metro.jpg", caption: "Ümraniye metro istasyonu (2019)", credit: "Btian P. Dorsam · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:%C3%9Cmraniye_metro.jpg" },
    overview: { serviceStart: "2017-12-15", serviceStartLabel: "15 Aralık 2017 (1. etap Üsküdar–Yamanevler)", lengthKm: 30.9, stationCount: 24, travelTime: "50 dk", travelTimeNote: "tek yönde", headway: "5 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M5 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M5" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [8144812, 8348098, 9300901, 9218336, 10190746, 7992672, 7895130, 7501355, 8446053, 10277602, 9747737, 10154254], sum: 107217696, reportedTotal: 107217696, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [7676120, 5970974, 7454517, 7183764, 7856231, 6857073, 6225646, 6226303, 7239530, 8971590, 8374900, 8952489], sum: 88989137, reportedTotal: 88989137, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [5456830, 5648947, 6644102, 6546236, 7214740, 6772169, 5388653, 5670158, 6573658, 8128466, 7805329, 8158383], sum: 80007671, reportedTotal: 80007671, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [2171272, 2457110, 3715022, 2581446, 1807516, 3803206, 3926289, 4107134, 5146567, 5342762, 6298792, 6714625], sum: 48071741, reportedTotal: 48071741, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [6249010, 6103077, 3762304, 500965, 652340, 2378715, 3193923, 3374478, 3446433, 3852124, 2955401, 2234997], sum: 38703767, reportedTotal: 38703767, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [4847065, 4724042, 5624058, 5424559, 5289731, 5004444, 5294977, 4531830, 5543827, 6674127, 6721654, 6841094], sum: 66521408, reportedTotal: 66521408, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [2185953, 2095515, 2439738, 2491172, 2367286, 2047134, 1343101, 1572850, 1855181, 3574237, 5135291, 5180156], sum: 32287614, reportedTotal: 32287614, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [null, null, null, null, null, null, null, null, null, null, null, 1265731], sum: 1265731, reportedTotal: 1265731, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39", note: "Raporda yalnızca Aralık ayı var." },
      ],
    },
  },
  M6: {
    vehicles: M6_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/M6_train_at_Bo%C4%9Fazi%C3%A7i_University.jpg/1280px-M6_train_at_Bo%C4%9Fazi%C3%A7i_University.jpg", caption: "Boğaziçi Ü.–Hisarüstü istasyonunda M6 treni (2022)", credit: "Kurmanbek · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M6_train_at_Bo%C4%9Fazi%C3%A7i_University.jpg" },
    overview: { serviceStart: "2015-04-19", serviceStartLabel: "19 Nisan 2015", lengthKm: 3.3, stationCount: 4, travelTime: "7 dk", travelTimeNote: "tek yönde", headway: "5 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M6 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M6" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [473243, 540865, 592958, 521624, 588506, 408621, 400533, 348967, 440294, 603144, 540931, 568113], sum: 6027799, reportedTotal: 6027799, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [487733, 381992, 544502, 484063, 523003, 423872, 371023, 353879, 453306, 666232, 588056, 612248], sum: 5889909, reportedTotal: 5889909, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [314581, 327666, 460883, 450157, 446154, 409366, 300499, 328029, 425157, 600758, 593228, 608728], sum: 5265206, reportedTotal: 5265206, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [94862, 102151, 180735, 106835, 54966, 165530, 165568, 206295, 294375, 365426, 420825, 448067], sum: 2605635, reportedTotal: 2605635, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [507327, 590195, 308772, 21766, 24158, 103552, 135061, 145649, 160868, 181850, 136833, 92859], sum: 2408890, reportedTotal: 2408890, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [427178, 492783, 556271, 536731, 525911, 371003, 434076, 325698, 498858, 637935, 614781, 649768], sum: 6070993, reportedTotal: 6070993, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [443792, 506909, 575563, 523971, 516196, 360297, 392528, 300463, 433721, 566716, 559013, 555659], sum: 5734828, reportedTotal: 5734828, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [425802, 496386, 579907, 526272, 537975, 397793, 371236, 327082, 440762, 603377, 588398, 580257], sum: 5875247, reportedTotal: 5875247, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [440851, 485143, 495249, 485084, 486417, 407003, 278612, 332989, 364730, 546962, 556886, 570766], sum: 5450692, reportedTotal: 5450692, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [0, 0, 0, 192625, 486300, 382385, 324229, 291984, 317816, 508859, 519005, 585369], sum: 3608572, reportedTotal: 3608572, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
      ],
    },
  },
  M7: {
    vehicles: M7_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/M7_Ka%C4%9F%C4%B1thane_Station.jpeg/1280px-M7_Ka%C4%9F%C4%B1thane_Station.jpeg", caption: "Kağıthane istasyonuna giren M7 treni", credit: "Krnzysf · CC BY 2.5 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M7_Ka%C4%9F%C4%B1thane_Station.jpeg" },
    overview: { serviceStart: "2020-10-28", serviceStartLabel: "28 Ekim 2020 (1. etap Mecidiyeköy–Mahmutbey)", lengthKm: 20, stationCount: 17, travelTime: "36 dk", travelTimeNote: "tek yönde", headway: "4 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M7 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M7" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [6800169, 6525179, 6988766, 6478001, 7206654, 5813579, 5956474, 5737542, 6373515, 7570239, 7159980, 7377526], sum: 79987624, reportedTotal: 79987624, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [6077035, 5105665, 6152848, 5930588, 6423224, 5794005, 5586890, 5625815, 6105585, 7475967, 7030355, 7260923], sum: 74568900, reportedTotal: 74568900, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [3626665, 3777925, 4764906, 4579935, 4871613, 4811360, 4022812, 4403198, 5044698, 6004179, 5838271, 6209931], sum: 57955493, reportedTotal: 57955493, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [1578726, 1758439, 2547936, 1507433, 919143, 1576932, 1514550, 1629739, 1976646, 2035352, 2411453, 3085951], sum: 22542300, reportedTotal: 22542300, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [null, null, null, null, null, null, null, null, null, 278321, 1762594, 1514239], sum: 3555154, reportedTotal: 3555154, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
      ],
    },
  },
  M8: {
    vehicles: M8_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/M8_Metro_Line.jpg/1280px-M8_Metro_Line.jpg", caption: "M8 metro hattı (2023)", credit: "Alikam1896 · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M8_Metro_Line.jpg" },
    overview: { serviceStart: "2023-01-06", serviceStartLabel: "6 Ocak 2023", lengthKm: 14.27, stationCount: 13, travelTime: "26 dk", travelTimeNote: "tek yönde", headway: "7 dk", source: { label: "Metro İstanbul — M8 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M8" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [1651261, 1736023, 1907075, 1869289, 2158721, 1740020, 1740886, 1612136, 1822544, 2289272, 2182689, 2320460], sum: 23030376, reportedTotal: 23030376, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [885182, 909285, 1162089, 1128545, 1318955, 1225724, 1192803, 1161220, 1403351, 1796012, 1694112, 1839093], sum: 15716371, reportedTotal: 15716371, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
      ],
    },
  },
  M12: {
    vehicles: M12_VEHICLES,
    overview: {
      serviceStart: '2026-12-19',
      serviceStartLabel: '19 Aralık 2026',
      lengthKm: 13,
      stationCount: 9,
      stationNote: "11 istasyonun 9'u açık; Atakent ve SBÜ Hastanesi 2027'nin ilk yarısında (plan)",
      travelTime: '21 dk',
      travelTimeNote: 'tek yönde',
      source: { label: 'Haberler.com (Metro İstanbul ve İBB bilgileri)', url: 'https://www.haberler.com/haber/m12-metro-duraklari-ve-guzergahi-m12-metro-hatti-20541746-haberi/' },
    },
  },
  M9: {
    vehicles: M9_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/M9-Olimpiyat.jpg/1280px-M9-Olimpiyat.jpg", caption: "Olimpiyat istasyonunda Bahariye yönüne giden M9 treni", credit: "Krnzysf · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:M9-Olimpiyat.jpg" },
    overview: { serviceStart: "2021-05-29", serviceStartLabel: "29 Mayıs 2021 (1. etap Bahariye–Olimpiyat)", lengthKm: 17.2, stationCount: 14, travelTime: "26 dk", travelTimeNote: "tek yönde", headway: "9 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — M9 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M9" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [591456, 568568, 1000108, 1516442, 1823497, 1553155, 1742528, 1695504, 1683386, 2002948, 2000297, 2075775], sum: 18253664, reportedTotal: 18253664, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [572489, 485658, 563170, 528284, 520711, 491804, 489548, 488987, 516602, 569480, 540753, 595104], sum: 6362590, reportedTotal: 6362590, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [429739, 421759, 509101, 474782, 543196, 501285, 477882, 495763, 513969, 594829, 572562, 602119], sum: 6136986, reportedTotal: 6136986, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [null, null, null, null, 11644, 263303, 289447, 301068, 336003, 351515, 416937, 445166], sum: 2415083, reportedTotal: 2415083, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
      ],
    },
  },
  T1: {
    vehicles: T1_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Istanbul_T1_line_Alstom_Citadis_tram.jpg/1280px-Istanbul_T1_line_Alstom_Citadis_tram.jpg", caption: "T1 hattında Alstom Citadis tramvayı (2012)", credit: "Sefjo · CC BY-SA 3.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Istanbul_T1_line_Alstom_Citadis_tram.jpg" },
    overview: { serviceStart: "1992-06-13", serviceStartLabel: "13 Haziran 1992 (Aksaray–Beyazıt)", lengthKm: 19.3, stationCount: 31, travelTime: "65 dk", travelTimeNote: "tek yönde", headway: "2 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — T1 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=T1" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [10229307, 10540258, 10765152, 10661491, 11739464, 9806487, 10380187, 10494854, 10546682, 11659758, 10538573, 10552817], sum: 127915030, reportedTotal: 127915030, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [11015550, 9396008, 10901914, 10496764, 11938088, 11114185, 10943441, 11078175, 11187379, 12356809, 10708872, 10903292], sum: 132040477, reportedTotal: 132040477, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [9440450, 9814883, 11690929, 10900807, 12606919, 12009727, 11268547, 12037849, 12079202, 13018400, 11730725, 11952615], sum: 138551053, reportedTotal: 138551053, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [4898401, 5376885, 7827141, 5987374, 4247853, 8452460, 9567566, 9747200, 10441056, 10483639, 11476966, 11113283], sum: 99619824, reportedTotal: 99619824, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [11417759, 11008299, 6958495, 1141567, 1698580, 5152649, 6765495, 7533423, 7423260, 8284385, 6740472, 5480540], sum: 79604924, reportedTotal: 79604924, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [10572269, 10262520, 12174959, 12518363, 11643985, 11082000, 11993338, 11470461, 12128853, 13260586, 12334881, 12125712], sum: 141567927, reportedTotal: 141567927, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [10145902, 9527135, 11412734, 12109518, 11367248, 10213195, 11055418, 10484152, 11214710, 12463481, 11265710, 11235666], sum: 132494869, reportedTotal: 132494869, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [8785160, 9040490, 10742869, 10817817, 10857004, 9498996, 9375071, 9882238, 10133214, 11381029, 10739866, 10776906], sum: 122030660, reportedTotal: 122030660, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [8854631, 9340088, 10010530, 10392613, 10449357, 9202576, 9440339, 9549958, 9298496, 10817854, 10210147, 10009902], sum: 117576491, reportedTotal: 117576491, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [9051122, 8424351, 10169129, 10713592, 10723072, 9996740, 9854436, 10060713, 9469451, 10758301, 9936717, 10348506], sum: 119506130, reportedTotal: 119506130, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
        { year: 2014, months: [9649058, 9009503, 10374797, 10793145, 10809893, 10219055, 9577744, 9910712, 10466338, 10685580, 9874412, 10195731], sum: 121565968, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 121234410, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [8139309, 7912868, 9566682, 9927032, 10112629, 9846907, 9457879, 9576896, 9691607, 10136505, 9862402, 9625658], sum: 113856374, reportedTotal: 113856357, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.42", note: "Aylar toplamı (113.856.374) raporun verdiği yıllık toplamdan (113.856.357) 17 fazla; fark raporun kendisinde." },
      ],
    },
  },
  T3: {
    vehicles: T3_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/8/86/Kadik%C3%B6ymodadtrassenbahn.jpg", caption: "T3 Kadıköy–Moda hattında 202 numaralı tramvay (2005)", credit: "Acp · CC BY-SA 3.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Kadik%C3%B6ymodadtrassenbahn.jpg" },
    overview: { serviceStart: "2003-11-01", serviceStartLabel: "1 Kasım 2003", lengthKm: 2.6, stationCount: 11, travelTime: "20 dk", travelTimeNote: "ring hattı", headway: "10 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — T3 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=T3" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [96682, 103778, 108931, 103392, 118354, 97739, 97599, 94807, 98978, 107298, 98726, 104199], sum: 1230483, reportedTotal: 1230483, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [65763, 75572, 95391, 89609, 101919, 92820, 85429, 86160, 97616, 105911, 100389, 110446], sum: 1107025, reportedTotal: 1107025, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [60391, 66205, 78273, 82407, 89628, 87719, 73030, 79845, 90631, 97825, 93155, 99879], sum: 998988, reportedTotal: 998988, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [3623, 18324, 37258, 24878, 13448, 39306, 52485, 55204, 62813, 61986, 70178, 75599], sum: 515102, reportedTotal: 515102, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [103115, 106267, 58753, 436, null, null, 29155, 41854, 42800, 48479, 35166, 21171], sum: 487196, reportedTotal: 487196, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [86446, 83644, 94246, 95120, 95855, 88138, 90815, 83773, 95066, 107074, 105436, 102712], sum: 1128325, reportedTotal: 1128325, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [42694, 78209, 94064, 96499, 91522, 82123, 81097, 74623, 83363, 94794, 88797, 88716], sum: 996501, reportedTotal: 996501, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [74332, 80614, 93021, 89378, 87624, 75134, 71447, 72695, 75996, 86639, 26175, null], sum: 833055, reportedTotal: 833055, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [65164, 77411, 80181, 87083, 84722, 77320, 54676, 66312, 72931, 87649, 86634, 82004], sum: 922087, reportedTotal: 922087, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41", note: "Raporda T3 ve T4 rozetleri yer değiştirmiş basılmış; satır, yolcu büyüklüğüne ve diğer yıllara göre bu hatta atandı." },
        { year: 2015, months: [69152, 64000, 76976, 78160, 76844, 70422, 64035, 66956, 65981, 77215, 78098, 68388], sum: 856227, reportedTotal: 856227, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57", note: "Raporda T3 ve T4 rozetleri yer değiştirmiş basılmış; satır, yolcu büyüklüğüne ve diğer yıllara göre bu hatta atandı." },
        { year: 2014, months: [32230, 54112, 58156, 70794, 70945, 65229, 53491, 59862, 66157, 67328, 72992, 60613], sum: 731909, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 654594, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [49936, 47473, 55009, 50543, 54397, 49989, 44269, 46750, 55950, 60747, 61832, 59104], sum: 635999, reportedTotal: 633092, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.47", note: "Aylar toplamı (635.999) raporun verdiği yıllık toplamdan (633.092) 2.907 fazla; fark raporun kendisinde." },
      ],
    },
  },
  T4: {
    vehicles: T4_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/T4_%C4%B0stanbul_Tram.jpg/1280px-T4_%C4%B0stanbul_Tram.jpg", caption: "Kiptaş-Venezia'dan Topkapı yönüne giden T4 tramvayı (2021)", credit: "Krnzysf · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:T4_%C4%B0stanbul_Tram.jpg" },
    overview: { serviceStart: "2007-09-17", serviceStartLabel: "17 Eylül 2007 (1. etap Şehitlik–Mescid-i Selam)", lengthKm: 15.3, stationCount: 22, travelTime: "45 dk", travelTimeNote: "tek yönde", headway: "3 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — T4 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=T4" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [5596958, 5658852, 5865437, 5626911, 6164331, 4882172, 4859191, 4582546, 5114281, 5917164, 5552893, 5741919], sum: 65562655, reportedTotal: 65562655, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [5453687, 4586262, 5557245, 5358961, 5736555, 5133552, 4806222, 4788668, 5348824, 6218354, 5735035, 5991709], sum: 64715074, reportedTotal: 64715074, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [4361383, 4479383, 5278151, 5011976, 5592083, 5143048, 4479966, 4569570, 5140165, 5915717, 5668783, 5867275], sum: 61507500, reportedTotal: 61507500, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [2296862, 2476467, 3503290, 2708009, 2048770, 3566329, 3613829, 3641133, 4260338, 4237688, 4781522, 5024962], sum: 42159199, reportedTotal: 42159199, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [5117675, 4991473, 3362238, 759692, 924179, 2558486, 3163192, 3244762, 3266270, 3551321, 2955365, 2423904], sum: 36318557, reportedTotal: 36318557, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [4504569, 4334937, 5068088, 4933625, 4813403, 4487164, 4450029, 4213374, 4940371, 5675254, 5511119, 5560962], sum: 58492895, reportedTotal: 58492895, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [4398142, 4095461, 4610267, 4784587, 4572122, 4130599, 4026206, 3646537, 4301361, 4992432, 4804961, 4838124], sum: 53200799, reportedTotal: 53200799, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [3959893, 3839082, 4502661, 4379452, 4433438, 3809097, 3486891, 3579212, 3998813, 4806064, 4743106, 4711621], sum: 50249330, reportedTotal: 50249330, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [3857978, 3913344, 4230872, 4310180, 4258373, 3568270, 3327154, 3633970, 3494114, 4337211, 4314899, 4221070], sum: 47467435, reportedTotal: 47467435, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41", note: "Raporda T3 ve T4 rozetleri yer değiştirmiş basılmış; satır, yolcu büyüklüğüne ve diğer yıllara göre bu hatta atandı." },
        { year: 2015, months: [3234137, 3040487, 3610662, 3658707, 3713019, 3300628, 3161729, 3157289, 3289082, 4060359, 4105446, 4370782], sum: 42702327, reportedTotal: 42702327, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57", note: "Raporda T3 ve T4 rozetleri yer değiştirmiş basılmış; satır, yolcu büyüklüğüne ve diğer yıllara göre bu hatta atandı." },
        { year: 2014, months: [3098715, 2861530, 3222149, 3260782, 3250276, 2948418, 2667116, 2578369, 3040582, 3383835, 3385026, 3611440], sum: 37308238, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 34435962, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [2632577, 2616140, 2890237, 2844402, 2905219, 2756375, 2517133, 2521426, 2594546, 2872052, 2895860, 2873852], sum: 32919819, reportedTotal: 32994609, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.44", note: "Aylar toplamı (32.919.819) raporun verdiği yıllık toplamdan (32.994.609) 74.790 eksik; fark raporun kendisinde." },
      ],
    },
  },
  T5: {
    vehicles: T5_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Hali%C3%A7_tram.jpg/1280px-Hali%C3%A7_tram.jpg", caption: "Haliç kıyısında T5 tramvayı (2024)", credit: "Ail Subway · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Hali%C3%A7_tram.jpg" },
    overview: { serviceStart: "2021-01-01", serviceStartLabel: "1 Ocak 2021 (1. etap Cibali–Alibeyköy)", lengthKm: 10.1, stationCount: 14, travelTime: "32 dk", headway: "5 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — T5 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=T5" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [1690295, 1868753, 1989347, 2111462, 2203778, 1852324, 1790790, 1726166, 1827301, 2203374, 1946830, 1938126], sum: 23148546, reportedTotal: 23148546, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [715167, 542858, 696644, 798952, 830296, 786143, 681004, 489633, 1610046, 2031770, 1748731, 1839435], sum: 12770679, reportedTotal: 12770679, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [434280, 465632, 557747, 627573, 742671, 633653, 593022, 537708, 619909, 809031, 772856, 786479], sum: 7580561, reportedTotal: 7580561, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [132549, 110824, 200118, 169323, 135599, 291585, 361027, 308782, 421573, 486151, 559712, 558454], sum: 3735697, reportedTotal: 3735697, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
      ],
    },
  },
  F1: {
    vehicles: F1_VEHICLES,
    heroImage: { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Istanbul_asv2020-02_img73_Taksim_F1_station.jpg/1280px-Istanbul_asv2020-02_img73_Taksim_F1_station.jpg", caption: "F1 füniküler hattının Taksim istasyonu (2020)", credit: "A.Savin · FAL · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Istanbul_asv2020-02_img73_Taksim_F1_station.jpg" },
    overview: { serviceStart: "2006-06-29", serviceStartLabel: "29 Haziran 2006", lengthKm: 0.64, stationCount: 2, travelTime: "2,5 dk", travelTimeNote: "tek yönde", headway: "5 dk", headwayNote: "pik saatte", source: { label: "Metro İstanbul — F1 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=F1" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [378121, 387766, 402847, 459154, 511145, 423329, 453482, 450243, 464573, 517457, 426946, 432254], sum: 5307317, reportedTotal: 5307317, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [400937, 288189, 346377, 381014, 425752, 425847, 457771, 487250, 477653, 547174, 405328, 429439], sum: 5072731, reportedTotal: 5072731, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [270608, 292494, 385341, 365522, 512331, 464952, 493612, 530413, 525289, 599627, 448897, 448124], sum: 5337210, reportedTotal: 5337210, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
        { year: 2021, months: [66356, 71644, 127933, 89303, 52920, 182511, 320287, 133807, 313474, 388150, 415225, 349430], sum: 2511040, reportedTotal: 2511040, source: "Metro İstanbul 2021 Faaliyet Raporu, PDF s.34–35" },
        { year: 2020, months: [465987, 399411, 197537, 1526, 6401, 64413, 119069, 160274, 162217, 195848, 141466, 82308], sum: 1996457, reportedTotal: 1996457, source: "Metro İstanbul 2020 Faaliyet Raporu, PDF s.50" },
        { year: 2019, months: [387371, 381604, 478600, 558239, 415485, 488550, 550588, 585649, 558888, 596682, 517182, 498093], sum: 6016931, reportedTotal: 6016931, source: "Metro İstanbul 2019 Faaliyet Raporu, PDF s.24" },
        { year: 2018, months: [333286, 308761, 416710, 451609, 365449, 346128, 454999, 459926, 444698, 457408, 393034, 424886], sum: 4856894, reportedTotal: 4856894, source: "Metro İstanbul 2018 Faaliyet Raporu, PDF s.42–43" },
        { year: 2017, months: [249314, 264503, 334311, 372912, 358999, 307425, 376123, 417039, 417999, 426108, 368632, 362393], sum: 4255758, reportedTotal: 4255758, source: "Metro İstanbul 2017 Faaliyet Raporu, PDF s.38–39" },
        { year: 2016, months: [628156, 663024, 664913, 694082, 726529, 629995, 769226, 482279, 378184, 385638, 350466, 327780], sum: 6700272, reportedTotal: 6700272, source: "Metro İstanbul 2016 Faaliyet Raporu, PDF s.40–41" },
        { year: 2015, months: [734564, 688811, 844579, 913400, 918415, 873729, 889136, 920145, 884605, 871160, 766616, 801146], sum: 10106306, reportedTotal: 10106306, source: "Metro İstanbul 2015 Faaliyet Raporu, PDF s.56–57" },
        { year: 2014, months: [971013, 873702, 917887, 973263, 946923, 929203, 838044, 990785, 1000944, 959218, 879886, 884759], sum: 11165627, reportedTotal: null, source: "İstanbul Ulaşım 2014 Faaliyet Raporu, PDF s.48–49", note: "Raporda yıllık toplam sütunu yok; toplam aylardan hesaplandı." },
        { year: 2013, months: null, sum: null, reportedTotal: 11997498, source: "İstanbul Ulaşım 2013 Yönetim Kurulu Faaliyet Raporu, PDF s.38", note: "Raporda aylık döküm yok, yalnızca yıllık toplam var." },
        { year: 2012, months: [730546, 726262, 890651, 928080, 916135, 1001483, 1018636, 938227, 978033, 985447, 1038254, 1036433], sum: 11188187, reportedTotal: 11188187, source: "İstanbul Ulaşım 2012 Faaliyet Raporu, PDF s.46", note: "Raporda hat adı 'Füniküler' olarak geçiyor." },
      ],
    },
  },
  F4: {
    vehicles: F4_VEHICLES,
    overview: { serviceStart: "2022-10-28", serviceStartLabel: "28 Ekim 2022", lengthKm: 0.8, stationCount: 2, travelTime: "2,5 dk", source: { label: "Metro İstanbul — F4 hat sayfası", url: "https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=F4" } },
    ridership: {
      scopeNote: "Rakamlar Metro İstanbul (2012–2014: İstanbul Ulaşım A.Ş.) yıllık faaliyet raporlarındaki hat bazlı yolcu tablolarından alınmıştır; her yılın rapor ve sayfası grafiğin altında yazar.",
      years: [
        { year: 2024, months: [73825, 105341, 116041, 133009, 124565, 105026, 104335, 88573, 97227, 135529, 108025, 107613], sum: 1299109, reportedTotal: 1299109, source: "Metro İstanbul 2024 Faaliyet Raporu, PDF s.34–35" },
        { year: 2023, months: [92180, 73371, 101049, 108182, 116480, 102022, 98936, 85433, 91408, 133067, 84343, 97399], sum: 1183870, reportedTotal: 1183870, source: "Metro İstanbul 2023 Faaliyet Raporu, PDF s.35–36" },
        { year: 2022, months: [null, null, null, null, null, null, null, null, null, 16988, 114679, 104157], sum: 235824, reportedTotal: 235824, source: "Metro İstanbul 2022 Faaliyet Raporu, PDF s.36–37" },
      ],
    },
  },
};

export const getOperatingLineProfile = (code: string): OperatingLineProfile | undefined =>
  OPERATING_LINE_PROFILES[code.trim().toUpperCase()];
