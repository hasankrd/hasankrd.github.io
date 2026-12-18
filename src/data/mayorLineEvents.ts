import { ISTANBUL_MAYORS, MayorDay, MayorSource, mayorDayToIndex } from './mayorsData';

// Belediye başkanlarının görev dönemlerinde inşaatı başlayan, yeniden başlayan ve açılan raylı sistem hatları.
// Her olay tarihine göre döneme kendiliğinden yerleşir (dönem listesine elle yazılmaz).
// Açılış günleri: Metro İstanbul tarihçesi; UAB hatlarında uygulamadaki hat kronolojisi.
// İnşaat başlangıçları: kaynak bağlantısı her satırda. Gün/ay bilinmiyorsa dateText ile bilinen kadarı yazılır.

export type MayorLineEventKind = 'construction' | 'restart' | 'opening';

export interface MayorLineEvent {
  kind: MayorLineEventKind;
  /** Döneme yerleştirmek ve sıralamak için; gün bilinmiyorsa yaklaşık, ekranda dateText görünür */
  date: MayorDay;
  dateText?: string;
  code: string;
  section: string;
  /** Yapımcı Ulaştırma ve Altyapı Bakanlığı ise 'UAB' */
  builder?: 'UAB';
  note?: string;
  source: MayorSource;
  /** İnşaatı süren hattın detay paneli (futureProjectsData kimliği) */
  futureLineId?: string;
}

const METRO_ISTANBUL: MayorSource = { label: 'Metro İstanbul tarihçesi', url: 'https://metro.istanbul/en/Home/Tarihce' };
const IETT: MayorSource = { label: 'İETT kronolojisi', url: 'https://iett.istanbul/icerik/kronolojik-tarihce' };
const ARSIV: MayorSource = { label: 'İstanbul Raylı Sistem Arşivi', url: 'https://raylisistem.github.io/' };
const DOGRULA: MayorSource = {
  label: 'Doğrula',
  url: 'https://www.dogrula.org/ekipten/istanbulda-hangi-metro-projesi-ne-zaman-baslatildi/',
};
const M2_SAYFASI: MayorSource = { label: 'Metro İstanbul – M2', url: 'https://www.metro.istanbul/Hatlarimiz/HatDetay?hat=M2' };
const IBB_TAKSIM_YENIKAPI: MayorSource = {
  label: 'İBB Raylı Sistemler',
  url: 'http://www.ibb.gov.tr/en-US/Organization/Birimler/RayliSistemler/Documents/TaksimYenikapi.htm',
};
const MARMARAY_WIKI: MayorSource = { label: 'Vikipedi – Marmaray', url: 'https://tr.wikipedia.org/wiki/Marmaray' };
const M11_WIKI: MayorSource = { label: 'Wikipedia – M11', url: 'https://en.wikipedia.org/wiki/M11_(Istanbul_Metro)' };
const UAB_T6: MayorSource = {
  label: 'UAB',
  url: 'https://www.uab.gov.tr/haberler/sirkeci-kazlicesme-rayli-sistem-hatti-cumhurbaskani-erdogan-tarafindan-hizmete-acildi',
};

const d = (year: number, month: number, day: number): MayorDay => ({ year, month, day });

const opening = (
  date: MayorDay,
  code: string,
  section: string,
  extra: Partial<MayorLineEvent> = {}
): MayorLineEvent => ({ kind: 'opening', date, code, section, source: METRO_ISTANBUL, ...extra });

const construction = (
  date: MayorDay,
  code: string,
  section: string,
  source: MayorSource,
  extra: Partial<MayorLineEvent> = {}
): MayorLineEvent => ({ kind: 'construction', date, code, section, source, ...extra });

const restart = (
  date: MayorDay,
  dateText: string,
  code: string,
  section: string,
  source: MayorSource,
  futureLineId?: string
): MayorLineEvent => ({ kind: 'restart', date, dateText, code, section, source, futureLineId });

