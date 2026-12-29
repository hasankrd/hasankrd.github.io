import React from 'react';
import { YEARLY_TOTALS } from '../data/iettFleetData';
import { rowVehicle } from '../data/vehicleLookup';
import { NOTE_YEARS, fleetRowsOf } from './IettYearNotes';

// Uzun dönem grafikleri: 2016 ve öncesi iett.md tablolarından, sonrası faaliyet raporu toplamlarından.
const BLUE = '#338ced';
const fmt = (n: number) => n.toLocaleString('tr-TR');
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

const brandName = (b: string) =>
  /^mercedes/i.test(b) ? 'Mercedes' : /^man$/i.test(b) ? 'MAN' : /(daf|mjt)/i.test(b) ? 'DAF' : /^apts$/i.test(b) ? 'APTS' : b === 'Scania Vabis' ? 'Scania' : b;

type Row = ReturnType<typeof fleetRowsOf>[number] & { vehicle?: string };
export interface Year { total: number | null; rows: Row[]; source: string }

const DATA: Map<number, Year> = new Map();
let last: Year = { total: null, rows: [], source: '' };
for (const year of NOTE_YEARS) {
  const rows = fleetRowsOf(year);
  const official = YEARLY_TOTALS.find((y) => y.year === year);
  if (rows.length) {
    last = {
      total: official?.total ?? sum(rows.map((r) => r.count)), rows,
      source: year <= 1997 ? 'iett-no.xlsx kapı numarası listesi' : year === 1998 ? '“Toplu Taşımda Kullanılan Araçlar” tablosu' : year <= 2006 ? 'İETT web arşivi' : 'İETT faaliyet raporları',
    };
    DATA.set(year, last);
  } else if (year <= 1997) DATA.set(year, last); // değişiklik olmayan yıl
  else DATA.set(year, { total: official?.total ?? null, rows: [], source: official?.source ?? '' });
}

type Latest = { brand: string; counts: number[] }[];

const brandCount = (year: number, brand: string) => {
  const rows = DATA.get(year)?.rows ?? [];
  return rows.length ? sum(rows.filter((r) => brandName(r.brand) === brand).map((r) => r.count)) : null;
};

/** Marka serileri; 2017 ve sonrası `latest` içinden gelir */
const brandSeries = (latest: Latest, latestYears: number[]) => {
  const names = [...new Set([...[...DATA.values()].flatMap((y) => y.rows.map((r) => r.brand)), ...latest.map((b) => b.brand)].map(brandName))];
  return names
    .map((brand) => {
      const counts = NOTE_YEARS.map((y) => {
        const k = latestYears.indexOf(y);
        return k < 0 ? brandCount(y, brand) : sum(latest.filter((b) => brandName(b.brand) === brand).map((b) => b.counts[k]));
      });
      return { brand, counts, peak: Math.max(0, ...counts.map((n) => n ?? 0)) };
    })
    .filter((s) => s.peak >= 25)
    .sort((a, b) => b.peak - a.peak);
};
const MAX_TOTAL = Math.max(...[...DATA.values()].map((y) => y.total ?? 0));

