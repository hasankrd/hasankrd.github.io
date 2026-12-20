import { getLayerLengthKm } from '../utils/lineStats';
import { INITIAL_SAMPLE_LAYERS } from './sampleLayers';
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
  /** Kesimin uzunluğu; yalnızca istasyon açılışıysa null */
  km: number | null;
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

// Uzunluk: haritadaki kesimlerin (sampleLayers, "rail-" öneki olmadan) geometrisinden ölçülür, böylece alttaki
// ağ uzunluğu göstergesiyle tutarlıdır. Haritada ayrı kesimi olmayanlarda sayı (km) elle yazılır:
//  - M1 Kocatepe – Esenler / Otogar – Zeytinburnu: aynı geometri Otogar'dan bölünerek
//  - M9 Bahariye: yalnızca yeni yapılan kesim (İkitelli – Olimpiyat 2013'te M3 ile açılmıştı)
//  - Süren inşaatlar: hattın detay panelindeki uzunluk
//  - M1B Kirazlı – Halkalı ve M10 Kaynarca – Tuzla: Kamu Yatırım Programı'ndaki ilk kapsam
// null: yalnızca istasyon açılışı, hat uzamadı
type EventLength = string[] | number | null;
const layerKm = new Map(INITIAL_SAMPLE_LAYERS.map((l) => [l.id, getLayerLengthKm(l)]));
const toKm = (length: EventLength): number | null =>
  Array.isArray(length) ? length.reduce((sum, id) => sum + (layerKm.get(`rail-${id}`) ?? NaN), 0) : length;

const d = (year: number, month: number, day: number): MayorDay => ({ year, month, day });

const opening = (
  length: EventLength,
  date: MayorDay,
  code: string,
  section: string,
  extra: Partial<MayorLineEvent> = {}
): MayorLineEvent => ({ kind: 'opening', km: toKm(length), date, code, section, source: METRO_ISTANBUL, ...extra });

const construction = (
  length: EventLength,
  date: MayorDay,
  code: string,
  section: string,
  source: MayorSource,
  extra: Partial<MayorLineEvent> = {}
): MayorLineEvent => ({ kind: 'construction', km: toKm(length), date, code, section, source, ...extra });

const restart = (
  length: EventLength,
  date: MayorDay,
  dateText: string,
  code: string,
  section: string,
  source: MayorSource,
  futureLineId?: string
): MayorLineEvent => ({ kind: 'restart', km: toKm(length), date, dateText, code, section, source, futureLineId });