export const MAYOR_LINE_EVENTS: MayorLineEvent[] = [
  // ---- İnşaatı başlayanlar ----
  construction(d(1986, 6, 22), 'M1', 'Aksaray – Esenler (hattın ilk kesimi)', ARSIV),
  construction(d(1991, 5, 9), 'T1', 'Hattın ilk kesimi (Sirkeci – Topkapı)', ARSIV),
  construction(d(1992, 8, 19), 'M2', 'Taksim – 4. Levent', M2_SAYFASI),
  construction(d(1998, 10, 22), 'M2', 'Taksim – Yenikapı', IBB_TAKSIM_YENIKAPI),
  construction(d(2002, 8, 15), 'T4', 'Edirnekapı – Sultançiftliği', IETT, { dateText: '2002' }),
  construction(d(2003, 5, 12), 'T1', 'Zeytinburnu – Bağcılar', ARSIV),
  construction(d(2003, 8, 1), 'F1', 'Taksim – Kabataş', IETT),
  construction(d(2003, 8, 1), 'T1', 'Eminönü – Kabataş', IETT),
  construction(d(2004, 5, 9), 'B1', 'Marmaray', IETT, { builder: 'UAB' }),
  construction(d(2004, 10, 18), 'M2', '4. Levent – Hacıosman', ARSIV),
  construction(d(2005, 1, 29), 'M4', 'Kadıköy – Kartal', ARSIV),
  construction(d(2005, 5, 30), 'M1B', 'Otogar – Bağcılar', IETT, { dateText: '2005' }),
  construction(d(2005, 12, 1), 'M3', 'Bağcılar – Başakşehir', IETT, { dateText: '2005' }),
  construction(d(2008, 1, 15), 'T4', 'Edirnekapı – Topkapı', IETT, { dateText: 'Ocak 2008' }),
  construction(d(2012, 3, 20), 'M5', 'Üsküdar – Çekmeköy', DOGRULA),
  construction(d(2013, 1, 3), 'M6', 'Levent – Hisarüstü', ARSIV, { builder: 'UAB' }),
  construction(d(2013, 6, 30), 'M4', 'Kartal – Tavşantepe', DOGRULA, { dateText: '2013' }),
  construction(d(2014, 2, 9), 'M7', 'Mecidiyeköy – Mahmutbey', DOGRULA),
  construction(d(2015, 3, 13), 'M3', 'Kirazlı – Bakırköy Sahil', ARSIV, { builder: 'UAB' }),
  construction(d(2015, 6, 30), 'M4', 'Tavşantepe – Sabiha Gökçen Havalimanı', DOGRULA, { dateText: '2015', builder: 'UAB' }),
  construction(d(2015, 5, 27), 'M7', 'Mecidiyeköy – Kabataş', DOGRULA, { futureLineId: 'const-m7-yildiz-kabatas' }),
  construction(d(2016, 2, 15), 'M9', 'Ataköy – İkitelli', DOGRULA),
  construction(d(2016, 2, 26), 'M8', 'Bostancı – Dudullu – Parseller', DOGRULA),
  construction(d(2016, 11, 9), 'T5', 'Eminönü – Alibeyköy', DOGRULA),
  construction(
    d(2016, 12, 9),
    'M11',
    'Gayrettepe – İstanbul Havalimanı',
    {
      label: 'Anadolu Ajansı',
      url: 'https://www.aa.com.tr/tr/gundem/istanbulun-3-yeni-metro-hattina-kavusmasi-icin-geri-sayim/2643928',
    },
    { builder: 'UAB' }
  ),
  construction(d(2017, 4, 15), 'M3', 'Başakşehir – Kayaşehir', DOGRULA, {
    dateText: 'Nisan 2017',
    note: 'Yapımı sonradan UAB devraldı',
  }),
  construction(d(2017, 4, 28), 'M5', 'Çekmeköy – Sultanbeyli', DOGRULA),
  construction(d(2017, 4, 28), 'M12', 'Göztepe – Ümraniye', DOGRULA, { futureLineId: 'const-m12-goztepe-umraniye' }),
  construction(d(2017, 4, 28), 'M13', 'Yenidoğan – Emek', ARSIV, { futureLineId: 'const-m13-yenidogan-emek' }),
  construction(d(2017, 4, 28), 'M1B', 'Kirazlı – Halkalı', ARSIV, { futureLineId: 'const-m1b-kirazli-halkali-universite' }),
  construction(d(2017, 4, 20), 'M10', 'Kaynarca – Pendik – Tuzla', ARSIV, { dateText: 'Nisan 2017', futureLineId: 'const-m10-pendik-fevzi-cakmak' }),
  construction(d(2017, 6, 21), 'F4', 'Hisarüstü – Aşiyan', ARSIV),
  construction(d(2017, 9, 5), 'M7', 'Mahmutbey – Esenyurt', ARSIV, {
    note: 'Yer teslimi; yapım işleri Ağustos 2021’de başladı',
    futureLineId: 'const-m7-mahmutbey-hastane',
  }),
  construction(
    d(2018, 3, 15),
    'M11',
    'İstanbul Havalimanı – Halkalı',
    { label: 'Şantiye Dergisi', url: 'https://www.santiye.com.tr/i-stanbul-yeni-havalimani-halkali-metro-hatti-3997.html' },
    { dateText: 'Mart 2018', builder: 'UAB' }
  ),
  construction(
    d(2021, 10, 15),
    'T6',
    'Sirkeci – Kazlıçeşme',
    {
      label: 'Vikipedi',
      url: 'https://tr.wikipedia.org/wiki/Sirkeci-Kazl%C4%B1%C3%A7e%C5%9Fme_Rayl%C4%B1_Sistemi',
    },
    { builder: 'UAB' }
  ),
  construction(
    d(2021, 6, 30),
    'M14',
    'Altunizade – Bosna Bulvarı',
    { label: 'Uygulamadaki hat kronolojisi', url: '' },
    { dateText: '2021 sonrası', builder: 'UAB', note: 'İhale Mayıs 2021; kesin başlangıç günü bulunamadı', futureLineId: 'const-m14-altunizade-bosna-bulvari' }
  ),
  construction(d(2024, 8, 22), 'T7', 'Feshane – Bayrampaşa', ARSIV, { futureLineId: 'const-t7-feshane-bayrampasa' }),

  // ---- Duran inşaatı yeniden başlayanlar ----
  restart(d(2018, 3, 15), 'Mart 2018', 'M5', 'Çekmeköy – Sultanbeyli', {
    label: 'bianet (İBB açıklaması)',
    url: 'https://bianet.org/haber/imamoglu-iett-hatlari-ekspres-olacak-216319',
  }),
  restart(d(2019, 9, 20), '20 Eylül 2019', 'M12', 'Göztepe – Ümraniye', DOGRULA, 'const-m12-goztepe-umraniye'),
  restart(d(2019, 12, 1), 'Aralık 2019', 'M5', 'Çekmeköy – Sultanbeyli', ARSIV),
  restart(d(2020, 6, 1), '2020', 'M10', 'Pendik – Fevzi Çakmak', ARSIV, 'const-m10-pendik-fevzi-cakmak'),
  restart(d(2021, 2, 15), 'Şubat 2021', 'M1B', 'Kirazlı – Halkalı', ARSIV, 'const-m1b-kirazli-halkali-universite'),
  restart(d(2021, 8, 15), 'Ağustos 2021', 'M7', 'Mahmutbey – Hastane', ARSIV, 'const-m7-mahmutbey-hastane'),
  restart(d(2024, 3, 10), '10 Mart 2024', 'M13', 'Yenidoğan – Emek', ARSIV, 'const-m13-yenidogan-emek'),

  // ---- Açılanlar ----
  opening(d(1989, 3, 11), 'M1', 'Emniyet – Kocatepe'),
  opening(d(1989, 9, 3), 'M1', 'Aksaray – Emniyet'),
  opening(d(1989, 12, 24), 'M1', 'Kocatepe – Esenler', { dateText: 'Aralık 1989' }),
  opening(d(1990, 12, 29), 'T2', 'Taksim – Tünel (nostaljik tramvay)', { source: IETT }),
  opening(d(1992, 6, 13), 'T1', 'Yusufpaşa – Beyazıt'),
  opening(d(1992, 7, 10), 'T1', 'Beyazıt – Sirkeci'),
  opening(d(1992, 12, 29), 'T1', 'Yusufpaşa – Topkapı'),
  opening(d(1994, 1, 31), 'M1', 'Kocatepe – Zeytinburnu'),
  opening(d(1994, 3, 7), 'M1', 'Zeytinburnu – Bakırköy-İncirli'),
  opening(d(1994, 3, 10), 'T1', 'Topkapı – Zeytinburnu'),
  opening(d(1995, 8, 25), 'M1', 'Bakırköy-İncirli – Yenibosna'),
  opening(d(1996, 4, 20), 'T1', 'Sirkeci – Eminönü'),
  opening(d(1999, 1, 15), 'M1', 'Bahçelievler istasyonu'),
  opening(d(2000, 9, 16), 'M2', 'Taksim – Levent'),
  opening(d(2000, 10, 31), 'M2', 'Levent – 4. Levent'),
  opening(d(2002, 12, 20), 'M1', 'Yenibosna – Atatürk Havalimanı'),
  opening(d(2003, 11, 1), 'T3', 'Kadıköy – Moda'),
  opening(d(2005, 1, 30), 'T1', 'Eminönü – Fındıklı'),
  opening(d(2006, 6, 29), 'F1', 'Taksim – Kabataş'),
  opening(d(2006, 6, 29), 'T1', 'Fındıklı – Kabataş'),
  opening(d(2006, 9, 14), 'T1', 'Zeytinburnu – Bağcılar', { note: 'Açıldığında kodu T2’ydi' }),
  opening(d(2007, 9, 17), 'T4', 'Şehitlik – Mescid-i Selam'),
  opening(d(2009, 1, 30), 'M2', 'Taksim – Şişhane'),
  opening(d(2009, 1, 30), 'M2', '4. Levent – Atatürk Oto Sanayi'),
  opening(d(2009, 3, 18), 'T4', 'Şehitlik – Topkapı'),
  opening(d(2010, 9, 2), 'M2', 'Atatürk Oto Sanayi – Darüşşafaka'),
  opening(d(2010, 11, 11), 'M2', 'Sanayi Mahallesi – Seyrantepe'),
  opening(d(2011, 7, 9), 'M2', 'Darüşşafaka – Hacıosman'),
  opening(d(2012, 8, 17), 'M4', 'Kadıköy – Kartal'),
  opening(d(2013, 6, 14), 'M1B', 'Otogar – Kirazlı'),
  opening(d(2013, 6, 14), 'M3', 'Kirazlı – Başakşehir / Olimpiyat'),
  opening(d(2013, 10, 29), 'B1', 'Marmaray: Kazlıçeşme – Ayrılık Çeşmesi', { builder: 'UAB', source: MARMARAY_WIKI }),
  opening(d(2013, 10, 29), 'M4', 'Ayrılık Çeşmesi istasyonu'),
  opening(d(2014, 2, 15), 'M2', 'Şişhane – Yenikapı'),
  opening(d(2014, 3, 16), 'M2', 'Vezneciler istasyonu'),
  opening(d(2014, 11, 9), 'M1', 'Aksaray – Yenikapı'),
  opening(d(2015, 4, 19), 'M6', 'Levent – Hisarüstü', { builder: 'UAB' }),
  opening(d(2016, 10, 10), 'M4', 'Kartal – Tavşantepe'),
  opening(d(2017, 10, 29), 'F3', 'Seyrantepe – Vadistanbul', {
    source: { label: 'Uygulamadaki hat kronolojisi', url: '' },
  }),
  opening(d(2017, 12, 15), 'M5', 'Üsküdar – Yamanevler'),
  opening(d(2018, 10, 21), 'M5', 'Yamanevler – Çekmeköy'),
  opening(d(2019, 3, 12), 'B1', 'Marmaray: Halkalı – Gebze', { builder: 'UAB', source: MARMARAY_WIKI }),
  opening(d(2020, 10, 28), 'M7', 'Mecidiyeköy – Mahmutbey'),
  opening(d(2021, 1, 1), 'T5', 'Cibali – Alibeyköy Cep Otogarı'),
  opening(d(2021, 5, 29), 'M9', 'Bahariye – Olimpiyat'),
  opening(d(2022, 10, 2), 'M4', 'Tavşantepe – Sabiha Gökçen Havalimanı', { builder: 'UAB' }),
  opening(d(2022, 10, 28), 'F4', 'Hisarüstü – Aşiyan'),
  opening(d(2023, 1, 2), 'M7', 'Mecidiyeköy – Yıldız'),
  opening(d(2023, 1, 6), 'M8', 'Bostancı – Parseller'),
  opening(d(2023, 1, 22), 'M11', 'Kâğıthane – Kargo Terminali', { builder: 'UAB', source: M11_WIKI }),
  opening(d(2023, 4, 8), 'M3', 'Başakşehir – Kayaşehir', { builder: 'UAB' }),
  opening(d(2023, 8, 30), 'T5', 'Cibali – Eminönü'),
  opening(d(2024, 1, 29), 'M11', 'Gayrettepe – Kâğıthane', { builder: 'UAB', source: M11_WIKI }),
  opening(d(2024, 2, 26), 'T6', 'Sirkeci – Kazlıçeşme', { builder: 'UAB', source: UAB_T6 }),
  opening(d(2024, 3, 10), 'M3', 'Kirazlı – Bakırköy Sahil', { builder: 'UAB' }),
  opening(d(2024, 3, 16), 'M5', 'Çekmeköy – Samandıra Merkez'),
  opening(d(2024, 3, 18), 'M9', 'Ataköy – Bahariye'),
  opening(d(2024, 3, 19), 'M11', 'Kargo Terminali – Arnavutköy Hastane', { builder: 'UAB', source: M11_WIKI }),
  opening(d(2024, 8, 30), 'M9', 'Mimar Sinan istasyonu'),
  opening(d(2025, 10, 8), 'M3', 'Yıldıztepe istasyonu', { builder: 'UAB' }),
  opening(d(2026, 5, 22), 'M5', 'Samandıra Merkez – Sultanbeyli', {
    source: { label: 'Uygulamadaki hat kronolojisi', url: '' },
  }),
  opening(d(2026, 6, 20), 'M11', 'Arnavutköy Hastane – Halkalı', {
    dateText: 'Haziran 2026',
    builder: 'UAB',
    source: M11_WIKI,
  }),
];

/** İnşaat başlangıcı için doğrulanabilir tarih bulunamayan kesimler (kartta not olarak yazılır) */
export const SECTIONS_WITHOUT_START_DATE =
  'T2 nostaljik tramvay, T3 Kadıköy – Moda, M1’in Esenler sonrası uzatmaları, Aksaray – Yenikapı ve F3';

export function getMayorLineEvents(mayorId: string): Record<MayorLineEventKind, MayorLineEvent[]> {
  const result: Record<MayorLineEventKind, MayorLineEvent[]> = { construction: [], restart: [], opening: [] };
  const term = ISTANBUL_MAYORS.find((m) => m.id === mayorId);
  if (!term) return result;
  const start = mayorDayToIndex(term.start);
  const end = term.end ? mayorDayToIndex(term.end) : Infinity;
  MAYOR_LINE_EVENTS.forEach((e) => {
    const at = mayorDayToIndex(e.date);
    if (at >= start && at < end) result[e.kind].push(e);
  });
  (Object.keys(result) as MayorLineEventKind[]).forEach((k) =>
    result[k].sort((a, b) => mayorDayToIndex(a.date) - mayorDayToIndex(b.date))
  );
  return result;
}
