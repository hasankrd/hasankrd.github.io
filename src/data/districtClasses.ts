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
