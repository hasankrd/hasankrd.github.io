// Teslimat partilerinin tahmini son tarihi. Süre normalde işe başlamadan sayılır; o tarih çoğu kayıtta
// olmadığı için sözleşme tarihi, o da yoksa işin bitiş tarihi esas alınır.
import { TENDERS } from './iettTenders';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DAY = 86_400_000;
const show = (t: number) => new Date(t).toLocaleDateString('tr-TR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });

/** “13 Ağustos 2026” → zaman damgası; gün yazmıyorsa null */
const long = (s = '') => {
  const m = /^(\d{1,2}) (\S+) (\d{4})/.exec(s);
  return m && MONTHS.includes(m[2]) ? Date.UTC(+m[3], MONTHS.indexOf(m[2]), +m[1]) : null;
};

export interface DeliveryDates { of: (day: number) => string; basis: string }

export const deliveryDates = (ikn: string | undefined, days: number[], details: string[] = []): DeliveryDates | null => {
  const schedule = TENDERS.find((t) => t.ikn === ikn)?.schedule ?? [];
  const get = (label: string) => long(schedule.find(([k]) => k === label)?.[1]);
  const written = /Sözleşme [Tt]arihi\s*:\s*(\d{2})\.(\d{2})\.(\d{4})/.exec(details.join(' '));
  const signed = get('Sözleşme') ?? (written ? Date.UTC(+written[3], +written[2] - 1, +written[1]) : null);
  if (signed !== null) return { of: (d) => show(signed + d * DAY), basis: `sözleşme tarihi ${show(signed)} + gün sayısı` };
  const end = get('İşin bitiş tarihi');
  if (end === null || !days.length) return null;
  const last = Math.max(...days);
  return { of: (d) => show(end - (last - d) * DAY), basis: `işin bitiş tarihi ${show(end)} üzerinden geriye sayıldı` };
};
