import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bus } from 'lucide-react';
import {
  CAPACITY_CLASSES, CLASS_SOURCE, CapacityClass, FLEET_MODELS, FLEET_SOURCES, FLEET_SUMMARY, FLEET_YEARS,
} from '../data/iettFleetData';

// Koyu yüzey için renk körlüğü denetiminden geçen üç renk; sıra sabit
const CLASS_COLOR: Record<CapacityClass, string> = {
  Solo: '#338ced',
  Körüklü: '#e76624',
  'Adalar elektrikli': '#00a888',
};

const fmt = (n: number) => n.toLocaleString('tr-TR');
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

const totals = FLEET_YEARS.map((_, i) => sum(FLEET_MODELS.map((x) => x.counts[i])));
const byClass = FLEET_YEARS.map((_, i) =>
  Object.fromEntries(
    CAPACITY_CLASSES.map((c) => [c, sum(FLEET_MODELS.filter((x) => x.cls === c).map((x) => x.counts[i]))])
  ) as Record<CapacityClass, number>
);
const brands = [...new Set(FLEET_MODELS.map((x) => x.brand))].map((brand) => ({
  brand,
  counts: FLEET_YEARS.map((_, i) => sum(FLEET_MODELS.filter((x) => x.brand === brand).map((x) => x.counts[i]))),
}));
const MAX_TOTAL = Math.ceil(Math.max(...totals) / 1000) * 1000;
const MAX_BRAND = Math.max(...brands.flatMap((b) => b.counts));

