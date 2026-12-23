import React, { useState } from 'react';
import { Bus, ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  CAPACITY_CLASSES, CapacityClass, FLEET_MODELS, FLEET_SOURCES, FLEET_SUMMARY, FLEET_YEARS, HISTORIC_VEHICLES, MAN_IKARUS_NOTE, NEW_ACQUISITIONS, YEARLY_TOTALS,
} from '../data/iettFleetData';
import { VehiclePopup } from './VehiclePopup';
import { TenderPopup } from './TenderPopup';
import { acquisitionKey } from '../data/vehicleCatalog';
import { TENDERS, Tender } from '../data/iettTenders';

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

/** Model tablosuna göre bir önceki yıla kıyasla artan modeller (net artış; alım kaydı değil) */
const acquiredAt = (i: number) =>
  MODELS.flatMap((x) => {
    const diff = x.counts[i] - x.counts[i - 1];
    // Tablodaki boşluktan sonra yeniden görünen ya da 2019’da tek satırda toplanan BMC’ler alım sayılmaz
    const gap = x.counts[i - 1] === 0 && x.counts.slice(0, i - 1).some((n) => n > 0);
    return diff > 0 && !gap && !x.model.startsWith('BMC (') ? [{ x, diff }] : [];
  });

const ROW = 'w-full flex items-baseline justify-between gap-2 px-1 py-0.5 rounded text-left text-[11.5px] hover:bg-neutral-800 cursor-pointer';

