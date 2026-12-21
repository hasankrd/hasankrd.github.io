// İETT garajları. İlçe, yaka, işlev, açılış yılı ve yıllık alanlar Hasan’ın “İETT araç sayıları” tablosunun
// Garajlar sayfasından (İETT faaliyet raporları; 22 Aralık 2026 tarihli kopya). Kapasite ve 2026 garajları
// İETT garaj sayfasından, konumlar Google Haritalar’dan. Konumu bulunamayanlar haritaya konmaz.
export interface IettGarage {
  id: string;
  name: string;
  district: string;
  side: 'Avrupa' | 'Anadolu';
  kind: 'Normal' | 'Park';
  openYear: number | null;
  openMonth?: number; // yalnız ayı bilinen açılışlarda; diğerleri yılın başından itibaren gösterilir
  firstYear?: number; // açılış yılı bilinmiyorsa kayıtlarda görüldüğü ilk yıl
  lastYear?: number; // kayıtlarda görüldüğü son yıl (sonrasında gösterilmez)
  areas: Record<string, number>; // yıl → toplam alan (m²), Excel tablosundan
  webArea?: number; // Excel’de olmayan garajlar için İETT sayfasındaki alan
  capacity: number | null;
  position: [number, number] | null; // [enlem, boylam]
  approx?: string;
  note?: string;
}

export const IETT_GARAGE_SOURCES = [
  { label: 'İETT faaliyet raporları (tablo üzerinden)', url: 'https://iett.istanbul/icerik/Raporlar' },
  { label: 'İETT garaj sayfası', url: 'https://iett.istanbul/icerik/otobus-garajlari-ve-bakim-onarim' },
  { label: 'Konumlar: Google Haritalar', url: 'https://www.google.com/maps/search/%C4%B0ETT+garaj%C4%B1' },
];

