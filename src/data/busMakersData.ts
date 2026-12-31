// Otobüs Üreticileri: marka sayfalarının verisi. Her bilgi bir kaynak numarasıyla (SOURCES anahtarı) tutulur.

export const SOURCES: Record<string, { label: string; url?: string }> = {
  not: { label: 'Hasan’ın derlemesi (bağlantılı kaynağı henüz yok)' },
  gazete: { label: 'Ticaret Sicil Gazetesi (tarihler Hasan’ın derlemesinden)' },
  ekap: { label: 'EKAP ihale kayıtları (Hasan’ın derlemesi)' },
  haber125: { label: 'Ulaşım A.Ş., İETT 125 otobüs imza töreni (1 Haziran 2023)', url: 'https://www.ulasim-as.com/tr/iett-125-adet-12-metre-solo-otobus-sozlesme-imza-toreni-yapildi-46' },
  konkordato: { label: 'Ogün Haber, geçici konkordato (2025)', url: 'https://ogunhaber.com/ekonomi/akia-ve-bagli-5-sirket-konkordato-ilan-etti-2974026h.html' },
  ret: { label: 'Kapsül Haber, davanın reddi ve yeni fabrika', url: 'https://www.kapsulhaberajansi.com/lojistik/konkordato-dosyasini-kapatan-akia-dan-bursa-da-dev-hamle-yeni-fabrika-icin-onay-cikti-47096' },
  dusanbeAcilis: { label: 'Asia-Plus, Duşanbe tesisinin açılışı (14 Şubat 2018)', url: 'https://asiaplustj.info/en/news/tajikistan/economic/20180214/akia-bus-assembly-plant-introduced-into-operation-in-tajik-capital-wednesday' },
  unescap: { label: 'UNESCAP, Akia Avesto sunumu', url: 'https://www.unescap.org/sites/default/d8files/event-documents/5bSuhrob.pdf' },
  metrobus: { label: 'AKIA metrobüs sitesi', url: 'https://www.akiametrobus.com/tr/' },
  evKonsept: { label: 'Ulaşım A.Ş., LF12 EV’nin yenilenen konsepti', url: 'https://www.ulasim-as.com/tr/ultra-lf12-ev%E2%80%99nin-yenilenen-konsepti-73' },
  lf12: { label: 'Ultra LF12 üretici kataloğu', url: 'https://www.ulasim-as.com/tr/LF12' },
  lf12cng: { label: 'Ultra LF12 CNG üretici kataloğu', url: 'https://www.ulasim-as.com/tr/LF12CNG' },
  lf25: { label: 'Ultra LF25 üretici kataloğu', url: 'https://www.ulasim-as.com/tr/LF25' },
  dd: { label: 'Ultra DD üretici kataloğu', url: 'https://www.ulasim-as.com/tr/DD' },
  le8: { label: 'Ultra LE8 üretici kataloğu', url: 'https://www.ulasim-as.com/tr/LE8' },
  ddt: { label: 'Ultra DD Touristic üretici kataloğu', url: 'https://www.ulasim-as.com/tr/DDT' },
  tb12: { label: 'Ultra TB12 üretici kataloğu', url: 'https://www.ulasim-as.com/tr/TB12' },
  ev: { label: 'Ultra LF12 EV üretici kataloğu', url: 'https://www.ulasim-as.com/tr/LF12EV' },
};

export interface Delivery { place: string; count: string; note?: string; url: string }

export interface BusModel {
  id: string;
  name: string;
  type: string;
  group: 'Solo' | 'Körüklü' | 'Çift katlı' | 'Elektrikli' | 'Servis';
  /** public/brands/<marka>/<image>.webp ve <image>-olcu.webp */
  image?: string;
  /** specs ve ölçülerin kaynağı */
  source: string;
  highlights: [string, string][];
  specs: [string, string][];
  timeline: { year: string; text: string; source: string }[];
  deliveries: Delivery[];
}

export interface BusMaker {
  id: string;
  name: string;
  company: string;
  intro: { text: string; source: string }[];
  history: { date: string; text: string; source: string }[];
  models: BusModel[];
  factories: { name: string; place: string; facts: { text: string; source: string }[] }[];
  tenders: { year: number; count: number; total: number; ikns: string[] }[];
}

