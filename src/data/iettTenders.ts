const TEKLIF = { label: 'Yatırımlar Dergisi, teklifler (21 Nisan 2026)', url: 'https://yatirimlar.com/haber/iett-250-adet-otobus-alimi-ihalesinin-tekliflerini-topladi_249769' };
const SOZLESME = { label: 'Yatırımlar Dergisi, sözleşme (26 Mayıs 2026)', url: 'https://yatirimlar.com/haber/iett-250-adet-otobus-alimi-icin-sozlesme-imzaladi_251227' };

export interface Tender {
  year: number;
  ikn: string;
  title: string;
  rows: [string, string][];
  /** [istekli, teklif (TL)], düşükten yükseğe */
  bids: [string, number][];
  /** Teklif listesi eksikse açıklaması */
  bidsNote?: string;
  winner: string;
  schedule: [string, string][];
  sources: { label: string; url: string }[];
  /** [adet, en geç kaçıncı takvim günü], parti sırasıyla */
  deliveries?: [number, number][];
  /** Teslim edilen parti sayısı (ilk partiden itibaren) ve bilginin kaynağı */
  delivered?: { lots: number; source: string };
  deliveriesSource?: { label: string; url: string };
}

export const TENDERS: Tender[] = [
  {
    year: 2026,
    ikn: '2026/470419',
    title: '250 adet solo tip otobüs alımı',
    rows: [
      ['Yaklaşık maliyet', '5.641.781.250 TL'],
      ['Sözleşme bedeli', '4.249.975.000 TL'],
      ['Doküman indiren', '7 istekli'],
      ['Geçerli teklif', '4'],
    ],
    bids: [
      ['AKIA', 4249975000],
      ['BMC Otomotiv', 4799884250],
      ['Otokar Otomotiv', 5781500000],
      ['Anadolu Isuzu', 7475000000],
    ],
    winner: 'AKIA (sözleşme tarafı: Ulaşım İç ve Dış Ticaret)',
    schedule: [
      ['Tekliflerin alınması', '20 Nisan 2026'],
      ['Sözleşme', 'Mayıs 2026 (26 Mayıs’ta duyuruldu)'],
      ['İşin bitiş tarihi', '18 Mayıs 2027'],
    ],
    delivered: { lots: 1, source: 'Hasan’ın bildirimi' },
    deliveries: [[20, 180], [30, 210], [40, 240], [40, 270], [40, 300], [40, 330], [40, 360]],
    deliveriesSource: { label: 'İBB TV, 21 Aralık 2026 hizmete alım töreni videosu', url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g' },
    sources: [TEKLIF, SOZLESME],
  },
  {
    year: 2026,
    ikn: '2026/1022304',
    title: '100 adet 25 m çift körüklü metrobüs alımı',
    rows: [
      ['Yaklaşık maliyet', 'yaklaşık 8,12 milyar TL'],
      ['Sözleşme bedeli', '7.570.000.000 TL'],
    ],
    bids: [['AKIA (Ulaşım İç ve Dış Ticaret)', 7570000000]],
    bidsNote: 'Teklif verenlerin tam listesi bulunamadı; yalnız kazananın teklifi yazıldı.',
    winner: 'AKIA (sözleşme tarafı: Ulaşım İç ve Dış Ticaret)',
    schedule: [
      ['İhale', '8 Temmuz 2026'],
      ['Sözleşme', '29 Temmuz 2026'],
      ['İlk 10 aracın teslimi', '21 Eylül 2026'],
    ],
    sources: [
      { label: 'İETT ihale ilanı', url: 'https://www.iett.istanbul/Tender/Detail/1119' },
      { label: 'RayHaber, sözleşme (31 Temmuz 2026)', url: 'https://rayhaber.com/haber/ihaleler/ihale-sonuclari-ihaleler/' },
      { label: 'Manşet Haber, sözleşme tarihi', url: 'https://mansethaber.com/haber/ankara-33-aydir-metrobus-bekliyor-trafik-cilesi-bitmiyor-yavas-ne-yapiyor' },
      { label: 'Magyarbusz, ilk teslimat', url: 'https://magyarbusz.info/en/2026/10/13/istanbul-metrobus-fleet-to-be-expanded-with-another-100-bi-articulated-akia-buses/' },
    ],
  },
  {
    year: 2026,
    ikn: '2026/596966',
    title: '150 adet 8–9 m dizel otobüs alımı',
    rows: [
      ['Yaklaşık maliyet', 'yaklaşık 2,4 milyar TL'],
      ['Sözleşme bedeli', '1.796.250.000 TL + ÖTV + KDV'],
      ['Kapsam', 'Araç temini ve 2 yıl bakım, onarım, temizlik'],
    ],
    bids: [['Karsan', 1796250000]],
    bidsNote: 'Diğer teklif verenler bulunamadı.',
    winner: 'Karsan',
    schedule: [
      ['Tekliflerin alınması', '21 Temmuz 2026'],
      ['Sözleşme', '13 Ağustos 2026'],
    ],
    deliveries: [[20, 180], [40, 210], [30, 240], [30, 270], [30, 300]],
    deliveriesSource: { label: 'Sarıyer Gazetesi (14 Temmuz 2026)', url: 'https://sariyergazetesi.com/gundem/kocatas-muhtari-serdal-doganin-onerisi-iettyi-harekete-gecirdi-150-adet-yarim-otobus-alinacak/' },
    sources: [
      { label: 'Borsa Gündem, Karsan KAP açıklaması', url: 'https://www.borsagundem.com.tr/karsan-iett-ile-18-milyar-tllik-ihale-sozlesmesini-imzaladi' },
      { label: 'Ekonomik Güç, yaklaşık maliyet (Yatırımlar Dergisi’nden)', url: 'https://ekonomikguc.com/slider/istanbul-buyuksehir-belediyesinden-vatandasa-buyuk-hizmet-18-milyar-tllik-sozlesme-imzaladi' },
    ],
  },
  {
    year: 2026,
    ikn: '2026/2037531',
    title: '100 adet 18 m körüklü dizel otobüs alımı',
    rows: [
      ['İhale usulü', 'Açık ihale'],
      ['Geçici teminat', 'Teklifin en az %3’ü'],
    ],
    bids: [],
    bidsNote: 'Teklif veren listesi bulunamadı.',
    winner: 'Sonuç bulunamadı',
    schedule: [['İhale', '17 Kasım 2026, 10:00']],
    sources: [
      { label: 'Taşıma Dünyası, ihale ilanı', url: 'https://www.tasimadunyasi.com/iettden-100-adet-dizel-koruklu-otobus-ihalesi' },
      { label: 'İETT ihale arşivi', url: 'https://iett.istanbul/tr/Tender/Archive?start=02%2F02%2F2025+19%3A35%3A39' },
    ],
  },
];
