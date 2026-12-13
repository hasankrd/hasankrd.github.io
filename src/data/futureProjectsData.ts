/**
 * Istanbul Rail Transit: Under Construction & Planned Projects Data
 * (İnşaatı Devam Eden ve Proje Aşamasındaki Raylı Sistem Hatları)
 */

export interface FutureProjectLine {
  id: string;
  code: string;
  name: string;
  shortName: string;
  category: 'construction' | 'project';
  color: string;
  statusText: string;
  progressPercent?: number; // e.g. 85 for 85%
  targetYear?: string; // e.g. "2025" or "2026"
  targetSource?: string; // Hedef açılış tarihinin kaynağı
  progressDetailsUrl?: string; // İlerleme detayları için dış kaynak bağlantısı
  progressAsOf?: string; // İlerleme verisinin tarihi (ör. "Ekim 2026 sonu")
  progressSource?: string; // İlerleme verisinin kaynağı
  contractor?: string; // Yüklenici firma / iş ortaklığı
  contractorLinks?: { label: string; url: string }[]; // Yüklenicinin kendi sitesindeki proje sayfası
  tenderDate?: string; // İhale sonucunun tarihi (ör. "Ocak 2025")
  tenderAmount?: string; // İhale (sözleşme) bedeli, okunabilir metin
  vehicles?: {
    label: string;
    value: string;
    sources: { label: string; url: string }[];
  }[];
  officialPosts?: {
    platform: 'X' | 'YouTube';
    account: string;
    url: string;
    date?: string; // X gönderilerinde tarih, gönderi kimliğinden hesaplandı
    title?: string; // 2–4 kelimelik kısa başlık (gönderi/video içeriğinden)
  }[];
  // Proje aşamasındaki hatlar: ilerleme % yerine aşama adımları
  projectStages?: {
    label: string; // ör. "Etüt-proje", "ÇED", "Yatırım programı"
    status: 'done' | 'current' | 'pending';
    date?: string;
    note?: string;
    sources?: { label: string; url?: string }[]; // url yoksa kaynak adı düz metin gösterilir
  }[];
  // Proje hatlarının sınıfı (İBB faaliyet raporu / Raylı Sistem D.B. sınıflandırması)
  // 1: Ön fizibilite ve güzergâh etütleri tamamlanan, 2: devam eden, 3: Kesin proje, 4: Proje
  projectClass?: 1 | 2 | 3 | 4;
  // Panelin en üstünde gösterilen önemli not (ör. hattın bölünmesi, kapsam değişikliği)
  notice?: { title: string; text: string; sources?: { label: string; url?: string }[] };
  // Güzergah/istasyon konumlarının kaynağı (özellikle resmi koordinat yayımlanmamış proje hatlarında)
  routeSource?: { text: string; sources?: { label: string; url?: string }[] }; // url yoksa kaynak adı düz metin gösterilir
  // İBB faaliyet raporlarında hattın yıl yıl nasıl geçtiği; text yoksa "bilgi yok" gösterilir
  activityReports?: { year: string; text?: string }[];
  // İBB Yatırım ve Hizmet Programı kalemleri (tutarlar bin TL)
  investmentPrograms?: {
    year: string;
    url?: string; // programın PDF bağlantısı (varsa)
    items: { name: string; endYear: string; amountThousandTL: number; foreignCredit?: boolean }[];
  }[];
  // Aynı hattın başka bölümdeki kaydına bağlantı (ör. proje etabından inşaatı süren etaba)
  relatedLine?: { id: string; label: string };
  // Birden fazla ilgili hat gerektiğinde ek bağlantılar (relatedLine'dan sonra gösterilir)
  relatedLines?: { id: string; label: string }[];
  // Açılır "Teknik Detaylar" bölümü (ör. faaliyet raporundaki proje parametreleri)
  technicalDetails?: {
    rows: { label: string; value: string }[];
    notes?: string[];
    sources: { label: string; url?: string }[];
  };
  designer?: string; // Proje müellifi (projeyi hazırlayan firma)
  designerSources?: { label: string; url: string }[];
  chronology?: {
    date: string;
    text: string;
    sources: { label: string; url?: string }[]; // url yoksa kaynak adı düz metin gösterilir
  }[];
  authority: 'İBB' | 'UAB';
  authorityFullName: string;
  lengthKm?: number; // açık kaynaklarda yoksa boş bırakılır, arayüzde "—" görünür
  stationCount?: number;
  description: string;
  coordinates: [number, number][]; // [lng, lat] for line polyline
  stations: {
    name: string;
    coordinates?: [number, number]; // [lng, lat] — Hasan'dan alınana kadar boş kalabilir
    isTransfer?: boolean;
    transfers?: string[];
  }[];
}