const SITE = 'https://www.ulasim-as.com/tr/';
const d = (place: string, count: string, slug: string, note?: string): Delivery => ({ place, count, note, url: SITE + slug });
const ADAS = 'Ön yolcu ve kör nokta algılama, şerit takip uyarısı, durak freni';
const gen = (...years: string[]) => years.map((year, i) => ({ year, text: `${i + 1}. nesil`, source: 'not' }));

const AKIA: BusMaker = {
  id: 'akia',
  name: 'AKIA',
  company: 'Ulaşım İç ve Dış Ticaret A.Ş.',
  intro: [
    { text: 'Bursa İnegöl’de ve Duşanbe’de otobüs, troleybüs ve metrobüs üreten marka.', source: 'not' },
    { text: 'Yönetim kurulu başkanı Remzi Baka.', source: 'haber125' },
    { text: 'Yönetim kurulu başkan vekili Şaban Baka.', source: 'not' },
  ],
  history: [
    { date: '15 Ekim 2007', text: 'Şirket, Ulaşım Motorlu Araçlar Ltd. adını aldı (ortaklar: Mehmet Nasih Baka, Remzi Baka).', source: 'gazete' },
    { date: '20 Kasım 2014', text: 'Ulaşım İç ve Dış Ticaret A.Ş. kuruldu.', source: 'gazete' },
    { date: '26 Mayıs 2025', text: 'AKIA ve bağlı beş şirket üç aylık geçici konkordato mühleti aldı.', source: 'konkordato' },
    { date: '15 Ağustos 2025', text: 'Kesin konkordato mühleti (gazete ilan tarihi).', source: 'gazete' },
    { date: '16 Ocak 2026', text: 'Mahkeme, konkordato davasını feragat nedeniyle reddetti.', source: 'ret' },
  ],
  models: [
    {
      id: 'lf12', name: 'Ultra LF12', type: '12 m solo · dizel', group: 'Solo', image: 'lf12', source: 'lf12',
      highlights: [['Uzunluk', '12,00 m'], ['Yolcu', '26 + 72'], ['Güç', '220 kW']],
      specs: [['Boyutlar (U × G × Y)', '12.000 × 2.540 × 3.100 mm'], ['Motor', 'Mercedes-Benz OM 936 LA, Euro 6'], ['Şanzıman', 'Allison T3375RxFE otomatik (ops. ZF EcoLife)'], ['Yerleşim', '26 oturan + 72 ayakta + sürücü (ops. 33 + 65)'], ['Yakıt / AdBlue', '250 L / 25 L'], ['Kapılar', '3 adet, çift kanatlı, içe açılır'], ['Giriş yüksekliği', '340 mm'], ['Akslar', 'Ön ZF rijit, arka ZF portal'], ['Fren', 'Knorr-Bremse, şanzımana entegre retarder'], ['Sürücü destek', ADAS + ', PAEBS']],
      timeline: gen('2014', '2016'),
      deliveries: [
        d('İstanbul (İETT)', '125', 'iett-125-adet-12-metre-solo-otobus-sozlesme-imza-toreni-yapildi-46', 'Sözleşme töreni, Haziran 2023'),
        d('Belgrad, Sırbistan', 'İlk parti', 'sirbistan\'a-akia-ultra-lf12-sevkiyatlarimiz-basladi-37', 'Şubat 2024'),
        d('Belgrad, Sırbistan', '83 + 3', 'akia-ultra-lf12-ile-belgrad%E2%80%99in-ulasimina-guc-katmaya-devam-ediyoruz-83', '83 adet 2024’te, 3 adet Ekim 2025’te'),
        d('Polonya', '—', 'polonya-sevkiyatlarimiz-devam-ediyor-31'),
        d('Sumqayıt, Azerbaycan', '—', 'azerbaycan-sumqayit-sehri-yine-akia-dedi-55'),
        d('Karadağ', '3', 'karadag%E2%80%99a-3-adet-akia-ultra-lf12-91'),
        d('Karadağ', '—', 'karadag%E2%80%99a-akia-ultra-lf12-sevkiyatlarimiz-devam-ediyor-95', 'Mayıs 2026'),
        d('İstanbul (Özel Halk Otobüsleri)', '22', 'istanbul-ozel-halk-otobusleri-filosuna-22-yeni-akia-ultra-lf12-100', 'Ekim 2026'),
        d('İstanbul (Özel Halk Otobüsleri)', '14', 'istanbul-ozel-halk-otobusleri-filosuna-14-yeni-akia-ultra-lf12-daha-eklendi-101'),
        d('Çorum', '10', 'akia-dan-corum-belediyesine-10-yeni-otobus-14770079', 'Aralık 2026'),
      ],
    },
    {
      id: 'lf12cng', name: 'Ultra LF12 CNG', type: '12 m solo · doğal gaz', group: 'Solo', image: 'lf12cng', source: 'lf12cng',
      highlights: [['Uzunluk', '12,00 m'], ['Yolcu', '26 + 72'], ['CNG', '1.280 L']],
      specs: [['Boyutlar (U × G × Y)', '12.000 × 2.540 × 3.400 mm'], ['Motor', 'Weichai WP7NG serisi'], ['Şanzıman', 'Otomatik'], ['CNG tankı', '4 × 320 L (1.280 L)'], ['Yerleşim', '26 oturan + 72 ayakta + sürücü (ops. 33 + 65)'], ['Kapılar', '3 adet, çift kanatlı, içe açılır'], ['Giriş yüksekliği', '340 mm'], ['Akslar', 'Ön ZF rijit, arka ZF portal'], ['Fren', 'Knorr-Bremse (ABS, ASR), retarder'], ['Sürücü destek', ADAS]],
      timeline: gen('2014', '2016', '2026'),
      deliveries: [],
    },
    {
      id: 'lf25', name: 'Ultra LF25', type: '25 m çift körüklü metrobüs', group: 'Körüklü', image: 'lf25', source: 'lf25',
      highlights: [['Uzunluk', '25,00 m'], ['Kapasite', '281'], ['Güç', '375 kW']],
      specs: [['Boyutlar (U × G × Y)', '25.000 × 2.550 × 3.400 mm'], ['Motor', 'Mercedes-Benz OM 471 LA, Euro 6'], ['Şanzıman', 'Allison otomatik'], ['Kapasite', 'Tanıtım sayfasında 281; teknik tabloda 37 oturan + 233 ayakta + sürücü (ops. 29 + 252)'], ['Yakıt / AdBlue', '525 L / 60 L'], ['Akslar', '5 aks; 1. ve 5. dümenlenebilir'], ['Körük', '2 adet'], ['Kapılar', '4 adet, çift kanatlı'], ['Giriş yüksekliği', '340 mm'], ['Fren', 'Knorr-Bremse EBS, retarder'], ['Sürücü destek', ADAS + ', ayna kamera']],
      timeline: [{ year: '2016', text: 'Prototip', source: 'not' }, { year: '2022', text: 'Seri üretim', source: 'not' }, { year: '', text: 'Model sitesi', source: 'metrobus' }],
      deliveries: [d('İstanbul', '10', 'akia%E2%80%99dan-istanbul%E2%80%99a-yeni-metrobusler-99')],
    },
    {
      id: 'le8', name: 'Ultra LE8', type: '8 m solo · dizel', group: 'Solo', image: 'le8', source: 'le8',
      highlights: [['Uzunluk', '8,59 m'], ['Yolcu', '25 + 25'], ['Güç', '130 kW']],
      specs: [['Boyutlar (U × G × Y)', '8.590 × 2.400 × 3.130 mm'], ['Motor', 'Mercedes-Benz OM 934 LA, Euro 6'], ['Şanzıman', 'Allison otomatik'], ['Yerleşim', '25 oturan + 25 ayakta + sürücü'], ['Yakıt / AdBlue', '155 L / 25 L'], ['Süspansiyon', 'Havalı, kneeling'], ['Akslar', 'Ön rijit, arka portal'], ['Fren', 'Knorr-Bremse (ABS, ASR)'], ['Sürücü destek', ADAS]],
      timeline: [{ year: '2019', text: 'Model yılı', source: 'not' }],
      deliveries: [d('Bohtar, Tacikistan', '39', 'akia-ultra-le8-ve-ultra-l9-otobuslerimiz-tacikistan-bohtar-sehrinde-hizmete-girdi-42', 'Ocak 2024')],
    },
    {
      id: 'dd', name: 'Ultra DD', type: 'Çift katlı şehir içi', group: 'Çift katlı', image: 'dd', source: 'dd',
      highlights: [['Uzunluk', '11,22 m'], ['Oturan', '72'], ['Güç', '220 kW']],
      specs: [['Boyutlar (U × G × Y)', '11.220 × 2.500 × 4.000 mm'], ['Motor', 'Mercedes-Benz OM 936 LA, Euro 6 (ops. 260 kW)'], ['Şanzıman', 'Allison T3375RxFE (ops. ZF EcoLife)'], ['Yerleşim', '72 oturan (alt 23, üst 49) + 1 ayakta + sürücü'], ['Yakıt / AdBlue', '250 L / 25 L'], ['Kapılar', '2 adet, çift kanatlı'], ['Giriş yüksekliği', '340 mm'], ['Fren', 'Knorr-Bremse EBS, retarder'], ['Sürücü destek', ADAS]],
      timeline: [{ year: '2018', text: 'Seri üretim', source: 'not' }],
      deliveries: [],
    },
    {
      id: 'ddt', name: 'Ultra DD Touristic', type: 'Çift katlı, üstü açık gezi', group: 'Çift katlı', image: 'ddt', source: 'ddt',
      highlights: [['Uzunluk', '11,22 m'], ['Oturan', '72'], ['Güç', '220 kW']],
      specs: [['Boyutlar (U × G × Y)', '11.220 × 2.500 × 4.000 mm'], ['Motor', 'Mercedes-Benz OM 936 LA, Euro 6 (ops. 260 kW)'], ['Şanzıman', 'Allison T3375RxFE (ops. ZF EcoLife)'], ['Yerleşim', '72 oturan (alt 23, üst 49) + 1 ayakta + sürücü'], ['Yakıt / AdBlue', '250 L / 25 L'], ['Gezi donanımı (ops.)', 'Çok dilli sesli rehber, Wi-Fi, 360° kamera'], ['Giriş yüksekliği', '340 mm'], ['Fren', 'Knorr-Bremse EBS, retarder'], ['Sürücü destek', ADAS]],
      timeline: [{ year: '2020', text: 'Model yılı', source: 'not' }],
      deliveries: [],
    },
    {
      id: 'tb12', name: 'Ultra TB12', type: '12 m troleybüs', group: 'Elektrikli', image: 'tb12', source: 'tb12',
      highlights: [['Uzunluk', '12,00 m'], ['Yolcu', '37 + 60'], ['Güç', '160 kW']],
      specs: [['Boyutlar (U × G × Y)', '12.000 × 2.540 × 3.270 mm'], ['Çekiş motoru', 'TSA TMF-37-21-4, asenkron, IGBT'], ['Şebeke gerilimi', '600 V DC'], ['Akım toplama', 'Otomatik pantograf'], ['Menzil ibaresi', 'Katalogda “<40 Menzil” (birim yazmıyor)'], ['Yerleşim', '37 oturan + 60 ayakta + sürücü'], ['Kapılar', '3 adet, çift kanatlı'], ['Giriş yüksekliği', '340 mm'], ['Sürücü destek', ADAS]],
      timeline: [{ year: '2021', text: 'Seri üretim', source: 'not' }],
      deliveries: [
        d('Ukrayna', '32', 'ukrayna%E2%80%99ya-32-adet-troleybus-teslimatlarimiz-tamamlandi-43', 'Aralık 2023'),
        d('Ukrayna', '35', 'ukrayna\'ya-yeni-bir-troleybus-filosu-daha-57'),
        d('Ukrayna', '21', 'ukrayna\'da-gucumuze-guc-katmaya-devam-ediyoruz-yeni-sevkiyatlar-yolda-74'),
        d('Ukrayna', '19', 'ihracatta-hiz-kesmiyoruz-ukrayna%E2%80%99ya-19-yeni-troleybus-87', 'Şubat 2026'),
        d('Ukrayna', '100. araç', 'yeni-tasarimimizla-ukrayna%E2%80%99ya-100-troleybusumuzu-teslim-ettik-94'),
      ],
    },
    {
      id: 'ev', name: 'Ultra LF12 EV', type: '12 m solo · elektrikli', group: 'Elektrikli', image: 'ev', source: 'ev',
      highlights: [['Batarya', '350 kWh'], ['Menzil', '>300 km'], ['Güç', '240 kW']],
      specs: [['Boyutlar (U × G × Y)', '12.270 × 2.540 × 3.400 mm'], ['Motor', 'Sıvı soğutmalı PMSM, 240 kW (ops. hub motor)'], ['Batarya', 'LFP, 350 kWh, 600 V'], ['Şarj', '3 saat (120 kW DC)'], ['Yerleşim', '26 oturan + 62 ayakta + sürücü (ops. 32 + 51)'], ['Akslar', 'Ön ZF bağımsız süspansiyonlu, arka ZF portal'], ['Giriş yüksekliği', '340 mm'], ['Fren', 'Knorr-Bremse EBS, rejeneratif'], ['Sürücü destek', ADAS + ', PAEBS, ayna kamera']],
      timeline: [{ year: '2021', text: '1. nesil, seri üretim', source: 'not' }, { year: '2024', text: '2. nesil konseptine geçiş', source: 'evKonsept' }],
      deliveries: [
        d('Duşanbe, Tacikistan', '30', 'dusanbe-belediyesi\'ne-30-adet-elektrikli-otobus-36', 'Mart 2024'),
        d('Belgrad, Sırbistan', '2', 'belgrad%E2%80%99a-2-adet-elektrikli-ultra-lf12ev-93', 'Nisan 2026; bir yıl önce de sevkiyat yapıldı'),
      ],
    },
    {
      id: 'l9', name: 'Ultra L9', type: 'Servis / şehirler arası', group: 'Servis', source: 'not',
      highlights: [['Yerleşim', '35 + 1']],
      specs: [['Yerleşim', '35 + 1']],
      timeline: [],
      deliveries: [
        d('Bulgaristan (öğrenci servisi)', '64', 'bulgaristan%E2%80%99a-64-adet-akia-ultra-l9-teslimatlarimiz-tamamlandi-44'),
        d('Bohtar, Tacikistan', '2', 'akia-ultra-le8-ve-ultra-l9-otobuslerimiz-tacikistan-bohtar-sehrinde-hizmete-girdi-42', 'Ocak 2024'),
      ],
    },
  ],
  factories: [
    { name: 'Bursa İnegöl', place: 'Türkiye', facts: [
      { text: '2014’te açıldı; yıllık 1.600 araç, 9 model.', source: 'not' },
      { text: '2026’da ikinci tesis açıldı.', source: 'not' },
      { text: 'Yıllık 1.600 otobüs kapasiteli yeni fabrika için onay haberi.', source: 'ret' },
    ] },
    { name: 'Duşanbe Üretim Tesisi', place: 'Tacikistan', facts: [
      { text: 'Avesto Group ile ortak tesis; 14 Şubat 2018’de açıldı.', source: 'dusanbeAcilis' },
      { text: 'Yıllık 500 araç, 6 model.', source: 'not' },
      { text: 'Ortak girişimin sunumunda kapasite tek vardiyada 350 otobüs.', source: 'unescap' },
    ] },
    { name: 'AR-GE Merkezi', place: 'Türkiye', facts: [{ text: '2018’de kuruldu.', source: 'not' }] },
  ],
  tenders: [
    { year: 2021, count: 1, total: 558_000_000, ikns: ['2021/389900'] },
    { year: 2022, count: 1, total: 816_200_000, ikns: ['2022/1244895'] },
    { year: 2023, count: 1, total: 850_000_000, ikns: ['2023/442413'] },
    { year: 2026, count: 4, total: 16_920_575_000, ikns: ['2026/470419', '2026/970432', '2026/1022304', '2026/2037531'] },
  ],
};

export const BUS_MAKERS: BusMaker[] = [AKIA];