const Acquired: React.FC<{
  year: number;
  rows: { key: string; label: string; count: string; tag?: string }[];
  empty: string;
  onOpen: (key: string) => void;
  children?: React.ReactNode;
}> = ({ year, rows, empty, onOpen, children }) => (
  <div data-acquired className="mb-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2">
    <h3 className="text-[11.5px] font-bold text-emerald-300">Bu yıl alınanlar · {year}</h3>
    {rows.length === 0 ? (
      <p className="mt-1 text-[10.5px] text-neutral-400">{empty}</p>
    ) : (
      <ul className="mt-1">
        {rows.map((r) => (
          <li key={r.label}>
            <button type="button" aria-haspopup="dialog" onClick={() => onOpen(r.key)} className={ROW}>
              <span className="truncate text-neutral-100">
                {r.tag && <span className="mr-1 px-1 rounded bg-rose-500/25 text-rose-300 text-[9.5px] font-bold">{r.tag}</span>}
                {r.label}
              </span>
              <span className="shrink-0 font-mono text-emerald-300">{r.count}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
    {children}
  </div>
);

/** Zaman çizgisinde seçili yıldaki filo */
export const FleetPanel: React.FC<{ year: number; month: number; onClose: () => void }> = ({ year, month, onClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openModel, setOpenModel] = useState<string | null>(null);
  const [openTender, setOpenTender] = useState<Tender | null>(null);

  const hasData = year >= FIRST;
  const at = year * 12 + month;
  const historic = HISTORIC_VEHICLES.filter((v) => at >= v.from.year * 12 + v.from.month && at <= v.to.year * 12 + v.to.month);
  const i = Math.min(year, LAST) - FIRST; // 2025 sonrası: son veri
  // Model tablosundan sonraki yıllar: son tabloya kaynaklı yeni alımlar eklenir
  const extra = NEW_ACQUISITIONS.filter((a) => a.year > LAST && a.year <= year);
  const extraCount = extra.reduce((s, a) => s + a.count, 0);
  const extraOf = (c: CapacityClass) => extra.filter((a) => a.cls === c).reduce((s, a) => s + a.count, 0);
  const total = hasData ? totalAt(i) + extraCount : 0;
  const prevTotal = hasData && i > 0 && year <= LAST ? totalAt(i - 1) : null;
  const shown = hasData ? MODELS.filter((x) => x.counts[i] > 0) : [];
  const left = hasData && i > 0 && year <= LAST ? MODELS.filter((x) => x.counts[i] === 0 && x.counts[i - 1] > 0) : [];
  const source = hasData ? FLEET_SOURCES[i] : null;
  // Model tablosu yoksa: kaynaklı tarihî kayıtlardan o yıl hizmete girenler
  const entered = HISTORIC_VEHICLES.filter((v) => v.from.year === year);
  const tenders = TENDERS.filter((t) => t.year === year);
  const added = NEW_ACQUISITIONS.filter((a) => a.year === year);
  const acquired = hasData && i > 0 && year <= LAST ? acquiredAt(i) : [];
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
              {year > LAST && (
                <p data-extra className="text-[10.5px] text-amber-300">
                  {extraCount > 0
                    ? `${LAST} filosu ${fmt(totalAt(i))} + ${year}’da alınan ${fmt(extraCount)}. Hizmetten çıkanlar düşülmedi; liste ${LAST} sayılarıdır.`
                    : `${year} verisi yok; ${LAST} sayıları gösteriliyor.`}
                </p>
              )}
              <div className="mt-1.5 flex gap-[2px] h-2 rounded overflow-hidden">
                {CAPACITY_CLASSES.map((c) => {
                  const n = shown.filter((x) => x.cls === c).reduce((s, x) => s + x.counts[i], 0) + extraOf(c);
                  return <span key={c} className="transition-all duration-500" style={{ width: `${(n / total) * 100}%`, background: CLASS_COLOR[c] }} />;
                })}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 text-[10.5px] text-neutral-300">
                {CAPACITY_CLASSES.map((c) => (
                  <span key={c} className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm" style={{ background: CLASS_COLOR[c] }} />
                    {c} {fmt(shown.filter((x) => x.cls === c).reduce((s, x) => s + x.counts[i], 0) + extraOf(c))}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {!collapsed && !hasData && historic.length > 0 && (
          <div className="min-h-0 overflow-y-auto px-2.5 pb-2.5">
            <Acquired year={year} onOpen={setOpenModel} empty="Girilen kaynaklarda bu yıl hizmete giren araç yok."
              rows={entered.map((v) => {
                const key = `${v.brand} ${v.model}`.trim();
                return { key, label: key, count: fmt(v.count) };
              })}>
              {entered.length > 0 && (
                <p className="mt-1 text-[10px] text-neutral-500">
                  O yıl hizmete giren araçlar. Kaynak: {[...new Set(entered.map((v) => v.source.label))].join('; ')}
                </p>
              )}
            </Acquired>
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
            <Acquired year={year} onOpen={setOpenModel}
              empty={year > LAST ? `${year} için filo verisi henüz yok.`
                : i === 0 ? `${FIRST - 1} model dökümü olmadığı için hesaplanamıyor.`
                : 'Tabloya göre bu yıl sayısı artan model yok.'}
              rows={[
                ...acquired.map(({ x, diff }) => ({
                  key: `${name(x)} · ${x.fuel}`, label: `${name(x)} ${x.fuel}`, count: `+${fmt(diff)}`,
                })),
                ...added.map((a) => ({
                  key: acquisitionKey(a), label: a.label, tag: a.tag, count: `+${fmt(a.count)}`,
                })),
              ]}>
              {added.map((a) => (
                <p key={a.label} className="mt-1 text-[10px] text-neutral-500">
                  Kaynak:{' '}
                  <a href={a.source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{a.source.label}</a>
                </p>
              ))}
              {i > 0 && year <= LAST && (
                <p className="mt-1 text-[10px] text-neutral-500">
                  {acquired.length > 0 && `Toplam +${fmt(acquired.reduce((n, a) => n + a.diff, 0))}. `}
                  Önceki yıla göre net artış; alım kaydı değildir.
                  {(year === 2019 || year === 2020) && ' BMC satırları 2019 raporunda birleştiği, Temsa 2018–2019’da boş olduğu için sayılmadı.'}
                  {' '}Kaynak:{' '}
                  {[FLEET_SOURCES[i - 1], FLEET_SOURCES[i]].map((src, k) => (
                    <React.Fragment key={src.year}>
                      {k > 0 && ' ve '}
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{src.label}</a>
                    </React.Fragment>
                  ))}
                </p>
              )}
            </Acquired>
            {tenders.length > 0 && (
              <div data-tenders className="mb-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2">
                <h3 className="text-[11.5px] font-bold text-sky-300">Bu yıl yapılan ihaleler · {year}</h3>
                <ul className="mt-1">
                  {tenders.map((t) => (
                    <li key={t.ikn}>
                      <button type="button" aria-haspopup="dialog" onClick={() => setOpenTender(t)}
                        className="w-full px-1 py-0.5 rounded text-left text-[11.5px] hover:bg-neutral-800 cursor-pointer">
                        <span className="block text-neutral-100">{t.title}</span>
                        <span className="block text-[10px] text-neutral-500">İKN {t.ikn} · detay için dokun</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
      {openTender && <TenderPopup tender={openTender} onClose={() => setOpenTender(null)} />}
      {openModel && <VehiclePopup model={openModel} onClose={() => setOpenModel(null)} />}
    </>
  );
};
