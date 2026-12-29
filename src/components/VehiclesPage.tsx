import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bus, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  CAPACITY_CLASSES, CLASS_SOURCE, CapacityClass, FLEET_MODELS, FLEET_SOURCES, FLEET_SUMMARY, FLEET_YEARS, MAN_IKARUS_NOTE, NEW_ACQUISITIONS, YEARLY_TOTALS,
} from '../data/iettFleetData';
import { VehiclePopup } from './VehiclePopup';
import { TENDERS, Tender } from '../data/iettTenders';
import { TenderPopup } from './TenderPopup';
import { acquisitionKey } from '../data/vehicleCatalog';
import { IettYearNotes, NOTE_YEARS, hasNotes } from './IettYearNotes';

// Koyu yüzey için renk körlüğü denetiminden geçen üç renk; sıra sabit
const CLASS_COLOR: Record<CapacityClass, string> = {
  Solo: '#338ced',
  Körüklü: '#e76624',
  'Adalar elektrikli': '#00a888',
};

const fmt = (n: number) => n.toLocaleString('tr-TR');
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

// Son faaliyet raporu 2025; sonraki yıl = 2025 sayıları + kaynağı girilmiş alımlar (geçici)
const LAST = FLEET_YEARS[FLEET_YEARS.length - 1];
const NOW = 2026;
const YEARS: number[] = [...FLEET_YEARS, NOW];
const FIRST = YEARS[0];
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

const extend = (arr: readonly (number | null)[], extra: number) => {
  const last = arr[arr.length - 1];
  return [...arr, last === null ? null : last + extra];
};
const summary = {
  bus: extend(FLEET_SUMMARY.bus, addedOf((a) => !a.tag && a.cls !== 'Adalar elektrikli')),
  metrobus: extend(FLEET_SUMMARY.metrobus, addedOf((a) => !!a.tag)),
  islandElectric: extend(FLEET_SUMMARY.islandElectric, addedOf((a) => a.cls === 'Adalar elektrikli')),
  service: [...FLEET_SUMMARY.service, null],
  nostalgicBus: [...FLEET_SUMMARY.nostalgicBus, null],
  tunnelCar: [...FLEET_SUMMARY.tunnelCar, null],
  tramCar: [...FLEET_SUMMARY.tramCar, null],
};

const totals = YEARS.map((_, i) => sum(models.map((x) => x.counts[i])));
const byClass = YEARS.map((_, i) =>
  Object.fromEntries(
    CAPACITY_CLASSES.map((c) => [c, sum(models.filter((x) => x.cls === c).map((x) => x.counts[i]))])
  ) as Record<CapacityClass, number>
);
const brands = [...new Set(models.map((x) => x.brand))].map((brand) => ({
  brand,
  counts: YEARS.map((_, i) => sum(models.filter((x) => x.brand === brand).map((x) => x.counts[i]))),
}));
const MAX_TOTAL = Math.ceil(Math.max(...totals) / 1000) * 1000;
const MAX_BRAND = Math.max(...brands.flatMap((b) => b.counts));

const k26 = FLEET_YEARS.length;
const yearly = [
  ...YEARLY_TOTALS,
  {
    year: NOW,
    total: totals[k26],
    bus: summary.bus[k26],
    metrobus: summary.metrobus[k26],
    electric: summary.islandElectric[k26],
    other: 0,
    source: `Geçici: ${LAST} filosu + ${NOW}’da alınanlar`,
  },
];

const HERITAGE = [
  { label: 'Nostaljik otobüs', counts: summary.nostalgicBus },
  { label: 'Tünel vagonu', counts: summary.tunnelCar },
  { label: 'Taksim–Tünel tramvayı', counts: summary.tramCar },
];

// “Yıllık araç sayıları” sayfasının kaynak sütunu
const HERITAGE_REFS = [
  'FR 2017, s.42 ve s.41',
  'FR 2018, s.5, s.35–37',
  'FR 2019, s.35–37; Sürdürülebilirlik 2018–2021, s.22',
  'FR 2020, s.46–47; Sürdürülebilirlik 2018–2021, s.23',
  'FR 2024, s.47; Sürdürülebilirlik 2018–2021, s.24 (nostaljik otobüs sayısı boş)',
  'FR 2022, s.34, s.36–37, s.50–51',
  'FR 2023, s.34–35, s.50–51',
  'FR 2024, s.30–31, s.46–49',
  'FR 2025, s.34–35, s.50–53',
  'henüz veri yok',
];

