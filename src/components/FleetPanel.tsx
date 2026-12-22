import React, { useState } from 'react';
import { Bus, ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  CAPACITY_CLASSES, CapacityClass, FLEET_MODELS, FLEET_SOURCES, FLEET_SUMMARY, FLEET_YEARS, HISTORIC_VEHICLES, MAN_IKARUS_NOTE, YEARLY_TOTALS,
} from '../data/iettFleetData';
import { VehiclePopup } from './VehiclePopup';

const CLASS_COLOR: Record<CapacityClass, string> = {
  Solo: '#338ced',
  Körüklü: '#e76624',
  'Adalar elektrikli': '#00a888',
};
const FIRST = FLEET_YEARS[0];
const LAST = FLEET_YEARS[FLEET_YEARS.length - 1];
const fmt = (n: number) => n.toLocaleString('tr-TR');
const signed = (n: number) => `${n > 0 ? '+' : '−'}${fmt(Math.abs(n))}`;
// Sıra yıldan yıla değişmez; çubuk ölçeği tüm yıllar için aynıdır
const MODELS = [...FLEET_MODELS].sort((a, b) => Math.max(...b.counts) - Math.max(...a.counts));
const MAX_COUNT = Math.max(...FLEET_MODELS.flatMap((x) => x.counts));
const totalAt = (i: number) => FLEET_MODELS.reduce((s, x) => s + x.counts[i], 0);
const name = (x: (typeof FLEET_MODELS)[number]) => `${x.brand} ${x.model}`;

