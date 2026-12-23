// Araç kataloğu: sitedeki tüm araç bilgisinin tek kaynağı (“veritabanı”).
// Anahtar, aracın sitede geçen adıdır. Adetler burada tutulmaz; filo tablolarından hesaplanır.
import { FLEET_MODELS, FLEET_SOURCES, FLEET_YEARS, HISTORIC_VEHICLES, NEW_ACQUISITIONS } from './iettFleetData';

/** Şablon: her aracın kartında bu başlıklar ve alanlar bu sırayla durur */
export const VEHICLE_TEMPLATE = [
  { title: 'Kimlik', fields: { brand: 'Marka', model: 'Model', origin: 'Menşei', usage: 'Kullanım', entry: 'Hizmete giriş' } },
  { title: 'Boyutlar', fields: { length: 'Uzunluk', width: 'Genişlik', height: 'Yükseklik', turning: 'Dönüş çapı', floor: 'Taban / giriş yüksekliği', door: 'Kapılar' } },
  { title: 'Yolcu kapasitesi', fields: { seated: 'Oturan', standing: 'Ayakta', total: 'Toplam' } },
  { title: 'Motor ve aktarma', fields: { fuel: 'Yakıt / tahrik', emission: 'Emisyon', engine: 'Motor', displacement: 'Hacim', power: 'Güç', torque: 'Tork', gearbox: 'Şanzıman' } },
  { title: 'Şasi ve gövde', fields: { body: 'Gövde', axles: 'Akslar', suspension: 'Süspansiyon', brakes: 'Fren', steering: 'Direksiyon' } },
  { title: 'Ağırlık ve depo', fields: { curb: 'Boş ağırlık', gross: 'Azami ağırlık', tank: 'Yakıt deposu / batarya', adblue: 'AdBlue deposu' } },
  { title: 'Donanım', fields: { safety: 'Güvenlik', comfort: 'Konfor', access: 'Erişilebilirlik', options: 'Opsiyonlar' } },
] as const;

type KeysOf<S> = S extends { fields: infer F } ? keyof F : never;
export type FieldKey = KeysOf<(typeof VEHICLE_TEMPLATE)[number]>;

/** Düz metin ilk kaynağa bağlıdır; [metin, n] ise sources[n] kaynağına */
export type FieldValue = string | [string, number];

export interface VehicleEntry {
  summary?: string;
  photo?: { url: string; credit: string };
  fields: Partial<Record<FieldKey, FieldValue>>;
  sources: { label: string; url?: string }[];
}

const KATALOG = {
  label: 'İETT sergi kataloğu (2012)',
  url: 'https://iett.istanbul/BBImages/Slider/Image/omnibusten-metrobuse---sergi-katalogu--2012.pdf',
};
const VIDEO = { label: 'İBB TV, hizmete alım töreni, 21 Aralık 2026', url: 'https://www.youtube.com/watch?v=-u7yNXq0p8g&t=1215s' };
const HASAN = { label: 'Hasan’ın bildirimi (törende marka ve model söylenmiyor)' };

const LF12 = { label: 'AKIA Ultra LF12 üretici kataloğu (Ulaşım A.Ş.)', url: 'https://www.ulasim-as.com/static/assets/pdf/lf12-tr.pdf' };

const scania = (model: string, summary: string): VehicleEntry => ({
  summary, fields: { brand: 'Scania Vabis', model, origin: 'İsveç' }, sources: [KATALOG],
});