export const MAYOR_LINE_EVENTS: MayorLineEvent[] = [
  // ---- İnşaatı başlayanlar ----
  construction(8.4, d(1986, 6, 22), 'M1', 'Aksaray – Esenler (hattın ilk kesimi)', ARSIV),
  construction(['t1-yusufpasa-beyazit-1992-06', 't1-beyazit-sirkeci-1992-07', 't1-yusufpasa-topkapi-1992-12'], d(1991, 5, 9), 'T1', 'Hattın ilk kesimi (Sirkeci – Topkapı)', ARSIV),
  construction(['m2-taksim-levent-2000-09', 'm2-levent-4levent-2000-10'], d(1992, 8, 19), 'M2', 'Taksim – 4. Levent', M2_SAYFASI),
  construction(['m2-taksim-sishane-2009-01', 'm2-sishane-yenikapi-2014-02'], d(1998, 10, 22), 'M2', 'Taksim – Yenikapı', IBB_TAKSIM_YENIKAPI),
  construction(['t4-sehitlik-mescid-2007-09'], d(2002, 8, 15), 'T4', 'Edirnekapı – Sultançiftliği', IETT, { dateText: '2002' }),
  construction(['t2-zeytinburnu-bagcilar-2006-09'], d(2003, 5, 12), 'T1', 'Zeytinburnu – Bağcılar', ARSIV),
  construction(['f1-taksim-kabatas-2006-06'], d(2003, 8, 1), 'F1', 'Taksim – Kabataş', IETT),
  construction(['t1-eminonu-findikli-2005-01', 't1-findikli-kabatas-2006-06'], d(2003, 8, 1), 'T1', 'Eminönü – Kabataş', IETT),
  construction(['marmaray-kazlicesme-ayrilik-cesmesi-2013-10', 'marmaray-halkali-kazlicesme-2019-03', 'marmaray-ayrilik-cesmesi-gebze-2019-03'], d(2004, 5, 9), 'B1', 'Marmaray', IETT, { builder: 'UAB' }),
  construction(['m2-levent4-ataturk-oto-2009-01', 'm2-oto-darussafaka-2010-09', 'm2-sanayi-seyrantepe-2010-11', 'm2-darussafaka-haciosman-2011-07'], d(2004, 10, 18), 'M2', '4. Levent – Hacıosman (Seyrantepe dahil)', ARSIV),
  construction(['m4-kadikoy-kartal-2012-08'], d(2005, 1, 29), 'M4', 'Kadıköy – Kartal', ARSIV),
  construction(['m1b-otogar-esenler-2012-02', 'm1b-esenler-kirazli-2013-06'], d(2005, 5, 30), 'M1B', 'Otogar – Bağcılar (Kirazlı)', IETT, { dateText: '2005' }),
  construction(['m3-kirazli-metrokent-2013-06', 'm3-ikitelli-olimpiyat-2013-06'], d(2005, 12, 1), 'M3', 'Bağcılar – Başakşehir', IETT, { dateText: '2005' }),
  construction(['t4-sehitlik-topkapi-2009-03'], d(2008, 1, 15), 'T4', 'Edirnekapı – Topkapı', IETT, { dateText: 'Ocak 2008' }),
  construction(['m5-uskudar-yamanevler-2017-12', 'm5-yamanevler-cekmekoy-2018-10'], d(2012, 3, 20), 'M5', 'Üsküdar – Çekmeköy', DOGRULA),
  construction(['m6-levent-hisarustu-2015-04'], d(2013, 1, 3), 'M6', 'Levent – Hisarüstü', ARSIV, { builder: 'UAB' }),
  construction(['m4-kartal-tavsantepe-2016-10'], d(2013, 6, 30), 'M4', 'Kartal – Tavşantepe', DOGRULA, { dateText: '2013' }),
  construction(['m7-mecidiyekoy-mahmutbey-2020-10'], d(2014, 2, 9), 'M7', 'Mecidiyeköy – Mahmutbey', DOGRULA),
  construction(['m3-kirazli-bakirkoy-sahil-2024-03'], d(2015, 3, 13), 'M3', 'Kirazlı – Bakırköy Sahil', ARSIV, { builder: 'UAB' }),
  construction(['m4-tavsantepe-saw-2022-10'], d(2015, 6, 30), 'M4', 'Tavşantepe – Sabiha Gökçen Havalimanı', DOGRULA, { dateText: '2015', builder: 'UAB' }),
  construction(5.3, d(2015, 5, 27), 'M7', 'Mecidiyeköy – Kabataş', DOGRULA, { futureLineId: 'const-m7-yildiz-kabatas' }),
  construction(12.6, d(2016, 2, 15), 'M9', 'Ataköy – İkitelli', DOGRULA),
  construction(['m8-bostanci-parseller-2023-01'], d(2016, 2, 26), 'M8', 'Bostancı – Dudullu – Parseller', DOGRULA),
  construction(['t5-cibali-alibeykoy-2021-01', 't5-cibali-eminonu-2023-08'], d(2016, 11, 9), 'T5', 'Eminönü – Alibeyköy', DOGRULA),
  construction(
    ['m11-kagithane-kargo-terminali-2023-01', 'm11-gayrettepe-kagithane-2024-01'],
    d(2016, 12, 9),
    'M11',
    'Gayrettepe – İstanbul Havalimanı',
    {
      label: 'Anadolu Ajansı',
      url: 'https://www.aa.com.tr/tr/gundem/istanbulun-3-yeni-metro-hattina-kavusmasi-icin-geri-sayim/2643928',
    },
    { builder: 'UAB' }
  ),
  construction(['m3-metrokent-kayasehir-2023-04'], d(2017, 4, 15), 'M3', 'Başakşehir – Kayaşehir', DOGRULA, {
    dateText: 'Nisan 2017',
    note: 'Yapımı sonradan UAB devraldı',
  }),
  construction(['m5-cekmekoy-samandira-2024-03', 'm5-samandira-sultanbeyli-2026-05'], d(2017, 4, 28), 'M5', 'Çekmeköy – Sultanbeyli', DOGRULA),
  construction(['m12-goztepe-umraniye-2026-12'], d(2017, 4, 28), 'M12', 'Göztepe – Ümraniye', DOGRULA),
  construction(6.3, d(2017, 4, 28), 'M13', 'Yenidoğan – Emek', ARSIV, { futureLineId: 'const-m13-yenidogan-emek' }),
  construction(9.7, d(2017, 4, 28), 'M1B', 'Kirazlı – Halkalı', ARSIV, { futureLineId: 'const-m1b-kirazli-halkali-universite' }),
  construction(11.9, d(2017, 4, 20), 'M10', 'Kaynarca – Pendik – Tuzla', ARSIV, { dateText: 'Nisan 2017', futureLineId: 'const-m10-pendik-fevzi-cakmak' }),
  construction(['f4-bogazici-asiyan-2022-10'], d(2017, 6, 21), 'F4', 'Hisarüstü – Aşiyan', ARSIV),
  construction(18.7, d(2017, 9, 5), 'M7', 'Mahmutbey – Esenyurt', ARSIV, {
    note: 'Yer teslimi; yapım işleri Ağustos 2021’de başladı',
    futureLineId: 'const-m7-mahmutbey-hastane',
  }),
  construction(
    ['m11-kargo-arnavutkoy-2024-03', 'm11-arnavutkoy-halkali-2026-06'],
    d(2018, 3, 15),
    'M11',
    'İstanbul Havalimanı – Halkalı',
    { label: 'Şantiye Dergisi', url: 'https://www.santiye.com.tr/i-stanbul-yeni-havalimani-halkali-metro-hatti-3997.html' },
    { dateText: 'Mart 2018', builder: 'UAB' }
  ),
  construction(
    ['t6-sirkeci-kazlicesme-2024-02'],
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
    4.5,
    d(2021, 6, 30),
    'M14',
    'Altunizade – Bosna Bulvarı',
    { label: 'Uygulamadaki hat kronolojisi', url: '' },
    { dateText: '2021 sonrası', builder: 'UAB', note: 'İhale Mayıs 2021; kesin başlangıç günü bulunamadı', futureLineId: 'const-m14-altunizade-bosna-bulvari' }
  ),
  construction(3.1, d(2024, 8, 22), 'T7', 'Feshane – Bayrampaşa', ARSIV, { futureLineId: 'const-t7-feshane-bayrampasa' }),

  // ---- Duran inşaatı yeniden başlayanlar ----
  restart(['m5-cekmekoy-samandira-2024-03', 'm5-samandira-sultanbeyli-2026-05'], d(2018, 3, 15), 'Mart 2018', 'M5', 'Çekmeköy – Sultanbeyli', {
    label: 'bianet (İBB açıklaması)',
    url: 'https://bianet.org/haber/imamoglu-iett-hatlari-ekspres-olacak-216319',
  }),
  restart(['m12-goztepe-umraniye-2026-12'], d(2019, 9, 20), '20 Eylül 2019', 'M12', 'Göztepe – Ümraniye', DOGRULA),
  restart(['m5-cekmekoy-samandira-2024-03', 'm5-samandira-sultanbeyli-2026-05'], d(2019, 12, 1), 'Aralık 2019', 'M5', 'Çekmeköy – Sultanbeyli', ARSIV),
  restart(4.1, d(2020, 6, 1), '2020', 'M10', 'Pendik – Fevzi Çakmak', ARSIV, 'const-m10-pendik-fevzi-cakmak'),
  restart(6.2, d(2021, 2, 15), 'Şubat 2021', 'M1B', 'Kirazlı – Halkalı', ARSIV, 'const-m1b-kirazli-halkali-universite'),
  restart(7.2, d(2021, 8, 15), 'Ağustos 2021', 'M7', 'Mahmutbey – Hastane', ARSIV, 'const-m7-mahmutbey-hastane'),
  restart(6.3, d(2024, 3, 10), '10 Mart 2024', 'M13', 'Yenidoğan – Emek', ARSIV, 'const-m13-yenidogan-emek'),

  // ---- Açılanlar ----
  opening(['m1-emniyet-kocatepe-1989-03'], d(1989, 3, 11), 'M1', 'Emniyet – Kocatepe'),
  opening(['m1-aksaray-extension-1989-09'], d(1989, 9, 3), 'M1', 'Aksaray – Emniyet'),
  opening(1.92, d(1989, 12, 24), 'M1', 'Kocatepe – Esenler', { dateText: 'Aralık 1989' }),
  opening(['t2-taksim-tunel-1990-12'], d(1990, 12, 29), 'T2', 'Taksim – Tünel (nostaljik tramvay)', { source: IETT }),
  opening(['t1-yusufpasa-beyazit-1992-06'], d(1992, 6, 13), 'T1', 'Yusufpaşa – Beyazıt'),
  opening(['t1-beyazit-sirkeci-1992-07'], d(1992, 7, 10), 'T1', 'Beyazıt – Sirkeci'),
  opening(['t1-yusufpasa-topkapi-1992-12'], d(1992, 12, 29), 'T1', 'Yusufpaşa – Topkapı'),
  opening(4.74, d(1994, 1, 31), 'M1', 'Otogar – Zeytinburnu'),
  opening(['m1-zeytinburnu-incirli-1994-03'], d(1994, 3, 7), 'M1', 'Zeytinburnu – Bakırköy-İncirli'),
  opening(['t1-topkapi-zeytinburnu-1994-03'], d(1994, 3, 10), 'T1', 'Topkapı – Zeytinburnu'),
  opening(['m1-incirli-yenibosna-1995-08'], d(1995, 8, 25), 'M1', 'Bakırköy-İncirli – Yenibosna'),
  opening(['t1-sirkeci-eminonu-1996-04'], d(1996, 4, 20), 'T1', 'Sirkeci – Eminönü'),
  opening(null, d(1999, 1, 15), 'M1', 'Bahçelievler istasyonu'),
  opening(['m2-taksim-levent-2000-09'], d(2000, 9, 16), 'M2', 'Taksim – Levent'),
  opening(['m2-levent-4levent-2000-10'], d(2000, 10, 31), 'M2', 'Levent – 4. Levent'),
  opening(['m1-yenibosna-havalimani-2002-12'], d(2002, 12, 20), 'M1', 'Yenibosna – Atatürk Havalimanı'),
  opening(['t3-kadikoy-moda-2003-11'], d(2003, 11, 1), 'T3', 'Kadıköy – Moda'),
  opening(['t1-eminonu-findikli-2005-01'], d(2005, 1, 30), 'T1', 'Eminönü – Fındıklı'),
  opening(['f1-taksim-kabatas-2006-06'], d(2006, 6, 29), 'F1', 'Taksim – Kabataş'),
  opening(['t1-findikli-kabatas-2006-06'], d(2006, 6, 29), 'T1', 'Fındıklı – Kabataş'),
  opening(['t2-zeytinburnu-bagcilar-2006-09'], d(2006, 9, 14), 'T1', 'Zeytinburnu – Bağcılar', { note: 'Açıldığında kodu T2’ydi' }),
  opening(['t4-sehitlik-mescid-2007-09'], d(2007, 9, 17), 'T4', 'Şehitlik – Mescid-i Selam'),
  opening(['m2-taksim-sishane-2009-01'], d(2009, 1, 30), 'M2', 'Taksim – Şişhane'),
  opening(['m2-levent4-ataturk-oto-2009-01'], d(2009, 1, 30), 'M2', '4. Levent – Atatürk Oto Sanayi'),
  opening(['t4-sehitlik-topkapi-2009-03'], d(2009, 3, 18), 'T4', 'Şehitlik – Topkapı'),
  opening(['m2-oto-darussafaka-2010-09'], d(2010, 9, 2), 'M2', 'Atatürk Oto Sanayi – Darüşşafaka'),
  opening(['m2-sanayi-seyrantepe-2010-11'], d(2010, 11, 11), 'M2', 'Sanayi Mahallesi – Seyrantepe'),
  opening(['m2-darussafaka-haciosman-2011-07'], d(2011, 7, 9), 'M2', 'Darüşşafaka – Hacıosman'),
  opening(['m4-kadikoy-kartal-2012-08'], d(2012, 8, 17), 'M4', 'Kadıköy – Kartal'),
  opening(['m1b-esenler-kirazli-2013-06'], d(2013, 6, 14), 'M1B', 'Esenler – Kirazlı'),
  opening(['m3-kirazli-metrokent-2013-06', 'm3-ikitelli-olimpiyat-2013-06'], d(2013, 6, 14), 'M3', 'Kirazlı – Başakşehir / Olimpiyat'),
  opening(['marmaray-kazlicesme-ayrilik-cesmesi-2013-10'], d(2013, 10, 29), 'B1', 'Marmaray: Kazlıçeşme – Ayrılık Çeşmesi', { builder: 'UAB', source: MARMARAY_WIKI }),
  opening(null, d(2013, 10, 29), 'M4', 'Ayrılık Çeşmesi istasyonu'),
  opening(['m2-sishane-yenikapi-2014-02'], d(2014, 2, 15), 'M2', 'Şişhane – Yenikapı'),
  opening(null, d(2014, 3, 16), 'M2', 'Vezneciler istasyonu'),
  opening(['m1-aksaray-yenikapi-2014-11'], d(2014, 11, 9), 'M1', 'Aksaray – Yenikapı'),
  opening(['m6-levent-hisarustu-2015-04'], d(2015, 4, 19), 'M6', 'Levent – Hisarüstü', { builder: 'UAB' }),
  opening(['m4-kartal-tavsantepe-2016-10'], d(2016, 10, 10), 'M4', 'Kartal – Tavşantepe'),
  opening(['f3-seyrantepe-vadistanbul-2017-10'], d(2017, 10, 29), 'F3', 'Seyrantepe – Vadistanbul', {
    source: { label: 'Uygulamadaki hat kronolojisi', url: '' },
  }),
  opening(['m5-uskudar-yamanevler-2017-12'], d(2017, 12, 15), 'M5', 'Üsküdar – Yamanevler'),
  opening(['m5-yamanevler-cekmekoy-2018-10'], d(2018, 10, 21), 'M5', 'Yamanevler – Çekmeköy'),
  opening(['marmaray-halkali-kazlicesme-2019-03', 'marmaray-ayrilik-cesmesi-gebze-2019-03'], d(2019, 3, 12), 'B1', 'Marmaray: Halkalı – Gebze', { builder: 'UAB', source: MARMARAY_WIKI }),
  opening(['m7-mecidiyekoy-mahmutbey-2020-10'], d(2020, 10, 28), 'M7', 'Mecidiyeköy – Mahmutbey'),
  opening(['t5-cibali-alibeykoy-2021-01'], d(2021, 1, 1), 'T5', 'Cibali – Alibeyköy Cep Otogarı'),
  opening(1.79, d(2021, 5, 29), 'M9', 'Bahariye – Olimpiyat'),
  opening(['m4-tavsantepe-saw-2022-10'], d(2022, 10, 2), 'M4', 'Tavşantepe – Sabiha Gökçen Havalimanı', { builder: 'UAB' }),
  opening(['f4-bogazici-asiyan-2022-10'], d(2022, 10, 28), 'F4', 'Hisarüstü – Aşiyan'),
  opening(['m7-fulya-yildiz-2023-01'], d(2023, 1, 2), 'M7', 'Mecidiyeköy – Yıldız'),
  opening(['m8-bostanci-parseller-2023-01'], d(2023, 1, 6), 'M8', 'Bostancı – Parseller'),
  opening(['m11-kagithane-kargo-terminali-2023-01'], d(2023, 1, 22), 'M11', 'Kâğıthane – Kargo Terminali', { builder: 'UAB', source: M11_WIKI }),
  opening(['m3-metrokent-kayasehir-2023-04'], d(2023, 4, 8), 'M3', 'Başakşehir – Kayaşehir', { builder: 'UAB' }),
  opening(['t5-cibali-eminonu-2023-08'], d(2023, 8, 30), 'T5', 'Cibali – Eminönü'),
  opening(['m11-gayrettepe-kagithane-2024-01'], d(2024, 1, 29), 'M11', 'Gayrettepe – Kâğıthane', { builder: 'UAB', source: M11_WIKI }),
  opening(['t6-sirkeci-kazlicesme-2024-02'], d(2024, 2, 26), 'T6', 'Sirkeci – Kazlıçeşme', { builder: 'UAB', source: UAB_T6 }),
  opening(['m3-kirazli-bakirkoy-sahil-2024-03'], d(2024, 3, 10), 'M3', 'Kirazlı – Bakırköy Sahil', { builder: 'UAB' }),
  opening(['m5-cekmekoy-samandira-2024-03'], d(2024, 3, 16), 'M5', 'Çekmeköy – Samandıra Merkez'),
  opening(['m9-bahariye-atakoy-2024-03'], d(2024, 3, 18), 'M9', 'Ataköy – Bahariye'),
  opening(['m11-kargo-arnavutkoy-2024-03'], d(2024, 3, 19), 'M11', 'Kargo Terminali – Arnavutköy Hastane', { builder: 'UAB', source: M11_WIKI }),
  opening(null, d(2024, 8, 30), 'M9', 'Mimar Sinan istasyonu'),
  opening(null, d(2025, 10, 8), 'M3', 'Yıldıztepe istasyonu', { builder: 'UAB' }),
  opening(['m5-samandira-sultanbeyli-2026-05'], d(2026, 5, 22), 'M5', 'Samandıra Merkez – Sultanbeyli', {
    source: { label: 'Uygulamadaki hat kronolojisi', url: '' },
  }),
  opening(['m11-arnavutkoy-halkali-2026-06'], d(2026, 6, 20), 'M11', 'Arnavutköy Hastane – Halkalı', {
    dateText: 'Haziran 2026',
    builder: 'UAB',
    source: M11_WIKI,
  }),
  opening(['m12-goztepe-umraniye-2026-12'], d(2026, 12, 19), 'M12', 'Göztepe – Ümraniye', {
    note: 'Atakent ve SBÜ Hastanesi istasyonları henüz açılmadı',
    source: { label: 'Haberler.com', url: 'https://www.haberler.com/haber/m12-metro-duraklari-ve-guzergahi-m12-metro-hatti-20541746-haberi/' },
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
