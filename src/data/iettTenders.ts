const TEKLIF = { label: 'Yatırımlar Dergisi, teklifler (21 Nisan 2026)', url: 'https://yatirimlar.com/haber/iett-250-adet-otobus-alimi-ihalesinin-tekliflerini-topladi_249769' };
const SOZLESME = { label: 'Yatırımlar Dergisi, sözleşme (26 Mayıs 2026)', url: 'https://yatirimlar.com/haber/iett-250-adet-otobus-alimi-icin-sozlesme-imzaladi_251227' };

export interface Tender {
  year: number;
  ikn: string;
  title: string;
  rows: [string, string][];
  /** [istekli, teklif (TL)], düşükten yükseğe */
  bids: [string, number][];
  winner: string;
  schedule: [string, string][];
  sources: { label: string; url: string }[];
  /** [adet, en geç kaçıncı takvim günü], parti sırasıyla */
  deliveries?: [number, number][];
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
    deliveries: [[20, 180], [30, 210], [40, 240], [40, 270], [40, 300], [40, 330], [40, 360]],
    deliveriesSource: { label: 'İBB TV, 21 Aralık 2026 hizmete alım töreni videosu', url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g' },
    sources: [TEKLIF, SOZLESME],
  },
];