/** Zaman çizgisinde seçili yıldaki filo */
export const FleetPanel: React.FC<{ year: number; month: number; onClose: () => void }> = ({ year, month, onClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openModel, setOpenModel] = useState<string | null>(null);

  const hasData = year >= FIRST;
  const at = year * 12 + month;
  const historic = HISTORIC_VEHICLES.filter((v) => at >= v.from.year * 12 + v.from.month && at <= v.to.year * 12 + v.to.month);
  const i = Math.min(year, LAST) - FIRST; // 2025 sonrası: son veri
  const total = hasData ? totalAt(i) : 0;
  const prevTotal = hasData && i > 0 && year <= LAST ? totalAt(i - 1) : null;
  const shown = hasData ? MODELS.filter((x) => x.counts[i] > 0) : [];
  const left = hasData && i > 0 && year <= LAST ? MODELS.filter((x) => x.counts[i] === 0 && x.counts[i - 1] > 0) : [];
  const source = hasData ? FLEET_SOURCES[i] : null;
  // 2007–2016: yalnız yıllık toplam var; model listesi toplamı açıklamaz
  const yearly = hasData ? undefined : YEARLY_TOTALS.find((y) => y.year === year);

  return (
    <>
      <section aria-label="İETT filosu"
        className="absolute z-[420] left-2.5 right-2.5 top-12 max-h-[min(62%,380px)] sm:right-auto sm:left-4 sm:top-4 sm:w-[340px] sm:max-h-[calc(100%-2rem)] short:top-2 short:max-h-[calc(100%-1rem)] flex flex-col rounded-2xl bg-neutral-950/95 backdrop-blur-xl border border-emerald-500/40 shadow-2xl pointer-events-auto select-text">
        <div className="p-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Bus className="w-3.5 h-3.5 text-emerald-300" /> İETT filosu · {year}
            </div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? 'Listeyi aç' : 'Listeyi küçült'}
                className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer">
                {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
              <button type="button" onClick={onClose} aria-label="Filoyu gizle"
                className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {year === 2013 && <p className="mt-1 text-[10.5px] text-emerald-300">{MAN_IKARUS_NOTE}</p>}
          {yearly ? (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span data-total className="text-2xl font-bold text-white">{fmt(yearly.total)}</span>
                <span className="text-[11px] text-neutral-400">araç</span>
              </div>
              <p className="text-[10.5px] text-neutral-300">
                {yearly.bus === null || yearly.metrobus === null
                  ? 'Kaynakta yalnız toplam var.'
                  : `Otobüs ${fmt(yearly.bus)} · Metrobüs ${fmt(yearly.metrobus)}${yearly.other ? ` · Nostaljik ${yearly.other} (toplama dahil)` : ''}`}
              </p>
              <p className="text-[10px] text-neutral-500">Kaynak: {yearly.source}</p>
              {historic.length > 0 && (
                <p className="mt-1 text-[10.5px] text-amber-300">Aşağıdaki modellerde adetler alım adedidir; o yıl hizmette olan sayı daha az olabilir, toplamla karşılaştırılmaz.</p>
              )}
            </>
          ) : !hasData ? (
            historic.length === 0 ? (
              <p className="mt-2 text-[11px] text-neutral-400">{year} için filo verisi henüz yok.</p>
            ) : (
              <>
                <div className="mt-1 flex items-baseline gap-2">
                  <span data-total className="text-2xl font-bold text-white">{fmt(historic.reduce((n, v) => n + v.count, 0))}</span>
                  <span className="text-[11px] text-neutral-400">araç</span>
                </div>
                <p className="text-[10.5px] text-amber-300">Yalnız kaynağı girilen araçlar; filonun tamamı değil.</p>
              </>
            )
          ) : (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span data-total className="text-2xl font-bold text-white">{fmt(total)}</span>
                <span className="text-[11px] text-neutral-400">araç</span>
                {prevTotal !== null && total !== prevTotal && (
                  <span className="text-[11px] text-neutral-400">{signed(total - prevTotal)} (önceki yıla göre)</span>
                )}
              </div>
              {year > LAST && <p className="text-[10.5px] text-amber-300">{year} verisi yok; {LAST} sayıları gösteriliyor.</p>}
              <div className="mt-1.5 flex gap-[2px] h-2 rounded overflow-hidden">
                {CAPACITY_CLASSES.map((c) => {
                  const n = shown.filter((x) => x.cls === c).reduce((s, x) => s + x.counts[i], 0);
                  return <span key={c} className="transition-all duration-500" style={{ width: `${(n / total) * 100}%`, background: CLASS_COLOR[c] }} />;
                })}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 text-[10.5px] text-neutral-300">
                {CAPACITY_CLASSES.map((c) => (
                  <span key={c} className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm" style={{ background: CLASS_COLOR[c] }} />
                    {c} {fmt(shown.filter((x) => x.cls === c).reduce((s, x) => s + x.counts[i], 0))}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {!collapsed && !hasData && historic.length > 0 && (
          <div className="min-h-0 overflow-y-auto px-2.5 pb-2.5">
            {historic.map((v) => {
              const key = `${v.brand} ${v.model}`.trim();
              return (
                <div key={`${key} ${v.from.year}`}>
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpenModel(key)}
                    className="w-full text-left px-1.5 py-1 rounded-lg hover:bg-neutral-800 cursor-pointer">
                    <span className="flex items-baseline justify-between gap-2 text-[11.5px]">
                      <span className="truncate text-neutral-100">{key}</span>
                      <span className="shrink-0 font-mono text-white">{fmt(v.count)}</span>
                    </span>
                    <span className="mt-0.5 block h-1.5">
                      <span className="block h-full rounded-r transition-all duration-500"
                        style={{ width: `${Math.max(2, (v.count / Math.max(...historic.map((h) => h.count))) * 100)}%`, background: CLASS_COLOR[v.cls] }} />
                    </span>
                  </button>
                  <p className="mt-1 px-1.5 text-[10.5px] text-neutral-400">{v.note}</p>
                </div>
              );
            })}
            {[...new Map(historic.map((v) => [v.source.label, v.source])).values()].map((src) => (
              <p key={src.label} className="mt-2 px-1.5 text-[10px] text-neutral-500">
                Kaynak:{' '}
                {src.url ? (
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{src.label}</a>
                ) : src.label}
              </p>
            ))}
          </div>
        )}

        {!collapsed && hasData && (
          <div className="min-h-0 overflow-y-auto px-2.5 pb-2.5">
            <ul className="space-y-0.5">
              {shown.map((x) => {
                const n = x.counts[i];
                const before = i > 0 && year <= LAST ? x.counts[i - 1] : null;
                const key = `${name(x)} · ${x.fuel}`;
                return (
                  <li key={key}>
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpenModel(key)}
                      className="w-full text-left px-1.5 py-1 rounded-lg hover:bg-neutral-800 cursor-pointer">
                      <span className="flex items-baseline justify-between gap-2 text-[11.5px]">
                        <span className="truncate text-neutral-100">
                          {name(x)} <span className="text-neutral-500">{x.fuel}</span>
                        </span>
                        <span className="shrink-0 font-mono text-white">
                          {before === 0 && <span className="mr-1 px-1 rounded bg-emerald-500/20 text-emerald-300 text-[9.5px] font-bold">YENİ</span>}
                          {before !== null && before > 0 && before !== n && (
                            <span className="mr-1 text-[10px] text-neutral-400">{signed(n - before)}</span>
                          )}
                          {fmt(n)}
                        </span>
                      </span>
                      <span className="mt-0.5 block h-1.5">
                        <span className="block h-full rounded-r transition-all duration-500"
                          style={{ width: `${Math.max(1, (n / MAX_COUNT) * 100)}%`, background: CLASS_COLOR[x.cls] }} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {left.length > 0 && (
              <p className="mt-2 px-1.5 text-[10.5px] text-neutral-400">
                Bu yıl listeden çıkan: {left.map((x) => `${name(x)} ${x.fuel} (${fmt(x.counts[i - 1])})`).join(', ')}
              </p>
            )}
            <p className="mt-2 px-1.5 text-[11px] text-neutral-300">
              Nostaljik (toplama dahil değil): otobüs {FLEET_SUMMARY.nostalgicBus[i] ?? '—'} · Tünel vagonu {FLEET_SUMMARY.tunnelCar[i]} · tramvay {FLEET_SUMMARY.tramCar[i]}
            </p>
            {source && (
              <p className="mt-2 px-1.5 text-[10px] text-neutral-500">
                Kaynak:{' '}
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{source.label}</a>
                {i >= 7 && ' · 2024 ve 2025 sayıları birebir aynı, kontrol edilmeli.'}
              </p>
            )}
          </div>
        )}
      </section>
      {openModel && <VehiclePopup model={openModel} onClose={() => setOpenModel(null)} />}
    </>
  );
};