const Card: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
  <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3.5 sm:p-5 min-w-0">
    <h2 className="text-sm font-bold text-white">{title}</h2>
    {hint && <p className="mt-0.5 text-[11px] text-neutral-400">{hint}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

const Stat: React.FC<{ label: string; value: number | null; prev?: number | null }> = ({ label, value, prev }) => {
  const diff = value !== null && prev !== null && prev !== undefined ? value - prev : null;
  return (
    <div className="rounded-2xl bg-neutral-900 border border-neutral-800 px-3.5 py-3">
      <div className="text-[11px] text-neutral-400">{label}</div>
      <div className="mt-0.5 text-2xl font-bold text-white">{value === null ? '—' : fmt(value)}</div>
      <div className="text-[11px] text-neutral-500">
        {diff === null ? ' ' : diff === 0 ? 'önceki yılla aynı' : `${diff > 0 ? '▲' : '▼'} ${fmt(Math.abs(diff))} (önceki yıla göre)`}
      </div>
    </div>
  );
};

export const VehiclesPage: React.FC<{ initialYear: number; onClose: () => void }> = ({ initialYear, onClose }) => {
  const clamp = Math.min(2025, Math.max(2017, initialYear));
  const [year, setYear] = useState<number>(clamp);
  const [showTable, setShowTable] = useState(false);
  const i = year - 2017;
  const prev = <T,>(arr: readonly T[]) => (i > 0 ? arr[i - 1] : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const yearBrands = brands.filter((b) => b.counts[i] > 0).sort((a, b) => b.counts[i] - a.counts[i]);
  const yearModels = FLEET_MODELS.filter((x) => x.counts[i] > 0).sort((a, b) => b.counts[i] - a.counts[i]);
  const source = FLEET_SOURCES[i];

  return (
    <div role="dialog" aria-modal="true" aria-label="İETT araçları" className="fixed inset-0 z-[2000] overflow-y-auto bg-neutral-950 text-neutral-200 select-text">
      <header className="sticky top-0 z-10 bg-neutral-950/95 backdrop-blur border-b border-neutral-800">
        <div className="mx-auto max-w-5xl px-3 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={onClose} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Haritaya dön
          </button>
          <h1 className="flex items-center gap-2 text-base font-bold text-white">
            <Bus className="w-4 h-4 text-emerald-300" /> İETT araçları
          </h1>
          <div role="group" aria-label="Yıl" className="flex w-full justify-between gap-0.5 sm:w-auto sm:ml-auto sm:gap-1">
            {FLEET_YEARS.map((y) => (
              <button key={y} type="button" onClick={() => setYear(y)} aria-pressed={y === year}
                className={`px-1 sm:px-2 py-1 rounded-lg text-[11px] sm:text-xs font-mono cursor-pointer ${y === year ? 'bg-white text-neutral-900 font-bold' : 'text-neutral-400 hover:bg-neutral-800'}`}>
                {y}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 py-4 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label={`Toplam filo · ${year}`} value={totals[i]} prev={prev(totals)} />
          <Stat label="Otobüs" value={FLEET_SUMMARY.bus[i]} prev={prev(FLEET_SUMMARY.bus)} />
          <Stat label="Metrobüs" value={FLEET_SUMMARY.metrobus[i]} prev={prev(FLEET_SUMMARY.metrobus)} />
          <Stat label="Elektrikli (Adalar)" value={FLEET_SUMMARY.islandElectric[i]} prev={prev(FLEET_SUMMARY.islandElectric)} />
        </div>

        <Card title="Yıllara göre filo" hint="Kapasite türüne göre. Bir sütuna dokununca o yıl seçilir.">
          <div className="flex gap-3 text-[11px] text-neutral-300 flex-wrap">
            {CAPACITY_CLASSES.map((c) => (
              <span key={c} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: CLASS_COLOR[c] }} /> {c}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-stretch gap-1.5 sm:gap-4 h-64">
            {FLEET_YEARS.map((y, k) => (
              <button key={y} type="button" onClick={() => setYear(y)}
                aria-label={`${y}: toplam ${fmt(totals[k])}; ${CAPACITY_CLASSES.map((c) => `${c} ${fmt(byClass[k][c])}`).join(', ')}`}
                className={`group relative flex-1 min-w-0 flex flex-col items-center justify-end gap-1 cursor-pointer ${y === year ? '' : 'opacity-60 hover:opacity-100'}`}>
                <span className="text-[10px] sm:text-[11px] font-mono text-neutral-300">{fmt(totals[k])}</span>
                <span className="w-full max-w-[44px] flex flex-col-reverse gap-[2px] rounded-t overflow-hidden" style={{ height: `${(totals[k] / MAX_TOTAL) * 85}%` }}>
                  {CAPACITY_CLASSES.map((c) => byClass[k][c] > 0 && (
                    <span key={c} style={{ flexGrow: byClass[k][c], flexBasis: 0, background: CLASS_COLOR[c] }} />
                  ))}
                </span>
                <span className={`text-[10px] sm:text-[11px] font-mono ${y === year ? 'text-white font-bold' : 'text-neutral-500'}`}>
                  <span className="sm:hidden">’{String(y).slice(2)}</span><span className="hidden sm:inline">{y}</span>
                </span>
                <span role="tooltip" className={`pointer-events-none absolute z-10 top-0 ${k < 2 ? 'left-0' : k > 6 ? 'right-0' : 'left-1/2 -translate-x-1/2'} hidden group-hover:block group-focus-visible:block whitespace-nowrap rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-left text-[11px] shadow-xl`}>
                  <b className="text-white">{y} · {fmt(totals[k])}</b>
                  {CAPACITY_CLASSES.map((c) => <span key={c} className="block text-neutral-300">{c}: {fmt(byClass[k][c])}</span>)}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <Card title={`Markalar · ${year}`} hint="Araç sayısı ve filodaki payı">
            <ul className="space-y-2">
              {yearBrands.map((b) => (
                <li key={b.brand} className="grid grid-cols-[72px_1fr_84px] items-center gap-2 text-[11.5px]">
                  <span className="truncate text-neutral-300">{b.brand}</span>
                  <span className="h-3"><span className="block h-full rounded-r" style={{ width: `${(b.counts[i] / MAX_BRAND) * 100}%`, background: '#338ced' }} /></span>
                  <span className="text-right font-mono text-neutral-200">
                    {fmt(b.counts[i])} <span className="text-neutral-500">%{((b.counts[i] / totals[i]) * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Marka değişimi 2017–2025" hint="Her kutuda aynı ölçek; parlak sütun seçili yıl">
            <div className="grid grid-cols-3 gap-2">
              {[...brands].sort((a, b) => b.counts[i] - a.counts[i]).map((b) => (
                <div key={b.brand} className="rounded-lg border border-neutral-800 p-2">
                  <div className="flex justify-between gap-1 text-[10.5px]">
                    <span className="truncate text-neutral-300">{b.brand}</span>
                    <span className="font-mono text-white">{fmt(b.counts[i])}</span>
                  </div>
                  <div className="mt-1 flex items-end gap-[2px] h-10 border-b border-neutral-800">
                    {b.counts.map((n, k) => (
                      <span key={k} title={`${b.brand} ${FLEET_YEARS[k]}: ${fmt(n)}`} className="flex-1 rounded-t-sm"
                        style={{ height: n ? `${Math.max(4, (n / MAX_BRAND) * 100)}%` : 0, background: '#338ced', opacity: k === i ? 1 : 0.4 }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card title={`Modeller · ${year}`} hint={`${yearModels.length} model satırı`}>
          <button type="button" onClick={() => setShowTable((v) => !v)} aria-expanded={showTable}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-neutral-700 hover:bg-neutral-800 cursor-pointer">
            {showTable ? 'Tabloyu gizle' : 'Tabloyu göster'}
          </button>
          {showTable && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-[11.5px]">
                <thead className="text-neutral-500 text-left">
                  <tr><th className="py-1 pr-3 font-medium">Marka ve model</th><th className="pr-3 font-medium">Yakıt</th><th className="pr-3 font-medium">Tür</th><th className="text-right font-medium">Adet</th></tr>
                </thead>
                <tbody>
                  {yearModels.map((x) => (
                    <tr key={x.brand + x.model + x.fuel} className="border-t border-neutral-800">
                      <td className="py-1 pr-3 text-neutral-200">{x.brand} {x.model}</td>
                      <td className="pr-3 text-neutral-400">{x.fuel}</td>
                      <td className="pr-3 text-neutral-400">
                        <span className="inline-block w-2 h-2 mr-1.5 rounded-sm" style={{ background: CLASS_COLOR[x.cls] }} />{x.cls}
                      </td>
                      <td className="text-right font-mono">{fmt(x.counts[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title={`Diğer araçlar · ${year}`} hint="Toplam filoya dahil değil">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Hizmet aracı" value={FLEET_SUMMARY.service[i]} prev={prev(FLEET_SUMMARY.service)} />
            <Stat label="Nostaljik otobüs" value={FLEET_SUMMARY.nostalgicBus[i]} prev={prev(FLEET_SUMMARY.nostalgicBus)} />
            <Stat label="Tünel vagonu" value={FLEET_SUMMARY.tunnelCar[i]} prev={prev(FLEET_SUMMARY.tunnelCar)} />
            <Stat label="Taksim–Tünel tramvayı" value={FLEET_SUMMARY.tramCar[i]} prev={prev(FLEET_SUMMARY.tramCar)} />
          </div>
        </Card>

        <footer className="pb-6 text-[11px] leading-relaxed text-neutral-500">
          <p>
            Kaynak ({year}): <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{source.label}</a>.
            Kapasite türü sınıflandırması: <a href={CLASS_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{CLASS_SOURCE.label}</a>.
          </p>
          <p>Kapsam İETT filo tablolarıdır; Otobüs A.Ş. ve Özel Halk Otobüsü araçları dahil değildir.</p>
          {year >= 2024 && <p>2024 ve 2025 sayıları birebir aynı görünüyor; 2025 raporundan ayrıca kontrol edilmeli.</p>}
        </footer>
      </main>
    </div>
  );
};
