// "İlçeleri Göster" katmanının nüfus sınıfları ve renkleri:
// İBB Şehir Haritası "Nüfus İlçe" katmanındaki renkler; aralıklar o katmanda her renge düşen ilçelerin nüfuslarıdır.
export interface DistrictClass {
  max: number;
  color: string;
  label: string;
}

export const DISTRICT_CLASSES: DistrictClass[] = [
  { max: 60000, color: '#ebf2ff', label: '17 – 50 bin' },
  { max: 300000, color: '#c7dcf0', label: '81 – 283 bin' },
  { max: 424000, color: '#6bafd6', label: '314 – 423 bin' },
  { max: 600000, color: '#2170b5', label: '425 – 539 bin' },
  { max: Infinity, color: '#082f6b', label: '708 bin – 1 milyon' },
];

export const getDistrictColor = (population: number): string =>
  DISTRICT_CLASSES.find((c) => population <= c.max)!.color;

export const DISTRICT_POPULATION_SOURCE = {
  label: 'İBB Şehir Haritası · TÜİK ADNKS 2025',
  url: 'https://sehirharitasiapi.ibb.gov.tr/?bs=nufusilce',
};

// "Mahalleleri Göster": aynı İBB katmanının mahalle düzeyindeki 10 rengi ve her renge düşen nüfus aralığı
export const NEIGHBORHOOD_CLASSES: DistrictClass[] = [
  { max: 2900, color: '#ebf2ff', label: '3 binden az' },
  { max: 7200, color: '#ede6f2', label: '3 – 7 bin' },
  { max: 12400, color: '#d6d5e8', label: '7 – 12 bin' },
  { max: 18200, color: '#b4c2de', label: '12 – 18 bin' },
  { max: 24300, color: '#8ab1d4', label: '18 – 24 bin' },
  { max: 31000, color: '#5a9dc7', label: '24 – 31 bin' },
  { max: 39800, color: '#2b86ba', label: '31 – 40 bin' },
  { max: 56000, color: '#056ca8', label: '40 – 56 bin' },
  { max: 85000, color: '#045787', label: '57 – 81 bin' },
  { max: Infinity, color: '#023959', label: '88 – 118 bin' },
];

/** Nüfusu katmanda yazılmayan bölgeler (organize sanayi / serbest bölge) */
export const NO_POPULATION_COLOR = '#9ca3af';

export const getNeighborhoodColor = (population: number | null): string =>
  population === null ? NO_POPULATION_COLOR : NEIGHBORHOOD_CLASSES.find((c) => population <= c.max)!.color;