export const UNDER_CONSTRUCTION_LINES: FutureProjectLine[] = [
  {
    id: 'const-m1b-kirazli-halkali-universite',
    code: 'M1B',
    name: 'Kirazlı - Halkalı Üniversite Uzatması',
    shortName: 'Kirazlı - Halkalı Üniversite',
    category: 'construction',
    color: '#EE2229',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %26 (Ekim 2026 sonu) — kaynak: İBB Çözüm Merkezi,
    // metrometre.com/hat/1-m1b-kirazli-halkali-universite (19.11.2026) üzerinden.
    // Hedef açılış: metrometre.com'un tahmini (Aralık 2029); sayfa bu tarih için ayrı kaynak göstermiyor.
    progressPercent: 26,
    targetYear: 'Aralık 2029',
    targetSource: 'metrometre.com (tahmini)',
    progressAsOf: 'Ekim 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    progressDetailsUrl: 'https://metrometre.com/hat/1-m1b-kirazli-halkali-universite',
    // Yüklenici ve ihale: "Kirazlı-Halkalı Üniversite Metro Hattı İnşaat ve Elektromekanik
    // İşler ile M1 Hattı Elektromekanik İşi" — en düşük teklif 21.982.861.000 TL (haberler.com,
    // haber.sol.org.tr); ihale Kalyon-Özgün ortaklığına verildi (Evrensel, 05.01.2025).
    contractor: 'Kalyon İnşaat – Özgün Yapı İş Ortaklığı',
    contractorLinks: [{ label: 'Kalyon İnşaat proje sayfası', url: 'https://kalyoninsaat.com/projelerimiz/rayli-sistem-projeleri/kirazli-halkali-universite-metrosu/' }],
    tenderDate: 'Ocak 2025',
    tenderAmount: '21,98 milyar TL',
    vehicles: [
      {
        label: 'Araç sayısı',
        value: '272 metro aracı (68 set × 4 vagon)',
        sources: [
          { label: 'Yatırımlar', url: 'https://yatirimlar.com/haber/ibb-100-yeni-metro-aracinin-ilk-setini-tanitti-272-yeni-metro-aracinin-alim-surecini-baslatti_255214' },
          { label: 'CNN Türk', url: 'https://www.cnnturk.com/video/turkiye/istanbula-ucuncu-surucusuz-metro-hatti-geliyor-803904' },
        ],
      },
      {
        label: 'Finansman',
        value: '571,2 milyon € (2026\'da onaylanan dış borçlanma)',
        sources: [
          { label: 'Türkiye Today', url: 'https://www.turkiyetoday.com/business/istanbul-approves-1b-borrowing-for-422-metro-train-cars-3219942' },
          { label: 'Yatırımlar', url: 'https://yatirimlar.com/haber/ibb-100-yeni-metro-aracinin-ilk-setini-tanitti-272-yeni-metro-aracinin-alim-surecini-baslatti_255214' },
        ],
      },
      {
        label: 'Durum',
        value: 'Alım süreci Ağustos 2026 itibarıyla başlatıldı; üretici henüz açıklanmadı.',
        sources: [
          { label: 'Yatırımlar', url: 'https://yatirimlar.com/haber/ibb-100-yeni-metro-aracinin-ilk-setini-tanitti-272-yeni-metro-aracinin-alim-surecini-baslatti_255214' },
        ],
      },
      {
        label: 'İşletme',
        value: 'Sürücüsüz; 80 km/s azami hız (2018 planı)',
        sources: [
          { label: 'CNN Türk', url: 'https://www.cnnturk.com/video/turkiye/istanbula-ucuncu-surucusuz-metro-hatti-geliyor-803904' },
        ],
      },
      {
        label: 'Araç üstü sinyalizasyon',
        value: 'ASELSAN (Yenikapı–Otogar–Havalimanı–Kirazlı–Halkalı hattı için CBTC)',
        sources: [
          { label: 'Hürriyet Daily News', url: 'https://hurriyetdailynews.com/turkeys-defense-giant-aselsan-signs-20-mln-deal-with-metro-istanbul-140991' },
          { label: 'Metro İstanbul', url: 'https://metro.istanbul/Content/assets/uploaded/Metro_İstanbul_Kurumsal_Hizmetleri_2021.pdf' },
        ],
      },
      {
        label: '2017 planı',
        value: 'İlk ihalede 272 aracın CRRC\'den alınması öngörülmüştü (2,45 milyar TL).',
        sources: [
          { label: 'RailTurkey', url: 'https://railturkey.org/2016/06/14/kirazli-halkali-metro-project/' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '15.11.2025', title: 'Barbaros–Malazgirt kazısı', url: 'https://x.com/alpkokin_pelin/status/1989762038307156431' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '04.06.2026', title: 'Şantiyede ekip buluşması', url: 'https://x.com/nuriaslan_tr/status/2062612093723988328' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '29.07.2026', title: 'Şantiyede tünel incelemesi', url: 'https://x.com/nuriaslan_tr/status/2082508569321086991' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '16.10.2025', title: 'İlk etapta yapım incelemesi', url: 'https://x.com/RAYLISISTEM_DB/status/1978809406239191132' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '05.06.2026', title: 'Peron tünellerinde kaplama', url: 'https://x.com/RAYLISISTEM_DB/status/2062837828485013996' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '29.07.2026', title: 'Başkanvekiliyle saha incelemesi', url: 'https://x.com/RAYLISISTEM_DB/status/2082545020893085904' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '03.12.2026', title: 'Kazı ve kamu tasarrufu', url: 'https://x.com/RAYLISISTEM_DB/status/2128526459677360383' },
      { platform: 'YouTube', account: 'İBB TV', date: '25.03.2021', title: 'Yapım yeniden başlıyor', url: 'https://www.youtube.com/watch?v=w9IZ8htpVlM' },
      { platform: 'YouTube', account: 'İBB TV', date: '27.03.2021', title: 'Yapımı yeniden başlatıyoruz', url: 'https://www.youtube.com/watch?v=nJuvKKI6aAE' },
      { platform: 'YouTube', account: 'İBB TV', date: '05.01.2026', title: 'Yapım devam ediyor', url: 'https://www.youtube.com/watch?v=ywIStZa8n-k' },
    ],
    chronology: [
      {
        date: '3 Mart 2017',
        text: 'İlk ihale yapıldı; aynı yıl yer teslimiyle yapıma başlandı.',
        sources: [
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/iki-ilceyi-birbirine-baglayacak-kirazli-halkali-metrosunda-yeni-gelisme-p106149' },
          { label: 'Yeni Birlik (İBB açıklaması)', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
        ],
      },
      {
        date: 'Aralık 2017 – Ocak 2018',
        text: 'Ödenek yetersizliği ve kredi bulunamaması nedeniyle yapım tamamen durdu. Fiziki ilerleme İBB\'ye göre %2,5; bazı kaynaklarda %4.',
        sources: [
          { label: 'Yeni Birlik (İBB açıklaması)', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
          { label: 'ANKA', url: 'https://ankahaber.net/haber/detay/ibbnin_kirazlihalkali_metrosu_icin_ihale_yapildi_206195' },
        ],
      },
      {
        date: 'Aralık 2020',
        text: 'İBB, bu hat dahil 4 metro hattı için 580 milyon dolarlık Eurobond ihraç etti; Kirazlı–Halkalı\'ya 170 milyon € ayrıldı.',
        sources: [
          { label: 'İBB Finansman', url: 'https://finansman.ibb.istanbul/en/?p=1429' },
          { label: 'Yeni Birlik (İBB açıklaması)', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
        ],
      },
      {
        date: 'Şubat – Mart 2021',
        text: 'Kirazlı–Fatih arasını kapsayan 1. etapta yapım işleri yeniden başlatıldı.',
        sources: [
          { label: 'Yeni Birlik (İBB açıklaması)', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
          { label: 'İBB TV', url: 'https://www.youtube.com/watch?v=w9IZ8htpVlM' },
          { label: 'İBB TV', url: 'https://www.youtube.com/watch?v=nJuvKKI6aAE' },
        ],
      },
      {
        date: '2022',
        text: 'Yüklenici tek taraflı fesih hakkını kullandı ve çalışmalar durdu. Haziran 2022\'de İBB, fiziki ilerlemenin %15\'i geçemediğini belirterek yeniden ihaleye çıkılacağını açıkladı.',
        sources: [
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/iki-ilceyi-birbirine-baglayacak-kirazli-halkali-metrosunda-yeni-gelisme-p106149' },
          { label: 'Ekonomim', url: 'https://www.ekonomim.com/gundem/istanbulda-yapimi-devam-eden-iki-metro-hattinin-ihalesi-yenilenecek-haberi-662012' },
        ],
      },
      {
        date: 'Kasım 2024',
        text: 'Yeniden yapılan ihaleye 6 firma teklif verdi; en düşük teklif Kalyon İnşaat – Özgün Yapı İş Ortaklığı\'ndan geldi.',
        sources: [
          { label: 'ANKA', url: 'https://ankahaber.net/haber/detay/ibbnin_kirazlihalkali_metrosu_icin_ihale_yapildi_206195' },
        ],
      },
      {
        date: 'Aralık 2024',
        text: 'Sözleşme imzalandı; işin süresi 1440 gün, hattın Aralık 2028 itibarıyla teslimi planlanıyor.',
        sources: [
          { label: 'Kalyon İnşaat', url: 'https://kalyoninsaat.com/projelerimiz/rayli-sistem-projeleri/kirazli-halkali-universite-metrosu/' },
        ],
      },
      {
        date: 'Ocak 2025',
        text: 'İhalenin 21,98 milyar TL ile Kalyon İnşaat – Özgün Yapı İş Ortaklığı\'na verildiği kamuoyuna duyuruldu.',
        sources: [
          { label: 'Evrensel', url: 'https://www.evrensel.net/haber/538998/ibbnin-metro-ihalesi-kalyon-ozgun-ortakligina-gitti' },
        ],
      },
    ],
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Uzunluk ve istasyon sayısı: İBB Raylı Sistemler Dairesi Başkanlığı (X, Haziran 2026)
    lengthKm: 6.2,
    stationCount: 5,
    description: 'M1B hattını Kirazlı\'dan batıya doğru uzatarak Barbaros, Malazgirt, Mimar Sinan, Fatih ve Halkalı Üniversite istasyonlarına bağlayan 6.2 km\'lik metro etabı.',
    coordinates: [
      // Güzergah: istasyon konumları verilen kesin koordinatlar; ara kıvrımlar güzergah görselinden (yaklaşık)
      [28.842377, 41.031818], // Kirazlı
      [28.841671, 41.027595],
      [28.840290, 41.025068],
      [28.836556, 41.023481], // Barbaros
      [28.832894, 41.022747],
      [28.828200, 41.022094], // Malazgirt
      [28.822026, 41.022676],
      [28.817111, 41.024592], // Mimar Sinan
      [28.812142, 41.026437],
      [28.807333, 41.028164],
      [28.802886, 41.028472], // Fatih
      [28.800749, 41.029280],
      [28.797330, 41.032074],
      [28.793056, 41.034248],
      [28.789636, 41.034683], // Halkalı Üniversite
    ],
    stations: [
      { name: 'Barbaros', coordinates: [28.836556, 41.023481] },
      { name: 'Malazgirt', coordinates: [28.828200, 41.022094] },
      { name: 'Mimar Sinan', coordinates: [28.817111, 41.024592], isTransfer: true, transfers: ['M9'] },
      { name: 'Fatih', coordinates: [28.802886, 41.028472] },
      { name: 'Halkalı Üniversite', coordinates: [28.789636, 41.034683] },
    ],
  },
  {
    id: 'const-m7-mahmutbey-hastane',
    code: 'M7',
    name: 'Mahmutbey - Hastane Uzatması',
    shortName: 'Mahmutbey - Hastane',
    category: 'construction',
    color: '#F490B3',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %57,5 (Eylül 2026 sonu) — kaynak: İBB Çözüm Merkezi,
    // metrometre.com/hat/69-m7-mahmutbey-hastane (19.11.2026) üzerinden.
    // Hedef açılış: metrometre.com (Aralık 2028; Ekim 2026'da Haziran 2028'den ertelendi).
    progressPercent: 57.5,
    progressAsOf: 'Eylül 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Aralık 2028',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/69-m7-mahmutbey-hastane',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Uzunluk, istasyon sayısı ve istasyon adları: metrometre.com
    lengthKm: 7.2,
    stationCount: 6,
    // Yüklenici ve ihale: 11 Temmuz 2017 ihalesi, 3,049 milyar TL (Emlaknews, Birgün);
    // IC İçtaş projeyi kendi sitesinde "devam ediyor" olarak gösteriyor.
    contractor: 'Makyol – Astur – IC İçtaş İş Ortaklığı',
    contractorLinks: [{ label: 'IC İçtaş proje sayfası', url: 'https://www.ictas.com.tr/proje/mahmutbey-bahcesehir-esenyurt-metro/' }],
    tenderDate: 'Temmuz 2017',
    tenderAmount: '3,05 milyar TL',
    description: 'M7 hattını Mahmutbey\'den batıya doğru uzatarak Bölge Parkı, Atatürk Mahallesi, Toplu Konutlar, Tema Park ve Hastane istasyonlarına bağlayan 7,2 km\'lik metro etabı.',
    relatedLine: { id: 'proj-m7-hastane-esenyurt', label: 'Proje aşamasındaki Hastane–Esenyurt Meydanı uzatmasını göster' },
    coordinates: [
      // Güzergah: istasyonlar verilen kesin koordinatlar; ara kıvrımlar Hasan'ın paylaştığı şema ve harita görüntüsünden (yaklaşık)
      [28.831071, 41.055151], // Mahmutbey
      [28.830269, 41.056298],
      [28.829765, 41.057733],
      [28.829552, 41.059321],
      [28.829378, 41.060961],
      [28.828899, 41.062181],
      [28.828015, 41.063088],
      [28.826758, 41.063604],
      [28.825267, 41.063669],
      [28.823580, 41.063337],
      [28.821957, 41.062842],
      [28.820290, 41.062161],
      [28.818769, 41.061556], // Bölge Parkı
      [28.817016, 41.056875],
      [28.813061, 41.053994],
      [28.797558, 41.051797], // Atatürk Mahallesi
      [28.794292, 41.053021],
      [28.791825, 41.055188],
      [28.788508, 41.055067], // Toplu Konutlar
      [28.782849, 41.056508],
      [28.777877, 41.058182],
      [28.772825, 41.058333], // Tema Park
      [28.770070, 41.057157],
      [28.767042, 41.056505],
      [28.763036, 41.056350], // Hastane
    ],
    stations: [
      { name: 'Bölge Parkı', coordinates: [28.818769, 41.061556] },
      { name: 'Atatürk Mahallesi', coordinates: [28.797558, 41.051797], isTransfer: true, transfers: ['M9'] },
      { name: 'Toplu Konutlar', coordinates: [28.788508, 41.055067] },
      { name: 'Tema Park', coordinates: [28.772825, 41.058333], isTransfer: true, transfers: ['M11'] },
      { name: 'Hastane', coordinates: [28.763036, 41.05635] },
    ],
    vehicles: [
      {
        label: 'İşletme',
        value: 'Bu etap M7 filosuyla işletilecek; sürücüsüz, 4 vagonlu setler.',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/istanbul-driverless-metro-line-m7-opens/57678.article' },
        ],
      },
      {
        label: 'Üretici',
        value: 'Hyundai Rotem (Hyundai Eurotem ortaklığı ile)',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/istanbul-driverless-metro-line-m7-opens/57678.article' },
        ],
      },
      {
        label: 'İlk sipariş (2016)',
        value: '75 set × 4 vagon = 300 araç; 316 milyon $; teslimat 2016–2021',
        sources: [
          { label: 'Railway Gazette', url: 'https://railwaygazette.com/istanbul-metro-line-m7-trains-ordered/42409.article' },
        ],
      },
      {
        label: 'Uzatma için ek setler',
        value: '20 tren seti daha (toplam 95 set); teslim durumu bilinmiyor.',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/48223.article' },
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/istanbul-driverless-metro-line-m7-opens/57678.article' },
        ],
      },
      {
        label: 'Bugünkü M7 filosu',
        value: '80 araç; Sakarya\'da üretilen 144 yeni aracın 104\'ü mevcut M7 hattına katılacak.',
        sources: [
          { label: 'DonanımHaber', url: 'https://www.donanimhaber.com/sakarya-da-uretilen-yeni-metro-araclari-istanbul-a-geliyor--200278' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '22.06.2022', title: 'Tema Park\'ta kazı-destek', url: 'https://x.com/alpkokin_pelin/status/1539662533216194560' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '07.08.2022', title: 'Toplu Konut top-down kazısı', url: 'https://x.com/alpkokin_pelin/status/1556199471117213698' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '25.09.2022', title: 'Tema Park temel betonu', url: 'https://x.com/alpkokin_pelin/status/1574009107463413763' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '28.09.2022', title: 'TBM montajı başladı', url: 'https://x.com/alpkokin_pelin/status/1575063479991816192' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '07.10.2022', title: 'Şantiyede gece gündüz mesai', url: 'https://x.com/alpkokin_pelin/status/1578273898659213312' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '17.01.2023', title: '2. TBM kazıya başladı', url: 'https://x.com/alpkokin_pelin/status/1615333472653959171' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '26.02.2023', title: 'İmalatlar hızla sürüyor', url: 'https://x.com/alpkokin_pelin/status/1629781422390013952' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '24.05.2023', title: 'Tünel kazıları sürüyor', url: 'https://x.com/alpkokin_pelin/status/1661282441124884480' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '10.08.2023', title: '1. etaptan saha görüntüleri', url: 'https://x.com/alpkokin_pelin/status/1689536679390879744' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '15.08.2023', title: 'TBM geçişi öncesi kontrol', url: 'https://x.com/alpkokin_pelin/status/1691484474859560960' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '17.08.2023', title: 'TBM geçişi gerçekleşti', url: 'https://x.com/alpkokin_pelin/status/1692187101238824995' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '01.11.2023', title: '1. etapta %30\'a yaklaşıldı', url: 'https://x.com/alpkokin_pelin/status/1719676245577728012' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '05.06.2026', title: 'Şantiyede yapım incelemesi', url: 'https://x.com/nuriaslan_tr/status/2062953841700868418' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '18.05.2023', title: 'Öğrencilerin şantiye ziyareti', url: 'https://x.com/RAYLISISTEM_DB/status/1659179643134410752' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '04.08.2023', title: 'Tünel ve istasyon yapımı', url: 'https://x.com/RAYLISISTEM_DB/status/1687530802341412874' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '18.08.2023', title: 'TBM geçişi tamamlandı', url: 'https://x.com/RAYLISISTEM_DB/status/1692495405521531148' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '05.06.2026', title: 'İstasyon kazısı ve TBM', url: 'https://x.com/RAYLISISTEM_DB/status/2062920494517506154' },
      { platform: 'YouTube', account: 'İBB TV', date: '15.07.2021', title: 'Metro Esenyurt\'a uzanıyor', url: 'https://www.youtube.com/watch?v=YZVRItal8jw' },
      { platform: 'YouTube', account: 'İBB TV', date: '30.08.2021', title: 'İnşaatı başlatıyoruz', url: 'https://www.youtube.com/watch?v=9cNpJlzG2kk' },
      { platform: 'YouTube', account: 'İBB TV', date: '31.08.2021', title: 'İlk harç döküldü', url: 'https://www.youtube.com/watch?v=QrfT-Bk6_RY' },
      { platform: 'YouTube', account: 'İBB TV', date: '12.10.2022', title: 'TBM kazıya hazırlanıyor', url: 'https://www.youtube.com/watch?v=tznchruutoY' },
      { platform: 'YouTube', account: 'İBB TV', date: '17.11.2022', title: 'Tünel kazıları başlıyor', url: 'https://www.youtube.com/watch?v=yJ_sbaXQylg' },
      { platform: 'YouTube', account: 'İBB TV', date: '13.12.2022', title: 'İTÜ öğrencileri şantiyede', url: 'https://www.youtube.com/watch?v=FnSBWUU_L6k' },
      { platform: 'YouTube', account: 'İBB TV', date: '26.08.2023', title: 'İlerleme %25\'e ulaştı', url: 'https://www.youtube.com/watch?v=tfOBIx6KIcA' },
      { platform: 'YouTube', account: 'İBB TV', date: '25.12.2023', title: 'Tünel istasyonlara ulaştı', url: 'https://www.youtube.com/watch?v=120XinVt_Mg' },
      { platform: 'YouTube', account: 'İBB TV', date: '03.07.2024', title: 'Çalışmalar ilerliyor', url: 'https://www.youtube.com/watch?v=a5jAgyHQJ2k' },
    ],
    chronology: [
      {
        date: '11 Temmuz 2017',
        text: 'Mahmutbey–Bahçeşehir–Esenyurt hattının ihalesi yapıldı; 3,05 milyar TL bedelle Makyol–Astur–IC İçtaş ortaklığı aldı.',
        sources: [
          { label: 'Birgün', url: 'https://www.birgun.net/haber/imamoglu-oyle-engellemeler-oyle-sikintilar-yasiyoruz-ki-bazen-insan-utanc-duyuyor-410341' },
          { label: 'Emlaknews', url: 'https://www.emlaknews.com.tr/haberler/mahmutbey-esenyurt-metro-hattina-2-ilave-istasyon-geliyor/' },
        ],
      },
      {
        date: 'Ağustos – Eylül 2017',
        text: 'Sözleşme 21 Ağustos 2017\'de imzalandı, yer teslimi 5 Eylül 2017\'de yapıldı.',
        sources: [
          { label: 'Birgün', url: 'https://www.birgun.net/haber/imamoglu-oyle-engellemeler-oyle-sikintilar-yasiyoruz-ki-bazen-insan-utanc-duyuyor-410341' },
        ],
      },
      {
        date: '29 Aralık 2017',
        text: 'Aynı dönemde ihale edilen hatlarla birlikte bir yazıyla durduruldu; 2019\'a kadar fiziki olarak hiç başlanmadı.',
        sources: [
          { label: 'Birgün', url: 'https://www.birgun.net/haber/imamoglu-ndan-ibb-deki-akp-donemi-aciklamasi-tam-bir-israf-duzeni-kurmuslardi-333368' },
          { label: 'Hibya (İBB açıklaması)', url: 'https://hibya.com/esenyurt-metro-hattinda-calismalar-suruyor-907662' },
        ],
      },
      {
        date: 'Aralık 2020',
        text: 'İBB\'nin 580 milyon dolarlık Eurobond ihracından bu hatta 220 milyon € ayrıldı.',
        sources: [
          { label: 'İBB Finansman', url: 'https://finansman.ibb.istanbul/en/?p=1429' },
          { label: 'RailwayTurkey', url: 'https://www.railwayturkey.com/mahmutbey-metrosu-esenyurta-uzaniyor' },
        ],
      },
      {
        date: 'Ağustos 2021',
        text: 'Mahmutbey–Kanuni Sultan Süleyman Hastanesi ilk etabında yapım işleri başladı; ilk harç 30 Ağustos\'ta döküldü. O dönemki hedef 2024\'tü.',
        sources: [
          { label: 'İBB TV', url: 'https://www.youtube.com/watch?v=QrfT-Bk6_RY' },
          { label: 'Yeni Birlik', url: 'https://www.gazetebirlik.com/istanbul-haberleri/mahmutbey-metrosu-esenyurta-uzaniyor/66101' },
          { label: 'Haberler.com', url: 'https://www.haberler.com/haberler/mahmutbey-bahcesehir-esenyurt-metro-hatti-nin-ilk-14364056-haberi/' },
        ],
      },
      {
        date: 'Kasım 2022',
        text: 'Tünelleri açacak 2 TBM, Küçükçekmece Atakent\'teki şantiyeye indirildi.',
        sources: [
          { label: 'Birgün', url: 'https://www.birgun.net/haber/imamoglu-oyle-engellemeler-oyle-sikintilar-yasiyoruz-ki-bazen-insan-utanc-duyuyor-410341' },
        ],
      },
      {
        date: 'Ağustos 2023',
        text: 'Tema Hastanesi bölümünden Mahmutbey yönüne ilerleyen TBM kazısında 2,2 km tamamlandı.',
        sources: [
          { label: 'Medyascope', url: 'https://medyascope.tv/2023/08/17/ekrem-imamoglu-istanbulun-batisina-ilk-metronun-erisimi-basliyor/' },
        ],
      },
      {
        date: 'Nisan 2026',
        text: 'İBB, ilk etapta fiziki ilerlemenin %53\'e ulaştığını ve hedefin 2027 sonu olduğunu açıkladı.',
        sources: [
          { label: 'T24', url: 'https://t24.com.tr/gundem/besiktastan-esenyurta-uzanan-metro-hatti-2027de-acilacak-ibbnin-devraldigi-metro-projesinde-ilerlemeler-suruyor,1314746' },
        ],
      },
      {
        date: 'Ekim 2026',
        text: 'Hedef açılış Aralık 2028\'e ertelendi; ilk TBM çıkışının Kasım 2026 sonunda yapılması planlandı.',
        sources: [
          { label: 'RayHaber', url: 'https://rayhaber.com/2026/10/mahmutbey-esenyurt-metrosunda-2028-yili-sonu-hedefleniyor/' },
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/69-m7-mahmutbey-hastane' },
        ],
      },
    ],
  },
  {
    id: 'const-m7-yildiz-kabatas',
    code: 'M7',
    name: 'Yıldız - Kabataş Uzatması',
    shortName: 'Yıldız - Kabataş',
    category: 'construction',
    color: '#F490B3',
    // metrometre.com hattı "Beklemede" gösteriyor: kaba inşaat Temmuz 2026'da bitti, ikmal ihalesi bekleniyor.
    statusText: 'Beklemede',
    // Fiziki ilerleme: %68,6 (Ekim 2026 sonu) — kaynak: İBB Çözüm Merkezi,
    // metrometre.com/hat/3-m7-yildiz-kabatas (19.11.2026) üzerinden. Açılış hedefi açıklanmadı.
    progressPercent: 68.6,
    progressAsOf: 'Ekim 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Açıklanmadı',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/3-m7-yildiz-kabatas',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Uzunluk ve istasyon sayısı: metrometre.com (3,2 km, 3 istasyon — Yıldız dahil).
    // Not: Alarko 2025 faaliyet raporu Kabataş–Yıldız kesimini 2,6 km / 2 istasyon,
    // İBB Raylı Sistemler (20.04.2026) ise 4,5 km / 2 istasyon olarak veriyor.
    lengthKm: 3.2,
    stationCount: 3,
    // Yüklenici: Alsim Alarko; 14.05.2015 KAP duyurusu — Mecidiyeköy–Kabataş kesimi ve depo inşaatı
    // + tüm hattın ince işleri ve elektromekanik sistemleri, 369 milyon € (KDV hariç) (Borsatek).
    contractor: 'Alsim Alarko',
    contractorLinks: [{ label: 'Alarko proje sayfası', url: 'https://alarko.com.tr/en/projects/istanbul-metro-kabatas-mecidiyekoy-mahmutbey-rail-system-line/' }],
    tenderDate: 'Mayıs 2015',
    tenderAmount: '369 milyon € (tüm M7 Kabataş–Mahmutbey paketi)',
    description: 'M7 hattını Yıldız\'dan Beşiktaş üzerinden Kabataş\'a uzatarak T1, F1 ve vapur iskeleleriyle bağlayacak etap.',
    coordinates: [
      // YAKLAŞIK güzergah: Yıldız mevcut harita verisinden; Beşiktaş ve Kabataş Wikipedia koordinatlarından.
      [29.009844, 41.054006], // Yıldız
      [29.0074, 41.0436], // Beşiktaş
      [29.0, 41.0392],
      [28.993, 41.0347], // Kabataş
    ],
    stations: [
      { name: 'Beşiktaş', coordinates: [29.0074, 41.0436] },
      { name: 'Kabataş', coordinates: [28.993, 41.0347], isTransfer: true, transfers: ['T1', 'F1'] },
    ],
    vehicles: [
      {
        label: 'İşletme',
        value: 'Bu etap mevcut M7 filosuyla işletilecek; sürücüsüz, 4 vagonlu setler.',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/istanbul-driverless-metro-line-m7-opens/57678.article' },
        ],
      },
      {
        label: 'Üretici',
        value: 'Hyundai Rotem (Hyundai Eurotem ortaklığı ile)',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/istanbul-driverless-metro-line-m7-opens/57678.article' },
          { label: 'RailTurkey', url: 'https://tr.railturkey.org/2016/07/08/kabatas-mecidiyekoy-mahmutbey-metro-projesi/' },
        ],
      },
      {
        label: 'Bugünkü M7 filosu',
        value: '80 araç; Sakarya\'da üretilen 144 yeni aracın 104\'ü mevcut M7 hattına katılacak.',
        sources: [
          { label: 'DonanımHaber', url: 'https://www.donanimhaber.com/sakarya-da-uretilen-yeni-metro-araclari-istanbul-a-geliyor--200278' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '18.05.2023', title: 'Arkeoloji kazıları sürüyor', url: 'https://x.com/alpkokin_pelin/status/1658947213538590728' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '21.07.2023', title: 'Tünel ve istasyon işleri', url: 'https://x.com/RAYLISISTEM_DB/status/1682323784299077633' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '25.04.2025', title: 'İstasyon yapımı sürüyor', url: 'https://x.com/RAYLISISTEM_DB/status/1915762812971815247' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '06.05.2025', title: 'Hız kesmeden çalışma', url: 'https://x.com/RAYLISISTEM_DB/status/1919776327634227446' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '07.05.2025', title: 'Kabataş\'ta yönetici incelemesi', url: 'https://x.com/RAYLISISTEM_DB/status/1920150685208723896' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '20.04.2026', title: 'Nuri Aslan saha incelemesi', url: 'https://x.com/RAYLISISTEM_DB/status/2046275799029010708' },
    ],
    chronology: [
      {
        date: 'Mayıs 2015',
        text: 'Mecidiyeköy–Kabataş kesimi ve tüm hattın elektromekanik işleri 369 milyon € (KDV hariç) bedelle Alsim Alarko\'ya verildi; inşaat törenle başlatıldı.',
        sources: [
          { label: 'Borsatek (KAP)', url: 'https://www.borsatek.com/alarko-metro-insaa-edecek-6307h/' },
          { label: 'Daily Sabah', url: 'https://dailysabah.com/istanbul/2015/05/21/new-metro-line-to-connect-istanbuls-mecidiyekoy-and-kabatas' },
        ],
      },
      {
        date: '2016',
        text: 'Beşiktaş istasyonu alanında İstanbul Arkeoloji Müzeleri kurtarma kazılarına başladı; Tunç Çağı\'na ait kurgan tipi mezarlar bulundu.',
        sources: [
          { label: 'Hürriyet Daily News', url: 'https://www.hurriyetdailynews.com/amp/new-istanbul-metro-station-to-open-in-besiktas-after-excavations-are-completed-117355' },
          { label: 'NTV', url: 'https://www.ntv.com.tr/sanat/kazilarda-besiktasin-arkeolojik-stratigrafisi-ortaya-cikarildi,2JOjfkWJ20aZOhbyNux-wg' },
        ],
      },
      {
        date: 'Kasım 2019',
        text: 'Mecidiyeköy–Kabataş arasındaki tünel kazıları tamamlandı; 6 Kasım\'da Fulya\'da TBM çıkarma töreni yapıldı.',
        sources: [
          { label: 'Hürriyet', url: 'https://www.hurriyet.com.tr/ekonomi/kabatas-mecidiyekoy-mahmutbey-metrosunda-sona-yaklasildi-41366502' },
          { label: 'bianet', url: 'https://bianet.org/haber/kabatas-mecidiyekoy-mahmutbey-metro-hattinda-tuneller-bitti-215335' },
        ],
      },
      {
        date: '2 Ocak 2023',
        text: 'Mecidiyeköy–Fulya–Yıldız kesimi açıldı; arkeolojik kazılar nedeniyle Yıldız–Kabataş bölümü geride kaldı.',
        sources: [
          { label: 'Medyascope', url: 'https://medyascope.tv/2023/01/02/mecidiyekoy-fulya-yildiz-metro-hatti-acildi/' },
          { label: 'Medyascope', url: 'https://medyascope.tv/2023/01/20/istanbulda-bir-ayda-uc-metro-hatti-aciliyor-metrolarda-son-durum-nedir/' },
        ],
      },
      {
        date: '25 Aralık 2024',
        text: 'İdari düzenlemeyle keşfi %20\'nin üzerinde artan işler Alsim Alarko sözleşmesinden çıkarıldı; Beşiktaş\'taki kazılar istasyonun gecikmesine ve tasarımın revizyonuna yol açmıştı.',
        sources: [
          { label: 'Alarko 2025 Faaliyet Raporu', url: 'https://www.alarko.com.tr/media/sptpwrcw/2025-faaliyet-raporu.pdf' },
        ],
      },
      {
        date: 'Şubat – Mart 2026',
        text: 'Kalan işler için ikmal ihalesine çıkıldı; ihale Mart\'ta iptal edildi.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/3-m7-yildiz-kabatas' },
        ],
      },
      {
        date: 'Temmuz – Ağustos 2026',
        text: 'Kabataş\'ta kaba inşaat tamamlandı, sahada çalışma durdu; Beşiktaş\'taki arkeolojik kazılar bitti.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/3-m7-yildiz-kabatas' },
        ],
      },
      {
        date: 'Eylül 2026',
        text: 'İBB, yeni ihale çalışmalarının sürdüğünü ve ihalenin EKAP\'ta yayımlanacağını bildirdi.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/3-m7-yildiz-kabatas' },
        ],
      },
    ],
  },
  {
    id: 'const-m12-goztepe-umraniye',
    code: 'M12',
    name: 'Göztepe - Ataşehir - Ümraniye Metro Hattı',
    shortName: 'Göztepe - Ümraniye',
    category: 'construction',
    color: '#CAD300',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %96 (Ekim 2026 sonu) — kaynak: İBB Çözüm Merkezi,
    // metrometre.com/hat/6-m12-goztepe-umraniye-metro-hatti (19.11.2026) üzerinden.
    // Hedef açılış: 19 Aralık 2026 (Nuri Aslan, İBB Meclisi Kasım 2026; metrometre).
    progressPercent: 96,
    progressAsOf: 'Ekim 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: '19 Aralık 2026',
    targetSource: 'metrometre.com (İBB açıklaması)',
    progressDetailsUrl: 'https://metrometre.com/hat/6-m12-goztepe-umraniye-metro-hatti',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Uzunluk ve istasyonlar: metrometre.com (12,4 km, 11 istasyon). İBB açıklamalarında 13 km geçiyor.
    lengthKm: 12.4,
    stationCount: 11,
    // Yüklenici: Gülermak–Nurol–Makyol Adi Ortaklığı (KAP, Gülermak iştirak listesi; Nurol).
    // Sözleşme 14.04.2017 (Nurol); ihale bedeli 2.469 milyon TL (CNN Türk).
    contractor: 'Gülermak – Nurol – Makyol İş Ortaklığı',
    contractorLinks: [{ label: 'Nurol proje haberi', url: 'https://nurol.com.tr/en?p=12352' }],
    tenderDate: 'Nisan 2017',
    tenderAmount: '2,47 milyar TL',
    description: 'Kadıköy Göztepe\'den Ataşehir ve Finans Merkezi üzerinden Ümraniye Kazım Karabekir\'e uzanan, Marmaray, M4 ve M5 ile aktarmalı sürücüsüz metro hattı.',
    coordinates: [
      // Güzergah: istasyonlar Hasan'ın verdiği kesin koordinatlar; ara kıvrımlar paylaşılan harita görüntüsünden (yaklaşık)
      [29.056411, 40.969222], // 60. Yıl Parkı
      [29.061160, 40.973686],
      [29.066631, 40.978708], // Tütüncü Mehmet Efendi
      [29.069364, 40.980406],
      [29.072305, 40.981053],
      [29.076983, 40.980106], // Sahrayıcedit
      [29.081773, 40.979552],
      [29.085550, 40.979756],
      [29.088689, 40.981287],
      [29.090566, 40.983195],
      [29.092067, 40.984911], // Yenisahra
      [29.095677, 40.986796],
      [29.100195, 40.988686],
      [29.104192, 40.990769], // Ataşehir
      [29.108422, 40.994533],
      [29.111179, 40.998016],
      [29.113947, 41.001619], // Finans Merkezi
      [29.115582, 41.003906],
      [29.115768, 41.005920],
      [29.114535, 41.007590],
      [29.112633, 41.008625], // Site
      [29.110629, 41.011511],
      [29.107511, 41.014297],
      [29.104405, 41.015683],
      [29.101681, 41.015950], // Atakent
      [29.098071, 41.016747],
      [29.096248, 41.019262],
      [29.096038, 41.022713],
      [29.096167, 41.025169],
      [29.096917, 41.027017], // Çarşı
      [29.097593, 41.028729],
      [29.099578, 41.030037],
      [29.101100, 41.030681], // SBÜ Hastanesi
      [29.103715, 41.032705],
      [29.104872, 41.034977],
      [29.104066, 41.037335],
      [29.101787, 41.039756],
      [29.100065, 41.041409],
      [29.098814, 41.042764], // Kazım Karabekir
    ],
    stations: [
      { name: '60. Yıl Parkı', coordinates: [29.056411, 40.969222] },
      { name: 'Tütüncü Mehmet Efendi', coordinates: [29.066631, 40.978708], isTransfer: true, transfers: ['Marmaray'] },
      { name: 'Sahrayıcedit', coordinates: [29.076983, 40.980106] },
      { name: 'Yenisahra', coordinates: [29.092067, 40.984911], isTransfer: true, transfers: ['M4'] },
      { name: 'Ataşehir', coordinates: [29.104192, 40.990769] },
      { name: 'Finans Merkezi', coordinates: [29.113947, 41.001619] },
      { name: 'Site', coordinates: [29.112633, 41.008625] },
      { name: 'Atakent', coordinates: [29.101681, 41.015950] },
      { name: 'Çarşı', coordinates: [29.096917, 41.027017], isTransfer: true, transfers: ['M5'] },
      { name: 'SBÜ Hastanesi', coordinates: [29.101100, 41.030681] },
      { name: 'Kazım Karabekir', coordinates: [29.098814, 41.042764] },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '24.05.2023', title: 'Kazım Karabekir betonarmesi', url: 'https://x.com/alpkokin_pelin/status/1661388745319350272' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '11.09.2024', title: 'Sakarya fabrika ziyareti', url: 'https://x.com/RAYLISISTEM_DB/status/1833919063883415918' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '05.08.2025', title: 'Kazım Karabekir incelemesi', url: 'https://x.com/nuriaslan_tr/status/1952729413419684278' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '18.10.2025', title: '40 aracın üretimi bitti', url: 'https://x.com/alpkokin_pelin/status/1979389034884374836' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '29.12.2025', title: 'Yeni araçların lansmanı', url: 'https://x.com/alpkokin_pelin/status/2005615561468686679' },
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '28.03.2026', title: 'Son çeyrek hedefi', url: 'https://x.com/alpkokin_pelin/status/2037833236609474714' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '13.08.2026', title: 'Vinç söküm çalışması', url: 'https://x.com/RAYLISISTEM_DB/status/2087902461730132476' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '30.10.2026', title: 'Sürücüsüz test sürüşü', url: 'https://x.com/nuriaslan_tr/status/2116126760366477478' },
      { platform: 'X', account: 'Nuri Aslan (İBB Başkanvekili)', date: '20.11.2026', title: '19 Aralık açılış duyurusu', url: 'https://x.com/nuriaslan_tr/status/2123802483315126492' },
      { platform: 'YouTube', account: 'İBB TV', date: '20.09.2019', title: 'Tünel kazı töreni', url: 'https://www.youtube.com/watch?v=xL9QiFqilA0' },
      { platform: 'YouTube', account: 'İBB TV', date: '04.05.2020', title: 'Şantiyede inceleme', url: 'https://www.youtube.com/watch?v=DjAzVmk5R-k' },
      { platform: 'YouTube', account: 'İBB TV', date: '05.08.2022', title: 'Çalışmalar sürüyor', url: 'https://www.youtube.com/watch?v=Xf5PdGV8ko0' },
      { platform: 'YouTube', account: 'İBB TV', date: '21.06.2023', title: 'Raylar döşeniyor', url: 'https://www.youtube.com/watch?v=OUA0ThtoS3g' },
      { platform: 'YouTube', account: 'İBB TV', date: '09.01.2024', title: 'Yapım %71\'e ulaştı', url: 'https://www.youtube.com/shorts/LoTsR64q-Jc' },
      { platform: 'YouTube', account: 'İBB TV', date: '12.08.2025', title: 'Çalışmalar hızla sürüyor', url: 'https://www.youtube.com/shorts/d9EupB-ChLs' },
      { platform: 'YouTube', account: 'İBB TV', date: '24.02.2026', title: 'Son ray kaynağı', url: 'https://www.youtube.com/watch?v=YIhlOCuN4eg' },
      { platform: 'YouTube', account: 'İBB TV', date: '07.04.2026', title: 'İlerleme %97', url: 'https://www.youtube.com/shorts/7x8RnS1h5co' },
      { platform: 'YouTube', account: 'İBB TV', date: '30.06.2026', title: 'Geri sayım başladı', url: 'https://www.youtube.com/shorts/Q5O4su2lGis' },
      { platform: 'YouTube', account: 'İBB TV', date: '06.10.2026', title: 'Test sürüşleri sürüyor', url: 'https://www.youtube.com/shorts/ACrwngXY2tg' },
    ],
    vehicles: [
      {
        label: 'Üretici',
        value: 'Hyundai Eurotem (Sakarya fabrikası); 40 aracın üretimi Ekim 2025\'te tamamlandı, ilk 8 set (32 vagon) Behiç Erkin Yerleşkesi\'ne sevk edildi.',
        sources: [
          { label: 'Pelin Alpkökin (X)', url: 'https://x.com/alpkokin_pelin/status/1979389034884374836' },
        ],
      },
      {
        label: 'Araç sayısı',
        value: 'Sakarya\'da üretilen 144 yeni metro aracının 40\'ı bu hatta kullanılacak.',
        sources: [
          { label: 'Karar', url: 'https://www.karar.com/sehir-haberleri/m7-yeni-metro-araclari-ne-zaman-gelecek-ibb-yeni-vagon-siparisi-ne-2045893' },
          { label: 'Nefes', url: 'https://www.nefes.com.tr/istanbula-144-yeni-metro-araci-3311' },
          { label: 'DonanımHaber', url: 'https://www.donanimhaber.com/sakarya-da-uretilen-yeni-metro-araclari-istanbul-a-geliyor--200278' },
        ],
      },
      {
        label: 'Sefer aralığı',
        value: 'Pik saatte 5 dakika',
        sources: [
          { label: 'Nefes', url: 'https://www.nefes.com.tr/istanbula-144-yeni-metro-araci-3311' },
        ],
      },
      {
        label: 'İşletme',
        value: 'Tam otomatik sürücüsüz; saatte tek yönde 44 bin yolcu kapasitesi.',
        sources: [
          { label: 'Endeks24 (Metro İstanbul)', url: 'https://www.endeks24.com/umraniye-den-goztepe-ye-21-dakika-m12-metrosu-19-aralik-ta-acilacak' },
        ],
      },
      {
        label: 'Sinyalizasyon',
        value: 'SMA 2 sertifikası alındı, SAT testlerine başlandı (Ekim 2026).',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/6-m12-goztepe-umraniye-metro-hatti' },
        ],
      },
    ],
    chronology: [
      {
        date: '14 Nisan 2017',
        text: 'İnşaat ve elektromekanik işlerin sözleşmesi 2,47 milyar TL bedelle Gülermak–Nurol–Makyol ortaklığıyla imzalandı.',
        sources: [
          { label: 'Nurol', url: 'https://nurol.com.tr/en?p=12352' },
          { label: 'CNN Türk', url: 'https://www.cnnturk.com/ekonomi/turkiye/chpden-suc-duyurusu-zarar-en-az-1-milyar-lira-721983' },
        ],
      },
      {
        date: '2018',
        text: 'Finansman eksikliği nedeniyle çalışmalar durdu; Temmuz 2019\'da fiziki ilerleme %4 civarındaydı.',
        sources: [
          { label: 'Medyascope', url: 'https://medyascope.tv/2023/06/16/imamoglu-umraniye-atasehir-goztepe-metro-hattinin-ilk-ray-kaynatma-toreninde-hat-2017den-beri-ihmal-edilmis-uc-bucuk-yildir-gumbur-gumbur-calisiyoruz/' },
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/ekrem-imamoglu-dunyanin-en-onemli-metro-atilimlarindan-birini-yapiyoruz-wp6656730' },
        ],
      },
      {
        date: 'Ağustos – Eylül 2019',
        text: 'EBRD ve Karadeniz Ticaret ve Kalkınma Bankası ile 175 milyon € kredi anlaşması imzalandı (27 Ağustos); yapım 20 Eylül\'de törenle yeniden başladı.',
        sources: [
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/ekrem-imamoglu-dunyanin-en-onemli-metro-atilimlarindan-birini-yapiyoruz-wp6656730' },
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/urban-rail/istanbul-metro-financing-packages-agreed/54700.article' },
        ],
      },
      {
        date: 'Eylül 2021',
        text: 'TBM geçiş töreni yapıldı; fiziki ilerleme %40\'a yaklaştı.',
        sources: [
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/ekrem-imamoglu-dunyanin-en-onemli-metro-atilimlarindan-birini-yapiyoruz-wp6656730' },
          { label: 'Birgün', url: 'https://www.birgun.net/haber/imamoglu-dunyanin-en-onemli-metro-atilimlarindan-birini-yapiyoruz-359130' },
        ],
      },
      {
        date: 'Ekim 2022',
        text: 'EBRD ile 75 milyon € ek kredi anlaşması imzalandı; o dönemki açılış hedefi 2024\'tü.',
        sources: [
          { label: 'Birgün', url: 'https://www.birgun.net/haber/avrupa-imar-ve-kalkinma-bankasi-ndan-ibb-ye-metro-icin-75-milyon-euro-ek-kredi-406268' },
          { label: 'EBRD', url: 'https://www.ebrd.com/home/news-and-events/news/2022/ebrd-loan-to-support-istanbul-metro-construction.html' },
        ],
      },
      {
        date: 'Haziran 2023',
        text: 'İlk ray kaynatma töreni yapıldı.',
        sources: [
          { label: 'Medyascope', url: 'https://medyascope.tv/2023/06/16/imamoglu-umraniye-atasehir-goztepe-metro-hattinin-ilk-ray-kaynatma-toreninde-hat-2017den-beri-ihmal-edilmis-uc-bucuk-yildir-gumbur-gumbur-calisiyoruz/' },
        ],
      },
      {
        date: '14 Mart 2024',
        text: 'İlk test sürüşü Ataşehir–Finans Merkezi arasında yapıldı.',
        sources: [
          { label: 'Nurol (World of Nurol 36)', url: 'https://nurol.com.tr/dergi/world-of-nurol-magazine-36/files/basic-html/page42.html' },
          { label: 'İşçi Haber', url: 'https://www.iscihaber.net/istanbul/umraniye-atasehir-goztepe-metrosunda-ikinci-test/278242' },
        ],
      },
      {
        date: '16 Haziran 2026',
        text: 'Ataşehir ile 60. Yıl Parkı arasında test sürüşü yapıldı; İBB yıl sonunda açılış hedefini duyurdu.',
        sources: [
          { label: 'Karar', url: 'https://www.karar.com/sehir-haberleri/m12-umraniye-atasehir-goztepe-metro-hatti-ne-zaman-acilacak-11-2061422' },
          { label: 'Timeturk', url: 'https://www.timeturk.com/umraniye-atasehir-goztepe-metrosu-yil-sonunda-aciliyor' },
        ],
      },
      {
        date: '30 Ekim 2026',
        text: 'Sürücüsüz modda test sürüşü yapıldı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/6-m12-goztepe-umraniye-metro-hatti' },
          { label: 'Sözcü', url: 'https://www.sozcu.com.tr/umraniyeatasehirgoztepe-metrosunda-test-surusu-yapildi-p374420' },
        ],
      },
      {
        date: 'Kasım 2026',
        text: 'Nuri Aslan, İBB Meclisi bütçe görüşmelerinde hattın 19 Aralık 2026\'da açılacağını açıkladı.',
        sources: [
          { label: 'Timeturk', url: 'https://www.timeturk.com/umraniye-atasehir-goztepe-metrosu-19-aralikta-aciliyor' },
          { label: '24 Saat', url: 'https://www.24saatgazetesi.com/ibbnin-yeni-metro-hatti-icin-tarih-verildi' },
        ],
      },
    ],
  },
  {
    id: 'const-m10-pendik-fevzi-cakmak',
    code: 'M10',
    name: 'Pendik Merkez - Kaynarca Merkez - Fevzi Çakmak Etabı',
    shortName: 'Pendik Merkez - Fevzi Çakmak',
    category: 'construction',
    color: '#4CAA3C',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %91 (Eylül 2026 sonu) — kaynak: İBB Çözüm Merkezi,
    // metrometre.com/hat/49-m10-pendik-merkez-fevzi-cakmak (19.11.2026) üzerinden. Hedef: Haziran 2027 (metrometre).
    progressPercent: 91,
    progressAsOf: 'Eylül 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Haziran 2027',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/49-m10-pendik-merkez-fevzi-cakmak',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Uzunluk/istasyon: metrometre.com (4,1 km, 2 istasyon; Fevzi Çakmak–Hastane mevcut M4 istasyonu).
    lengthKm: 4.1,
    stationCount: 2,
    // Yüklenici: Özgün İnşaat; 30.09.2022 sözleşme, 2.896.691.026 TL + KDV (Metro İstanbul, Railway Gazette).
    contractor: 'Özgün İnşaat',
    contractorLinks: [{ label: 'Metro İstanbul proje sayfası', url: 'https://www.metro.istanbul/en/Hatlarimiz/ProjeHalindekiHatlar' }],
    tenderDate: 'Eylül 2022',
    tenderAmount: '2,90 milyar TL + KDV',
    description: 'M10 Pendik Merkez – Sabiha Gökçen Havalimanı hattının, Pendik Merkez\'i Kaynarca Merkez üzerinden Fevzi Çakmak–Hastane\'de M4 ile birleştiren ilk etabı.',
    coordinates: [
      // Güzergah: Pendik Merkez ve Kaynarca Merkez Hasan'ın verdiği koordinatlar, Fevzi Çakmak M4 verisi; ara kıvrımlar paylaşılan görüntüden (yaklaşık)
      [29.232850, 40.880728], // Pendik Merkez
      [29.235455, 40.880857],
      [29.238059, 40.880946],
      [29.240655, 40.880879],
      [29.243756, 40.880484],
      [29.246833, 40.879539],
      [29.249384, 40.878490],
      [29.250898, 40.877468],
      [29.252393, 40.876053],
      [29.253897, 40.874835],
      [29.255938, 40.873996],
      [29.257495, 40.873916],
      [29.259077, 40.874425],
      [29.260320, 40.875454],
      [29.261014, 40.877008],
      [29.261347, 40.878611], // Kaynarca Merkez
      [29.261655, 40.881610],
      [29.262060, 40.884853],
      [29.262649, 40.888829], // Fevzi Çakmak - Hastane (M4)
    ],
    stations: [
      { name: 'Pendik Merkez', coordinates: [29.232850, 40.880728], isTransfer: true, transfers: ['Marmaray', 'YHT'] },
      { name: 'Kaynarca Merkez', coordinates: [29.261347, 40.878611], isTransfer: true, transfers: ['M4'] },
    ],
    vehicles: [
      {
        label: 'Araçlar',
        value: 'Ankara\'da üretilen 100 yeni yerli metro aracı (4 vagonlu 25 set) M4 ve M10 hatlarında ortak kullanılacak.',
        sources: [
          { label: 'Cumhuriyet', url: 'https://www.cumhuriyet.com.tr/yerel-gundem/ibb-hem-metro-hatlari-hem-metro-araclari-yapiyor-2426079' },
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/2002750019036684535' },
        ],
      },
      {
        label: 'İşletme',
        value: 'M4 Kadıköy – Sabiha Gökçen Havalimanı hattıyla entegre işletilecek.',
        sources: [
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/2002750019036684535' },
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/en/news/detail/halted-metro-construction-restarted' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '21.12.2025', title: '100 yeni metro aracı', url: 'https://x.com/RAYLISISTEM_DB/status/2002750019036684535' },
      { platform: 'YouTube', account: 'İBB TV', date: '03.02.2020', title: 'Yapım yeniden başlıyor', url: 'https://www.youtube.com/watch?v=O7MCzFoc-I8' },
      { platform: 'YouTube', account: 'İBB TV', date: '21.12.2020', title: 'İnşaat sürüyor', url: 'https://www.youtube.com/watch?v=omaAwk-2tWQ' },
      { platform: 'YouTube', account: 'İBB TV', date: '31.10.2021', title: '2023 sonu hedefi', url: 'https://www.youtube.com/watch?v=FDAqxRKc3S0' },
      { platform: 'YouTube', account: 'İBB TV', date: '22.08.2023', title: 'TBM kazısı tamamlandı', url: 'https://www.youtube.com/watch?v=yajnmc9iWhM' },
      { platform: 'YouTube', account: 'İBB TV', date: '10.04.2024', title: 'İlerleme %66', url: 'https://www.youtube.com/shorts/S84wiQHxqJU' },
      { platform: 'YouTube', account: 'İBB TV', date: '05.08.2024', title: 'Hat tamamlanıyor', url: 'https://www.youtube.com/watch?v=wY1xFpRUkkU' },
      { platform: 'YouTube', account: 'İBB TV', date: '22.07.2025', title: 'İlerleme %86', url: 'https://www.youtube.com/shorts/gzUXWERHtrs' },
      { platform: 'YouTube', account: 'İBB TV', date: '07.07.2026', title: 'Hattı tamamlıyoruz', url: 'https://www.youtube.com/shorts/XtJAFBqj98Y' },
    ],
    chronology: [
      {
        date: '14 Nisan 2017',
        text: 'Kaynarca–Pendik–Tuzla Metrosu sözleşmesi Cengiz – Alsim Alarko ortaklığıyla 1,61 milyar TL (KDV hariç) bedelle imzalandı.',
        sources: [
          { label: 'CNN Türk', url: 'https://www.cnnturk.com/ekonomi/turkiye/kaynarca-pendik-tuzla-metrosu-ihalesi-iptal-edildi-719187' },
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/construction-restarts-on-more-links-to-istanbuls-second-airport/62730.article' },
        ],
      },
      {
        date: '29 Aralık 2017',
        text: 'Fiziki ilerleme binde 2 iken çalışmalar dönemin İBB yönetiminin yazısıyla durduruldu.',
        sources: [
          { label: 'Son Dakika', url: 'https://www.sondakika.com/ekonomi/haber-istanbul-da-kaynarca-pendik-tuzla-metro-hatti-nda--16253589/' },
        ],
      },
      {
        date: 'Kasım 2019 – Şubat 2020',
        text: 'Fransız Kalkınma Ajansı\'ndan 86 milyon € kredi sağlandı (8 Kasım 2019); 1. etaba öncelik verilerek yapım Şubat 2020\'de yeniden başladı.',
        sources: [
          { label: 'Politika', url: 'https://www.politikam.com/ekrem-imamoglu-ekonomiyi-de-metroyu-da-bilene-teslim-edeceksin' },
          { label: 'Karar', url: 'https://www.karar.com/2-once-duran-kaynarca-pendik-tuzla-metro-hatti-calismalari-yeniden-basladi-1463703' },
        ],
      },
      {
        date: 'Aralık 2020',
        text: 'Eurobond ihracıyla projeye 34 milyon € ek finansman sağlandı.',
        sources: [
          { label: 'Yeni Birlik', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
        ],
      },
      {
        date: '2021',
        text: 'TBM\'ler tünele indirilerek kazı başladı.',
        sources: [
          { label: 'Sözcü', url: 'https://sozcu.com.tr/2021/gunun-icinden/imamoglu-kaynarca-pendik-tuzla-metrosunda-tunel-kazilarini-baslatti-6527948' },
        ],
      },
      {
        date: 'Nisan 2022',
        text: '15 Nisan 2022 tarihli Cumhurbaşkanı Kararı\'nın tanıdığı fesih hakkıyla yüklenici sözleşmeyi tek taraflı feshetti.',
        sources: [
          { label: 'Politika', url: 'https://www.politikam.com/ekrem-imamoglu-ekonomiyi-de-metroyu-da-bilene-teslim-edeceksin' },
          { label: 'T24', url: 'https://t24.com.tr/yazarlar/cigdem-toker/istanbul-metrolarinda-kaostan-cozume,44064' },
        ],
      },
      {
        date: '30 Eylül 2022',
        text: 'Pendik Merkez–Kaynarca Merkez–Fevzi Çakmak etabı yeniden ihale edildi; Özgün İnşaat ile 2,90 milyar TL\'lik sözleşme imzalandı.',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/construction-restarts-on-more-links-to-istanbuls-second-airport/62730.article' },
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/en/Hatlarimiz/ProjeHalindekiHatlar' },
        ],
      },
      {
        date: '22 Ağustos 2023',
        text: 'TBM kazısı bitirme töreni yapıldı; fiziki ilerleme %50,8\'e ulaştı.',
        sources: [
          { label: 'Son Dakika', url: 'https://www.sondakika.com/ekonomi/haber-istanbul-da-kaynarca-pendik-tuzla-metro-hatti-nda--16253589/' },
        ],
      },
      {
        date: 'Temmuz 2025',
        text: 'Fiziki ilerleme %86\'ya ulaştı; çalışmalar İBB öz kaynaklarıyla sürdü.',
        sources: [
          { label: 'BirGün', url: 'https://www.birgun.net/haber/pendik-kaynarca-fevzi-cakmak-metro-hatti-projesinde-yuzde-86-fiziksel-ilerleme-saglandi-638518' },
          { label: 'Karar', url: 'https://www.karar.com/ekonomi-haberleri/feshedildi-kredisi-onaylanmadi-yine-de-bitiyor-iste-istanbulun-yeni-1975993' },
        ],
      },
      {
        date: 'Haziran 2026',
        text: 'Nuri Aslan şantiyeyi inceledi; açılış için 2026 sonu veya 2027\'nin ilk yarısını hedef gösterdi.',
        sources: [
          { label: 'Gazete Oksijen', url: 'https://gazeteoksijen.com/turkiye/ibb-tarih-verdi-istanbula-yeni-metro-hatti-geliyor-280018' },
          { label: 'İnternet Haber', url: 'https://www.internethaber.com/pendik-kaynarca-fevzi-cakmak-metro-hattinin-acilis-tarihi-belli-oldu-2448306h.htm' },
        ],
      },
      {
        date: 'Ağustos – Eylül 2026',
        text: 'Tünelde ray döşeme sürdü, Pendik Merkez\'de Marmaray aktarma bağlantısı kazısı başladı; açılış hedefi Haziran 2027\'ye kaydı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/49-m10-pendik-merkez-fevzi-cakmak' },
        ],
      },
    ],
  },
  {
    id: 'const-m4-tavsantepe-kaynarca',
    code: 'M4',
    name: 'Tavşantepe - Kaynarca Merkez Uzatması',
    shortName: 'Tavşantepe - Kaynarca Merkez',
    category: 'construction',
    color: '#E81E77',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %91 (Eylül 2026 sonu) — İBB Çözüm Merkezi, metrometre.com/hat/70-m4-tavsantepe-kaynarca-merkez (19.11.2026).
    progressPercent: 91,
    progressAsOf: 'Eylül 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Haziran 2027',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/70-m4-tavsantepe-kaynarca-merkez',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // metrometre.com: 1,1 km, 2 istasyon (Tavşantepe dahil).
    lengthKm: 1.1,
    stationCount: 2,
    // Aynı sözleşme: Pendik Merkez–Kaynarca Merkez–Fevzi Çakmak ve Tavşantepe–Kaynarca Merkez kesimi (1. Etap), Özgün İnşaat.
    contractor: 'Özgün İnşaat',
    contractorLinks: [{ label: 'Metro İstanbul proje sayfası', url: 'https://www.metro.istanbul/en/Hatlarimiz/ProjeHalindekiHatlar' }],
    tenderDate: 'Eylül 2022',
    tenderAmount: '2,90 milyar TL + KDV (M10 Pendik–Fevzi Çakmak etabıyla ortak sözleşme)',
    description: 'M4 hattını Tavşantepe\'den Kaynarca Merkez\'e uzatarak M10 ile aktarma sağlayacak kesim.',
    coordinates: [
      // Tavşantepe sitedeki M4 verisi, Kaynarca Merkez Hasan'ın verdiği koordinat; ara noktalar M10 için paylaşılan görüntüden (yaklaşık).
      [29.248717, 40.882035], // Tavşantepe
      [29.252079, 40.880582],
      [29.254668, 40.880357],
      [29.257266, 40.880329],
      [29.25932, 40.879764],
      [29.260593, 40.879181],
      [29.261347, 40.878611], // Kaynarca Merkez
    ],
    stations: [
      { name: 'Kaynarca Merkez', coordinates: [29.261347, 40.878611], isTransfer: true, transfers: ['M10'] },
    ],
    vehicles: [
      {
        label: 'Araçlar',
        value: 'Ankara\'da üretilen 100 yeni yerli metro aracı (4 vagonlu 25 set) M4 ve M10 hatlarında kullanılacak.',
        sources: [
          { label: 'Cumhuriyet', url: 'https://www.cumhuriyet.com.tr/yerel-gundem/ibb-hem-metro-hatlari-hem-metro-araclari-yapiyor-2426079' },
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/2002750019036684535' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '21.12.2025', title: 'M4\'e 100 yeni araç', url: 'https://x.com/RAYLISISTEM_DB/status/2002750019036684535' },
      { platform: 'YouTube', account: 'İBB TV', date: '03.02.2020', title: 'Yapım yeniden başlıyor', url: 'https://www.youtube.com/watch?v=O7MCzFoc-I8' },
      { platform: 'YouTube', account: 'İBB TV', date: '31.10.2021', title: 'TBM kazısı başladı', url: 'https://www.youtube.com/watch?v=FDAqxRKc3S0' },
      { platform: 'YouTube', account: 'İBB TV', date: '22.08.2023', title: 'TBM kazısı tamamlandı', url: 'https://www.youtube.com/watch?v=yajnmc9iWhM' },
      { platform: 'YouTube', account: 'İBB TV', date: '02.08.2024', title: 'Çalışmalar sürüyor', url: 'https://www.youtube.com/shorts/AsGUsvDQKB8' },
      { platform: 'YouTube', account: 'İBB TV', date: '22.07.2025', title: 'İlerleme %86', url: 'https://www.youtube.com/shorts/gzUXWERHtrs' },
    ],
    chronology: [
      {
        date: '14 Nisan 2017',
        text: 'Kaynarca–Pendik–Tuzla Metrosu (Tavşantepe–Kaynarca–Tuzla ve Pendik–Kaynarca) sözleşmesi Cengiz – Alsim Alarko ortaklığıyla imzalandı.',
        sources: [
          { label: 'CNN Türk', url: 'https://www.cnnturk.com/ekonomi/turkiye/kaynarca-pendik-tuzla-metrosu-ihalesi-iptal-edildi-719187' },
          { label: 'Son Dakika', url: 'https://www.sondakika.com/ekonomi/haber-istanbul-da-kaynarca-pendik-tuzla-metro-hatti-nda--16253589/' },
        ],
      },
      {
        date: '29 Aralık 2017',
        text: 'Fiziki ilerleme binde 2 iken çalışmalar dönemin İBB yönetiminin yazısıyla durduruldu.',
        sources: [
          { label: 'Son Dakika', url: 'https://www.sondakika.com/ekonomi/haber-istanbul-da-kaynarca-pendik-tuzla-metro-hatti-nda--16253589/' },
        ],
      },
      {
        date: 'Şubat 2020',
        text: 'AFD\'nin 86 milyon € kredisiyle, Tavşantepe–Kaynarca Merkez kesimini de kapsayan 1. etabın yapımı yeniden başladı.',
        sources: [
          { label: 'Yeni Birlik', url: 'https://www.gazetebirlik.com/istanbul-haberleri/2-metro-hatti-icin-yeniden-ihale-yapilacak-81745/81745' },
          { label: 'Politika', url: 'https://www.politikam.com/ekrem-imamoglu-ekonomiyi-de-metroyu-da-bilene-teslim-edeceksin' },
        ],
      },
      {
        date: 'Nisan 2022',
        text: '15 Nisan 2022 tarihli Cumhurbaşkanı Kararı\'nın tanıdığı fesih hakkıyla yüklenici sözleşmeyi tek taraflı feshetti.',
        sources: [
          { label: 'Politika', url: 'https://www.politikam.com/ekrem-imamoglu-ekonomiyi-de-metroyu-da-bilene-teslim-edeceksin' },
          { label: 'T24', url: 'https://t24.com.tr/yazarlar/cigdem-toker/istanbul-metrolarinda-kaostan-cozume,44064' },
        ],
      },
      {
        date: '30 Eylül 2022',
        text: 'M4\'ün son uzatması ve M10 etabı için Özgün İnşaat ile yeni sözleşme imzalandı.',
        sources: [
          { label: 'Railway Gazette', url: 'https://www.railwaygazette.com/metro/construction-restarts-on-more-links-to-istanbuls-second-airport/62730.article' },
        ],
      },
      {
        date: '22 Ağustos 2023',
        text: '1. etapta TBM kazısı tamamlandı; fiziki ilerleme %50,8\'e ulaştı.',
        sources: [
          { label: 'Son Dakika', url: 'https://www.sondakika.com/ekonomi/haber-istanbul-da-kaynarca-pendik-tuzla-metro-hatti-nda--16253589/' },
        ],
      },
      {
        date: 'Haziran 2026',
        text: 'Nuri Aslan şantiyeyi inceledi; açılış için 2026 sonu veya 2027\'nin ilk yarısını hedef gösterdi.',
        sources: [
          { label: 'Gazete Oksijen', url: 'https://gazeteoksijen.com/turkiye/ibb-tarih-verdi-istanbula-yeni-metro-hatti-geliyor-280018' },
        ],
      },
      {
        date: 'Ağustos – Eylül 2026',
        text: 'Tavşantepe–Kaynarca Merkez arasında ray kaynağı yapıldı, M4 tünellerinin şaftı kapatıldı; açılış hedefi Haziran 2027\'ye kaydı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/70-m4-tavsantepe-kaynarca-merkez' },
        ],
      },
    ],
  },
  {
    id: 'const-m13-yenidogan-emek',
    code: 'M13',
    name: 'Yenidoğan - Emek Metro Hattı (1. Etap)',
    shortName: 'Yenidoğan - Emek',
    category: 'construction',
    color: '#FF4B58',
    // metrometre.com: "Beklemede", ilerleme 8+ aydır %8,2'de sabit.
    statusText: 'Beklemede',
    progressPercent: 8.2,
    progressAsOf: 'Ekim 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Açıklanmadı',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/66-m13-yenidogan-emek-metro-hatti',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // metrometre.com: 6,3 km, 5 istasyon. İBB (11.03.2024): 6,7 km, 5 istasyon.
    lengthKm: 6.3,
    stationCount: 5,
    // 14.04.2017 sözleşmesi: Doğuş İnşaat – Özaltın İnşaat – Yapı Merkezi İş Ortaklığı; ~2.342 milyon TL,
    // Çekmeköy–Sancaktepe–Sultanbeyli hattıyla ortak paket (Doğuş İnşaat).
    contractor: 'Doğuş İnşaat – Özaltın İnşaat – Yapı Merkezi İş Ortaklığı',
    contractorLinks: [{ label: 'Doğuş İnşaat duyurusu', url: 'https://www.dogusinsaat.com.tr/tr/dogus-insaattan-istanbula-yeni-metro-hatti' }],
    tenderDate: 'Mart 2017',
    tenderAmount: '2,34 milyar TL (Çekmeköy–Sancaktepe–Sultanbeyli ile ortak paket)',
    description: 'Yenidoğan – Sancaktepe – Finans Merkezi – Söğütlüçeşme metro hattının Yenidoğan ile Emek arasındaki ilk etabı; Sarıgazi\'de M5 ile aktarmalı.',
    relatedLine: { id: 'proj-m13-emek-sogutlucesme', label: 'Proje aşamasındaki Emek–Söğütlüçeşme uzatmasını göster' },
    coordinates: [
      // Güzergah: istasyonlar Hasan'ın verdiği koordinatlar; ara kıvrımlar paylaşılan görüntüden (yaklaşık)
      [29.245725, 41.013983], // Yenidoğan
      [29.242930, 41.015456],
      [29.240750, 41.017073],
      [29.239800, 41.019163],
      [29.239140, 41.022886],
      [29.238177, 41.026141],
      [29.236612, 41.027994],
      [29.233516, 41.028813],
      [29.230434, 41.028327],
      [29.228283, 41.027428], // Cumhuriyet
      [29.225494, 41.026427],
      [29.222402, 41.024627],
      [29.220554, 41.022740],
      [29.218712, 41.020149],
      [29.217180, 41.017794],
      [29.215769, 41.015675], // Aydınlar
      [29.214260, 41.013294],
      [29.212926, 41.011573],
      [29.211875, 41.010375], // Sarıgazi
      [29.211133, 41.008454],
      [29.208791, 41.007345],
      [29.205837, 41.006491],
      [29.203799, 41.005301],
      [29.202681, 41.003686],
      [29.202036, 41.002219], // Emek
    ],
    stations: [
      { name: 'Yenidoğan', coordinates: [29.245725, 41.013983] },
      { name: 'Cumhuriyet', coordinates: [29.228283, 41.027428] },
      { name: 'Aydınlar', coordinates: [29.215769, 41.015675] },
      { name: 'Sarıgazi', coordinates: [29.211875, 41.010375], isTransfer: true, transfers: ['M5'] },
      { name: 'Emek', coordinates: [29.202036, 41.002219] },
    ],
    vehicles: [
      {
        label: 'Tren dizisi',
        value: 'Yenidoğan – Emek arasında 4 vagonlu bir hat olarak hizmet vermek üzere tasarlandı.',
        sources: [
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/haber/detay/m13-sogutlucesme-yenidogan-metro-projesi-metro-istanbuldan-200623' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '08.07.2022', title: 'Sarıgazi aktarma ziyareti', url: 'https://x.com/alpkokin_pelin/status/1545284646501482498' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '05.11.2023', title: 'Güzergah ve proje çalışmaları', url: 'https://x.com/RAYLISISTEM_DB/status/1721202108924404165' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '19.03.2024', title: 'Hat tarihçesi ve yeni güzergah', url: 'https://x.com/RAYLISISTEM_DB/status/1770117216828072134' },
      { platform: 'YouTube', account: 'İBB TV', date: '20.06.2023', title: 'Uygulama projesi protokolü', url: 'https://www.youtube.com/watch?v=7TdtrQVT1KY' },
      { platform: 'YouTube', account: 'İBB TV', date: '17.02.2024', title: 'Söğütlüçeşme\'ye uzatılıyor', url: 'https://www.youtube.com/watch?v=aMy1wm8zRP0' },
    ],
    chronology: [
      {
        date: 'Mart – Nisan 2017',
        text: 'Çekmeköy–Sancaktepe–Sultanbeyli ile birlikte ihale edildi (3 Mart); sözleşme 14 Nisan\'da Doğuş–Özaltın–Yapı Merkezi ortaklığıyla imzalandı.',
        sources: [
          { label: 'Doğuş İnşaat', url: 'https://www.dogusinsaat.com.tr/tr/dogus-insaattan-istanbula-yeni-metro-hatti' },
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/1770117216828072134' },
        ],
      },
      {
        date: '29 Aralık 2017',
        text: 'Bazı şaftlarda imalata başlanmışken proje finansman sorunları nedeniyle durduruldu.',
        sources: [
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/1770117216828072134' },
        ],
      },
      {
        date: '2021',
        text: 'Kredi onayı çıkmayan hatta, çevre güvenliği için şaftlar geçici dolguyla güvenceye alındı.',
        sources: [
          { label: 'İBB Raylı Sistemler (X)', url: 'https://x.com/RAYLISISTEM_DB/status/1770117216828072134' },
          { label: 'Vikipedi', url: 'https://tr.wikipedia.org/wiki/M13_(%C4%B0stanbul_Metrosu)' },
        ],
      },
      {
        date: '20 Haziran 2023',
        text: 'Hat Söğütlüçeşme\'ye uzatılarak yeniden tasarlandı; uygulama projesi protokolü Metro İstanbul ile imzalandı.',
        sources: [
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/haber/detay/m13-sogutlucesme-yenidogan-metro-projesi-metro-istanbuldan-200623' },
        ],
      },
      {
        date: '10 Mart 2024',
        text: 'Yenidoğan–Emek ilk etabının yapım çalışmaları törenle başlatıldı.',
        sources: [
          { label: 'İBB UYM', url: 'https://uym.ibb.gov.tr/kurumsal/haberler-ve-duyurular/yenido%C4%9Fan-s%C3%B6%C4%9F%C3%BCtl%C3%BC%C3%A7e%C5%9Fme-metro-hatt%C4%B1n%C4%B1n-ilk-etab%C4%B1n%C4%B1n-yap%C4%B1m-%C3%A7al%C4%B1%C5%9Fmalar%C4%B1n%C4%B1-ba%C5%9Flatt%C4%B1' },
          { label: 'Gazete Kadıköy', url: 'https://gazetekadikoy.com.tr/gundem/yenidogan--sogutlucesme-metro-hattinin-ilk-etabina-baslandi' },
        ],
      },
      {
        date: '2026',
        text: 'Fiziki ilerleme Şubat\'tan bu yana %8,2\'de sabit; çalışmalar İBB öz kaynağıyla sürüyor, hızlanması hattın Kamu Yatırım Programı\'na alınmasına ve kredi onayına bağlı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/66-m13-yenidogan-emek-metro-hatti' },
        ],
      },
      {
        date: '30 Ekim 2026',
        text: 'İBB Raylı Sistem Dairesi Başkanı Ceyhun Avşar hattın inşaatına başlanacağını açıkladı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/66-m13-yenidogan-emek-metro-hatti' },
        ],
      },
    ],
  },
  {
    id: 'const-m14-altunizade-bosna-bulvari',
    code: 'M14',
    name: 'Altunizade - Bosna Bulvarı Metro Hattı',
    shortName: 'Altunizade - Bosna Bulvarı',
    category: 'construction',
    color: '#B16400',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %76 (Eylül 2026) — kaynak: UAB'nin CİMER yanıtı, metrometre.com üzerinden (19.11.2026).
    progressPercent: 76,
    progressAsOf: 'Eylül 2026',
    progressSource: 'Ulaştırma ve Altyapı Bakanlığı CİMER yanıtı (metrometre.com üzerinden)',
    targetYear: 'Aralık 2027',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/64-m14-altunizade-bosna-bulvari-metro-hatti',
    authority: 'UAB',
    authorityFullName: 'Ulaştırma ve Altyapı Bakanlığı',
    // metrometre.com: 4,5 km, 4 istasyon. UAB: 4,53 km.
    lengthKm: 4.5,
    stationCount: 4,
    // İKN 2021/293638 (21/b pazarlık), teklifler 31.05.2021; 1.185.779.047 TL (Taahhüt Haber).
    contractor: 'Çelikler – Fernas – Güryapı İş Ortaklığı',
    tenderDate: 'Mayıs 2021',
    tenderAmount: '1,19 milyar TL',
    description: 'Altunizade\'de M5 ve Metrobüs\'ü Ferah Mahallesi ve Büyük Çamlıca Camii üzerinden Bosna Bulvarı\'na bağlayan, Ulaştırma ve Altyapı Bakanlığı tarafından yapılan metro hattı.',
    coordinates: [
      // Güzergah: istasyonlar Hasan'ın verdiği koordinatlar; ara kıvrımlar paylaşılan görüntüden (yaklaşık)
      [29.047269, 41.022289], // Altunizade
      [29.051383, 41.023179],
      [29.055497, 41.024041],
      [29.058860, 41.024833],
      [29.060743, 41.024779],
      [29.062646, 41.024015],
      [29.064551, 41.023195],
      [29.066439, 41.022941],
      [29.069062, 41.023325],
      [29.071677, 41.023963],
      [29.073531, 41.024902],
      [29.074742, 41.026000], // Ferah Mahallesi
      [29.075354, 41.027220],
      [29.075029, 41.028268],
      [29.073840, 41.029325],
      [29.072301, 41.030257],
      [29.070933, 41.031055],
      [29.070262, 41.032107],
      [29.070281, 41.033020],
      [29.070813, 41.033667],
      [29.071792, 41.034178], // Çamlıca Camii
      [29.072786, 41.035008],
      [29.074260, 41.035845],
      [29.076064, 41.036054],
      [29.077672, 41.035511],
      [29.078747, 41.034869], // Bosna Bulvarı
    ],
    stations: [
      { name: 'Altunizade', coordinates: [29.047269, 41.022289], isTransfer: true, transfers: ['M5', 'Metrobüs'] },
      { name: 'Ferah Mahallesi', coordinates: [29.074742, 41.026000] },
      { name: 'Çamlıca Camii', coordinates: [29.071792, 41.034178] },
      { name: 'Bosna Bulvarı', coordinates: [29.078747, 41.034869] },
    ],
    vehicles: [
      {
        label: 'Araç temini',
        value: 'Araçların temini, montajı ve işletmeye alınması yapım ihalesinin kapsamında.',
        sources: [
          { label: 'Taahhüt Haber', url: 'https://taahhuthaber.com/download/ulastirma-bakanligi-nin-293638-celikler-taahhut-fernas-insaat-guryapi/' },
        ],
      },
      {
        label: 'Peron ayırıcı kapılar',
        value: 'Tasarım, kurulum ve devreye alma için yüklenici ortaklık ile AstraG arasında sözleşme imzalandı (Ekim 2026).',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/64-m14-altunizade-bosna-bulvari-metro-hatti' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Abdulkadir Uraloğlu (Ulaştırma ve Altyapı Bakanı)', date: '06.04.2024', title: 'Kazım Karabekir uzatması', url: 'https://x.com/a_uraloglu/status/1776597161326600330' },
      { platform: 'X', account: 'Abdulkadir Uraloğlu (Ulaştırma ve Altyapı Bakanı)', date: '21.03.2025', title: 'Ümraniye Spor Köyü uzatması', url: 'https://x.com/a_uraloglu/status/1903098670930682332' },
      { platform: 'X', account: 'Abdulkadir Uraloğlu (Ulaştırma ve Altyapı Bakanı)', date: '17.05.2025', title: 'Basın açıklaması (canlı)', url: 'https://x.com/a_uraloglu/status/1923670109651963925' },
      { platform: 'X', account: 'Abdulkadir Uraloğlu (Ulaştırma ve Altyapı Bakanı)', date: '29.12.2025', title: 'Şantiye ziyareti', url: 'https://x.com/a_uraloglu/status/2005626914669568491' },
      { platform: 'YouTube', account: 'Abdulkadir Uraloğlu (Ulaştırma ve Altyapı Bakanı)', date: '16.12.2023', title: 'Hat tanıtımı', url: 'https://www.youtube.com/watch?v=ArhtqyK9kFc' },
    ],
    chronology: [
      {
        date: '17 Ağustos 2015',
        text: 'Altunizade – Çamlıca metro projesi için proje ihalesine çıkıldı; ilk tasarım 3,5 km\'lik bir hattı.',
        sources: [
          { label: 'Vikipedi', url: 'https://tr.wikipedia.org/wiki/M14_(%C4%B0stanbul_Metrosu)' },
        ],
      },
      {
        date: '1 Mart 2021',
        text: 'Ulaştırma ve Altyapı Bakanı Adil Karaismailoğlu, 4,5 km\'lik Altunizade – Ferah Mahallesi – Çamlıca hattını Bakanlığın yapacağını duyurdu.',
        sources: [
          { label: 'Sabah', url: 'https://www.sabah.com.tr/ekonomi/2021/03/01/son-dakika-haberi-bakan-adil-karaismailoglu-tarih-verdi-iki-yeni-rayli-sistem-hatti-geliyor' },
        ],
      },
      {
        date: 'Mayıs 2021',
        text: 'Pazarlık usulü ihalede (teklifler 31 Mayıs) Çelikler – Fernas – Güryapı ortaklığı 1.185.779.047 TL ile işi aldı.',
        sources: [
          { label: 'Taahhüt Haber', url: 'https://taahhuthaber.com/download/ulastirma-bakanligi-nin-293638-celikler-taahhut-fernas-insaat-guryapi/' },
        ],
      },
      {
        date: 'Temmuz 2021',
        text: 'Bakanlık ihale işlemlerinin tamamlandığını ve temelin yakında atılacağını açıkladı.',
        sources: [
          { label: 'RayHaber', url: 'https://rayhaber.com/2021/07/altunizade-ferah-mahallesi-camlica-rayli-sistem-hatti-mujdesi/' },
        ],
      },
      {
        date: 'Aralık 2023',
        text: 'Ana hat, peron ve bağlantı tünellerinde kazı-destek imalatlarının %84\'ü tamamlandı; açılış hedefi 2025 olarak verildi.',
        sources: [
          { label: 'Anadolu Ajansı', url: 'https://www.aa.com.tr/tr/gundem/bakan-uraloglu-altunizade-ferah-mahallesi-camlica-camii-bosna-bulvari-metro-hattini-2025-yilinda-acmayi-hedefliyoruz/3083395' },
        ],
      },
      {
        date: 'Nisan 2024 – Mart 2025',
        text: 'Cumhurbaşkanı kararlarıyla Bosna Bulvarı – Kazım Karabekir ve Kazım Karabekir – Ümraniye Spor Köyü uzatmalarının yapımını da Bakanlık üstlendi.',
        sources: [
          { label: 'Uraloğlu (X)', url: 'https://x.com/a_uraloglu/status/1776597161326600330' },
          { label: 'Uraloğlu (X)', url: 'https://x.com/a_uraloglu/status/1903098670930682332' },
        ],
      },
      {
        date: 'Aralık 2025',
        text: 'Ana hat tünel kazıları tamamlandı; Bakanlık fiziki ilerlemeyi %83 olarak açıkladı.',
        sources: [
          { label: 'UAB', url: 'https://www.uab.gov.tr/haberler/altunizade-camlica-camii-bosna-bulvari-metro-hatti-nda-calismalar-hizla-devam-ediyor/' },
        ],
      },
      {
        date: 'Ocak – Şubat 2026',
        text: 'Genel elektrik işleri için Orge Enerji ile 8,3 milyon € + KDV\'lik sözleşme imzalandı.',
        sources: [
          { label: 'Borsa Gündem', url: 'https://www.borsagundem.com.tr/orge-enerji-altunizade-bosna-bulvari-metro-projesi-sozlesmesini-imzaladi' },
        ],
      },
      {
        date: 'Temmuz – Eylül 2026',
        text: 'Altunizade\'den başlayan ray serimi Ferah Mahallesi\'ne doğru ilerledi; Bosna Bulvarı istasyonu yüzeye ulaştı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/64-m14-altunizade-bosna-bulvari-metro-hatti' },
        ],
      },
    ],
  },
  {
    id: 'const-t7-feshane-bayrampasa',
    code: 'T7',
    name: 'Feshane - Bayrampaşa Tramvay Hattı',
    shortName: 'Feshane - Bayrampaşa',
    category: 'construction',
    color: '#C6D6A9',
    statusText: 'İnşaatı Devam Ediyor',
    // Fiziki ilerleme: %50,6 (Ekim 2026) — İBB Çözüm Merkezi, metrometre.com/hat/38-t7-feshane-bayrampasa-tramvay-hatti (19.11.2026).
    progressPercent: 50.6,
    progressAsOf: 'Ekim 2026 sonu',
    progressSource: 'İBB Çözüm Merkezi (metrometre.com üzerinden)',
    targetYear: 'Haziran 2028',
    targetSource: 'metrometre.com',
    progressDetailsUrl: 'https://metrometre.com/hat/38-t7-feshane-bayrampasa-tramvay-hatti',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // metrometre.com: 3,1 km, 4 istasyon (Feshane hariç). İBB: 3,2 km, 5 istasyon.
    lengthKm: 3.1,
    stationCount: 4,
    // Yüklenici: Antaş Altyapı – Gelişim Yapı İş Ortaklığı; sözleşme 11.03.2024, 3.278.000.000 TL; yer teslimi 25.03.2024.
    contractor: 'Antaş Altyapı – Gelişim Yapı İş Ortaklığı',
    contractorLinks: [{ label: 'Metro İstanbul proje sayfası', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=0&q=24' }],
    tenderDate: 'Şubat 2024',
    tenderAmount: '3,28 milyar TL',
    description: 'T5 Eminönü – Alibeyköy tramvayına Feshane\'de bağlanarak Eyüpsultan üzerinden Bayrampaşa\'ya uzanacak, Bayrampaşa-Maltepe\'de M1 ile aktarmalı tramvay hattı.',
    coordinates: [
      // Güzergah: istasyonlar Hasan'ın verdiği koordinatlar; ara kıvrımlar paylaşılan görüntüden (yaklaşık)
      [28.937897, 41.045586], // Feshane
      [28.937039, 41.046315],
      [28.935683, 41.046310],
      [28.934401, 41.045903],
      [28.933311, 41.045925], // Eyüpsultan
      [28.931536, 41.045720],
      [28.930599, 41.044719],
      [28.929215, 41.042805],
      [28.927356, 41.040503], // Belediye
      [28.926028, 41.038668],
      [28.924701, 41.036834],
      [28.923340, 41.035288],
      [28.921528, 41.034294], // Bayrampaşa-Maltepe
      [28.920378, 41.033214],
      [28.918482, 41.031874],
      [28.916860, 41.030084],
      [28.916057, 41.030215],
      [28.914854, 41.031298],
      [28.913698, 41.032602],
      [28.912931, 41.033564], // Bayrampaşa
    ],
    stations: [
      { name: 'Eyüpsultan', coordinates: [28.933311, 41.045925] },
      { name: 'Belediye', coordinates: [28.927356, 41.040503] },
      { name: 'Bayrampaşa-Maltepe', coordinates: [28.921528, 41.034294], isTransfer: true, transfers: ['M1A', 'M1B', 'T4'] },
      { name: 'Bayrampaşa', coordinates: [28.912931, 41.033564] },
    ],
    vehicles: [
      {
        label: 'İşletme',
        value: 'T5 ile entegre işletilecek; Eminönü – Bayrampaşa arasında aktarmasız sefer yapılacak. Tek yön yolculuk süresi 7,45 dakika.',
        sources: [
          { label: 'İBB UYM', url: 'https://uym.ibb.gov.tr/kurumsal/haberler-ve-duyurular/yeni-tramvay-hatt%C4%B1n%C4%B1n-yap%C4%B1m%C4%B1-devam-ediyor' },
        ],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '24.01.2025', title: 'Bayrampaşa Meydan incelemesi', url: 'https://x.com/RAYLISISTEM_DB/status/1882824893122646098' },
      { platform: 'YouTube', account: 'İBB TV', date: '19.12.2023', title: 'Hat geliyor', url: 'https://www.youtube.com/watch?v=v7vlVSdxUD0' },
      { platform: 'YouTube', account: 'İBB TV', date: '23.03.2024', title: 'Hattın tanıtımı', url: 'https://www.youtube.com/shorts/wk3i0iweS-o' },
      { platform: 'YouTube', account: 'İBB TV', date: '30.07.2024', title: 'Yapıma başlanıyor', url: 'https://www.youtube.com/shorts/Eb_SsqmKb_w' },
      { platform: 'YouTube', account: 'İBB TV', date: '26.08.2024', title: 'Çalışmalar başladı', url: 'https://www.youtube.com/shorts/p42LJIHW3bA' },
      { platform: 'YouTube', account: 'İBB TV', date: '02.01.2025', title: 'Hatta son durum', url: 'https://www.youtube.com/watch?v=0sxktnsSko4' },
      { platform: 'YouTube', account: 'İBB TV', date: '10.01.2026', title: 'Çalışmalar sürüyor', url: 'https://www.youtube.com/watch?v=nPQMWYy_pa8' },
      { platform: 'YouTube', account: 'İBB TV', date: '21.10.2026', title: 'Çalışmalar hızlandı', url: 'https://www.youtube.com/shorts/WsqiDDdHQTE' },
    ],
    chronology: [
      {
        date: '2022',
        text: 'Projeler revize edilerek 25 milyon € tasarruf sağlandı.',
        sources: [
          { label: 'İBB UYM', url: 'https://uym.ibb.gov.tr/kurumsal/haberler-ve-duyurular/ey%C3%BCpsultan-bayrampa%C5%9Fa-tramvay-hatt%C4%B1n%C4%B1n-yap%C4%B1m%C4%B1na-ba%C5%9Flan%C4%B1yor' },
        ],
      },
      {
        date: 'Şubat 2023',
        text: 'Fizibilite ve uygulama projeleri Ulaştırma ve Altyapı Bakanlığı AYGM tarafından onaylandı.',
        sources: [
          { label: 'Cumhuriyet', url: 'https://www.cumhuriyet.com.tr/yerel-gundem/ibb-den-feshane-bayrampasa-tramvay-hatti-projesi-aciklamasi-baslamadigi-iddiasi-yalan-2418023' },
        ],
      },
      {
        date: 'Şubat – Mart 2024',
        text: 'Kamu Yatırım Programı\'na alınmayan hat için İBB öz kaynakla ihaleye çıktı; 11 Mart\'ta Antaş – Gelişim ortaklığıyla 3,28 milyar TL\'lik sözleşme imzalandı, 25 Mart\'ta yer teslimi yapıldı.',
        sources: [
          { label: 'Anka', url: 'https://ankahaber.net/haber/detay/eyupsultan__bayrampasa_tramvay_hattinin_yapimina_ozkaynak_kullanimiyla_baslandiimamoglu_sen_onaylamiyor_musun_biz_de_basliyoruz_kiminle_milletin_parasiyla_193165' },
          { label: 'Yatırımlar', url: 'https://yatirimlar.com/haber/feshane-bayrampasa-tramvay-hatti-projesi-nde-14-oraninda-fiziki-ilerleme-kaydedildi_237521' },
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=0&q=24' },
        ],
      },
      {
        date: '22 Ağustos 2024',
        text: 'Temel atma töreni yapıldı; açılış hedefi 2027\'nin ilk yarısı olarak verildi.',
        sources: [
          { label: 'Eyüpsultan Belediyesi', url: 'https://eyupsultan.bel.tr/tr/main/news/eyupsultan-bayrampasa-tramvay-hattinin-yapimi/17692' },
          { label: 'Hürriyet', url: 'https://www.hurriyet.com.tr/gundem/istanbula-yeni-tramvay-bayrampasa-denize-kavusacak-42510274' },
        ],
      },
      {
        date: 'Aralık 2024',
        text: 'Fiziki ilerleme %6\'ya ulaştı.',
        sources: [
          { label: 'İBB UYM', url: 'https://uym.ibb.gov.tr/kurumsal/haberler-ve-duyurular/yeni-tramvay-hatt%C4%B1n%C4%B1n-yap%C4%B1m%C4%B1-devam-ediyor' },
        ],
      },
      {
        date: 'Temmuz 2025',
        text: 'Fiziki ilerleme %14\'e ulaştı.',
        sources: [
          { label: 'Yatırımlar', url: 'https://yatirimlar.com/haber/feshane-bayrampasa-tramvay-hatti-projesi-nde-14-oraninda-fiziki-ilerleme-kaydedildi_237521' },
          { label: 'Cumhuriyet', url: 'https://www.cumhuriyet.com.tr/yerel-gundem/ibb-den-feshane-bayrampasa-tramvay-hatti-projesi-aciklamasi-baslamadigi-iddiasi-yalan-2418023' },
        ],
      },
      {
        date: 'Haziran – Temmuz 2026',
        text: 'Açılış hedefi Haziran 2027\'den Haziran 2028\'e kaydı; Bayrampaşa istasyonunda beton dökümüne başlandı.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/38-t7-feshane-bayrampasa-tramvay-hatti' },
        ],
      },
      {
        date: 'Ekim 2026',
        text: 'Yaklaşık 1,5 km\'lik yer üstü kesimde altyapı deplasesi ve yapım aşamasına geçildi; yer altı kesiminde tünel ve istasyon imalatları sürüyor.',
        sources: [
          { label: 'metrometre.com', url: 'https://metrometre.com/hat/38-t7-feshane-bayrampasa-tramvay-hatti' },
        ],
      },
    ],
  },
];