export const VEHICLE_CATALOG: Record<string, VehicleEntry> = {
  'Scania Vabis (modifiye kamyon şasisi)': scania('Modifiye kamyon şasisi', 'Kamyon şasisinden otobüse dönüştürülmüş araç.'),
  'Scania Vabis B-41': scania('B-41', 'Burunsuz (motoru kabin içinde), direksiyonu sağda otobüs.'),
  'Scania Vabis Bulldog-41': scania('Bulldog-41', 'Burunsuz (motoru kabin içinde) otobüs.'),
  'Scania Vabis B-42': scania('B-42', 'B-41’e göre daha gelişmiş model.'),
  'Renault-Scémia TN-06': {
    summary: 'Fransız yapımı şehir içi otobüsü.',
    fields: { brand: 'Renault-Scémia', model: 'TN-06', origin: 'Fransa', total: ['28 kişi', 1] },
    sources: [KATALOG, { label: 'KargoHaber (2015)', url: 'https://www.kargohaber.com/nostaljik-otobusler-sefere-basladi-3020h.htm' }],
  },
  'AKIA Ultra LF12 · Euro VI': {
    summary: 'Alçak tabanlı solo şehir içi otobüsü. Katalog değerleridir; donanım siparişe göre değişebilir.',
    fields: {
      brand: 'AKIA', model: 'Ultra LF12',
      length: '12.000 mm', width: '2.540 mm', height: '3.100 mm', floor: '340 mm (bütün kapılarda giriş)',
      door: '3 kapı; çift kanatlı, içe açılır, havalı',
      seated: '26 (alternatif düzen: 33)', standing: '72 (alternatif düzen: 65)',
      total: ['98 + sürücü (2026 töreninde 100 kişi denildi: kaynak 2)', 0],
      emission: 'Euro 6', engine: 'Mercedes-Benz OM 936 LA', power: '220 kW',
      gearbox: 'Allison T3375RxFE otomatik (opsiyon: ZF EcoLife)',
      body: 'Kutu profil monokok gövde, alüminyum yan paneller',
      axles: 'Ön ZF rijit aks, arka ZF portal aks',
      suspension: 'ELC havalı; dengeleme ve kneeling. Önde 2 körük, 2 amortisör; arkada 4 körük, 4 amortisör; iki aksta 1’er denge çubuğu',
      brakes: 'Knorr-Bremse EBS (ABS, ASR); şanzımana entegre retarder',
      steering: 'Hema, Servocom',
      tank: '250 L', adblue: '25 L',
      safety: 'Acil frenleme desteği (PAEBS), ön yolcu algılama, kör nokta algılama, şerit takip uyarısı, durak freni, geri görüş göstergesi, motor odası yangın söndürme, 1 yangın tüpü, 2 tavan acil çıkışı. 2026 partisinde ayrıca (kaynak 2): 360 derece kamera, akıllı hız asistanı, yorgunluk ve dikkat uyarısı',
      comfort: 'Yolcu kabininde klima, LED aydınlatma, USB şarj, pnömatik sürücü koltuğu, izole sürücü kabini, analog kamera sistemi',
      access: '1 tekerlekli sandalye yeri, manuel engelli rampası, kneeling',
      options: 'ZF EcoLife, merkezi yağlama, konvektör ve ön ısıtıcı, IP kamera, radyo, LCD ekran, yolcu bilgi monitörü, yolcu sayma, dijital takograf, otomatik far, elektronik el freni (İETT araçlarında hangilerinin olduğu belli değil)',
    },
    sources: [LF12, VIDEO],
  },
  'AKIA Ultra LF25 · Euro VI': {
    summary: 'Metrobüs hattında kullanılan çift körüklü otobüs. 2026’da filoya 45 adet daha katıldı.',
    fields: { brand: ['AKIA', 1], model: ['Ultra LF25', 1], usage: 'Metrobüs', length: '25 m', total: '280 kişi (2026 partisi)' },
    sources: [VIDEO, HASAN],
  },
  'Mercedes Conecto G · Euro V': {
    summary: 'Üç akslı, körüklü, alçak tabanlı şehir içi otobüsü.',
    fields: {
      brand: 'Mercedes-Benz', model: 'Conecto G',
      length: '17,94 m', width: '2,55 m', height: '3,08 m (klima dahil)', turning: '22,82 m (dış)', floor: '370 mm', door: '1,25 m genişlik',
      seated: '41 (seçeneğe göre en çok 51)', standing: '107', total: '148 + sürücü',
      fuel: 'Dizel', emission: 'Euro V / EEV (SCR, BlueTec)', engine: 'Mercedes-Benz OM 457 LA', displacement: '11.967 cm³',
      power: '260 kW (354 HP)', torque: '1.600 Nm / 1.100 d/dk', gearbox: 'ZF Ecomat, 6 ileri otomatik',
      curb: '16.568 kg', gross: '29.000 kg', tank: '300 L', adblue: '46 L',
    },
    sources: [{ label: 'Mercedes-Benz, Conecto Euro V teknik verileri', url: 'https://www.mercedes-benz-bus.com/en_AM/models/conecto-5/facts/technical-data.html' }],
  },
};

export const fieldCount = (key: string) => Object.keys(VEHICLE_CATALOG[key]?.fields ?? {}).length;
export const TEMPLATE_SIZE = VEHICLE_TEMPLATE.reduce((n, s) => n + Object.keys(s.fields).length, 0);

export const acquisitionKey = (a: { label: string; tag?: string; key?: string }) => a.key ?? (a.tag ? `${a.label} metrobüs` : a.label);

export interface UsedVehicle { key: string; brand: string; current: boolean }

/** Sitede kullanılan bütün araçlar; kataloğa bilgi girilmemiş olanlar da listelenir */
export const usedVehicles = (): UsedVehicle[] => {
  const all = new Map<string, UsedVehicle>();
  const put = (v: UsedVehicle) => { const old = all.get(v.key); all.set(v.key, { ...v, current: v.current || !!old?.current }); };
  const last = FLEET_YEARS.length - 1;
  // “BMC (…tek satır)” bir model değil, 2019 raporundaki birleşik satır
  FLEET_MODELS.filter((x) => !x.model.startsWith('BMC (')).forEach((x) =>
    put({ key: `${x.brand} ${x.model} · ${x.fuel}`, brand: x.brand, current: x.counts[last] > 0 }));
  NEW_ACQUISITIONS.forEach((a) => put({ key: acquisitionKey(a), brand: a.label.split(' ')[0], current: true }));
  HISTORIC_VEHICLES.forEach((v) => put({ key: `${v.brand} ${v.model}`.trim(), brand: v.brand, current: false }));
  return [...all.values()].sort((a, b) => a.key.localeCompare(b.key, 'tr'));
};

/** Filo tablolarından o araca ait adet kayıtları */
export const fleetRecords = (key: string): { label: string; value: string; source: { label: string; url?: string } }[] => [
  ...FLEET_MODELS.filter((x) => `${x.brand} ${x.model} · ${x.fuel}` === key).flatMap((x) =>
    FLEET_YEARS.flatMap((year, i) => x.counts[i] > 0
      ? [{ label: String(year), value: `${x.counts[i].toLocaleString('tr-TR')} araç`, source: FLEET_SOURCES[i] }] : [])),
  ...NEW_ACQUISITIONS.filter((a) => acquisitionKey(a) === key)
    .map((a) => ({ label: `${a.year} alımı`, value: `+${a.count}`, source: a.source })),
  ...HISTORIC_VEHICLES.filter((v) => `${v.brand} ${v.model}`.trim() === key)
    .map((v) => ({ label: `${v.from.year}–${v.to.year}`, value: `${v.count} araç`, source: v.source })),
];