// Basında anılan nostaljik otobüs modelleri; tabloda model kırılımı yok
const NOSTALGIC_MODELS = [
  { name: 'Renault-Scemia', text: '1927’de Fransa’dan alınan ilk otobüslerin aslına uygun yapımı.', source: 'Hukuki Haber', url: 'https://www.hukukihaber.net/foto-galeri/istanbula-geri-donuyorlar/amp' },
  { name: 'Büssing', text: 'Almanya’dan 1951’den itibaren alınan otobüslerin aslına uygun yapımı.', source: 'Habertürk, İETT arşivi', url: 'https://www.haberturk.com/iett-arsivinden-cikan-eski-istanbul-fotograflari-2072110' },
  { name: 'Leyland', text: '1968’de İngiltere’den 300 adet alınan modelin aslına uygun yapımı.', source: 'Hukuki Haber', url: 'https://www.hukukihaber.net/foto-galeri/istanbula-geri-donuyorlar/amp' },
  { name: 'Tosun', text: 'Türkiye’nin ilk yerli troleybüsü (1968); elektrikli araç olarak yeniden yapıldı.', source: 'Haber7', url: 'https://www.haber7.com/foto-galeri/57491-tosun-yeniden-istanbul-yollarinda' },
];

const PARTS = [
  { key: 'bus', label: 'Otobüs', color: '#338ced' },
  { key: 'metrobus', label: 'Metrobüs', color: '#d55181' },
  { key: 'electric', label: 'Elektrikli (Adalar)', color: '#00a888' },
  { key: 'other', label: 'Nostaljik (toplama dahil)', color: '#d28e05' },
] as const;
const UNSPLIT = '#737373';
const YEARLY_MAX = Math.max(...yearly.map((y) => y.total));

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
  const clamp = Math.min(NOW, Math.max(NOTE_YEARS[0], initialYear));
  const [tab, setTab] = useState<'notes' | 'charts'>('notes');
  // Yıl dosyası tüm yılları, grafikler yalnız FIRST sonrasını gösterir
  const [picked, setYear] = useState<number>(clamp);
  const year = tab === 'charts' ? Math.max(FIRST, picked) : picked;
  const years = tab === 'charts' ? YEARS : NOTE_YEARS;
  const [showTable, setShowTable] = useState(true);
  const [openModel, setOpenModel] = useState<string | null>(null); // pop-up’ta gösterilen araç modeli
  const [openTender, setOpenTender] = useState<Tender | null>(null);
  const tenders = TENDERS.filter((t) => t.year === year);
  const i = year - FIRST;
  const prev = <T,>(arr: readonly T[]) => (i > 0 ? arr[i - 1] : null);

  useEffect(() => {
    // Pop-up açıkken Esc’yi pop-up yakalar
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Yıl değiştirme: kenar okları, klavye okları ve dokunmatik kaydırma
  const at = years.indexOf(year);
  const popupOpen = !!openModel || !!openTender;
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

  const yearBrands = brands.filter((b) => b.counts[i] > 0).sort((a, b) => b.counts[i] - a.counts[i]);
  const yearModels = models.filter((x) => x.counts[i] > 0).sort((a, b) => b.counts[i] - a.counts[i]);
  const source = FLEET_SOURCES[i];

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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label={`Toplam filo · ${year}`} value={totals[i]} prev={prev(totals)} />
          <Stat label="Otobüs" value={summary.bus[i]} prev={prev(summary.bus)} />
          <Stat label="Metrobüs" value={summary.metrobus[i]} prev={prev(summary.metrobus)} />
          <Stat label="Elektrikli (Adalar)" value={summary.islandElectric[i]} prev={prev(summary.islandElectric)} />
        </div>

        {year === NOW && (
          <p className="text-[11.5px] text-amber-300">
            {NOW} geçici: faaliyet raporu henüz yok. {LAST} filosu {fmt(totals[k26 - 1])} + {NOW}’da alınan {fmt(addedOf(() => true))}. Hizmetten çıkanlar düşülmedi.
          </p>
        )}
        {year === NOW && (
          <div className="grid md:grid-cols-2 gap-4">
            <Card title={`Bu yıl alınanlar · ${year}`} hint="Ayrıntı için araca dokun.">
              <ul className="space-y-2">
                {added.map((a) => (
                  <li key={a.label} className="text-[11.5px]">
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpenModel(acquisitionKey(a))}
                      className="flex w-full justify-between gap-2 text-left cursor-pointer hover:bg-neutral-800 rounded-lg">
                      <span className="text-neutral-200">{a.tag && <b className="mr-1.5 text-[10px] text-pink-300">{a.tag}</b>}{a.label}</span>
                      <span className="font-mono text-emerald-300">+{fmt(a.count)}</span>
                    </button>
                    <a href={a.source.url} target="_blank" rel="noopener noreferrer" className="text-[10.5px] text-sky-300 hover:underline">{a.source.label}</a>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title={`Bu yıl yapılan ihaleler · ${year}`} hint="Ayrıntı ve kaynaklar için ihaleye dokun.">
              <ul className="space-y-2">
                {tenders.map((t) => (
                  <li key={t.ikn} className="text-[11.5px]">
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpenTender(t)} className="w-full text-left cursor-pointer hover:bg-neutral-800 rounded-lg">
                      <span className="block text-neutral-200">{t.title}</span>
                      <span className="block text-[10.5px] text-neutral-500">İKN {t.ikn}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}

        <Card title={`Yıllık toplam filo · 2007–${NOW}`} hint={`İETT araç sayıları tablosundan; ${NOW} geçici.`}>
          <div className="flex gap-3 text-[11px] text-neutral-300 flex-wrap">
            {[...PARTS, { key: 'unsplit', label: 'Ayrım yok', color: UNSPLIT }].map((p) => (
              <span key={p.key} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} /> {p.label}
              </span>
            ))}
          </div>
          <ul className="mt-3 space-y-1">
            {yearly.map((y) => (
              <li key={y.year} title={y.source} className="grid grid-cols-[36px_1fr_44px] items-center gap-2 text-[11.5px] font-mono">
                <span className="text-neutral-400">{y.year}</span>
                <span className="h-3 flex">
                  <span className="flex gap-[2px] h-full rounded-r overflow-hidden" style={{ width: `${(y.total / YEARLY_MAX) * 100}%` }}>
                    {y.bus === null
                      ? <span className="flex-1" style={{ background: UNSPLIT }} />
                      : PARTS.map((p) => !!y[p.key] && <span key={p.key} style={{ flexGrow: y[p.key] ?? 0, flexBasis: 0, background: p.color }} />)}
                  </span>
                </span>
                <span className="text-right text-neutral-200">{fmt(y.total)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[10.5px] text-neutral-500">
            2007–2011: 2011 Faaliyet Raporu. 2012–2016: kaynak rapor henüz yazılmadı; 2015–2016 toplamı 6 nostaljik otobüsü de içeriyor. 2017–2025: İETT faaliyet raporları. {NOW}: 2025 sayıları + kaynağı girilmiş alımlar. {MAN_IKARUS_NOTE}
          </p>
        </Card>

        <Card title={`Kapasite türüne göre filo · ${FIRST}–${NOW}`} hint="Bir sütuna dokununca o yıl seçilir.">
          <div className="flex gap-3 text-[11px] text-neutral-300 flex-wrap">
            {CAPACITY_CLASSES.map((c) => (
              <span key={c} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: CLASS_COLOR[c] }} /> {c}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-stretch gap-1.5 sm:gap-4 h-64">
            {YEARS.map((y, k) => (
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
                <span role="tooltip" className={`pointer-events-none absolute z-10 top-0 ${k < 2 ? 'left-0' : k > YEARS.length - 4 ? 'right-0' : 'left-1/2 -translate-x-1/2'} hidden group-hover:block group-focus-visible:block whitespace-nowrap rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-left text-[11px] shadow-xl`}>
                  <b className="text-white">{y} · {fmt(totals[k])}</b>
                  {CAPACITY_CLASSES.map((c) => <span key={c} className="block text-neutral-300">{c}: {fmt(byClass[k][c])}</span>)}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card title={`Nostaljik araçlar · ${year}`} hint="Toplam filoya dahil değil. Sütunlar 2017–2026; parlak olan seçili yıl.">
          <div className="grid sm:grid-cols-3 gap-3">
            {HERITAGE.map((h) => (
              <div key={h.label} className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                <div className="text-[11px] text-amber-200">{h.label}</div>
                <div className="text-2xl font-bold text-white">{h.counts[i] === null ? '—' : fmt(h.counts[i] as number)}</div>
                <div className="mt-2 flex items-end gap-[2px] h-10 border-b border-neutral-800">
                  {h.counts.map((n, k) => (
                    <span key={k} title={`${h.label} ${YEARS[k]}: ${n ?? 'veri yok'}`} className="flex-1 rounded-t-sm"
                      style={{ height: n ? `${(n / 10) * 100}%` : 0, background: '#d28e05', opacity: k === i ? 1 : 0.4 }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-neutral-500">
            Sayılar tablodan; {year} kaynağı: {HERITAGE_REFS[i]}.{year === 2020 && ' Sürdürülebilirlik raporu tramvayı 2, faaliyet raporu 4 gösteriyor.'}
          </p>
          <h3 className="mt-4 text-xs font-bold text-white">Nostaljik otobüs modelleri</h3>
          <p className="text-[11px] text-neutral-500">Model başına güncel adet bulunamadı.</p>
          <ul className="mt-2 grid sm:grid-cols-2 gap-2">
            {NOSTALGIC_MODELS.map((x) => (
              <li key={x.name} className="rounded-lg border border-neutral-800 p-2.5 text-[11.5px]">
                <button type="button" aria-haspopup="dialog" onClick={() => setOpenModel(x.name)}
                  className="block font-semibold text-neutral-100 underline decoration-neutral-600 underline-offset-2 cursor-pointer">{x.name}</button>
                <span className="block text-neutral-400">{x.text}</span>
                <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-[10.5px] text-sky-300 hover:underline">{x.source}</a>
              </li>
            ))}
          </ul>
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

          <Card title={`Marka değişimi ${FIRST}–${NOW}`} hint="Her kutuda aynı ölçek; parlak sütun seçili yıl">
            <div className="grid grid-cols-3 gap-2">
              {[...brands].sort((a, b) => b.counts[i] - a.counts[i]).map((b) => (
                <div key={b.brand} className="rounded-lg border border-neutral-800 p-2">
                  <div className="flex justify-between gap-1 text-[10.5px]">
                    <span className="truncate text-neutral-300">{b.brand}</span>
                    <span className="font-mono text-white">{fmt(b.counts[i])}</span>
                  </div>
                  <div className="mt-1 flex items-end gap-[2px] h-10 border-b border-neutral-800">
                    {b.counts.map((n, k) => (
                      <span key={k} title={`${b.brand} ${YEARS[k]}: ${fmt(n)}`} className="flex-1 rounded-t-sm"
                        style={{ height: n ? `${Math.max(4, (n / MAX_BRAND) * 100)}%` : 0, background: '#338ced', opacity: k === i ? 1 : 0.4 }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card title={`Modeller · ${year}`} hint={`${yearModels.length} model satırı. Ayrıntı için modele dokun.`}>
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
                    <tr key={x.popup} onClick={() => setOpenModel(x.popup)}
                      className="border-t border-neutral-800 cursor-pointer hover:bg-neutral-800">
                      <td className="py-1 pr-3 text-neutral-200">
                        <button type="button" aria-haspopup="dialog" className="text-left underline decoration-neutral-600 underline-offset-2 cursor-pointer">{x.brand} {x.model}</button>
                      </td>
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

        <Card title={`Hizmet araçları · ${year}`} hint="Toplam filoya dahil değil">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Hizmet aracı" value={summary.service[i]} prev={prev(summary.service)} />
          </div>
        </Card>

        <footer className="pb-6 text-[11px] leading-relaxed text-neutral-500">
          <p>
            Kaynak ({year}): {source
              ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{source.label}</a>
              : <>{LAST} faaliyet raporu ve “Bu yıl alınanlar” bölümündeki kaynaklar</>}.
            Kapasite türü sınıflandırması: <a href={CLASS_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline">{CLASS_SOURCE.label}</a>.
          </p>
          <p>Kapsam İETT filo tablolarıdır; Otobüs A.Ş. ve Özel Halk Otobüsü araçları dahil değildir.</p>
          {year >= 2024 && year <= LAST && <p>2024 ve 2025 sayıları birebir aynı görünüyor; 2025 raporundan ayrıca kontrol edilmeli.</p>}
        </footer>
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
      {openTender && <TenderPopup tender={openTender} onClose={() => setOpenTender(null)} />}
    </div>
  );
};