// Proje aşamasındaki hatlar: inşaat hatlarıyla aynı şablon (FutureProjectLine) kullanılacak.
// Her hat doğrulanmış bilgi + kaynak bağlantısı ile eklenecek; koordinatlar Hasan'dan alınacak.
// Proje aşamasındaki hatların sınıf başlıkları (listede bu sırayla gruplanır)
export const PROJECT_CLASS_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Ön Fizibilite ve Güzergâh Etütleri Tamamlanan',
  2: 'Ön Fizibilite ve Güzergâh Etütleri Devam Eden',
  3: 'Kesin Proje',
  4: 'Proje',
};

export const PLANNED_PROJECT_LINES: FutureProjectLine[] = [
  {
    id: 'proj-m20-sefakoy-tuyap',
    code: 'M20',
    name: 'Sefaköy - Beylikdüzü (TÜYAP) Metrosu',
    shortName: 'Sefaköy–TÜYAP',
    category: 'project',
    projectClass: 1,
    color: '#E056FD', // geçici renk — Hasan'dan teyit bekliyor
    statusText: 'Yatırım programı onayı bekliyor',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 18.5,
    stationCount: 10,
    description:
      'Sefaköy ile Beylikdüzü TÜYAP arasında metrobüs aksını izleyen metro hattı. Projesi 2022\'de Ulaştırma ve Altyapı Bakanlığı tarafından onaylandı; yapıma başlanabilmesi için Cumhurbaşkanlığı Kamu Yatırım Programı\'na alınması gerekiyor.',
    projectStages: [
      {
        label: 'Etüt-proje',
        status: 'done',
        date: '2020',
        note: 'Eski proje güncelliğini yitirdiği için 2020\'de güncel proje hazırlandı.',
        sources: [{ label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' }],
      },
      {
        label: 'Proje ve fizibilite onayı (UAB – AYGM)',
        status: 'done',
        date: 'Temmuz 2022',
        sources: [
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
          { label: 'Yeni Birlik', url: 'https://www.gazetebirlik.com/istanbul-haberleri/ibbden-sefakoy-tuyap-metrosu-icin-5-basvuru-hazirligi/180332' },
        ],
      },
      {
        label: 'ÇED',
        status: 'done',
        date: 'Eylül 2022',
        note: 'Süreç Ağustos 2022\'de başladı, Eylül 2022\'de tamamlandı.',
        sources: [
          { label: 'RayHaber (06.08.2022)', url: 'https://rayhaber.com/2022/08/sefakoy-tuyap-metro-hatti-icin-ced-sureci-basladi/' },
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
        ],
      },
      {
        label: 'Dış finansman',
        status: 'done',
        note: 'İBB\'ye göre dış finansman kaynağı hazır; kullanılabilmesi için yatırım programına alınma şartı var.',
        sources: [{ label: 'Medyascope (27.06.2024)', url: 'https://medyascope.tv/2024/06/27/ibb-beylikduzu-metrosu-icin-besinci-kez-onay-istedi/' }],
      },
      {
        label: 'Kamu Yatırım Programı',
        status: 'current',
        note: '2022\'den bu yana yapılan 9 başvuru kabul edilmedi; İBB 10. başvuruya hazırlanıyor (Ağustos 2026).',
        sources: [{ label: 'Sözcü (02.08.2026)', url: 'https://www.sozcu.com.tr/5-kilometrede-koseyi-donecekler-p341622' }],
      },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2019',
        text: 'İBB\'nin incelemesinde hattın eski projesinin güncelliğini yitirdiği tespit edildi; proje çalışmalarına başlandı.',
        sources: [
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
          { label: 'Diken', url: 'https://www.diken.com.tr/?p=1064029' },
        ],
      },
      {
        date: '2020',
        text: 'Hat için güncel proje hazırlandı.',
        sources: [{ label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' }],
      },
      {
        date: 'Mayıs 2021',
        text: 'İBB ile Avrupa İmar ve Kalkınma Bankası (EBRD), Yeşil Şehir Eylem Planı kapsamında finansman için mutabakat zaptı imzaladı.',
        sources: [{ label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' }],
      },
      {
        date: 'Temmuz 2022',
        text: 'Projeler ve fizibilite raporu tamamlandı; Ulaştırma ve Altyapı Bakanlığı (AYGM) tarafından onaylandı.',
        sources: [
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
          { label: 'Yeni Birlik', url: 'https://www.gazetebirlik.com/istanbul-haberleri/ibbden-sefakoy-tuyap-metrosu-icin-5-basvuru-hazirligi/180332' },
        ],
      },
      {
        date: 'Ağustos – Eylül 2022',
        text: 'ÇED süreci başladı ve Eylül 2022\'de tamamlandı.',
        sources: [
          { label: 'RayHaber (06.08.2022)', url: 'https://rayhaber.com/2022/08/sefakoy-tuyap-metro-hatti-icin-ced-sureci-basladi/' },
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
        ],
      },
      {
        date: 'Ocak 2023',
        text: 'İBB Meclisi, hat için 925.396.200 dolarlık dış borçlanma talebini oy birliğiyle kabul etti. Hat 2023 yatırım programına alınmadı.',
        sources: [{ label: 'Medyascope (20.01.2023)', url: 'https://medyascope.tv/2023/01/20/istanbulda-bir-ayda-uc-metro-hatti-aciliyor-metrolarda-son-durum-nedir/' }],
      },
      {
        date: '15 Ocak 2024',
        text: 'Resmî Gazete\'de yayımlanan 2024 Yatırım Programı\'na hat yine alınmadı.',
        sources: [{ label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' }],
      },
      {
        date: 'Haziran 2024',
        text: 'İBB, Kamu Yatırım Programı\'na alınması için 5. kez başvurdu.',
        sources: [
          { label: 'Medyascope (27.06.2024)', url: 'https://medyascope.tv/2024/06/27/ibb-beylikduzu-metrosu-icin-besinci-kez-onay-istedi/' },
          { label: 'Sözcü (27.06.2024)', url: 'https://www.sozcu.com.tr/ibb-beylikduzu-metrosu-icin-5-kez-cumhurbaskanligi-na-basvurdu-p59814' },
        ],
      },
      {
        date: '2025',
        text: '2025 yılı yatırım programına alınmadı.',
        sources: [{ label: 'Nefes', url: 'https://www.nefes.com.tr/ibbnin-beylikduzu-metro-projesi-altinci-kez-reddedildi-8764' }],
      },
      {
        date: 'Ocak 2026',
        text: '2026 yılı yatırım programına da alınmadı.',
        sources: [{ label: 'Vikipedi (M20)', url: 'https://en.wikipedia.org/wiki/M20_(Istanbul_Metro)' }],
      },
      {
        date: 'Ağustos 2026',
        text: 'Yatırım programına yapılan 9 başvurunun kabul edilmediği, İBB\'nin 10. başvuruya hazırlandığı bildirildi.',
        sources: [{ label: 'Sözcü (02.08.2026)', url: 'https://www.sozcu.com.tr/5-kilometrede-koseyi-donecekler-p341622' }],
      },
      {
        date: '21 Ekim 2026',
        text: 'İBB Başkanvekili Nuri Aslan, hattın yatırım programına alınması için Cumhurbaşkanı\'na onay çağrısı yaptı; hattın günde yaklaşık 1 milyon yolcu taşıyacağını söyledi.',
        sources: [
          { label: 'Habererk (ANKA)', url: 'https://www.habererk.com/haber/ibb-den-erdogan-a-sefakoy-beylikduzu-metrosu-icin-imza-cagrisi_357142/' },
          { label: 'RayHaber', url: 'https://rayhaber.com/2026/10/sefakoy-beylikduzu-metrosu-icin-cumhurbaskani-erdogana-imza-cagrisi/' },
        ],
      },
    ],
    activityReports: [
      { year: '2020', text: 'Yenikapı–İncirli Metro Hattı\'nın devamı olarak “İncirli – Sefaköy – Tüyap” adıyla yer aldı.' },
      { year: '2021', text: '“Sefaköy – Beylikdüzü – Büyükçekmece (Tüyap)” adıyla yer aldı.' },
      { year: '2022', text: '“Sefaköy – Beylikdüzü – Büyükçekmece (Tüyap)” adıyla yer aldı.' },
      { year: '2023', text: 'Proje tasarım çalışmalarının 2023 yılında tamamlandığı belirtildi.' },
      { year: '2024' },
      { year: '2025' },
    ],
    investmentPrograms: [
      {
        year: '2027',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2029', amountThousandTL: 12 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2029', amountThousandTL: 144999 },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2030', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2029', amountThousandTL: 120833, foreignCredit: true },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2030', amountThousandTL: 1, foreignCredit: true },
        ],
      },
      {
        year: '2026',
        url: 'https://uploads.ibb.istanbul/uploads/2026_Yatirim_ve_Hizmet_Programi_9943f86b53.pdf',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2029', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2029', amountThousandTL: 120000 },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2029', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2029', amountThousandTL: 120000, foreignCredit: true },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2029', amountThousandTL: 1, foreignCredit: true },
        ],
      },
      {
        year: '2025',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2029', amountThousandTL: 9000 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2028', amountThousandTL: 1500000 },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2028', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2028', amountThousandTL: 1500000, foreignCredit: true },
          { name: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', endYear: '2028', amountThousandTL: 1, foreignCredit: true },
        ],
      },
      {
        year: '2024',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2027', amountThousandTL: 3000 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2026', amountThousandTL: 35 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2026', amountThousandTL: 35, foreignCredit: true },
        ],
      },
      {
        year: '2023',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2026', amountThousandTL: 7375 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2026', amountThousandTL: 3250555 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2026', amountThousandTL: 3250555, foreignCredit: true },
        ],
      },
      {
        year: '2022',
        url: 'https://finansman.ibb.istanbul/wp-content/uploads/2022/08/2022-YATIRIM-VE-HIZMET-PROGRAMI.pdf',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2025', amountThousandTL: 3221 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2025', amountThousandTL: 340927 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2025', amountThousandTL: 340927, foreignCredit: true },
        ],
      },
      {
        year: '2021',
        url: 'https://uploads.ibb.istanbul/uploads/2021_ibb_yatirim_hizmet_4ba1314243.pdf',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2023', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2023', amountThousandTL: 2 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2023', amountThousandTL: 2, foreignCredit: true },
        ],
      },
      {
        year: '2020',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2022', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2024', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2024', amountThousandTL: 1, foreignCredit: true },
        ],
      },
      {
        year: '2019',
        // PDF s.27 satır 33, s.28 satır 42; dış kredi s.80–81 satır 22
        url: 'https://uploads.ibb.istanbul/uploads/2019_istanbul_buyuksehir_belediyesi_performans_esasli_yatirim_ve_hizmet_programi_2019_a29ea03937.pdf',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', endYear: '2023', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2023', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2023', amountThousandTL: 1, foreignCredit: true },
        ],
      },
      {
        year: '2018',
        // İlk kez bu programda (kod PY201850003). PDF s.30 satır 19 (2018–2022); dış kredi s.96–97 satır 16
        url: 'https://uploads.ibb.istanbul/uploads/2018_istanbul_buyuksehir_belediyesi_performans_esasli_yatirim_ve_hizmet_programi_2018_01783a07ba.pdf',
        items: [
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', endYear: '2022', amountThousandTL: 1 },
          { name: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Yapımı', endYear: '2022', amountThousandTL: 1, foreignCredit: true },
        ],
      },
    ],
    // Güzergah: İBB Raylı Sistemler Dairesi Başkanlığı'nın X videosundaki sarı güzergah;
    // video karesi istasyon konumlarına (KML) göre istasyonlar arası parça parça eşlendi
    routeSource: {
      text: 'İstasyon konumları ve güzergah İBB Raylı Sistemler Dairesi Başkanlığı\'nın 1 Haziran 2023\'te X\'te paylaştığı videodan alınmıştır.',
      sources: [{ label: 'İBB Raylı Sistemler Dairesi Başkanlığı (X, 01.06.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1664178178506608642' }],
    },
    coordinates: [
      [28.798145, 40.999082],
      [28.797023, 40.998118],
      [28.793724, 40.995668],
      [28.791850, 40.994216],
      [28.791615, 40.993888],
      [28.790697, 40.992147],
      [28.789334, 40.989981],
      [28.788760, 40.989227],
      [28.788120, 40.988560],
      [28.787725, 40.988320],
      [28.786992, 40.988078],
      [28.786141, 40.987960],
      [28.784554, 40.987607],
      [28.784079, 40.987573],
      [28.784000, 40.987486],
      [28.783736, 40.987349],
      [28.783358, 40.987200],
      [28.783117, 40.987164],
      [28.782316, 40.987176],
      [28.781417, 40.986879],
      [28.778332, 40.986706],
      [28.776950, 40.986849],
      [28.774480, 40.987444],
      [28.773215, 40.987586],
      [28.772382, 40.987530],
      [28.771679, 40.987536],
      [28.770677, 40.987212],
      [28.769603, 40.987123],
      [28.769128, 40.987150],
      [28.768754, 40.986912],
      [28.768461, 40.986836],
      [28.766274, 40.986739],
      [28.765879, 40.986688],
      [28.764418, 40.986182],
      [28.763729, 40.986059],
      [28.763339, 40.985922],
      [28.762482, 40.985379],
      [28.761540, 40.984528],
      [28.760214, 40.983512],
      [28.758594, 40.982409],
      [28.758401, 40.982322],
      [28.757908, 40.982233],
      [28.757715, 40.982150],
      [28.756384, 40.981200],
      [28.754470, 40.980316],
      [28.754051, 40.979870],
      [28.752921, 40.979350],
      [28.752062, 40.978786],
      [28.751770, 40.978678],
      [28.751080, 40.978560],
      [28.750303, 40.978261],
      [28.748950, 40.977641],
      [28.747608, 40.976854],
      [28.746639, 40.976440],
      [28.746148, 40.976339],
      [28.745253, 40.976300],
      [28.743705, 40.975994],
      [28.743056, 40.975714],
      [28.742038, 40.975615],
      [28.741261, 40.975408],
      [28.740897, 40.975375],
      [28.740239, 40.975502],
      [28.738358, 40.976203],
      [28.737411, 40.976621],
      [28.735934, 40.977166],
      [28.734987, 40.977579],
      [28.734050, 40.977900],
      [28.731075, 40.979188],
      [28.729597, 40.979738],
      [28.728645, 40.980200],
      [28.726492, 40.981030],
      [28.724599, 40.981854],
      [28.723672, 40.982170],
      [28.723189, 40.982480],
      [28.722675, 40.982936],
      [28.722422, 40.983505],
      [28.722042, 40.984066],
      [28.722068, 40.984123],
      [28.721321, 40.984706],
      [28.720595, 40.985078],
      [28.720185, 40.985357],
      [28.718595, 40.986868],
      [28.718122, 40.987237],
      [28.713361, 40.989932],
      [28.712116, 40.990483],
      [28.711337, 40.991109],
      [28.710832, 40.991811],
      [28.710778, 40.991904],
      [28.709703, 40.992676],
      [28.708951, 40.993076],
      [28.708092, 40.993428],
      [28.706588, 40.994200],
      [28.704336, 40.995582],
      [28.703468, 40.996300],
      [28.702935, 40.996545],
      [28.702076, 40.997079],
      [28.701136, 40.997429],
      [28.700655, 40.997668],
      [28.700424, 40.997734],
      [28.699031, 40.997821],
      [28.698001, 40.998191],
      [28.697423, 40.998273],
      [28.696725, 40.998292],
      [28.694727, 40.997906],
      [28.693537, 40.997383],
      [28.693186, 40.997347],
      [28.691907, 40.997372],
      [28.690506, 40.997288],
      [28.689212, 40.997016],
      [28.688379, 40.996641],
      [28.687906, 40.996494],
      [28.687554, 40.996453],
      [28.686041, 40.996448],
      [28.684507, 40.996026],
      [28.677878, 40.996186],
      [28.677299, 40.996239],
      [28.676606, 40.996362],
      [28.675235, 40.996889],
      [28.673076, 40.997978],
      [28.670129, 40.999631],
      [28.669339, 41.000146],
      [28.668543, 41.000540],
      [28.667754, 41.001065],
      [28.666735, 41.001662],
      [28.664593, 41.003105],
      [28.663800, 41.003557],
      [28.660765, 41.005508],
      [28.660527, 41.005726],
      [28.660261, 41.006339],
      [28.659540, 41.007062],
      [28.659120, 41.007864],
      [28.659165, 41.007930],
      [28.658271, 41.008580],
      [28.657667, 41.008828],
      [28.657150, 41.009139],
      [28.655770, 41.010136],
      [28.654389, 41.010849],
      [28.653699, 41.011098],
      [28.652060, 41.012236],
      [28.651284, 41.012685],
      [28.650507, 41.012829],
      [28.649384, 41.013138],
      [28.648867, 41.013330],
      [28.647830, 41.013403],
      [28.647485, 41.013571],
      [28.646795, 41.014067],
      [28.646450, 41.014197],
      [28.644205, 41.014225],
      [28.642551, 41.014513],
      [28.641535, 41.015095],
      [28.640743, 41.015461],
      [28.638900, 41.016544],
      [28.638572, 41.016621],
      [28.637934, 41.016639],
      [28.637152, 41.016935],
      [28.636503, 41.017033],
      [28.635618, 41.017305],
      [28.634861, 41.017418],
      [28.634525, 41.017549],
      [28.632679, 41.018656],
      [28.632341, 41.018804],
      [28.631790, 41.018961],
      [28.631448, 41.019133],
      [28.627403, 41.021606],
      [28.626956, 41.021776],
      [28.626311, 41.021849],
      [28.625998, 41.021996],
      [28.625353, 41.022576],
      [28.624847, 41.023256],
      [28.624878, 41.023371],
    ],
    stations: [
      { name: 'Sefaköy', coordinates: [28.798145, 40.999082] },
      { name: 'Cennet', coordinates: [28.784079, 40.987573] },
      { name: 'Küçükçekmece', coordinates: [28.769128, 40.987150] },
      { name: 'Reşitpaşa', coordinates: [28.743705, 40.975994] },
      { name: 'Avcılar Merkez', coordinates: [28.722068, 40.984123] },
      { name: 'Cihangir', coordinates: [28.710832, 40.991811] },
      { name: 'Saadetdere', coordinates: [28.701136, 40.997429] },
      { name: 'Beylikdüzü', coordinates: [28.659165, 41.007930] },
      { name: 'Yıldırım Beyazıt', coordinates: [28.642551, 41.014513] },
      { name: 'TÜYAP', coordinates: [28.624878, 41.023371], isTransfer: true, transfers: ['Metrobüs'] },
    ],
  },
  {
    id: 'proj-m5-sultanbeyli-kurtkoy',
    code: 'M5',
    name: 'Sultanbeyli - Kurtköy YHT/ViaPort Uzatması',
    shortName: 'Sultanbeyli–Kurtköy',
    category: 'project',
    projectClass: 1,
    color: '#683166',
    statusText: 'Projesi tamamlandı',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 5.4,
    stationCount: 4,
    description:
      'M5 hattının Sultanbeyli\'den Kurtköy\'e, ileride yapılması planlanan Kurtköy hızlı tren istasyonu ve ViaPort bölgesine uzatılması. İlk projesi 2016\'da hazırlandı; İBB\'nin projelendirdiği hatlar arasında yer alıyor.',
    projectStages: [
      {
        label: 'Etüt-proje ve fizibilite',
        status: 'done',
        date: '2016',
        note: 'İlk proje ve fizibilite çalışmaları 2016\'da tamamlanmıştı; proje o dönem öncelikli projeler arasında değildi.',
        sources: [{ label: 'RayHaber (28.04.2016)', url: 'https://rayhaber.com/2016/04/sultanbeyli-kurtkoy-hizli-tren-istasyonu-metro-hatti-projesi-ced-sureci-basladi/' }],
      },
      {
        label: 'ÇED',
        status: 'done',
        date: 'Nisan 2016',
        note: 'ÇED süreci Nisan 2016\'da başladı; proje için “ÇED Gerekli Değildir” kararı verildi.',
        sources: [
          { label: 'RayHaber (28.04.2016)', url: 'https://rayhaber.com/2016/04/sultanbeyli-kurtkoy-hizli-tren-istasyonu-metro-hatti-projesi-ced-sureci-basladi/' },
          { label: 'ÇED dosyası (Sultanbeyli – Kurtköy Hızlı Tren İstasyonu Metro Hattı)' },
        ],
      },
      {
        label: 'Güncel projelendirme (İBB)',
        status: 'done',
        date: '2025',
        note: 'İBB, Sultanbeyli-Kurtköy Metro Hattı\'nın projelendirme çalışmalarını tamamladığını açıkladı.',
        sources: [{ label: 'İBB İstanbul Senin – “Pendik\'te Çok Şey Değişti”', url: 'https://istanbulseninhaber.ibb.istanbul/haber-detay/pendikte-cok-sey-degisti' }],
      },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    officialPosts: [
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '29.12.2023', title: 'Projesi tamamlanan hatlar', url: 'https://x.com/RAYLISISTEM_DB/status/1740752764076970075' },
    ],
    activityReports: [
      { year: '2019', text: 'Çekmeköy–Sancaktepe–Sultanbeyli hattının, yapımı planlanan Sultanbeyli – Kurtköy (Viaport) Metrosu ile Sultanbeyli İstasyonu\'nda entegre olacağı belirtiliyor.' },
    ],
    chronology: [
      {
        date: '28 Nisan 2016',
        text: 'Sultanbeyli – Kurtköy Hızlı Tren İstasyonu Metro Hattı için ÇED süreci başladı; toplam yatırım maliyeti 320 milyon TL olarak belirlendi. Proje ve fizibilite çalışmalarının tamamlandığı, yapım ihalesi hazırlıklarının 2019 sonrasında başlayacağı bildirildi.',
        sources: [{ label: 'RayHaber (28.04.2016)', url: 'https://rayhaber.com/2016/04/sultanbeyli-kurtkoy-hizli-tren-istasyonu-metro-hatti-projesi-ced-sureci-basladi/' }],
      },
      {
        date: '2016',
        text: 'Hattın 5,35 km uzunluğunda olacağı ve Gölet, Akşemsettin, Fuar Alanı ile Kurtköy Hızlı Tren istasyonlarından oluşacağı açıklandı. O dönem yapıma 2019\'da başlanması, hattın 2023 başında açılması öngörülüyordu.',
        sources: [{ label: 'RayHaber (2016)', url: 'https://rayhaber.com/2016/04/sultanbeyli-kurtkoy-metrosuna-4-yeni-istasyon/' }, { label: 'RailwayTurkey (25.08.2016)', url: 'https://www.railwayturkey.com/sultanbeyli-kurtk246y-metrosuna-4-yeni-istasyon/' }],
      },
      {
        date: 'Ekim 2018',
        text: 'İBB Meclisi, Sabiha Gökçen Havalimanı – Kurtköy Kavşağı metro hattının 5,3 km uzatılmasına ilişkin imar planı değişikliğini onayladı; bu hattın planlanan Sultanbeyli-Kurtköy metrosuyla entegre olacağı belirtildi.',
        sources: [{ label: 'Anadolu Ajansı', url: 'https://www.aa.com.tr/tr/turkiye/metro-sabiha-gokcen-havalimanindan-kurtkoye-uzatilacak/1285498' }],
      },
      {
        date: '2019',
        text: 'İBB 2019 Faaliyet Raporu\'nda hat, Çekmeköy–Sancaktepe–Sultanbeyli hattıyla Sultanbeyli İstasyonu\'nda entegre olacak “yapımı planlanan Sultanbeyli – Kurtköy (Viaport) Metrosu” olarak geçiyor.',
        sources: [{ label: 'İBB 2019 Faaliyet Raporu', url: 'https://uploads.ibb.istanbul/uploads/faaliyet_raporu_2019_a2d9fc9283.pdf' }],
      },
      {
        date: '29 Aralık 2023',
        text: 'İBB Raylı Sistemler Dairesi Başkanlığı, Sultanbeyli-Kurtköy Metro Hattı\'nı projesini tamamladığı hatlar arasında saydı.',
        sources: [{ label: 'İBB Raylı Sistemler Dairesi Başkanlığı (X, 29.12.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1740752764076970075' }],
      },
      {
        date: '2025',
        text: 'İBB, Sultanbeyli-Kurtköy Metro Hattı\'nın projelendirme çalışmalarını tamamladığını açıkladı.',
        sources: [{ label: 'İBB İstanbul Senin', url: 'https://istanbulseninhaber.ibb.istanbul/haber-detay/pendikte-cok-sey-degisti' }],
      },
      {
        date: '22 Ekim 2026',
        text: 'Hat, İBB\'nin projelendirdiği raylı sistem hatları arasında 5,4 km ve 4 istasyonlu “M5 Sultanbeyli – Kurtköy YHT/ViaPort” uzatması olarak yer aldı; açılış tarihi verilmedi.',
        sources: [{ label: 'Karar (22.10.2026)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-hangi-metro-hatlari-acilacak-istanbul-yeni-yapilacak-metro-2079929' }],
      },
    ],
    routeSource: {
      text: 'Güzergah ve istasyon konumları hattın ÇED dosyasındaki güzergah görselinden alınmıştır. Görsel, mevcut Sultanbeyli istasyonu ile Petrol Yolu Caddesi ve Dedepaşa Caddesi\'ne göre uydu görüntüsüne oturtulduğu için konumlar yaklaşıktır (doğu ucunda sapma daha fazla olabilir). ÇED görselinde istasyonlar numaralı gösterildiğinden adlar, Metro İstanbul 2030 Vizyon Haritası\'ndaki sıraya göre verilmiştir. ÇED görselinde hattın doğu ucunda TEM\'in kuzeyinde bir depo sahası da yer alıyor.',
      sources: [{ label: 'Metro İstanbul – 2030 Vizyon Haritası', url: 'https://www.metro.istanbul/Content/assets/uploaded/%C4%B0stanbul%20Rayl%C4%B1%20Sistemler%202030%20Vizyon%20Haritas%C4%B1.pdf' }],
    },
    coordinates: [
      [29.272298, 40.966089], // Sultanbeyli (mevcut M5)
      [29.274527, 40.964404],
      [29.276427, 40.962753],
      [29.277649, 40.960464],
      [29.277905, 40.957269],
      [29.278988, 40.956225],
      [29.281532, 40.955177],
      [29.285106, 40.953725],
      [29.290637, 40.951361],
      [29.292665, 40.950517],
      [29.295136, 40.949402],
      [29.296556, 40.947988],
      [29.297369, 40.946002],
      [29.298539, 40.944352],
      [29.301348, 40.942868],
      [29.304034, 40.941955],
      [29.306276, 40.941312],
      [29.308216, 40.941073],
      [29.310800, 40.941438],
      [29.313562, 40.941971],
      [29.316232, 40.941731],
      [29.319196, 40.941423], // hat sonu
    ],
    stations: [
      { name: 'Gölet', coordinates: [29.282474, 40.954826] },
      { name: 'Akşemsettin', coordinates: [29.290797, 40.951374] },
      { name: 'Fuar Alanı', coordinates: [29.300477, 40.943286] },
      { name: 'Kurtköy YHT/ViaPort', coordinates: [29.316161, 40.941664], isTransfer: true, transfers: ['M4', 'HızRay'] },
    ],
  },
  {
    id: 'proj-m-vezneciler-fenertepe',
    code: 'M',
    name: 'Vezneciler - Sultangazi - Fenertepe Metrosu',
    shortName: 'Vezneciler–Fenertepe',
    category: 'project',
    projectClass: 1,
    color: '#F0912D', // geçici renk (proje haritasındaki turuncu) — Hasan'dan teyit bekliyor
    statusText: 'Projelendirme aşamasında',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 23.7,
    stationCount: 17,
    description:
      'Vezneciler\'den Fatih, Eyüpsultan, Gaziosmanpaşa ve Sultangazi üzerinden Başakşehir Fenertepe\'ye uzanan yer altı metro hattı. İlk olarak Vezneciler–Sultangazi arasında 15 istasyonlu olarak projelendirildi; sonradan Fenertepe\'ye uzatıldı.',
    projectStages: [
      {
        label: 'Etüt-proje (Vezneciler–Sultangazi)',
        status: 'done',
        date: '2015',
        note: 'Vezneciler–Sultangazi kesiminin ön ve kesin projesi IDOM tarafından hazırlandı.',
        sources: [{ label: 'IDOM', url: 'https://idom.com/en/?p=14909' }, { label: 'Takvim (21.10.2015)', url: 'https://www.takvim.com.tr/Ekonomi/2015/10/21/istanbullulara-mujde-yeni-metro-hatti-geliyor' }],
      },
      {
        label: 'ÇED (Vezneciler–Mescid-i Selam)',
        status: 'done',
        date: '05.11.2015',
        note: 'ÇED süreci 20.10.2015\'te başladı; 05.11.2015\'te “ÇED Gerekli Değil/ÇED Olumlu” kararı verildi. Bu dosya yalnızca Vezneciler–Mescid-i Selam durakları arasını kapsıyor; Mescid-i Selam–Fenertepe uzatması bu ÇED sürecinin dışında.',
        sources: [{ label: 'ÇŞİDB e-ÇED sistemi' }, { label: 'Yeni Akit', url: 'https://www.yeniakit.com.tr/haber/istanbula-3-yeni-metro-hatti-geliyor-171680.html' }],
      },
      {
        label: 'İmar planları (İBB Meclisi)',
        status: 'done',
        date: 'Şubat 2017',
        note: 'Hattın 1/1000 ve 1/5000 ölçekli planları oy birliğiyle kabul edildi.',
        sources: [{ label: 'Capital (16.02.2017)', url: 'https://www.capital.com.tr/gundem/aktuel/istanbula-yeni-metro-hatlari-geliyor' }, { label: 'CNN Türk (AA)', url: 'https://www.cnnturk.com/turkiye/istanbula-iki-yeni-metro-hatti-daha-geliyor-604081' }],
      },
      {
        label: 'Fenertepe uzatmasıyla güncel projelendirme',
        status: 'current',
        date: 'Ekim 2026',
        note: 'İBB\'nin planlanan hatlar listesinde 23,7 km ve 17 istasyon olarak yer alıyor.',
        sources: [{ label: 'Karar (22.10.2026)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-hangi-metro-hatlari-acilacak-istanbul-yeni-yapilacak-metro-2079929' }],
      },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    notice: {
      title: 'Hat ikiye bölündü',
      text: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'nda bu hat tek proje olarak değil, Ayvansaray–Fenertepe Metro Hattı (18 km) ve Laleli–Ayvansaray Tramvay Hattı (4 km) olarak iki ayrı proje şeklinde yer alıyor. 2019–2024 faaliyet raporlarında hatla ilgili bilgi bulunmuyor.',
      sources: [
        { label: 'İBB 2025 Yılı Faaliyet Raporu' },
        { label: 'Nurol İnşaat Faaliyet Raporu (Haziran 2025)', url: 'https://www.nurolinsaat.com.tr/wp-content/uploads/2025/08/nurol-insaat-faaliyet-raporu-30062025.pdf' },
      ],
    },
    designer: 'IDOM (Vezneciler–Sultangazi ön ve kesin proje)',
    designerSources: [{ label: 'IDOM', url: 'https://idom.com/en/?p=14909' }],
    chronology: [
      {
        date: 'Ekim 2015',
        text: 'İBB, Vezneciler–Sultangazi metro hattında çalışmalara başladığını duyurdu. Hattın 17,32 km uzunluğunda ve 15 istasyonlu olacağı, Vezneciler\'den Edirnekapı, Eyüp ve Gaziosmanpaşa üzerinden Sultangazi Mescid-i Selam\'a ulaşacağı, yatırım bedelinin 2 milyar 200 milyon TL olduğu açıklandı.',
        sources: [{ label: 'Takvim (21.10.2015)', url: 'https://www.takvim.com.tr/Ekonomi/2015/10/21/istanbullulara-mujde-yeni-metro-hatti-geliyor' }],
      },
      {
        date: '20 Ekim – 5 Kasım 2015',
        text: 'Hattın ÇED süreci 20.10.2015\'te başladı; 05.11.2015\'te “ÇED Gerekli Değil/ÇED Olumlu” kararı verildi. Bu ÇED dosyası yalnızca Vezneciler–Mescid-i Selam durakları arasını kapsıyor.',
        sources: [{ label: 'ÇŞİDB e-ÇED sistemi' }, { label: 'Yeni Akit', url: 'https://www.yeniakit.com.tr/haber/istanbula-3-yeni-metro-hatti-geliyor-171680.html' }],
      },
      {
        date: '16 Şubat 2017',
        text: 'İBB Meclisi, Vezneciler–Sultangazi Metrosu\'nun 1/1000 ve 1/5000 ölçekli plan değişikliklerini oy birliğiyle kabul etti. Hattın Yenimahalle\'de M7 ile entegre olması planlandı.',
        sources: [{ label: 'Capital (16.02.2017)', url: 'https://www.capital.com.tr/gundem/aktuel/istanbula-yeni-metro-hatlari-geliyor' }, { label: 'CNN Türk (AA)', url: 'https://www.cnnturk.com/turkiye/istanbula-iki-yeni-metro-hatti-daha-geliyor-604081' }],
      },
      {
        date: '2020',
        text: 'Hat, İBB\'nin metro projeleri listesinde 23,70 km uzunluğunda “Vezneciler – Sultangazi – Fenertepe Metro Hattı” olarak, 2023 sonrası yapılacak hatlar arasında yer aldı.',
        sources: [{ label: 'İnşaat Tedarik (2020)', url: 'https://insaattedarik.com.tr/kapak-konusu/her-yere-metro-2020-yili-metro-projeleri/' }],
      },
      {
        date: '26 Kasım 2024',
        text: 'İBB\'nin 2025 bütçe sunumunda fizibilite ve güzergâh etüdü süren hatlar arasında “Ayvansaray–Fenertepe Metro Hattı” ve ayrı bir “Laleli–Ayvansaray Tramvay Hattı” sayıldı.',
        sources: [{ label: 'Habertürk', url: 'https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961' }, { label: 'Cumhuriyet (26.11.2024)', url: 'https://www.cumhuriyet.com.tr/turkiye/ibb-baskani-imamoglu-ibbnin-2025-butce-sunumunda-konustu-millete-2272999' }],
      },
      {
        date: '2025',
        text: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'nda hat, Ayvansaray–Fenertepe Metro Hattı (18 km) ve Laleli–Ayvansaray Tramvay Hattı (4 km) olarak iki ayrı proje şeklinde yer aldı. 2019–2024 faaliyet raporlarında hatla ilgili bilgi bulunmuyor.',
        sources: [
          { label: 'İBB 2025 Yılı Faaliyet Raporu' },
          { label: 'Nurol İnşaat Faaliyet Raporu (Haziran 2025)', url: 'https://www.nurolinsaat.com.tr/wp-content/uploads/2025/08/nurol-insaat-faaliyet-raporu-30062025.pdf' },
        ],
      },
      {
        date: '22 Ekim 2026',
        text: 'İBB\'nin planlanan metro hatları listesinde “Vezneciler – Fenertepe” olarak 23,7 km ve 17 istasyonla yer aldı.',
        sources: [{ label: 'Karar (22.10.2026)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-hangi-metro-hatlari-acilacak-istanbul-yeni-yapilacak-metro-2079929' }],
      },
    ],
    routeSource: {
      text: 'Vezneciler–Mescid-i Selam arasındaki güzergah ve istasyon konumları Metro İstanbul\'un proje halindeki hatlar sayfasındaki hat haritasından, Mescid-i Selam–Fenertepe uzatması İBB Raylı Sistemler Dairesi Başkanlığı\'nın 3 Mayıs 2023\'te X\'te paylaştığı görselden alınmıştır. Haritalar mevcut istasyonlara (M2 Vezneciler, T4 Edirnekapı ve Cebeci, M7 Yenimahalle) göre konumlandırıldığı için konumlar yaklaşıktır. Habibler istasyonunun konumu bu kaynaklarda gösterilmediğinden haritada yer almıyor.',
      sources: [
        { label: 'Metro İstanbul – Proje Halindeki Hatlar', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=1&q=16' },
        { label: 'İBB Raylı Sistemler Dairesi Başkanlığı (X, 03.05.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1653707724058685440/photo/3' },
      ],
    },
    coordinates: [
      [28.959701, 41.012253],
      [28.959248, 41.012672],
      [28.954849, 41.014787],
      [28.950633, 41.017641],
      [28.944782, 41.022245],
      [28.941249, 41.025538],
      [28.937008, 41.028851],
      [28.935432, 41.030264],
      [28.932707, 41.033750],
      [28.931872, 41.035448],
      [28.931753, 41.037584],
      [28.932374, 41.041046],
      [28.932482, 41.044864],
      [28.932094, 41.046139],
      [28.930897, 41.047805],
      [28.929684, 41.048949],
      [28.928176, 41.049718],
      [28.923794, 41.050808],
      [28.920509, 41.051192],
      [28.919411, 41.051477],
      [28.918306, 41.052013],
      [28.917197, 41.052745],
      [28.914580, 41.054819],
      [28.913867, 41.055671],
      [28.913496, 41.056527],
      [28.913359, 41.058674],
      [28.912526, 41.061240],
      [28.912311, 41.063354],
      [28.911925, 41.064631],
      [28.910299, 41.067174],
      [28.907483, 41.070128],
      [28.906233, 41.072676],
      [28.905633, 41.073522],
      [28.903428, 41.075505],
      [28.898722, 41.078585],
      [28.895408, 41.081069],
      [28.889789, 41.086448],
      [28.883333, 41.090877],
      [28.880767, 41.093297],
      [28.878287, 41.095311],
      [28.873145, 41.101006],
      [28.870093, 41.103856],
      [28.869582, 41.104685],
      [28.868862, 41.106588],
      [28.867738, 41.107605],
      [28.864790, 41.109449],
      [28.862930, 41.110363],
      [28.860464, 41.111077],
      [28.856286, 41.111816],
      [28.855129, 41.112216],
      [28.853395, 41.113099],
      [28.849909, 41.115529],
      [28.847166, 41.117642],
      [28.843353, 41.121387],
      [28.839792, 41.124613],
      [28.838665, 41.125379],
      [28.834742, 41.127492],
      [28.832841, 41.128685],
      [28.831811, 41.129511],
      [28.830334, 41.131107],
      [28.829474, 41.131759],
      [28.824872, 41.133962],
      [28.822988, 41.134234],
      [28.819732, 41.134092],
      [28.817128, 41.133863],
      [28.813235, 41.133288],
      [28.806070, 41.132786],
      [28.803479, 41.132318],
      [28.799624, 41.130990],
      [28.798332, 41.130672],
      [28.796383, 41.130447],
      [28.793772, 41.130376],
      [28.791796, 41.130678],
      [28.789794, 41.131484],
      [28.785761, 41.133720],
      [28.779058, 41.137034],
      [28.778978, 41.137459],
    ],
    stations: [
      { name: 'Vezneciler', coordinates: [28.959701, 41.012253], isTransfer: true, transfers: ['M2'] },
      { name: 'Saraçhane', coordinates: [28.950090, 41.017887] },
      { name: 'Fatih Camii', coordinates: [28.942375, 41.024488] },
      { name: 'Edirnekapı', coordinates: [28.934083, 41.031326], isTransfer: true, transfers: ['T4'] },
      { name: 'Ayvansaray', coordinates: [28.932415, 41.041229] },
      { name: 'Eyüp Sultan', coordinates: [28.930239, 41.048465] },
      { name: 'Rami Kışlası', coordinates: [28.915009, 41.054305] },
      { name: 'Gaziosmanpaşa', coordinates: [28.912543, 41.060536] },
      { name: 'Şemsipaşa', coordinates: [28.907096, 41.070122] },
      { name: 'Küçükköy', coordinates: [28.902866, 41.076049] },
      { name: 'Yenimahalle', coordinates: [28.892812, 41.083972], isTransfer: true, transfers: ['M7'] },
      { name: 'Esentepe', coordinates: [28.879019, 41.094391] },
      { name: 'Sultangazi', coordinates: [28.869226, 41.105275] },
      { name: 'Cebeci', coordinates: [28.858000, 41.111554] },
      { name: 'Mescid-i Selam', coordinates: [28.843047, 41.121727], isTransfer: true, transfers: ['T4'] },
      { name: 'Habibler' }, // konumu bilinmiyor
      { name: 'Fenertepe', coordinates: [28.778978, 41.137459] },
    ],
  },
  {
    id: 'proj-m13-emek-sogutlucesme',
    code: 'M13',
    name: 'Emek - Söğütlüçeşme Metro Hattı (2. Etap)',
    shortName: 'Emek–Söğütlüçeşme',
    category: 'project',
    projectClass: 1,
    color: '#FF4B58', // inşaat halindeki M13 1. etabıyla aynı renk
    statusText: 'Ön fizibilite ve güzergâh etütleri tamamlandı',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    // Metro İstanbul (20.06.2023): Yenidoğan–Emek'in 6,9 km'lik tasarımına uzatmayla 18 km eklendi, hattın tamamı 25 km.
    lengthKm: 18.2, // İBB Raylı Sistem Dairesi Başkanlığı (2024); Metro İstanbul 2023'te 18 km demişti
    // İBB TV (17.02.2024) haritasındaki Emek sonrası istasyonlar; Metro İstanbul hattın tamamı için 18 istasyon diyor.
    stationCount: 10,
    description:
      'Yenidoğan – Söğütlüçeşme (M13) metro hattının Emek ile Söğütlüçeşme arasındaki ikinci etabı. Ataşehir, Finans Merkezi ve Göztepe üzerinden Kadıköy Söğütlüçeşme\'ye uzanır; Kadıköy, Ataşehir, Ümraniye, Sancaktepe ve Çekmeköy\'ü birbirine bağlar.',
    projectStages: [
      {
        label: 'Söğütlüçeşme\'ye uzatılarak yeniden tasarım',
        status: 'done',
        date: 'Haziran 2023',
        note: 'Yenidoğan–Emek hattı Söğütlüçeşme\'ye uzatılarak bütün bir hat olarak yeniden tasarlandı; uygulamaya esas kesin proje için Metro İstanbul ile protokol imzalandı.',
        sources: [
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/haber/detay/m13-sogutlucesme-yenidogan-metro-projesi-metro-istanbuldan-200623' },
          { label: 'Metro İstanbul (EN)', url: 'https://metro.istanbul/en/news/detail/the-project-of-the-m13-sogutlucesme-yenidogan-metro-line-is-from-metro-istanbul' },
        ],
      },
      {
        label: 'Ön fizibilite ve güzergâh etütleri',
        status: 'done',
        date: '2025',
        note: 'İBB 2025 Yılı Faaliyet Raporu\'nda “Ön Fizibilite ve Güzergâh Etütleri Tamamlanan” hatlar arasında yer alıyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      {
        label: 'Uygulama projesi (Metro İstanbul)',
        status: 'current',
        note: 'Projenin tamamlandığına dair bir açıklama bulunamadı.',
        sources: [
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/haber/detay/m13-sogutlucesme-yenidogan-metro-projesi-metro-istanbuldan-200623' },
        ],
      },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '20 Haziran 2023',
        text: 'Yenidoğan–Emek hattı Söğütlüçeşme\'ye uzatılarak yeniden tasarlandı; uygulamaya esas kesin proje protokolü Metro İstanbul ile imzalandı. Uzatmayla hatta 18 km eklendiği, hattın tamamının 25 km ve 18 istasyonlu olacağı açıklandı.',
        sources: [
          { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/haber/detay/m13-sogutlucesme-yenidogan-metro-projesi-metro-istanbuldan-200623' },
          { label: 'Metro İstanbul (EN)', url: 'https://metro.istanbul/en/news/detail/the-project-of-the-m13-sogutlucesme-yenidogan-metro-line-is-from-metro-istanbul' },
        ],
      },
      {
        date: '17 Şubat 2024',
        text: 'İBB TV haberinde hattın İMES, Finans Merkezi, Göztepe, Şehir Hastanesi ve Söğütlüçeşme istasyonlarında diğer raylı sistem hatlarıyla entegre olacağı, Yenidoğan–Söğütlüçeşme yolculuk süresinin 35 dakika olacağı açıklandı.',
        sources: [{ label: 'İBB TV (YouTube)', url: 'https://www.youtube.com/watch?v=aMy1wm8zRP0' }],
      },
      {
        date: '2025',
        text: 'İBB 2025 Yılı Faaliyet Raporu\'nda “Ön Fizibilite ve Güzergâh Etütleri Tamamlanan” hatlar arasında yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      {
        date: '2026',
        text: 'İBB 2026 Yatırım ve Hizmet Programı\'nda “Emek–Söğütlüçeşme Metro Hattı İnşaat ve Elektromekanik Temin, Montaj ve İşletmeye Alma İşi” olarak, bitiş yılı 2030 şeklinde yer aldı.',
        sources: [{ label: 'İBB 2026 Yatırım ve Hizmet Programı', url: 'https://uploads.ibb.istanbul/uploads/2026_Yatirim_ve_Hizmet_Programi_9943f86b53.pdf' }],
      },
      {
        date: '2024',
        text: 'İBB Raylı Sistem Dairesi Başkanlığı, Emek–Söğütlüçeşme arasını 18,2 km olarak paylaştı.',
        sources: [{ label: 'İBB Raylı Sistem Dairesi Başkanlığı (2024)' }],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '05.11.2023', title: 'Güzergah ve proje çalışmaları', url: 'https://x.com/RAYLISISTEM_DB/status/1721202108924404165' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '19.03.2024', title: 'Hat tarihçesi ve yeni güzergah', url: 'https://x.com/RAYLISISTEM_DB/status/1770117216828072134' },
      { platform: 'YouTube', account: 'İBB TV', date: '20.06.2023', title: 'Uygulama projesi protokolü', url: 'https://www.youtube.com/watch?v=7TdtrQVT1KY' },
      { platform: 'YouTube', account: 'İBB TV', date: '17.02.2024', title: 'Söğütlüçeşme\'ye uzatılıyor', url: 'https://www.youtube.com/watch?v=aMy1wm8zRP0' },
    ],
    routeSource: {
      text: 'İstasyon sırası ve güzergahın şekli İBB TV\'nin 17 Şubat 2024 tarihli haberinde gösterilen “Yenidoğan-Söğütlüçeşme Metro Hattı” haritasından alınmıştır; istasyon konumları bu haritaya göre belirlenmiştir, istasyonların konumu yaklaşıktır. Haritada Emek–Söğütlüçeşme arasında 10 istasyon görünüyor; Metro İstanbul ise hattın tamamı için 18 istasyon açıklamıştır.',
      sources: [{ label: 'İBB TV (YouTube, 17.02.2024)', url: 'https://www.youtube.com/watch?v=aMy1wm8zRP0' }],
    },
    relatedLine: { id: 'const-m13-yenidogan-emek', label: 'İnşaatı süren Yenidoğan–Emek etabını göster' },
    coordinates: [
      [29.202036, 41.002219], // Emek (1. etapla bağlantı)
      [29.199204, 41.001202],
      [29.196443, 41.000083],
      [29.193682, 40.998964],
      [29.190850, 40.997947],
      [29.187878, 40.997135],
      [29.184694, 40.996631], // Esenkent
      [29.180290, 40.996525],
      [29.175422, 40.996887],
      [29.170340, 40.997560],
      [29.165292, 40.998391],
      [29.160528, 40.999225],
      [29.156297, 40.999906], // İMES
      [29.153715, 41.000393],
      [29.151366, 41.000999],
      [29.149156, 41.001606],
      [29.146995, 41.002098],
      [29.144791, 41.002356],
      [29.142453, 41.002264], // Şerifali
      [29.139193, 41.001287],
      [29.135769, 40.999456],
      [29.132274, 40.997237],
      [29.128799, 40.995093],
      [29.125437, 40.993490],
      [29.122278, 40.992892], // Ataşehir
      [29.119836, 40.993283],
      [29.117560, 40.994237],
      [29.115363, 40.995575],
      [29.113161, 40.997120],
      [29.110868, 40.998694],
      [29.108400, 41.000119], // Finanskent
      [29.105041, 41.001976],
      [29.101411, 41.004175],
      [29.097644, 41.006417],
      [29.093874, 41.008405],
      [29.090234, 41.009842],
      [29.086858, 41.010431], // Gençlik Parkı
      [29.084299, 41.010241],
      [29.081696, 41.009626],
      [29.079173, 41.008676],
      [29.076852, 41.007479],
      [29.074855, 41.006124],
      [29.073306, 41.004700], // Libadiye
      [29.072460, 41.003131],
      [29.072229, 41.001294],
      [29.072307, 40.999306],
      [29.072389, 40.997285],
      [29.072171, 40.995351],
      [29.071347, 40.993622], // Göztepe
      [29.069591, 40.991727],
      [29.067265, 40.989796],
      [29.064540, 40.987979],
      [29.061591, 40.986427],
      [29.058589, 40.985290],
      [29.055706, 40.984719], // Şehir Hastanesi
      [29.052952, 40.984852],
      [29.050121, 40.985582],
      [29.047240, 40.986710],
      [29.044334, 40.988038],
      [29.041428, 40.989366],
      [29.038547, 40.990494], // Söğütlüçeşme
    ],
    stations: [
      // Emek 1. etabın (inşaat) son istasyonu; bu etabın başlangıcı olarak gösteriliyor, istasyon sayısına dahil değil
      { name: 'Emek', coordinates: [29.202036, 41.002219] },
      { name: 'Esenkent', coordinates: [29.184694, 40.996631] },
      { name: 'İMES', coordinates: [29.156297, 40.999906], isTransfer: true, transfers: ['M8'] },
      { name: 'Şerifali', coordinates: [29.142453, 41.002264] },
      { name: 'Ataşehir', coordinates: [29.122278, 40.992892] },
      { name: 'Finanskent', coordinates: [29.108400, 41.000119], isTransfer: true, transfers: ['M12', 'HIZRAY'] },
      { name: 'Gençlik Parkı', coordinates: [29.086858, 41.010431] },
      { name: 'Libadiye', coordinates: [29.073306, 41.004700] },
      { name: 'Göztepe', coordinates: [29.071347, 40.993622], isTransfer: true, transfers: ['M4'] },
      { name: 'Şehir Hastanesi', coordinates: [29.055706, 40.984719] },
      { name: 'Söğütlüçeşme', coordinates: [29.038547, 40.990494], isTransfer: true, transfers: ['Marmaray', 'Metrobüs'] },
    ],
  },
  {
    id: 'proj-t-bostanci-kayisdagi',
    code: 'T',
    name: 'Bostancı - Kayışdağı Tramvay Hattı',
    shortName: 'Bostancı–Kayışdağı',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 4.1, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Kadıköy Bostancı ile Ataşehir Kayışdağı arasında planlanan tramvay hattı. İBB, 2025 yılı bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları süren projeler arasında saydı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'Kasım 2024\'teki bütçe sunumunda çalışmaların sürdüğü açıklanmıştı; İBB 2025 Yılı Faaliyet Raporu\'na göre de etütler devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }, { label: 'Habertürk', url: 'https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961' }, { label: 'NTV', url: 'https://www.ntv.com.tr/galeri/turkiye/istanbula-9-yeni-metro-ve-tramvay-hatti-toplam-uzunlugu-76-kilometre,lzQz19OP4ESvM_fLLOSpJw' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '26 Kasım 2024',
        text: 'İBB Başkanı Ekrem İmamoğlu, 2025 yılı bütçe sunumunda Bostancı–Kayışdağı Tramvay Hattı\'nı ön fizibilite ve güzergâh etüt çalışmaları devam eden 9 raylı sistem projesi arasında saydı.',
        sources: [{ label: 'Cumhuriyet (26.11.2024)', url: 'https://www.cumhuriyet.com.tr/turkiye/ibb-baskani-imamoglu-ibbnin-2025-butce-sunumunda-konustu-millete-2272999' }, { label: 'NTV', url: 'https://www.ntv.com.tr/galeri/turkiye/istanbula-9-yeni-metro-ve-tramvay-hatti-toplam-uzunlugu-76-kilometre,lzQz19OP4ESvM_fLLOSpJw' }, { label: 'Sözcü', url: 'https://www.sozcu.com.tr/istanbul-a-9-yeni-metro-ve-tramvay-hatti-iste-guzergahlar-p108497' }],
      },
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda “Bostancı–Kayışdağı Tramvay Hattı” adıyla, 4,1 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 4,1 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-t-kayisdagi-cadde',
    code: 'T',
    name: 'Kayışdağı Cadde Tramvayı',
    shortName: 'Kayışdağı Cadde Tramvayı',
    category: 'project',
    projectClass: 1,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etütleri tamamlandı',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 2.3, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütleri tamamlanan hatlar arasında yer alan tramvay hattı; uzunluğu raporda 2,3 km olarak verildi. İstasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'done',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre etütler tamamlandı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 2,3 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Tamamlanan” hatlar arasında yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Tamamlanan” hatlar arasında, 2,3 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m-uskudar-kadikoy',
    code: 'M',
    name: 'Üsküdar - Kadıköy Metro Hattı',
    shortName: 'Üsküdar–Kadıköy',
    category: 'project',
    projectClass: 1,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etütleri tamamlandı',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 5.1, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Üsküdar ile Kadıköy arasında planlanan metro hattı. İBB, 2025 yılı bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları süren projeler arasında saydı. Üsküdar–Kadıköy–Maltepe Tramvay Hattı\'ndan ayrı bir projedir.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'done',
        date: '2025',
        note: 'Kasım 2024\'teki bütçe sunumunda çalışmaların sürdüğü açıklanmıştı; İBB 2025 Yılı Faaliyet Raporu\'nda etütleri tamamlanan hatlar arasında yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }, { label: 'Habertürk', url: 'https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961' }, { label: 'NTV', url: 'https://www.ntv.com.tr/galeri/turkiye/istanbula-9-yeni-metro-ve-tramvay-hatti-toplam-uzunlugu-76-kilometre,lzQz19OP4ESvM_fLLOSpJw' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '26 Kasım 2024',
        text: 'İBB Başkanı Ekrem İmamoğlu, 2025 yılı bütçe sunumunda Üsküdar–Kadıköy metro hattını ön fizibilite ve güzergâh etüt çalışmaları devam eden 9 raylı sistem projesi arasında saydı.',
        sources: [{ label: 'Cumhuriyet (26.11.2024)', url: 'https://www.cumhuriyet.com.tr/turkiye/ibb-baskani-imamoglu-ibbnin-2025-butce-sunumunda-konustu-millete-2272999' }, { label: 'NTV', url: 'https://www.ntv.com.tr/galeri/turkiye/istanbula-9-yeni-metro-ve-tramvay-hatti-toplam-uzunlugu-76-kilometre,lzQz19OP4ESvM_fLLOSpJw' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '5,1 km uzunluğunda, ön fizibilite ve güzergâh etütleri tamamlanan hatlar arasında yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-t-uskudar-harem',
    code: 'T',
    name: 'Üsküdar - Harem Nostaljik Tramvay Hattı',
    shortName: 'Üsküdar–Harem',
    category: 'project',
    projectClass: 1,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Proje aşamasında',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 1.5,
    stationCount: 6,
    description:
      'Salacak sahili düzenlemesi kapsamında Üsküdar Şemsi Paşa Camii önünden Harem girişine kadar sahil boyunca planlanan nostaljik tramvay hattı. Bataryalı, yerli üretim 3 araçla 10 dakikalık bir yolculuk öngörülüyor.',
    vehicles: [
      {
        label: 'Araçlar (2024 açıklaması)',
        value: '3 adet yerli üretim, şarjlı bataryalı nostaljik tramvay; her biri 52 yolcu kapasiteli, hızı 12 km/sa. Tek yönde saatte 281 yolcu taşınması planlanıyor.',
        sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
      },
    ],
    projectStages: [
      {
        label: 'Salacak kentsel tasarım yarışması',
        status: 'done',
        date: '2022',
        note: 'Tramvay hattı, İBB\'nin 2022\'de yaptığı yarışmayla belirlenen Salacak sahili planlarının parçası.',
        sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
      },
      {
        label: 'Proje',
        status: 'current',
        note: 'Hat, İstanbul\'da proje aşamasındaki raylı sistem hatları arasında yer alıyor.',
        sources: [{ label: 'Vikipedi', url: 'https://tr.wikipedia.org/wiki/%C4%B0stanbul\'da_proje_a%C5%9Famas%C4%B1ndaki_rayl%C4%B1_sistem_hatlar%C4%B1' }],
      },
      {
        label: 'Yapım ve açılış',
        status: 'pending',
        note: 'İBB, Şubat 2024\'te tramvayı 2024 yılı sonuna doğru hizmete açmayı hedeflediğini açıklamıştı.',
        sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
      },
    ],
    chronology: [
      {
        date: '2022',
        text: 'İBB, Salacak sahili için kentsel tasarım yarışması düzenledi; yarışmayla belirlenen planlarda Üsküdar–Harem arasında nostaljik tramvay yer aldı.',
        sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
      },
      {
        date: '25 Şubat 2024',
        text: 'İBB Genel Sekreter Yardımcısı Arif Gürkan Alpay, Salacak kıyı bandının bir ay içinde, nostaljik tramvayın ise yıl sonuna doğru hizmete açılacağını söyledi. Hattın 1,5 km uzunluğunda ve 6 duraklı olacağı, Şemsi Paşa Camii önünden başlayıp Harem girişindeki Sahil Yolu durağında sona ereceği açıklandı.',
        sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
      },
      {
        date: 'Ekim 2026',
        text: 'İBB Başkanvekili Nuri Aslan\'ın paylaştığı raylı sistem takviminde hat “T9 Üsküdar – Harem Nostaljik Tramvay Hattı” adıyla, 2 km uzunluğunda ve 9 istasyonlu olarak yer aldı.',
        sources: [{ label: 'Karar (22.10.2026)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-hangi-metro-hatlari-acilacak-istanbul-yeni-yapilacak-metro-2079929' }],
      },
    ],
    investmentPrograms: [
      {
        year: '2025',
        url: 'https://uploads.ibb.istanbul/uploads/2025_yili_Performans_Esasli_Yatirim_ve_Hizmet_Programi_8f45bb02bb.pdf',
        items: [{ name: 'Harem Nostaljik Tramvay Hattı Araç Alımı', endYear: '2026', amountThousandTL: 27000 }],
      },
    ],
    routeSource: {
      text: 'Güzergah ve durak konumları İBB 2022 Yılı Faaliyet Raporu\'ndaki güzergah haritasına göre işaretlendi; güzergah çizgisi haritadan aktarıldığı için yaklaşıktır. Hat Şemsi Paşa\'dan Salacak sahili boyunca Harem girişindeki Sahil Yolu durağına uzanıyor; haritada İhsaniye durağının yakınında bir depo sahası gösteriliyor.',
      sources: [{ label: 'Hürriyet (25.02.2024)', url: 'https://www.hurriyet.com.tr/ekonomi/salacak-boyle-olacak-42410359' }],
    },
    coordinates: [
      [29.009633, 41.025725],
      [29.009322, 41.025660],
      [29.008949, 41.025417],
      [29.008639, 41.025136],
      [29.008405, 41.024899],
      [29.008150, 41.024619],
      [29.007962, 41.024363],
      [29.007675, 41.024062],
      [29.007461, 41.023692],
      [29.007358, 41.023652],
      [29.007181, 41.023387],
      [29.007057, 41.023210],
      [29.006926, 41.022961],
      [29.006830, 41.022799],
      [29.006705, 41.022594],
      [29.006684, 41.022414],
      [29.006654, 41.022255],
      [29.006672, 41.022142],
      [29.006573, 41.022097],
      [29.006586, 41.021847],
      [29.006556, 41.021668],
      [29.006568, 41.021490],
      [29.006658, 41.021300],
      [29.006766, 41.021119],
      [29.006959, 41.020860],
      [29.007067, 41.020679],
      [29.007228, 41.020483],
      [29.007397, 41.020313],
      [29.007601, 41.020127],
      [29.007876, 41.019921],
      [29.008203, 41.019684],
      [29.008536, 41.019447],
      [29.008450, 41.019397],
      [29.008622, 41.019097],
      [29.008634, 41.018892],
      [29.008646, 41.018687],
      [29.008664, 41.018483],
      [29.008688, 41.018279],
      [29.008674, 41.017896],
      [29.008975, 41.017573],
      [29.009309, 41.017354],
      [29.009624, 41.017153],
      [29.009818, 41.016947],
      [29.009986, 41.016889],
      [29.009875, 41.016840],
      [29.010227, 41.016572],
      [29.010395, 41.016384],
      [29.010496, 41.016194],
      [29.010597, 41.016004],
      [29.010699, 41.015813],
      [29.010794, 41.015623],
      [29.010889, 41.015432],
      [29.010954, 41.015240],
      [29.010973, 41.015046],
      [29.011012, 41.014853],
      [29.011059, 41.014661],
      [29.011158, 41.014408],
    ],
    stations: [
      { name: 'Şemsi Paşa', coordinates: [29.009633, 41.025725] },
      { name: 'Rumi Mehmet Paşa', coordinates: [29.007461, 41.023692] },
      { name: 'Kız Kulesi', coordinates: [29.006672, 41.022142] },
      { name: 'Salacak', coordinates: [29.008536, 41.019447] },
      { name: 'İhsaniye', coordinates: [29.009986, 41.016889] },
      { name: 'Harem Sahil Yolu', coordinates: [29.011158, 41.014408] },
    ],
  },
  {
    id: 'proj-f-itu-istinye',
    code: 'F',
    name: 'İTÜ - İstinye Füniküler Hattı',
    shortName: 'İTÜ–İstinye',
    category: 'project',
    projectClass: 1,
    color: '#7A745A', // mevcut füniküler hatlarının rengi
    statusText: 'İhale iptal edildi, yeni ihale bekleniyor',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 2.65,
    stationCount: 3,
    description:
      'M2 metrosunu İTÜ istasyonundan İstinye\'deki Şehir Hatları iskelesine bağlayacak, İTÜ, Reşitpaşa ve İstinye olmak üzere 3 istasyonlu füniküler hattı. Hat İTÜ\'den Katar Caddesi yönünde yer altından ilerleyip İstinye Arabalı Vapur İskelesi yanında sona erecek; en fazla %12 eğimle saatte tek yönde 3.000 yolcu taşıması öngörülüyor.',
    projectStages: [
      {
        label: 'Etüt-proje',
        status: 'done',
        date: '2021',
        note: 'Proje İBB Raylı Sistem Projeler Müdürlüğü tarafından hazırlandı.',
        sources: [{ label: 'Emlak Kulisi (04.07.2021)', url: 'https://emlakkulisi.com/itu-istinye-funikuler-hatti-icin-dugmeye-basildi/678253' }],
      },
      {
        label: 'ÇED',
        status: 'pending',
        date: 'Temmuz 2021',
        note: 'ÇED süreci 2021 yazında başladı; sonucuna dair bir kaynak bulunamadı.',
        sources: [{ label: 'Emlak Kulisi (04.07.2021)', url: 'https://emlakkulisi.com/itu-istinye-funikuler-hatti-icin-dugmeye-basildi/678253' }],
      },
      {
        label: 'Yapım ihalesi (2022)',
        status: 'done',
        date: 'Ocak 2022',
        note: 'İhale yapıldı ancak teklifler yaklaşık maliyetin çok üzerinde kaldığı için 2 Şubat 2022\'de iptal edildi.',
        sources: [{ label: 'RayHaber (25.01.2022)', url: 'https://rayhaber.com/2022/01/itu-istinye-funikuler-hatti-insaat-ve-arac-alimi-ihalesinin-teklifleri-topladi/' }, { label: 'İhale Takip (İKN 2021/391124)', url: 'https://ihaletakip.com.tr/ihale/itu-istinye-funikuler-hatti-insaat-elektromekanik-ve-arac-alim-isi/2252456/' }],
      },
      {
        label: 'İmar planları',
        status: 'done',
        date: 'Temmuz 2023',
        note: '1/5000 ve 1/1000 ölçekli plan değişiklikleri 15 Temmuz 2023\'te onandı; askı sürecindeki itiraz İBB Meclisi komisyonlarınca reddedildi.',
        sources: [{ label: 'Sarıyer Gazetesi', url: 'https://sariyergazetesi.com/gundem/borsa-istanbul-itu-istinye-funikuler-hattinin-yapimina-itiraz-etti/' }],
      },
      {
        label: 'Yeni yapım ihalesi',
        status: 'current',
        note: 'Yeni ihalenin tarihi açıklanmadı.',
      },
    ],
    chronology: [
      {
        date: 'Temmuz 2021',
        text: 'İBB, 3 istasyonlu İTÜ–İstinye Füniküler Hattı için ÇED sürecini başlattı; projenin maliyeti 883.424.535 TL olarak öngörüldü.',
        sources: [{ label: 'Emlak Kulisi (04.07.2021)', url: 'https://emlakkulisi.com/itu-istinye-funikuler-hatti-icin-dugmeye-basildi/678253' }],
      },
      {
        date: '2021',
        text: 'Hattın 2.650 metre uzunluğunda olacağı, İTÜ ve İstinye istasyonlarının 80 m, Reşitpaşa istasyonunun 150 m uzunluğunda inşa edileceği ve yapım süresinin 790 gün olacağı açıklandı.',
        sources: [{ label: 'Türkiye Ajans', url: 'https://www.turkiyeajans.com/3-istasyonlu-essiz-funikuler-metroyu-bogaz-ile-bulusturacak/' }, { label: 'Arı24', url: 'https://ari24.com/haber/itu-istinye-arasi-funikuler-hatti-2512' }],
      },
      {
        date: '21 Ocak 2022',
        text: '“İTÜ–İstinye Füniküler Hattı İnşaat, Elektromekanik ve Araç Alımı” ihalesine 7 firma teklif verdi. Yaklaşık maliyeti 935.556.747 TL olan işte en düşük teklif Yapı Merkezi\'nin 3.690.956.051 TL\'lik teklifi oldu.',
        sources: [{ label: 'RayHaber (25.01.2022)', url: 'https://rayhaber.com/2022/01/itu-istinye-funikuler-hatti-insaat-ve-arac-alimi-ihalesinin-teklifleri-topladi/' }],
      },
      {
        date: '2 Şubat 2022',
        text: 'İhale komisyonu, tekliflerin piyasa rayiç fiyatlarının çok üzerinde olduğu ve bütçe ödenekleriyle kamu yararı açısından kabul edilebilir olmadığı gerekçesiyle ihaleyi iptal etti.',
        sources: [{ label: 'İhale Takip (İKN 2021/391124)', url: 'https://ihaletakip.com.tr/ihale/itu-istinye-funikuler-hatti-insaat-elektromekanik-ve-arac-alim-isi/2252456/' }],
      },
      {
        date: '15 Temmuz 2023',
        text: 'Hat için 1/5000 ölçekli nazım imar planı ve 1/1000 ölçekli uygulama imar planı değişiklikleri onandı; planlar Kasım–Aralık 2023\'te askıya çıkarıldı.',
        sources: [{ label: 'Sarıyer Gazetesi', url: 'https://sariyergazetesi.com/gundem/borsa-istanbul-itu-istinye-funikuler-hattinin-yapimina-itiraz-etti/' }],
      },
      {
        date: '2024',
        text: 'Planlara Reşitpaşa istasyonu nedeniyle yapılan itiraz, İBB Meclisi Ulaşım ve Trafik Komisyonu ile İmar ve Bayındırlık Komisyonu tarafından reddedildi.',
        sources: [{ label: 'Sarıyer Gazetesi', url: 'https://sariyergazetesi.com/gundem/borsa-istanbul-itu-istinye-funikuler-hattinin-yapimina-itiraz-etti/' }],
      },
    ],
    technicalDetails: {
      rows: [
        { label: 'Toplam hat uzunluğu', value: '2.761,751 m' },
        { label: 'İstasyon sayısı', value: '3' },
        { label: 'Kot farkı (uç istasyonlar arası)', value: '128,5 m' },
        { label: 'Maksimum boyuna eğim', value: '%12,0' },
        { label: 'Minimum boyuna eğim', value: '%0,3' },
        { label: 'Minimum yatay kurp yarıçapı', value: 'R = 200 m' },
        { label: 'Minimum düşey kurp yarıçapı', value: 'R = 1.250 m' },
        { label: 'İTÜ ray üst kotu', value: '99,86 m' },
        { label: 'Reşitpaşa ray üst kotu', value: '91,38 m' },
        { label: 'İstinye ray üst kotu', value: '-28,63 m' },
        { label: 'İTÜ istasyonu', value: '17 m derinlikte, aç-kapa' },
        { label: 'Reşitpaşa istasyonu', value: '33 m derinlikte, tünel' },
        { label: 'İstinye istasyonu', value: '37 m derinlikte, tünel' },
      ],
      notes: [
        'Hat İTÜ Ayazağa yerleşkesi ile İstinye arasında planlanıyor.',
        'İstasyonlardaki imalatlara aç-kapa yapısından girilecek. Tünel, orta kısımdaki 220 m\'lik geçiş bölgesi dışında tek hat olarak inşa edilecek.',
        'Hat tek hat işletme prensibiyle planlandı; hattın ortasındaki Reşitpaşa İstasyonu\'nda çift hatlı makas bölgesi oluşturularak karşılıklı ilerleyen dizilerin burada değiş tokuş yapması amaçlanıyor.',
        'Proje hayata geçirildiğinde M2 Yenikapı–Hacıosman Metro Hattı ile ve o tarihte projelendirme aşamasındaki İstinye–İTÜ–Kağıthane Metro Hattı ile bağlantı sağlanacak.',
      ],
      sources: [{ label: 'İBB 2020 Yılı Faaliyet Raporu' }],
    },
    activityReports: [
      { year: '2020', text: 'İTÜ Ayazağa yerleşkesi ile İstinye arasında planlanan 3 istasyonlu, 2.761,751 m uzunluğunda füniküler hattı olarak teknik parametreleriyle yer aldı (ayrıntılar “Teknik Detaylar” bölümünde).' },
      { year: '2025' },
    ],
    routeSource: {
      text: 'Güzergah ve istasyon konumları İBB 2020 Yılı Faaliyet Raporu\'ndaki güzergah görseline göre işaretlendi; güzergah çizgisi görselden aktarıldığı için yaklaşıktır. Hat İTÜ\'den Katar Caddesi yönünde yer altından İstinye iskelesine uzanıyor.',
      sources: [{ label: 'Arı24', url: 'https://ari24.com/haber/itu-istinye-arasi-funikuler-hatti-2512' }],
    },
    coordinates: [
      [29.022075, 41.108206],
      [29.024850, 41.108367],
      [29.026017, 41.108517],
      [29.027184, 41.108666],
      [29.028333, 41.108789],
      [29.029500, 41.108938],
      [29.030666, 41.109088],
      [29.031925, 41.109375],
      [29.033330, 41.109882],
      [29.034735, 41.110389],
      [29.036149, 41.110909],
      [29.037434, 41.111237],
      [29.038675, 41.111497],
      [29.039933, 41.111784],
      [29.041164, 41.112030],
      [29.042395, 41.112276],
      [29.043644, 41.112549],
      [29.044784, 41.112657],
      [29.045841, 41.112642],
      [29.046888, 41.112613],
      [29.047927, 41.112571],
      [29.048975, 41.112542],
      [29.050023, 41.112513],
      [29.051071, 41.112484],
      [29.052119, 41.112455],
      [29.053167, 41.112427],
      [29.054214, 41.112398],
      [29.055722, 41.112258],
    ],
    stations: [
      { name: 'İTÜ', coordinates: [29.022075, 41.108206], isTransfer: true, transfers: ['M2'] },
      { name: 'Reşitpaşa', coordinates: [29.039308, 41.111647] },
      { name: 'İstinye', coordinates: [29.055722, 41.112258], isTransfer: true, transfers: ['Şehir Hatları'] },
    ],
  },
  {
    id: 'proj-m-tekstilkent-kazlicesme',
    code: 'M',
    name: 'Tekstilkent - Kazlıçeşme Metro Hattı',
    shortName: 'Tekstilkent–Kazlıçeşme',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 12, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Esenler Tekstilkent ile Zeytinburnu Kazlıçeşme arasında planlanan metro hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 12 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 12 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 12 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-t-tuyap-hadimkoy',
    code: 'T',
    name: 'Tüyap - Hadımköy Tramvay Hattı',
    shortName: 'Tüyap–Hadımköy',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 14.9, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Büyükçekmece Tüyap ile Arnavutköy Hadımköy arasında planlanan tramvay hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 14,9 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 14,9 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 14,9 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-f-itu-ayazaga',
    code: 'F',
    name: 'İTÜ - Ayazağa Füniküler Hattı',
    shortName: 'İTÜ–Ayazağa',
    category: 'project',
    projectClass: 2,
    color: '#7A745A', // mevcut füniküler hatlarının rengi
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 2, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Sarıyer İTÜ–Ayazağa bölgesinde planlanan füniküler hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda İTÜ–İstinye Füniküler Hattı\'ndan ayrı olarak yer aldı ve ön fizibilite ile güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 2 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 2 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 2 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m-kartal-sahil-ugurmumcu',
    code: 'M',
    name: 'Kartal Sahil - Uğurmumcu Metro Hattı',
    shortName: 'Kartal Sahil–Uğurmumcu',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 4.9, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Kartal sahili ile Uğurmumcu Mahallesi arasında planlanan metro hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 4,9 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 4,9 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 4,9 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m-sishane-okmeydani',
    code: 'M',
    name: 'Şişhane - Okmeydanı Metro Hattı',
    shortName: 'Şişhane–Okmeydanı',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 3.3, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Beyoğlu Şişhane ile Okmeydanı arasında planlanan metro hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 3,3 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 3,3 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 3,3 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-t-tuzla',
    code: 'T',
    name: 'Tuzla Tramvay Hattı',
    shortName: 'Tuzla Tramvayı',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 4.8, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Tuzla\'da planlanan tramvay hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 4,8 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 4,8 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 4,8 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m-ambarli-hadimkoy',
    code: 'M',
    name: 'Ambarlı - Hadımköy Metro Hattı',
    shortName: 'Ambarlı–Hadımköy',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 26.7, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Avcılar Ambarlı ile Arnavutköy Hadımköy arasında planlanan metro hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 26,7 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 26,7 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 26,7 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m-maltepe-sahil-samandira',
    code: 'M',
    name: 'Maltepe Sahil - Samandıra Metro Hattı',
    shortName: 'Maltepe Sahil–Samandıra',
    category: 'project',
    projectClass: 2,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Ön fizibilite ve güzergâh etüdü',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 9.2, // İBB 2025 Yılı Faaliyet Raporu
    // İstasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description:
      'Maltepe sahili ile Sancaktepe Samandıra arasında planlanan metro hattı. İBB\'nin 2025 Yılı Faaliyet Raporu\'nda ön fizibilite ve güzergâh etütlerinin devam ettiği belirtildi; hattın uzunluğu raporda 9,2 km olarak verildi; istasyonları ve güzergahı henüz açıklanmadı.',
    projectStages: [
      {
        label: 'Ön fizibilite ve güzergâh etüdü',
        status: 'current',
        date: '2025',
        note: 'İBB\'nin 2025 Yılı Faaliyet Raporu\'na göre çalışmalar devam ediyor.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
      { label: 'Etüt-proje', status: 'pending' },
      { label: 'ÇED', status: 'pending' },
      { label: 'Yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '2025',
        text: 'Hat, İBB\'nin 2025 Yılı Faaliyet Raporu\'nda 9,2 km uzunluğunda ve “Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla yer aldı.',
        sources: [{ label: 'İBB 2025 Yılı Faaliyet Raporu' }],
      },
    ],
    activityReports: [
      { year: '2025', text: '“Ön Fizibilite ve Güzergâh Etütleri Devam Ediyor” durumuyla, 9,2 km uzunluğunda yer aldı.' },
    ],
    routeSource: {
      text: 'Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. İstasyon sayısı da henüz açıklanmadı.',
    },
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-m-hizray",
    code: "M",
    name: "HIZRAY (Beylikdüzü - Sabiha Gökçen) Ekspres Metro Hattı",
    shortName: "HIZRAY",
    category: "project",
    projectClass: 2,
    color: "#9AA0A6",
    statusText: "Proje çalışmaları tamamlandı",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 74.5,
    description: "Avrupa Yakası'nda Beylikdüzü ile Anadolu Yakası'nda Sabiha Gökçen Havalimanı arasında planlanan 74,5 km'lik ekspres metro hattı. İBB, 2025 bütçe sunumunda hattın proje çalışmalarının tamamlandığını açıkladı.",
    projectStages: [{"label": "Etüt ve güzergâh", "status": "done", "date": "2023", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 74,5 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem D.B. (X, 10.06.2023)", "url": "https://x.com/RAYLISISTEM_DB/status/1667552170470785024"}]}, {"label": "Proje çalışmaları", "status": "done", "date": "Kasım 2024", "note": "İBB, 2025 bütçe sunumunda HIZRAY'ın proje çalışmalarının tamamlandığını açıkladı.", "sources": [{"label": "Ekonomim", "url": "https://www.ekonomim.com/gundem/imamoglu-duyurdu-istanbula-9-yeni-metro-ve-tramvay-hatti-geliyor-iste-guzergahlar-haberi-783009"}]}, {"label": "Uygulama projesi", "status": "done", "date": "2025", "note": "İBB'nin açıklamasına göre uygulama projesi tamamlandı.", "sources": [{"label": "Karar (24.11.2025)", "url": "https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301"}]}, {"label": "Finansman ve yatırım programı", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "10 Haziran 2023", "text": "İBB Raylı Sistem Dairesi Başkanlığı, Beylikdüzü ile Sabiha Gökçen Havalimanı arasındaki 74,5 km'lik HIZRAY hattını paylaştı.", "sources": [{"label": "İBB Raylı Sistem D.B. (X, 10.06.2023)", "url": "https://x.com/RAYLISISTEM_DB/status/1667552170470785024"}]}, {"date": "26 Kasım 2024", "text": "İBB Başkanı Ekrem İmamoğlu, 2025 bütçe sunumunda HIZRAY'ın proje çalışmalarının tamamlandığını söyledi.", "sources": [{"label": "Ekonomim", "url": "https://www.ekonomim.com/gundem/imamoglu-duyurdu-istanbula-9-yeni-metro-ve-tramvay-hatti-geliyor-iste-guzergahlar-haberi-783009"}]}, {"date": "Kasım 2025", "text": "İBB'nin yeni hatlar açıklamasında HIZRAY, uygulama projesi tamamlanan hatlar arasında yer aldı.", "sources": [{"label": "Karar (24.11.2025)", "url": "https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301"}]}],
    officialPosts: [{"platform": "X", "account": "İBB Raylı Sistemler Daire Başkanlığı", "date": "10.06.2023", "title": "HIZRAY güzergahı", "url": "https://x.com/RAYLISISTEM_DB/status/1667552170470785024"}],
    routeSource: {"text": "Hattın güzergahı ve istasyon konumları açık kaynaklarda koordinat olarak bulunamadığı için haritada gösterilmiyor. Uzunluk İBB Raylı Sistem Dairesi Başkanlığı'nın 2023 paylaşımından alındı.", "sources": [{"label": "İBB Raylı Sistem D.B. (X, 10.06.2023)", "url": "https://x.com/RAYLISISTEM_DB/status/1667552170470785024"}]},
    coordinates: [],
    stations: [],
  },
  {
    id: 'proj-m7-hastane-esenyurt',
    code: 'M7',
    name: 'Hastane - Esenyurt Meydanı Uzatması',
    shortName: 'Hastane–Esenyurt Meydanı',
    category: 'project',
    projectClass: 1,
    color: '#F490B3',
    statusText: 'Tasarım sürecinde',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 11.5,
    stationCount: 7,
    description: 'M7 Mahmutbey–Bahçeşehir–Esenyurt metro hattının ikinci etabı: Kanuni Sultan Süleyman Hastanesi\'nden Esenyurt Meydanı\'na 11,5 km\'lik, 7 istasyonlu uzatma. Hattın tamamı (Mahmutbey–Esenyurt Meydanı) yaklaşık 18,5 km ve 11 istasyonlu; ilk etap Mahmutbey–Hastane (6,8 km, 5 istasyon) inşa ediliyor.',
    relatedLine: { id: 'const-m7-mahmutbey-hastane', label: 'İnşaatı süren Mahmutbey–Hastane etabını göster' },
    relatedLines: [{ id: 'proj-m7-esenyurt-saadetdere', label: 'Devamındaki Esenyurt Meydanı–Saadetdere uzatmasını göster' }],
    projectStages: [
      { label: 'Ön fizibilite ve güzergâh etüdü', status: 'done' },
      { label: 'Tasarım', status: 'current', date: 'Nisan 2026', note: 'İBB, Hastane–Esenyurt Meydanı arasını kapsayan 2. etapta planlama ve tasarım çalışmalarının sürdüğünü açıkladı.', sources: [{ label: 'İBB (15.04.2026): Esenyurt Metrosu\'nda çalışmalar kesintisiz sürüyor' }, { label: 'RayHaber (15.04.2026)', url: 'https://rayhaber.com/2026/04/esenyurt-metrosunda-calismalar-araliksiz-devam-ediyor/' }] },
      { label: 'Yapım', status: 'pending' },
    ],
    chronology: [
      { date: '2017', text: 'Mahmutbey–Bahçeşehir–Esenyurt metro hattı (bu etap dahil) ihale edildi; İBB 2019\'da hattı fiziki ilerlemesi olmadan devraldı.', sources: [{ label: 'İBB (15.04.2026): Esenyurt Metrosu\'nda çalışmalar kesintisiz sürüyor' }, { label: 'RayHaber (15.04.2026)', url: 'https://rayhaber.com/2026/04/esenyurt-metrosunda-calismalar-araliksiz-devam-ediyor/' }] },
      { date: '15 Nisan 2026', text: 'İBB, hattın Kanuni Sultan Süleyman Hastanesi ile Esenyurt Meydanı arasını kapsayan 2. etabı için planlama ve tasarım çalışmalarının sürdüğünü açıkladı. Hattın tamamında çift yönde saatte 140 bin yolcu kapasitesi ve Mahmutbey–Esenyurt Meydanı arasında yaklaşık 28 dakikalık yolculuk öngörülüyor.', sources: [{ label: 'İBB (15.04.2026): Esenyurt Metrosu\'nda çalışmalar kesintisiz sürüyor' }, { label: 'RayHaber (15.04.2026)', url: 'https://rayhaber.com/2026/04/esenyurt-metrosunda-calismalar-araliksiz-devam-ediyor/' }] },
    ],
    routeSource: { text: 'Güzergah ve istasyon konumları hattın güzergah görselinden alınmıştır. Görsel; Hastane ve Olimpiyat istasyonları ile Akbatı AVM ve Esenyurt Meydanı\'na göre uydu görüntüsüne oturtulduğu için konumlar yaklaşıktır (sapma yaklaşık 100 m). Etap 11,5 km ve 7 istasyonludur (Hastane, Tahtakale, Ispartakule, Bahçeşehir, Esenkent, Ardıçlı, Esenyurt Meydanı); görselden çizilen güzergah yaklaşık 11,9 km çıktığı için çizgi yaklaşıktır.' },
    coordinates: [
      [28.763036, 41.056350],
      [28.758061, 41.056512],
      [28.755532, 41.057886],
      [28.753902, 41.060281],
      [28.752272, 41.062675],
      [28.749700, 41.064250],
      [28.746187, 41.065005],
      [28.742727, 41.064855],
      [28.739462, 41.063801],
      [28.737129, 41.061651],
      [28.734689, 41.060004],
      [28.732076, 41.059161],
      [28.728595, 41.059111],
      [28.725917, 41.059878],
      [28.721943, 41.060829],
      [28.718269, 41.061683],
      [28.714680, 41.062135],
      [28.711135, 41.062386],
      [28.707868, 41.062641],
      [28.704698, 41.063099],
      [28.700670, 41.063646],
      [28.696760, 41.064295],
      [28.692519, 41.064536],
      [28.687625, 41.064567],
      [28.683469, 41.064406],
      [28.679775, 41.064051],
      [28.675941, 41.063694],
      [28.672675, 41.062639],
      [28.670235, 41.060992],
      [28.668555, 41.059054],
      [28.667528, 41.057327],
      [28.667508, 41.056117],
      [28.667725, 41.053803],
      [28.669623, 41.050808],
      [28.672464, 41.047323],
      [28.675616, 41.044346],
      [28.677407, 41.041853],
      [28.679166, 41.038856],
      [28.680678, 41.036359],
      [28.681322, 41.034656],
    ],
    stations: [
      { name: 'Hastane', coordinates: [28.763036, 41.05635] },
      { name: 'Tahtakale', coordinates: [28.725917, 41.059878] },
      { name: 'Ispartakule', coordinates: [28.707868, 41.062641] },
      { name: 'Bahçeşehir', coordinates: [28.679775, 41.064051] },
      { name: 'Esenkent', coordinates: [28.667508, 41.056117] },
      { name: 'Ardıçlı', coordinates: [28.675616, 41.044346] },
      { name: 'Esenyurt Meydanı', coordinates: [28.681322, 41.034656] },
    ],
  },
  {
    id: "proj-m7-esenyurt-saadetdere",
    code: "M7",
    name: "Esenyurt - Saadetdere Metro Hattı",
    shortName: "Esenyurt–Saadetdere",
    category: "project",
    projectClass: 2,
    color: "#F490B3",
    statusText: "Uygulama projesi tamamlandı",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 4.6,
    description: "M7 hattının Esenyurt'tan Saadetdere'ye uzatılması için planlanan 4,6 km'lik metro hattı.",
    relatedLine: { id: 'proj-m7-hastane-esenyurt', label: 'Önceki Hastane–Esenyurt Meydanı uzatmasını göster' },
    projectStages: [{"label": "Etüt-proje", "status": "done", "date": "2023", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 4,6 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}]}, {"label": "Uygulama projesi", "status": "done", "date": "2025", "note": "İBB'nin açıklamasına göre uygulama projesi tamamlandı.", "sources": [{"label": "Karar (24.11.2025)", "url": "https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301"}]}, {"label": "Yatırım programı ve yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2023", "text": "İBB Raylı Sistem Dairesi Başkanlığı, 4,6 km'lik Esenyurt–Saadetdere metro hattını paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}]}, {"date": "Kasım 2025", "text": "Hat, İBB'nin yeni hatlar açıklamasında “M7 Esenyurt – Saadetdere” adıyla uygulama projesi tamamlanan hatlar arasında yer aldı.", "sources": [{"label": "Karar (24.11.2025)", "url": "https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301"}]}],
    routeSource: {"text": "Hattın güzergahı ve istasyon konumları açık kaynaklarda koordinat olarak bulunamadığı için haritada gösterilmiyor."},
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-t-uskudar-kadikoy-maltepe",
    code: "T",
    name: "Üsküdar - Kadıköy - Maltepe Tramvay Hattı",
    shortName: "Üsküdar–Kadıköy–Maltepe",
    category: "project",
    projectClass: 1,
    color: "#9AA0A6",
    statusText: "İhale hazırlıkları tamamlandı, yatırım programı onayı bekleniyor",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 21.3,
    stationCount: 32,
    description: "Üsküdar, Kadıköy ve Maltepe'yi birbirine bağlayan tramvay hattı (AnadoluTRAM). İlk olarak 21 km'lik Kadıköy – Bostancı – Maltepe – Cevizli tramvayı olarak planlandı; 2024'te Üsküdar'a uzatılarak 21,3 km'ye çıktı. Proje, cadde bütününde bir düzenlemeyi de kapsıyor.",
    projectStages: [{"label": "Etüt (Kadıköy–Bostancı–Maltepe–Cevizli)", "status": "done", "date": "2023", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 21 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}]}, {"label": "Üsküdar'a uzatma ve İBB Meclisi onayı", "status": "done", "date": "Haziran 2024", "note": "Hat Üsküdar'a uzatıldı; etüt raporu İBB Meclisi'nde oy birliğiyle kabul edildi.", "sources": [{"label": "Mynet", "url": "https://finans.mynet.com/haber/detay/ekonomi/istanbul-a-yeni-tramvay-hatti-anadolu-tramvayi-ibb-meclisi-nde-onaylandi-65-dakikaya-dusecek/484344/"}, {"label": "Metro İstanbul (X, 21.07.2024)", "url": "https://x.com/metroistanbul/status/1814993464141987963"}]}, {"label": "ÇED", "status": "done", "date": "Aralık 2024", "note": "“ÇED Gerekli Değildir” kararı verildi.", "sources": [{"label": "Gazete Kadıköy", "url": "https://www.gazetekadikoy.com.tr/gundem/ibbnin-uskudar-kadikoy-maltepe-tramvay-hatti-onaylandi"}, {"label": "Medyascope (03.12.2024)", "url": "https://medyascope.tv/2024/12/03/uskudar-kadikoy-maltepe-tramvay-hatti-icin-onay-cikti/"}]}, {"label": "Uygulama projesi", "status": "done", "date": "Nisan 2025", "note": "İBB Raylı Sistem Dairesi Başkanlığı proje çalışmalarının tamamlandığını açıkladı.", "sources": [{"label": "İBB Raylı Sistem D.B. (X, 03.04.2025)", "url": "https://x.com/RAYLISISTEM_DB/status/1907819232814874870"}]}, {"label": "Yapım ihalesi hazırlıkları", "status": "done", "date": "Aralık 2026", "note": "İhale hazırlıkları tamamlandı.", "sources": [{"label": "Karar (12.12.2026)", "url": "https://www.karar.com/sehir-haberleri/ibbnin-kadikoy-meydani-projesinde-yeni-asama-rayli-sistem-agi-2089795"}]}, {"label": "Kamu Yatırım Programı onayı", "status": "current", "note": "Kadıköy–Maltepe arasındaki ilk etabın çalışmaları yatırım programı onayının ardından başlayacak.", "sources": [{"label": "Karar (12.12.2026)", "url": "https://www.karar.com/sehir-haberleri/ibbnin-kadikoy-meydani-projesinde-yeni-asama-rayli-sistem-agi-2089795"}]}, {"label": "Yapım", "status": "pending"}],
    chronology: [{"date": "2023", "text": "İBB Raylı Sistem Dairesi Başkanlığı, 21 km'lik Kadıköy – Bostancı – Maltepe – Cevizli tramvay hattını paylaştı. Hat 2023 faaliyet raporunda da yer aldı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}, {"label": "İBB 2023 Yılı Faaliyet Raporu"}]}, {"date": "Haziran 2024", "text": "Üsküdar'a uzatılan hattın etüt raporu İBB Meclisi'nde oy birliğiyle kabul edildi. Metro İstanbul, hattın 21,3 km uzunluğunda ve 33 duraklı olacağını açıkladı.", "sources": [{"label": "Mynet", "url": "https://finans.mynet.com/haber/detay/ekonomi/istanbul-a-yeni-tramvay-hatti-anadolu-tramvayi-ibb-meclisi-nde-onaylandi-65-dakikaya-dusecek/484344/"}, {"label": "Metro İstanbul (X, 21.07.2024)", "url": "https://x.com/metroistanbul/status/1814993464141987963"}]}, {"date": "Ekim – Aralık 2024", "text": "İBB'nin ÇED başvurusu üzerine süreç 18 Ekim'de başladı; proje için “ÇED Gerekli Değildir” kararı verildi. Proje bedeli 8.045.647.428 TL olarak öngörüldü.", "sources": [{"label": "BirGün", "url": "https://www.birgun.net/haber/ibb-nin-3-ilceyi-birbirine-baglayacak-tramvay-projesine-onay-cikti-580985"}, {"label": "Gazete Kadıköy", "url": "https://www.gazetekadikoy.com.tr/gundem/ibbnin-uskudar-kadikoy-maltepe-tramvay-hatti-onaylandi"}, {"label": "Medyascope (03.12.2024)", "url": "https://medyascope.tv/2024/12/03/uskudar-kadikoy-maltepe-tramvay-hatti-icin-onay-cikti/"}]}, {"date": "26 Kasım 2024", "text": "İBB Başkanı Ekrem İmamoğlu, 2025 bütçe sunumunda Üsküdar–Kadıköy–Maltepe Tramvayı'nı öncelikli projeleri arasında anlattı.", "sources": [{"label": "İBB 2025 Bütçe Sunumu (dk. 31)"}, {"label": "Habertürk", "url": "https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961"}]}, {"date": "3 Nisan 2025", "text": "İBB Raylı Sistem Dairesi Başkanlığı hattın proje çalışmalarını tamamladığını, yapıma 2025 içinde başlayıp hattı 2028'de açmayı hedeflediğini açıkladı.", "sources": [{"label": "İBB Raylı Sistem D.B. (X, 03.04.2025)", "url": "https://x.com/RAYLISISTEM_DB/status/1907819232814874870"}]}, {"date": "12 Aralık 2026", "text": "Yapım ihalesi hazırlıklarının tamamlandığı, 21,3 km ve 32 istasyonlu hattın Kadıköy–Maltepe arasındaki ilk etabının Kamu Yatırım Programı onayının ardından başlayacağı bildirildi.", "sources": [{"label": "Karar (12.12.2026)", "url": "https://www.karar.com/sehir-haberleri/ibbnin-kadikoy-meydani-projesinde-yeni-asama-rayli-sistem-agi-2089795"}]}],
    activityReports: [{"year": "2023", "text": "Kadıköy – Bostancı – Maltepe – Cevizli tramvay hattı olarak yer aldı."}, {"year": "2024", "text": "Hat raporda yer aldı."}],
    officialPosts: [{"platform": "X", "account": "Metro İstanbul", "date": "21.07.2024", "title": "İBB Meclisi onayı", "url": "https://x.com/metroistanbul/status/1814993464141987963"}, {"platform": "X", "account": "İBB Raylı Sistemler Daire Başkanlığı", "date": "03.04.2025", "title": "Proje çalışmaları tamamlandı", "url": "https://x.com/RAYLISISTEM_DB/status/1907819232814874870"}],
    // Güzergah: Nihai PTD Tablo 9 (Hat-1 some noktaları, S-1…S-122), ED-50 UTM (D.O.M. 27) → WGS-84 (pyproj, EPSG:23035→4326).
    // Tablodaki ikinci "S-50" satırı koordinatına göre aslında eksik S-30 noktası; S-29 ile S-31 arasına alındı.
    // Duraklar: Tablo 11 (Orta Nokta Koordinatları), sıra ve adlar dosyadaki durak bölümlerinden; aktarmalar dosyanın entegrasyon listesinden.
    routeSource: {
      text: "Güzergah ve durak konumları, İBB Raylı Sistem Dairesi Başkanlığı'nın ÇED sürecine sunduğu Nihai Proje Tanıtım Dosyası'ndaki (Kasım 2024) koordinat tablolarından alındı: güzergah, çift hattın Hat-1 some (köşe) noktalarından, duraklar ise 33 durağın orta nokta koordinatlarından çizildi. Dosyada güzergah noktaları Üsküdar Meydanı ve Vergi Dairesi duraklarına kadar uzanmıyor; bu nedenle iki uçtaki duraklar çizginin biraz dışında görünüyor. Dosyada 33 durak yer alırken Aralık 2026 tarihli haberlerde istasyon sayısı 32 olarak geçiyor.",
      sources: [
        { label: "Üsküdar-Kadıköy-Maltepe Tramvay Hattı Nihai Proje Tanıtım Dosyası (İBB, Kasım 2024), Tablo 9 ve Tablo 11" },
        { label: "Karar (12.12.2026)", url: "https://www.karar.com/sehir-haberleri/ibbnin-kadikoy-meydani-projesinde-yeni-asama-rayli-sistem-agi-2089795" },
      ],
    },
    coordinates: [
      [29.015707, 41.023840], // S-1
      [29.015928, 41.022197], // S-2
      [29.016695, 41.021663], // S-3
      [29.017565, 41.020442], // S-4
      [29.021585, 41.017647], // S-5
      [29.023295, 41.016872], // S-6
      [29.025707, 41.016261], // S-7
      [29.024995, 41.015305], // S-8
      [29.024467, 41.014722], // S-9
      [29.023487, 41.013408], // S-10
      [29.022142, 41.013072], // S-11
      [29.020321, 41.013001], // S-12
      [29.020040, 41.012365], // S-13
      [29.019560, 41.011898], // S-14
      [29.020302, 41.008733], // S-15
      [29.020307, 41.007449], // S-16
      [29.021103, 41.005488], // S-17
      [29.021345, 41.005052], // S-18
      [29.021699, 41.004263], // S-19
      [29.022678, 41.001953], // S-20
      [29.022795, 41.001560], // S-21
      [29.023399, 41.000126], // S-22
      [29.024505, 40.995593], // S-23
      [29.024567, 40.992820], // S-24
      [29.023823, 40.991406], // S-25
      [29.029074, 40.990501], // S-26
      [29.030418, 40.991067], // S-27
      [29.031699, 40.991530], // S-28
      [29.033032, 40.991826], // S-29
      [29.034602, 40.992387], // S-30
      [29.035605, 40.993148], // S-31
      [29.036710, 40.993855], // S-32
      [29.037552, 40.994364], // S-33
      [29.038397, 40.993129], // S-34
      [29.039809, 40.990857], // S-35
      [29.041105, 40.989730], // S-36
      [29.042384, 40.988863], // S-37
      [29.043989, 40.987973], // S-38
      [29.046093, 40.986992], // S-39
      [29.047883, 40.986094], // S-40
      [29.049308, 40.985515], // S-41
      [29.050760, 40.985043], // S-42
      [29.053273, 40.984630], // S-43
      [29.055831, 40.984564], // S-44
      [29.057430, 40.984423], // S-45
      [29.059201, 40.984010], // S-46
      [29.061364, 40.983548], // S-47
      [29.062880, 40.983192], // S-48
      [29.064844, 40.982787], // S-49
      [29.065927, 40.982599], // S-50
      [29.068679, 40.981666], // S-51
      [29.070795, 40.981144], // S-52
      [29.072786, 40.980705], // S-53
      [29.075390, 40.980229], // S-54
      [29.077974, 40.978656], // S-56
      [29.078550, 40.977739], // S-57
      [29.079469, 40.976532], // S-58
      [29.080061, 40.975415], // S-59
      [29.081537, 40.974250], // S-60
      [29.082992, 40.972633], // S-61
      [29.084187, 40.970195], // S-62
      [29.084922, 40.969236], // S-63
      [29.085602, 40.968239], // S-64
      [29.086219, 40.967516], // S-65
      [29.087014, 40.966429], // S-66
      [29.087399, 40.965691], // S-67
      [29.088309, 40.964673], // S-68
      [29.088683, 40.964231], // S-69
      [29.089482, 40.963363], // S-70
      [29.092723, 40.961517], // S-71
      [29.095232, 40.958975], // S-72
      [29.095181, 40.958327], // S-73
      [29.097110, 40.957447], // S-74
      [29.097593, 40.957151], // S-75
      [29.098923, 40.956474], // S-76
      [29.100572, 40.955308], // S-77
      [29.100506, 40.953166], // S-78
      [29.101781, 40.951687], // S-79
      [29.102613, 40.951054], // S-80
      [29.104238, 40.950256], // S-81
      [29.105289, 40.949420], // S-82
      [29.106006, 40.948946], // S-83
      [29.107085, 40.947389], // S-84
      [29.108728, 40.946570], // S-85
      [29.110229, 40.946181], // S-86
      [29.111383, 40.945543], // S-87
      [29.112018, 40.944686], // S-88
      [29.112821, 40.944012], // S-89
      [29.113696, 40.943148], // S-90
      [29.115191, 40.941708], // S-91
      [29.117494, 40.939567], // S-92
      [29.117783, 40.939316], // S-93
      [29.119116, 40.938078], // S-94
      [29.120857, 40.937724], // S-95
      [29.122423, 40.936595], // S-96
      [29.123593, 40.935574], // S-97
      [29.125817, 40.934091], // S-98
      [29.126862, 40.932931], // S-99
      [29.127588, 40.932432], // S-100
      [29.128403, 40.931535], // S-101
      [29.129138, 40.929409], // S-102
      [29.129746, 40.926059], // S-103
      [29.130299, 40.925323], // S-104
      [29.130811, 40.924931], // S-105
      [29.132006, 40.924370], // S-106
      [29.133317, 40.923576], // S-107
      [29.134145, 40.922980], // S-108
      [29.134647, 40.922657], // S-109
      [29.135364, 40.922111], // S-110
      [29.135782, 40.921860], // S-111
      [29.138207, 40.920152], // S-112
      [29.139993, 40.919353], // S-113
      [29.141950, 40.918383], // S-114
      [29.143304, 40.917761], // S-115
      [29.145223, 40.916783], // S-116
      [29.146290, 40.916308], // S-117
      [29.148822, 40.915099], // S-118
      [29.150568, 40.915156], // S-119
      [29.155719, 40.915865], // S-120
      [29.159299, 40.917589], // S-121
      [29.163311, 40.918114], // S-122
    ],
    stations: [
      { name: 'Üsküdar Meydanı', coordinates: [29.015614, 41.025251], isTransfer: true, transfers: ['B1', 'M5'] },
      { name: 'Üsküdar Kaymakamlık', coordinates: [29.017130, 41.021053] },
      { name: 'Valide-i Atik', coordinates: [29.021080, 41.017998] },
      { name: 'Zeynep Kamil', coordinates: [29.024731, 41.015014] },
      { name: 'Karacaahmet', coordinates: [29.021266, 41.013038] },
      { name: 'Numune Hastanesi', coordinates: [29.021225, 41.005269] },
      { name: 'Haydarpaşa Teknik Lisesi', coordinates: [29.022533, 41.002297] },
      { name: 'Rıhtım', coordinates: [29.024537, 40.994186], isTransfer: true, transfers: ['M4', 'T3'] },
      { name: 'Altıyol', coordinates: [29.029878, 40.990839], isTransfer: true, transfers: ['T3'] },
      { name: 'Söğütlüçeşme', coordinates: [29.037994, 40.993718], isTransfer: true, transfers: ['B1', 'YHT'] },
      { name: 'Ziverbey', coordinates: [29.041622, 40.989380] },
      { name: 'Kuyubaşı', coordinates: [29.049823, 40.985347] },
      { name: 'Marmara Üniversitesi Hastane', coordinates: [29.055273, 40.984578] },
      { name: 'Çemenzar', coordinates: [29.063902, 40.982981] },
      { name: 'Göztepe', coordinates: [29.071588, 40.980969] },
      { name: 'Sahrayıcedit', coordinates: [29.077027, 40.979644], isTransfer: true, transfers: ['M12'] },
      { name: 'Tüccarbaşı', coordinates: [29.080761, 40.974862] },
      { name: 'Kazasker', coordinates: [29.083990, 40.970596] },
      { name: 'Ayşekadın', coordinates: [29.087996, 40.965024], isTransfer: true, transfers: ['M8'] },
      { name: 'Şenesenevler', coordinates: [29.093538, 40.960692], isTransfer: true, transfers: ['M8'] },
      { name: 'Bostancı', coordinates: [29.100081, 40.955655] },
      { name: 'Altıntepe', coordinates: [29.102176, 40.951387] },
      { name: 'Küçükyalı', coordinates: [29.108042, 40.946912], isTransfer: true, transfers: ['B1'] },
      { name: 'Adnan Kahveci', coordinates: [29.112422, 40.944347] },
      { name: 'İdealtepe', coordinates: [29.115986, 40.940969] },
      { name: 'Kaymakamlık', coordinates: [29.122964, 40.936122] },
      { name: 'Maltepe Belediye', coordinates: [29.127995, 40.931984] },
      { name: 'Maltepe Meydanı', coordinates: [29.129538, 40.927204] },
      { name: 'Maltepe', coordinates: [29.138858, 40.919861] },
      { name: 'Orhangazi', coordinates: [29.142739, 40.918020] },
      { name: 'Cevizli', coordinates: [29.148102, 40.915442] },
      { name: 'Tugay Yolu', coordinates: [29.159959, 40.917675] },
      { name: 'Vergi Dairesi', coordinates: [29.167230, 40.918571], isTransfer: true, transfers: ['M4'] },
    ],
  },
  {
    id: "proj-f-yildiz-ortakoy",
    code: "F",
    name: "Yıldız - Ortaköy Füniküler Hattı",
    shortName: "Yıldız–Ortaköy",
    category: "project",
    projectClass: 2,
    color: "#7A745A",
    statusText: "Proje aşamasında",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 1.5,
    description: "Beşiktaş'ta Yıldız ile Ortaköy sahili arasında planlanan 1,5 km'lik füniküler hattı.",
    projectStages: [{"label": "Etüt", "status": "done", "date": "2023", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 1,5 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}]}, {"label": "Etüt-proje", "status": "pending"}, {"label": "ÇED", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2023", "text": "İBB Raylı Sistem Dairesi Başkanlığı, 1,5 km'lik Yıldız–Ortaköy füniküler hattını paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2023)"}]}],
    routeSource: {"text": "Hattın güzergahı ve istasyon konumları açık kaynaklarda koordinat olarak bulunamadığı için haritada gösterilmiyor."},
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-m-itu-maslak-kagithane",
    code: "M",
    name: "İTÜ - Maslak - Kağıthane Metro Hattı",
    shortName: "İTÜ–Maslak–Kağıthane",
    category: "project",
    projectClass: 2,
    color: "#9AA0A6",
    statusText: "Ön fizibilite ve güzergâh etüdü",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 7.4,
    description: "Sarıyer İTÜ'den Maslak üzerinden Kağıthane'ye uzanması planlanan 7,4 km'lik metro hattı. İBB, 2025 bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları süren projeler arasında saydı.",
    projectStages: [{"label": "Güzergâh", "status": "done", "date": "2024", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 7,4 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2024)"}]}, {"label": "Ön fizibilite ve güzergâh etüdü", "status": "current", "date": "Kasım 2024", "note": "İBB'nin 2025 bütçe sunumunda çalışmaların sürdüğü açıklandı.", "sources": [{"label": "İBB 2025 Bütçe Sunumu (dk. 35)"}, {"label": "Habertürk", "url": "https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961"}]}, {"label": "Etüt-proje", "status": "pending"}, {"label": "ÇED", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2024", "text": "İBB Raylı Sistem Dairesi Başkanlığı, 7,4 km'lik İTÜ–Maslak–Kağıthane metro hattını paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2024)"}]}, {"date": "26 Kasım 2024", "text": "İBB Başkanı Ekrem İmamoğlu, 2025 bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları devam eden projeler arasında saydı.", "sources": [{"label": "İBB 2025 Bütçe Sunumu (dk. 35)"}, {"label": "Habertürk", "url": "https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961"}]}],
    routeSource: {"text": "Hattın güzergahı ve istasyon konumları açık kaynaklarda koordinat olarak bulunamadığı için haritada gösterilmiyor."},
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-m-haciosman-sariyer",
    code: "M2",
    name: "Hacıosman - Çayırbaşı - Sarıyer Uzatması",
    shortName: "Hacıosman–Sarıyer",
    category: "project",
    projectClass: 2,
    color: "#059A4D",
    statusText: "Ön fizibilite ve güzergâh etüdü",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    lengthKm: 5.7,
    description: "M2 Yenikapı–Hacıosman Metro Hattı'nın uzatması: hattın Hacıosman istasyonundan Çayırbaşı üzerinden Sarıyer merkeze uzatılması planlanıyor (5,7 km). İBB'nin 2020 yılı faaliyet raporunda hat 5,5 km olarak yer aldı. İBB, 2025 bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları süren projeler arasında saydı.",
    projectStages: [{"label": "Proje çalışması", "status": "done", "date": "Şubat 2019 – Şubat 2020", "note": "İBB 2020 faaliyet raporunda proje başlangıç tarihi 13.02.2019, bitiş tarihi 07.02.2020 olarak verildi.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}, {"label": "Güzergâh", "status": "done", "date": "2024", "note": "İBB Raylı Sistem Dairesi Başkanlığı hattı 5,7 km olarak paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2024)"}]}, {"label": "Ön fizibilite ve güzergâh etüdü", "status": "current", "date": "Kasım 2024", "note": "İBB'nin 2025 bütçe sunumunda çalışmaların sürdüğü açıklandı.", "sources": [{"label": "İBB 2025 Bütçe Sunumu (dk. 35)"}, {"label": "Habertürk", "url": "https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961"}]}, {"label": "Etüt-proje", "status": "pending"}, {"label": "ÇED", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "13 Şubat 2019", "text": "Hattın proje çalışması başladı.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}, {"date": "7 Şubat 2020", "text": "Hattın proje çalışması tamamlandı; İBB 2020 faaliyet raporunda hat 5,5 km ve 1 istasyon olarak yer aldı.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}, {"date": "2024", "text": "İBB Raylı Sistem Dairesi Başkanlığı, 5,7 km'lik Hacıosman–Çayırbaşı–Sarıyer metro hattını paylaştı.", "sources": [{"label": "İBB Raylı Sistem Dairesi Başkanlığı (2024)"}]}, {"date": "26 Kasım 2024", "text": "İBB Başkanı Ekrem İmamoğlu, 2025 bütçe sunumunda hattı ön fizibilite ve güzergâh etüt çalışmaları devam eden projeler arasında saydı.", "sources": [{"label": "İBB 2025 Bütçe Sunumu (dk. 35)"}, {"label": "Habertürk", "url": "https://www.haberturk.com/istanbul-a-yeni-gelecek-metro-teleferik-tramvay-hatlari-ne-zaman-acilacak-guzergahi-nedir-3741961"}]}],
    technicalDetails: {
      rows: [
        { label: 'Proje başlangıç tarihi', value: '13.02.2019' },
        { label: 'Proje bitiş tarihi', value: '07.02.2020' },
        { label: 'Hat uzunluğu', value: '5,5 km' },
        { label: 'Saatlik kapasite', value: '35.000 yolcu' },
        { label: 'İstasyon sayısı', value: '1' },
        { label: 'Araç dizisi', value: '4\'lü' },
        { label: 'Peron boyu', value: '90 m' },
      ],
      notes: [
        'Raporda istasyon sayısı 1 olarak verildi; rapordaki haritada Hacıosman, Çayırbaşı ve Sarıyer işaretli.',
        'İBB Raylı Sistem Dairesi Başkanlığı 2024\'te hattı 5,7 km olarak paylaştı.',
      ],
      sources: [{ label: 'İBB 2020 Yılı Faaliyet Raporu' }],
    },
    activityReports: [{"year": "2020", "text": "Proje başlangıç (13.02.2019) ve bitiş (07.02.2020) tarihleri, 5,5 km uzunluk, 1 istasyon, saatte 35.000 yolcu kapasite, 4'lü araç dizisi ve 90 m peron boyuyla yer aldı."}],
    routeSource: {
      text: 'Güzergah ve istasyon konumları İBB 2020 Yılı Faaliyet Raporu\'ndaki güzergah görselinden alınmıştır. Görsel, mevcut Hacıosman istasyonu ve Çayırbaşı Stadı\'na göre uydu görüntüsüne oturtulduğu için konumlar yaklaşıktır. Raporda istasyon sayısı 1 olarak verilse de görselde Hacıosman, Çayırbaşı ve Sarıyer işaretlidir; güzergah Sarıyer\'den sonra kısa bir kuyruk hattıyla devam eder.',
      sources: [{ label: 'İBB 2020 Yılı Faaliyet Raporu' }],
    },
    coordinates: [
      [29.030900, 41.139900],
      [29.032779, 41.141255],
      [29.034658, 41.142980],
      [29.036129, 41.144828],
      [29.036210, 41.146553],
      [29.034985, 41.147723],
      [29.032534, 41.148278],
      [29.028694, 41.148586],
      [29.025344, 41.149263],
      [29.023710, 41.150495],
      [29.023057, 41.151727],
      [29.023384, 41.153082],
      [29.024527, 41.154561],
      [29.025916, 41.155916],
      [29.027305, 41.158010],
      [29.029266, 41.160166],
      [29.032534, 41.161953],
      [29.037681, 41.163678],
      [29.043400, 41.165402],
      [29.048302, 41.167127],
      [29.052142, 41.169098],
      [29.054593, 41.170577],
      [29.057534, 41.171932],
    ],
    stations: [
      { name: 'Hacıosman', coordinates: [29.030900, 41.139900], isTransfer: true, transfers: ['M2'] },
      { name: 'Çayırbaşı', coordinates: [29.025916, 41.155916] },
      { name: 'Sarıyer', coordinates: [29.054593, 41.170577] },
    ],
  },
  {
    id: 'proj-t-esenler-cadde',
    code: 'T',
    name: 'Esenler Cadde Tramvayı (O-3 Otoyolu - YTÜ)',
    shortName: 'Esenler Cadde',
    category: 'project',
    projectClass: 1,
    color: '#9AA0A6', // geçici renk — resmi renk yok
    statusText: 'Uygulama projesi tamamlandı',
    authority: 'İBB',
    authorityFullName: 'İstanbul Büyükşehir Belediyesi',
    lengthKm: 2.2, // Metro İstanbul, Esenler Belediyesi
    stationCount: 9, // Metro İstanbul hat şemasındaki 9 istasyon noktası; istasyon adları yayımlanmadı
    description:
      'Esenler\'de Yıldız Teknik Üniversitesi Davutpaşa Kampüsü ile O-3 Otoyolu bağlantısı arasında planlanan 2,2 km\'lik tramvay hattı. Davutpaşa Caddesi ve Atışalanı Caddesi\'nden geçerek M1B Menderes istasyonuyla entegre olacak. Metro İstanbul\'a göre yolcu kapasitesi 3.000 yolcu/saat/yön, seyahat süresi 20 dakika. İlk yıllarda “Nostaljik Tren / Nostaljik Tramvay” adıyla anıldı.',
    designer: 'Ove Arup Partner Int. Ltd.',
    designerSources: [
      { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=1&q=25' },
    ],
    vehicles: [
      {
        label: 'Planlanan araç (2016)',
        value: '2 vagonlu nostaljik tramvay; orijinal nostaljik vagonların kullanılacağı belirtildi',
        sources: [{ label: 'Esenler Belediyesi', url: 'https://esenler.bel.tr/haberler/genel/nostaljik-tren-ibb-den-gecti/' }],
      },
    ],
    projectStages: [
      {
        label: 'İBB Meclisi kabulü',
        status: 'done',
        date: 'Eylül 2016',
        note: '“Nostaljik Tren Projesi” adıyla İBB Meclisi\'nde kabul edildi.',
        sources: [{ label: 'Esenler Belediyesi', url: 'https://esenler.bel.tr/haberler/genel/nostaljik-tren-ibb-den-gecti/' }],
      },
      {
        label: 'Proje hizmeti',
        status: 'done',
        date: '20.07.2017',
        note: 'Projeyi Ove Arup Partner Int. Ltd. üstlendi; proje bedeli 2.950.000,00 TL.',
        sources: [{ label: 'Metro İstanbul', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=1&q=25' }],
      },
      {
        label: 'Etüt ve güzergâh',
        status: 'done',
        date: '2023',
        note: 'İBB Raylı Sistem Dairesi Başkanlığı hattı 2,2 km olarak paylaştı.',
        sources: [
          { label: 'İBB Raylı Sistem D.B. (X, 03.05.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1653707724058685440/photo/3' },
          { label: 'İBB Raylı Sistem Dairesi Başkanlığı (2024)' },
        ],
      },
      {
        label: 'Uygulama projesi',
        status: 'done',
        date: '2025',
        note: 'İBB\'nin açıklamasına göre uygulama projesi tamamlandı.',
        sources: [{ label: 'Karar (24.11.2025)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301' }],
      },
      { label: 'Yatırım programı ve yapım ihalesi', status: 'pending' },
    ],
    chronology: [
      {
        date: '22 Eylül 2016',
        text: 'YTÜ Davutpaşa Kampüsü ile O-3 Otoyolu\'nu birleştirecek 2.200 metrelik “Nostaljik Tren” projesi İBB Meclisi\'nde kabul edildi. Hattın Davutpaşa Caddesi\'nden Atışalanı Caddesi\'ne geçerek Menderes Metro İstasyonu ile entegre olacağı, 2 vagonla hizmet vereceği açıklandı.',
        sources: [{ label: 'Esenler Belediyesi', url: 'https://esenler.bel.tr/haberler/genel/nostaljik-tren-ibb-den-gecti/' }],
      },
      {
        date: '20 Temmuz 2017',
        text: 'Hattın proje işine başlandı. Yüklenici Ove Arup Partner Int. Ltd., proje bedeli 2.950.000,00 TL.',
        sources: [{ label: 'Metro İstanbul', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=1&q=25' }],
      },
      {
        date: 'Ocak 2019',
        text: '“Esenler Nostaljik Tramvay Hattı” için ÇED süreci başladı. Basına yansıyan proje tanıtım dosyasına göre hat tek hatlı olacak, 5 durağı bulunacak, maliyeti 10,5 milyon TL olacak; depo ve bakım binası O-3 bağlantısı ucunda yer alacak. ÇED kararı açık kaynaklarda bulunamadı.',
        sources: [
          { label: 'Sözcü (14.01.2019)', url: 'https://www.sozcu.com.tr/2019/gundem/esenlere-nostaljik-tramvay-3117356/' },
          { label: 'RayHaber (01.2019)', url: 'https://rayhaber.com/2019/01/esenler-nostaljik-tramvay-projesi-istanbul-valiligine-sunuldu/' },
          { label: 'Yatırımlar Dergisi', url: 'https://www.yatirimlar.com/haber-Istanbul_B.B.nin_Esenler_Nostaljik_Tramvay_Hattinin_Uygulamaya_Esas_Kesin_Projesi_icin_CED_Sureci_Baslatildi-273227.htm' },
        ],
      },
      {
        date: '29 Mart 2023',
        text: 'İBB Genel Sekreter Yardımcısı Pelin Alpkökin, YTÜ\'den Esenler Meydan\'a uzanan Esenler Cadde Tramvayı\'nın projelerinin güncellendiğini duyurdu.',
        sources: [{ label: 'Pelin Alpkökin (X, 29.03.2023)', url: 'https://x.com/alpkokin_pelin/status/1641081589655392259' }],
      },
      {
        date: '3 Mayıs 2023',
        text: 'İBB Raylı Sistem Dairesi Başkanlığı\'nın paylaştığı proje haritasında 2,2 km\'lik Esenler Cadde Tramvayı, O-3 Otoyolu ile YTÜ arasında gösterildi.',
        sources: [{ label: 'İBB Raylı Sistem D.B. (X, 03.05.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1653707724058685440/photo/3' }],
      },
      {
        date: '2024',
        text: 'İBB Raylı Sistem Dairesi Başkanlığı hattı 2,2 km olarak yeniden paylaştı.',
        sources: [{ label: 'İBB Raylı Sistem Dairesi Başkanlığı (2024)' }],
      },
      {
        date: 'Kasım 2025',
        text: 'Hat, İBB\'nin yeni hatlar açıklamasında uygulama projesi tamamlanan hatlar arasında yer aldı.',
        sources: [{ label: 'Karar (24.11.2025)', url: 'https://www.karar.com/sehir-haberleri/istanbulda-yeni-metro-hatlari-nerelere-yapilacak-2026da-hangi-metrolar-2009301' }],
      },
    ],
    officialPosts: [
      { platform: 'X', account: 'Pelin Alpkökin (İBB Genel Sekreter Yardımcısı)', date: '29.03.2023', title: 'Projeler güncellendi', url: 'https://x.com/alpkokin_pelin/status/1641081589655392259' },
      { platform: 'X', account: 'İBB Raylı Sistemler Daire Başkanlığı', date: '03.05.2023', title: 'Proje haritası', url: 'https://x.com/RAYLISISTEM_DB/status/1653707724058685440/photo/3' },
    ],
    routeSource: {
      text: 'İstasyon konumları tam bilinmemektedir; Metro İstanbul\'un hat sayfasındaki şemaya göre hatta 9 istasyon olacağı görülüyor (adları verilmemiş). Haritada yalnızca uç istasyonlar (O-3 Otoyolu ve YTÜ) gösteriliyor; ara istasyonlar konumları bilinmediği için işaretlenmedi. Güzergah, Esenler Belediyesi\'nin tarifine uygun olarak YTÜ Davutpaşa Kampüsü\'nden Davutpaşa Caddesi ve Atışalanı Caddesi üzerinden O-3 bağlantısına uzanacak şekilde yaklaşık çizilmiştir.',
      sources: [
        { label: 'Esenler Belediyesi', url: 'https://esenler.bel.tr/haberler/genel/nostaljik-tren-ibb-den-gecti/' },
        { label: 'Metro İstanbul', url: 'https://www.metro.istanbul/Hatlarimiz/ProjeHalindekiHatlar?projeInsaat=1&q=25' },
        { label: 'İBB Raylı Sistem D.B. (X, 03.05.2023)', url: 'https://x.com/RAYLISISTEM_DB/status/1653707724058685440/photo/3' },
      ],
    },
    coordinates: [
      [28.877540, 41.047428],
      [28.877903, 41.046908],
      [28.878276, 41.046318],
      [28.878995, 41.045160],
      [28.879715, 41.043978],
      [28.880369, 41.042797],
      [28.881578, 41.040509],
      [28.881921, 41.039332],
      [28.882145, 41.038692],
      [28.882322, 41.037853],
      [28.882800, 41.037147],
      [28.883836, 41.035950],
      [28.885739, 41.033658],
      [28.888080, 41.031877],
      [28.890227, 41.030010],
    ],
    stations: [
      { name: 'O-3 Otoyolu', coordinates: [28.877531, 41.047398] },
      { name: '2. İstasyon' },
      { name: '3. İstasyon' },
      { name: '4. İstasyon' },
      { name: '5. İstasyon' },
      { name: '6. İstasyon' },
      { name: '7. İstasyon' },
      { name: '8. İstasyon' },
      { name: 'Yıldız Teknik Üniversitesi', coordinates: [28.890228, 41.029979] },
    ],
  },
  {
    id: "proj-m2-seyrantepe-alibeykoy",
    code: "M2",
    name: "Seyrantepe - Alibeyköy Cep Otogarı Metro Hattı",
    shortName: "Seyrantepe–Alibeyköy Cep Otogarı",
    category: "project",
    projectClass: 3,
    color: "#059A4D", // sitedeki M2 rengi
    statusText: "Kesin proje",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    // Uzunluk, istasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description: "M2 Yenikapı–Hacıosman metro hattının Seyrantepe'den Alibeyköy Cep Otogarı'na uzatılması projesi. İBB'nin 2018 ve 2019 yılı faaliyet raporlarında “Kesin Proje” aşamasındaki hatlar arasında yer aldı. Uzunluğu, istasyonları ve güzergahı açık kaynaklarda bulunamadı.",
    projectStages: [{"label": "Kesin proje", "status": "current", "date": "2018 ve 2019", "note": "İBB 2018 ve 2019 faaliyet raporlarında kesin proje aşamasında görünüyor.", "sources": [{"label": "İBB 2018 Yılı Faaliyet Raporu"}, {"label": "İBB 2019 Yılı Faaliyet Raporu"}]}, {"label": "Uygulama projesi", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2018", "text": "Hat, İBB'nin 2018 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2018 Yılı Faaliyet Raporu"}]}, {"date": "2019", "text": "Hat, İBB'nin 2019 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2019 Yılı Faaliyet Raporu"}]}],
    activityReports: [{"year": "2018", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}, {"year": "2019", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}],
    routeSource: { text: "Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. Uzunluğu ve istasyon sayısı da bulunamadı." },
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-m-istinye-itu-kagithane",
    code: "M",
    name: "İstinye - İTÜ - Kağıthane Metro Hattı",
    shortName: "İstinye–İTÜ–Kağıthane",
    category: "project",
    projectClass: 3,
    color: "#9AA0A6", // geçici renk — resmi renk yok
    statusText: "Kesin proje",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    // Uzunluk, istasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description: "İBB'nin 2019 yılı faaliyet raporunda “Kesin Proje” aşamasındaki hatlar arasında yer aldı. Uzunluğu, istasyonları ve güzergahı açık kaynaklarda bulunamadı.",
    projectStages: [{"label": "Kesin proje", "status": "current", "date": "2019", "note": "İBB 2019 faaliyet raporunda kesin proje aşamasında görünüyor.", "sources": [{"label": "İBB 2019 Yılı Faaliyet Raporu"}]}, {"label": "Uygulama projesi", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2019", "text": "Hat, İBB'nin 2019 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2019 Yılı Faaliyet Raporu"}]}],
    activityReports: [{"year": "2019", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}],
    routeSource: { text: "Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. Uzunluğu ve istasyon sayısı da bulunamadı." },
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-m-sefakoy-basaksehir",
    code: "M",
    name: "Sefaköy - Başakşehir Metro Hattı",
    shortName: "Sefaköy–Başakşehir",
    category: "project",
    projectClass: 3,
    color: "#9AA0A6", // geçici renk — resmi renk yok
    statusText: "Kesin proje",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    // Uzunluk, istasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description: "İBB'nin 2018, 2019 ve 2020 yılı faaliyet raporlarında “Kesin Proje” aşamasındaki hatlar arasında yer aldı. Uzunluğu, istasyonları ve güzergahı açık kaynaklarda bulunamadı.",
    projectStages: [{"label": "Kesin proje", "status": "current", "date": "2018, 2019 ve 2020", "note": "İBB 2018, 2019 ve 2020 faaliyet raporlarında kesin proje aşamasında görünüyor.", "sources": [{"label": "İBB 2018 Yılı Faaliyet Raporu"}, {"label": "İBB 2019 Yılı Faaliyet Raporu"}, {"label": "İBB 2020 Yılı Faaliyet Raporu"}]}, {"label": "Uygulama projesi", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2018", "text": "Hat, İBB'nin 2018 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2018 Yılı Faaliyet Raporu"}]}, {"date": "2019", "text": "Hat, İBB'nin 2019 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2019 Yılı Faaliyet Raporu"}]}, {"date": "2020", "text": "Hat, İBB'nin 2020 Yılı Faaliyet Raporu'nda “Kesin Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}],
    activityReports: [{"year": "2018", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}, {"year": "2019", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}, {"year": "2020", "text": "“Kesin Proje” aşamasındaki hatlar arasında yer aldı."}],
    routeSource: { text: "Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. Uzunluğu ve istasyon sayısı da bulunamadı." },
    coordinates: [],
    stations: [],
  },
  {
    id: "proj-f-sishane-tophane",
    code: "F",
    name: "Şişhane - Tophane Füniküler Hattı",
    shortName: "Şişhane–Tophane",
    category: "project",
    projectClass: 4,
    color: "#9AA0A6", // geçici renk — resmi renk yok
    statusText: "Proje",
    authority: "İBB",
    authorityFullName: "İstanbul Büyükşehir Belediyesi",
    // Uzunluk, istasyon sayısı ve güzergah açık kaynaklarda yayımlanmadı
    description: "İBB'nin 2020 Yılı Faaliyet Raporu'nda “Proje” aşamasındaki hatlar arasında yer alan füniküler hattı. Uzunluğu, istasyonları ve güzergahı açık kaynaklarda bulunamadı.",
    projectStages: [{"label": "Proje", "status": "current", "date": "2020", "note": "İBB 2020 Yılı Faaliyet Raporu'nda proje aşamasında görünüyor.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}, {"label": "Kesin proje", "status": "pending"}, {"label": "Uygulama projesi", "status": "pending"}, {"label": "Yapım ihalesi", "status": "pending"}],
    chronology: [{"date": "2020", "text": "Hat, İBB'nin 2020 Yılı Faaliyet Raporu'nda “Proje” aşamasındaki hatlar arasında yer aldı.", "sources": [{"label": "İBB 2020 Yılı Faaliyet Raporu"}]}],
    activityReports: [{"year": "2020", "text": "“Proje” aşamasındaki hatlar arasında yer aldı."}],
    routeSource: { text: "Hattın güzergahı ve istasyonları açık kaynaklarda bulunamadığı için haritada gösterilmiyor. Uzunluğu ve istasyon sayısı da bulunamadı." },
    coordinates: [],
    stations: [],
  },
];
