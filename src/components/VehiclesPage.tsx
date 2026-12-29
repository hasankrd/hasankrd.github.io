import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bus, ChevronLeft, ChevronRight } from 'lucide-react';
import { FLEET_MODELS, FLEET_YEARS, NEW_ACQUISITIONS } from '../data/iettFleetData';
import { VehiclePopup } from './VehiclePopup';
import { acquisitionKey } from '../data/vehicleCatalog';
import { IettYearNotes, NOTE_YEARS, hasNotes } from './IettYearNotes';
import { HistoryYear, LongRangeCharts, YearTotal } from './IettHistoryCharts';

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

// Son faaliyet raporu 2025; sonraki yıl = 2025 sayıları + kaynağı girilmiş alımlar (geçici)
const NOW = 2026;
const YEARS: number[] = [...FLEET_YEARS, NOW];
const added = NEW_ACQUISITIONS.filter((a) => a.year === NOW);
const addedOf = (cond: (a: (typeof added)[number]) => boolean) => sum(added.filter(cond).map((a) => a.count));

// Alım, tablodaki bir modele aitse o satırın NOW sayısına eklenir; değilse yeni satır olur
const known = FLEET_MODELS.map((x) => `${x.brand} ${x.model} · ${x.fuel}`);
const models = [
  ...FLEET_MODELS.map((x, k) => ({
    ...x,
    counts: [...x.counts, x.counts[x.counts.length - 1] + addedOf((a) => acquisitionKey(a) === known[k])],
    popup: known[k],
  })),
  ...added.filter((a) => !known.includes(acquisitionKey(a))).map((a) => ({
    brand: a.label.split(' ')[0],
    model: a.label.slice(a.label.indexOf(' ') + 1) + (a.tag ? ' metrobüs' : ''),
    fuel: '—',
    cls: a.cls,
    counts: [...FLEET_YEARS.map(() => 0), a.count],
    popup: acquisitionKey(a),
  })),
];

const totals = YEARS.map((_, i) => sum(models.map((x) => x.counts[i])));
const brands = [...new Set(models.map((x) => x.brand))].map((brand) => ({
  brand,
  counts: YEARS.map((_, i) => sum(models.filter((x) => x.brand === brand).map((x) => x.counts[i]))),
}));
// 2017 ve sonrası için yıl dökümü
const modernYear = (year: number) => {
  const i = YEARS.indexOf(year);
  if (i < 0) return undefined; // önceki yıllar iett.md’den
  return {
    total: totals[i],
    rows: models.filter((x) => x.counts[i] > 0).map((x) => ({
      brand: x.brand, model: x.model, emission: x.fuel === '—' ? '' : x.fuel, count: x.counts[i], vehicle: x.popup,
    })),
    source: year === NOW ? '2025 faaliyet raporu ve 2026 alımları (geçici)' : 'İETT faaliyet raporları',
  };
};

export const VehiclesPage: React.FC<{ initialYear: number; onClose: () => void }> = ({ initialYear, onClose }) => {
  const clamp = Math.min(NOW, Math.max(NOTE_YEARS[0], initialYear));
  const [tab, setTab] = useState<'notes' | 'charts'>('notes');
  const [year, setYear] = useState<number>(clamp);
  const years = NOTE_YEARS;
  const [openModel, setOpenModel] = useState<string | null>(null); // pop-up’ta gösterilen araç modeli

  useEffect(() => {
    // Pop-up açıkken Esc’yi pop-up yakalar
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Yıl değiştirme: kenar okları, klavye okları ve dokunmatik kaydırma
  const at = years.indexOf(year);
  const popupOpen = !!openModel;
  const step = (d: -1 | 1) => {
    const next = years[at + d];
    if (next !== undefined) setYear(next);
  };

  useEffect(() => {
    const onArrow = (e: KeyboardEvent) => {
      if (popupOpen || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    };
    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  });

  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    // Yana kayan bir tablonun içinden başlayan hareket tabloyu kaydırır, yılı değiştirmez
    let el = e.target as HTMLElement | null;
    while (el && el !== e.currentTarget) {
      if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) break;
      el = el.parentElement;
    }
    const inScroller = !!el && el !== e.currentTarget;
    touch.current = e.touches.length === 1 && !inScroller ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    // Sola kaydırma sonraki yıl, sağa kaydırma önceki yıl
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="İETT araçları" className="fixed inset-0 z-[2000] overflow-y-auto bg-neutral-950 text-neutral-200 select-text">
      <header className="sticky top-0 z-10 bg-neutral-950/95 backdrop-blur border-b border-neutral-800">
        <div className="mx-auto max-w-5xl px-3 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={onClose} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> Haritaya dön
          </button>
          <h1 className="flex items-center gap-2 text-base font-bold text-white">
            <Bus className="w-4 h-4 text-emerald-300" /> İETT filo raporu
          </h1>
          <div role="group" aria-label="Görünüm" className="ml-auto flex gap-1 rounded-xl border border-neutral-800 p-0.5">
            {([['notes', 'Yıl dosyası'], ['charts', 'Grafikler']] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => setTab(key)} aria-pressed={tab === key}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${tab === key ? 'bg-emerald-400 text-neutral-950' : 'text-neutral-400 hover:bg-neutral-800'}`}>
                {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Yıl" className="flex w-full gap-1 overflow-x-auto pb-0.5">
            {years.map((y) => (
              <button key={y} type="button" onClick={() => setYear(y)} aria-pressed={y === year}
                ref={y === year ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) : undefined}
                className={`flex-1 shrink-0 px-2 py-1 rounded-lg text-xs font-mono cursor-pointer ${y === year ? 'bg-white text-neutral-900 font-bold' : tab === 'notes' && !hasNotes(y) ? 'text-neutral-600 hover:bg-neutral-800' : 'text-neutral-300 hover:bg-neutral-800'}`}>
                {y}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="min-h-[70vh]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touch.current = null; }}>
      {tab === 'notes' && (
        <main className="mx-auto max-w-5xl px-3 py-4 pb-10">
          <IettYearNotes year={year} onOpenVehicle={setOpenModel} />
        </main>
      )}

      {tab === 'charts' && (
      <main className="mx-auto max-w-5xl px-3 py-4 space-y-4">
        <YearTotal year={year} data={modernYear(year)} />
        <LongRangeCharts year={year} onPick={setYear} latest={Object.fromEntries(YEARS.map((y, k) => [y, totals[k]]))} latestBrands={brands} />
        <HistoryYear year={year} data={modernYear(year)} onOpenVehicle={setOpenModel} />
      </main>
      )}
      </div>

      {!popupOpen && ([[-1, 'Önceki yıl', ChevronLeft, 'left-1 sm:left-3'], [1, 'Sonraki yıl', ChevronRight, 'right-1 sm:right-3']] as const).map(([d, label, Icon, side]) => (
        <button key={d} type="button" onClick={() => step(d)} disabled={years[at + d] === undefined} aria-label={label} title={label}
          className={`fixed top-1/2 -translate-y-1/2 z-20 ${side} grid h-12 w-8 sm:h-14 sm:w-11 place-items-center rounded-full border border-neutral-700 bg-neutral-900/70 backdrop-blur text-white hover:bg-neutral-800 cursor-pointer disabled:opacity-20 disabled:cursor-default`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      ))}

      {openModel && <VehiclePopup model={openModel} onClose={() => setOpenModel(null)} />}
    </div>
  );
};