const Card: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
  <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3.5 sm:p-5 min-w-0">
    <h2 className="text-sm font-bold text-white">{title}</h2>
    {hint && <p className="mt-0.5 text-[11px] text-neutral-400">{hint}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

/** Yıl başına bir sütun. Verisi olmayan yıl boş kalır */
const Columns: React.FC<{ values: (number | null)[]; max: number; year: number; onPick: (y: number) => void; label: string; className: string }> = ({ values, max, year, onPick, label, className }) => (
  <div className={`relative mt-4 flex items-end gap-px border-b border-neutral-800 ${className}`}>
    <span aria-hidden className="absolute bottom-full mb-0.5 -translate-x-1/2 rounded bg-white px-1 text-[9.5px] font-mono font-bold leading-[13px] text-neutral-900 pointer-events-none"
      style={{ left: `clamp(16px, ${((year - NOTE_YEARS[0] + 0.5) / NOTE_YEARS.length) * 100}%, calc(100% - 16px))` }}>{year}</span>
    {NOTE_YEARS.map((y, k) => (
      <button key={y} type="button" tabIndex={-1} onClick={() => onPick(y)} title={`${label} ${y}: ${values[k] === null ? 'veri yok' : fmt(values[k] as number)}`}
        aria-label={`${label} ${y}: ${values[k] === null ? 'veri yok' : values[k]}`}
        className="relative flex-1 min-w-0 h-full flex items-end cursor-pointer hover:bg-neutral-800">
        {y === year && <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/70" />}
        <span className="relative block w-full rounded-t-[2px]"
          style={{ height: values[k] ? `${Math.max(2, ((values[k] as number) / max) * 100)}%` : 0, background: y === year ? '#ffffff' : BLUE }} />
      </button>
    ))}
  </div>
);
const Axis = () => (
  <div className="flex justify-between text-[10px] font-mono text-neutral-500">
    {[NOTE_YEARS[0], 1950, 1975, 2000, NOTE_YEARS[NOTE_YEARS.length - 1]].map((y) => <span key={y}>{y}</span>)}
  </div>
);

export const LongRangeCharts: React.FC<{ year: number; onPick: (y: number) => void; latest: Record<number, number>; latestBrands: Latest }> = ({ year, onPick, latest, latestBrands }) => {
  const series = brandSeries(latestBrands, Object.keys(latest).map(Number));
  const maxBrand = Math.max(...series.map((s) => s.peak));
  const totals = NOTE_YEARS.map((y) => latest[y] ?? DATA.get(y)?.total ?? null);
  const at = year - NOTE_YEARS[0];
  return (
    <>
      <Card title={`Filo büyüklüğü · ${NOTE_YEARS[0]}–${NOTE_YEARS[NOTE_YEARS.length - 1]}`}
        hint={`${year}: ${totals[at] === null ? 'veri yok' : `${fmt(totals[at] as number)} araç`}. Bir sütuna dokununca o yıl seçilir.`}>
        <Columns values={totals} max={Math.max(MAX_TOTAL, ...Object.values(latest))} year={year} onPick={onPick} label="Toplam" className="h-44" />
        <Axis />
        <p className="mt-2 text-[10.5px] text-neutral-500">
          1927–1997: iett-no.xlsx kapı numarası listesi. 1998: “Toplu Taşımda Kullanılan Araçlar” tablosu. 1999–2002: veri yok. 2003–2006: İETT web arşivi. 2007–2016: faaliyet raporu toplamları. 2017 sonrası: faaliyet raporları; 2026 geçici.
        </p>
      </Card>
      <Card title={`Marka değişimi · ${NOTE_YEARS[0]}–${NOTE_YEARS[NOTE_YEARS.length - 1]}`} hint="Her kutuda aynı ölçek; en çok 25 araca ulaşmış markalar.">
        <div className="grid sm:grid-cols-2 gap-2">
          {series.map((s) => (
            <div key={s.brand} className="rounded-lg border border-neutral-800 p-2">
              <div className="flex justify-between gap-1 text-[10.5px]">
                <span className="truncate text-neutral-300">{s.brand}</span>
                <span className="font-mono text-white">{s.counts[at] === null ? '—' : fmt(s.counts[at] as number)}</span>
              </div>
              <Columns values={s.counts} max={maxBrand} year={year} onPick={onPick} label={s.brand} className="h-12" />
            </div>
          ))}
        </div>
        <Axis />
        <p className="mt-2 text-[10.5px] text-neutral-500">Boş yıllar: 1999–2002, 2007, 2009–2010 ve 2013–2014 için marka dökümü yok.</p>
      </Card>
    </>
  );
};

/** Seçili yılın toplamı */
export const YearTotal: React.FC<{ year: number; data?: Year }> = ({ year, data = DATA.get(year)! }) => {
  const listed = sum(data.rows.map((r) => r.count));
  return (
    <div className="rounded-2xl bg-neutral-900 border border-neutral-800 px-3.5 py-3">
      <div className="text-[11px] text-neutral-400">Toplam filo · {year}</div>
      <div className="mt-0.5 text-2xl font-bold text-white">{data.total === null ? '—' : fmt(data.total)}</div>
      <div className="text-[11px] text-neutral-500">
        {data.source ? `Kaynak: ${data.source}` : 'Bu yıl için veri yok.'}
        {data.rows.length > 0 && listed !== data.total && `. Model tablosunun toplamı ${fmt(listed)}.`}
      </div>
    </div>
  );
};

/** Seçili yılın marka ve model dökümü. 2016 ve öncesinde veri iett.md’den gelir */
export const HistoryYear: React.FC<{ year: number; data?: Year; onOpenVehicle: (v: string) => void }> = ({ year, data = DATA.get(year)!, onOpenVehicle }) => {
  const brands = [...new Set(data.rows.map((r) => brandName(r.brand)))]
    .map((brand) => ({ brand, count: sum(data.rows.filter((r) => brandName(r.brand) === brand).map((r) => r.count)) })).sort((a, b) => b.count - a.count);
  const models = [...data.rows].sort((a, b) => b.count - a.count);
  const listed = sum(data.rows.map((r) => r.count));
  return (
    <>
      {brands.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4 items-start">
          <Card title={`Markalar · ${year}`} hint="Araç sayısı ve filodaki payı">
            <ul className="space-y-2">
              {brands.map((b) => (
                <li key={b.brand} className="grid grid-cols-[96px_1fr_84px] items-center gap-2 text-[11.5px]">
                  <span className="truncate text-neutral-300">{b.brand}</span>
                  <span className="h-3"><span className="block h-full rounded-r" style={{ width: `${(b.count / brands[0].count) * 100}%`, background: BLUE }} /></span>
                  <span className="text-right font-mono text-neutral-200">
                    {fmt(b.count)} <span className="text-neutral-500">%{((b.count / listed) * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={`Modeller · ${year}`} hint="Ayrıntı için modele dokun.">
            <ul className="space-y-2">
              {models.map((m, i) => {
                const vehicle = m.vehicle ?? rowVehicle(m.brand, m.model, m.emission);
                const name = `${m.brand} ${m.model === '--' ? '' : m.model} ${m.emission}`.trim();
                return (
                  <li key={i} className="text-[11.5px]">
                    <div className="flex justify-between gap-2">
                      {vehicle
                        ? <button type="button" aria-haspopup="dialog" onClick={() => onOpenVehicle(vehicle)} className="text-left text-neutral-200 underline decoration-neutral-600 underline-offset-2 cursor-pointer">{name}</button>
                        : <span className="text-neutral-200">{name}</span>}
                      <span className="font-mono">{fmt(m.count)}</span>
                    </div>
                    <span className="block h-1.5 rounded-r" style={{ width: `${(m.count / models[0].count) * 100}%`, background: BLUE }} />
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      )}
    </>
  );
};