export const IETT_GARAGES: IettGarage[] = [
  {"id": "adalar", "name": "Adalar (Büyükada)", "district": "Adalar", "side": "Anadolu", "kind": "Normal", "openYear": 2020, "areas": {"2020": 840, "2021": 840, "2022": 840, "2023": 840, "2024": 840, "2025": 840}, "capacity": 250, "position": null},
  {"id": "anadolu", "name": "Anadolu", "district": "Ataşehir", "side": "Anadolu", "kind": "Normal", "openYear": 1986, "areas": {"2017": 60000, "2018": 60000, "2019": 60000, "2020": 60000, "2021": 60000, "2022": 60000, "2023": 60000, "2024": 60000, "2025": 60000}, "capacity": 360, "position": [40.9790891, 29.1331378]},
  {"id": "avcilar", "name": "Avcılar Park", "district": "Avcılar", "side": "Avrupa", "kind": "Park", "openYear": 2009, "areas": {"2017": 16000, "2018": 16000, "2019": 16000, "2020": 16000, "2021": 16000, "2022": 16000, "2023": 16000, "2024": 16000, "2025": 16000}, "capacity": 180, "position": [40.9859419, 28.7305057]},
  {"id": "ayazaga", "name": "Ayazağa", "district": "Sarıyer", "side": "Avrupa", "kind": "Normal", "openYear": 1996, "areas": {"2017": 50771, "2018": 50771, "2019": 50771, "2020": 50771, "2021": 50771, "2022": 50771}, "capacity": null, "position": [41.1111271, 28.9793063], "lastYear": 2022, "note": "2023 ve sonrasının faaliyet raporlarında yok."},
  {"id": "beylikduzu", "name": "Beylikdüzü Park", "district": "Beylikdüzü", "side": "Avrupa", "kind": "Park", "openYear": 2014, "areas": {"2017": 10000, "2018": 10000, "2019": 10000, "2020": 10000, "2021": 10000, "2022": 10000, "2023": 10000, "2024": 10000, "2025": 10000}, "capacity": 80, "position": [41.022475, 28.6231622], "approx": "İETT sayfasındaki “Metrobüs son durağı” bilgisine göre yaklaşık konum."},
  {"id": "cobancesme", "name": "Çoban Çeşme", "district": "Eyüpsultan", "side": "Avrupa", "kind": "Normal", "openYear": null, "areas": {"2020": 8700}, "capacity": null, "position": null, "firstYear": 2020, "lastYear": 2020, "note": "Yalnız 2020 faaliyet raporunda var; açılış yılı bilinmiyor."},
  {"id": "edirnekapi", "name": "Edirnekapı", "district": "Eyüpsultan", "side": "Avrupa", "kind": "Normal", "openYear": 1999, "areas": {"2017": 60000, "2018": 60000, "2019": 60000, "2020": 60000, "2021": 60000, "2022": 60000, "2023": 60000, "2024": 60000, "2025": 60000}, "capacity": 220, "position": [41.0286082, 28.9284819]},
  {"id": "gurpinar", "name": "Gürpınar Park", "district": "Beylikdüzü", "side": "Avrupa", "kind": "Park", "openYear": 2020, "areas": {"2020": 8250, "2021": 8250, "2022": 8250, "2023": 8250, "2024": 8250, "2025": 8250}, "capacity": 50, "position": [40.9677812, 28.6026656]},
  {"id": "hasanpasa", "name": "Hasanpaşa", "district": "Kadıköy", "side": "Anadolu", "kind": "Normal", "openYear": 1984, "areas": {"2017": 33862, "2018": 33862, "2019": 33862, "2020": 33862, "2021": 33862, "2022": 33862, "2023": 33862, "2024": 33862, "2025": 33862}, "capacity": 165, "position": [40.994937, 29.042072]},
  {"id": "heybeliada", "name": "Heybeliada Park", "district": "Adalar", "side": "Anadolu", "kind": "Park", "openYear": 2020, "areas": {"2020": 1000, "2021": 1000, "2022": 1000, "2023": 1000, "2024": 1000, "2025": 1000}, "capacity": 50, "position": null},
  {"id": "ikitelli", "name": "İkitelli", "district": "Başakşehir", "side": "Avrupa", "kind": "Normal", "openYear": 1986, "areas": {"2017": 196322, "2018": 196322, "2019": 196322, "2020": 196322, "2021": 196322, "2022": 196322, "2023": 192000, "2024": 192000, "2025": 192000}, "capacity": 850, "position": [41.0586401, 28.7910582]},
  {"id": "kagithane", "name": "Kağıthane", "district": "Kağıthane", "side": "Avrupa", "kind": "Normal", "openYear": 1995, "areas": {"2017": 60004, "2018": 60004, "2019": 60004, "2020": 60004, "2021": 60004, "2022": 60004, "2023": 60004, "2024": 60004, "2025": 60004}, "capacity": 245, "position": [41.0657143, 28.958598]},
  {"id": "kartal", "name": "Kartal Peron Alanı", "district": "Kartal", "side": "Anadolu", "kind": "Park", "openYear": 2013, "areas": {"2017": 25622, "2018": 25622, "2019": 25622, "2020": 25622, "2021": 25622, "2022": 25622, "2023": 25622, "2024": 25622, "2025": 25622}, "capacity": 205, "position": [40.9057932, 29.2083692], "note": "İETT sayfasında “Kartal Park Garajı”, açılış 2017, 32.000 m²; aynı yer olduğu varsayıldı. Kapasite ve konum o kayda ait."},
  {"id": "kurtkoy", "name": "Kurtköy", "district": "Pendik", "side": "Anadolu", "kind": "Normal", "openYear": 2018, "areas": {"2018": 46700, "2019": 46679, "2020": 46679, "2021": 46679, "2022": 46679, "2023": 46679, "2024": 46679, "2025": 46679}, "capacity": 350, "position": [40.928985, 29.3152355]},
  {"id": "kurtkoy2", "name": "Kurtköy 2", "district": "Pendik", "side": "Anadolu", "kind": "Normal", "openYear": 2026, "areas": {}, "capacity": 225, "position": null, "webArea": 20000, "note": "Excel tablosunda yok; alan ve kapasite İETT garaj sayfasından. Açılış ayı (Haziran 2026) resmi olmayan forum kaydına göre (wowturkiyem).", "openMonth": 6},
  {"id": "basaksehir", "name": "Başakşehir (Kayabaşı)", "district": "Başakşehir", "side": "Avrupa", "kind": "Normal", "openYear": 2026, "areas": {}, "capacity": 271, "position": [41.1147937, 28.7740963], "openMonth": 11, "webArea": 44000, "note": "Excel tablosunda yok; İETT garaj sayfasından. 5 Kasım 2026’da açıldı."},
  {"id": "sancaktepe", "name": "Sancaktepe Park", "district": "Sancaktepe", "side": "Anadolu", "kind": "Park", "openYear": 2014, "areas": {"2017": 8328, "2018": 8328, "2019": 8328, "2020": 8328, "2021": 8328, "2022": 8328, "2023": 8328, "2024": 8328, "2025": 8328}, "capacity": 50, "position": [41.004, 29.2027], "approx": "İETT sayfasına göre Sarıgazi Garajı bünyesinde; işaret yanına kaydırıldı."},
  {"id": "sarigazi", "name": "Sarıgazi", "district": "Sancaktepe", "side": "Anadolu", "kind": "Normal", "openYear": 1999, "areas": {"2017": 15376, "2018": 15376, "2019": 15376, "2020": 15376, "2021": 15376, "2022": 15376, "2023": 15376, "2024": 15376, "2025": 15376}, "capacity": 200, "position": [41.004512, 29.201902]},
  {"id": "sultangazi", "name": "Sultangazi", "district": "Sultangazi", "side": "Avrupa", "kind": "Normal", "openYear": 2023, "areas": {"2023": 63780, "2024": 63780, "2025": 63780}, "capacity": 400, "position": [41.1043744, 28.8856758]},
  {"id": "sahinkaya", "name": "Şahinkaya", "district": "Beykoz", "side": "Anadolu", "kind": "Normal", "openYear": 1997, "areas": {"2017": 15000, "2018": 15000, "2019": 15000, "2020": 15000, "2021": 15000, "2022": 15000, "2023": 15000, "2024": 15000, "2025": 15000}, "capacity": 135, "position": [41.141442, 29.095637]},
  {"id": "topkapi", "name": "Topkapı", "district": "Fatih", "side": "Avrupa", "kind": "Normal", "openYear": 1955, "areas": {"2017": 17588, "2018": 17588, "2019": 17588, "2020": 17588, "2021": 17588, "2022": 17588, "2023": 17588, "2024": 17588, "2025": 17588}, "capacity": 100, "position": [41.0165701, 28.9297003]},
  {"id": "yunus", "name": "Yunus", "district": "Kartal", "side": "Anadolu", "kind": "Normal", "openYear": 1999, "areas": {"2017": 5829, "2018": 5829, "2019": 5829, "2020": 5829, "2021": 5829, "2022": 5829, "2023": 5829, "2024": 5829, "2025": 5829}, "capacity": 250, "position": [40.889771, 29.205981]},
];

/** Seçili tarihte hizmette olan garajlar; henüz açılmamış olanlar listeye girmez */
export function getOpenGarages(date: { year: number; month: number }): IettGarage[] {
  return IETT_GARAGES.filter((g) => {
    const start = g.openYear ?? g.firstYear ?? Infinity;
    if (date.year < start) return false;
    if (date.year === start && g.openMonth && date.month < g.openMonth) return false;
    return !g.lastYear || date.year <= g.lastYear;
  });
}

/** Seçili yıla ait alan; o yıl yoksa en yakın yılın değeri, yılıyla birlikte */
export function garageArea(g: IettGarage, year: number): { m2: number; label: string } | null {
  if (g.areas[year] !== undefined) return { m2: g.areas[year], label: String(year) };
  const years = Object.keys(g.areas).map(Number).sort((a, b) => a - b);
  if (years.length === 0) return g.webArea ? { m2: g.webArea, label: 'İETT sayfası' } : null;
  const nearest = year < years[0] ? years[0] : years[years.length - 1];
  return { m2: g.areas[nearest], label: `${nearest} verisi` };
}
