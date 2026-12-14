import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BarChart3, Box, Camera, ChevronLeft, ChevronRight, Cpu, X, Gauge, Layers, Ruler, ShieldCheck, Train, Users, Zap } from 'lucide-react';
import { OperatingLineVehicles as VehiclesData, VehiclePhotoGroup, VehicleSpec } from '../data/operatingLineProfiles';
import { SourceLink, niceCeil } from './OperatingLineOverview';

const VehicleModel3D = lazy(() => import('./VehicleModel3D'));

const Model3DSection: React.FC<{ model: NonNullable<VehiclesData['model3d']>; title: string }> = ({ model, title }) => {
  const [open, setOpen] = useState(false);
  const { note, ...spec } = model;

  // Açıkken Esc ile kapanır ve arka sayfa kaymaz
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <Box className="w-3.5 h-3.5 text-violet-400" />
          <span>3D Model</span>
          <span className="text-[8.5px] normal-case tracking-normal px-1.5 rounded-full bg-violet-500/15 text-violet-300">şematik</span>
        </h3>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border border-neutral-700 bg-neutral-950 text-neutral-200 hover:border-neutral-500 cursor-pointer"
        >
          Modeli aç
        </button>
      </div>
      <p className="text-[10px] text-neutral-500 leading-snug">{note}</p>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} 3D model`}
          >
            <div
              className="w-full max-w-5xl rounded-2xl bg-neutral-950 border border-neutral-800 shadow-2xl p-3 sm:p-4 space-y-2 text-xs text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Box className="w-4 h-4 text-violet-400" />
                  <span>{title} — 3D Model</span>
                  <span className="text-[9px] font-semibold px-1.5 rounded-full bg-violet-500/15 text-violet-300">şematik</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Kapat"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-300 hover:text-white hover:border-neutral-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <Suspense fallback={<div className="h-[60vh] rounded-xl bg-neutral-900 border border-neutral-800 animate-pulse" />}>
                <VehicleModel3D spec={spec} heightClass="h-[60vh] sm:h-[68vh]" />
              </Suspense>
              <p className="text-[10px] text-neutral-500 leading-snug">{note}</p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

const fmtInt = (v: number) => v.toLocaleString('tr-TR');

/** Araç tipleri için renkler: ilk tip hat rengi, diğerleri nötr tonlar. */
const typeColors = (types: string[], lineColor: string) => {
  const others = ['#a3a3a3', '#f59e0b', '#38bdf8', '#a78bfa'];
  const map: Record<string, string> = {};
  types.forEach((t, i) => (map[t] = i === 0 ? lineColor : others[(i - 1) % others.length]));
  return map;
};

const SPEC_ICONS: Record<string, React.ReactNode> = {
  'Maksimum hız': <Gauge className="w-3.5 h-3.5 text-purple-400" />,
  'Güç / besleme': <Zap className="w-3.5 h-3.5 text-amber-400" />,
  'Dizi formasyonu': <Train className="w-3.5 h-3.5 text-cyan-400" />,
  'Otomasyon seviyesi': <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
  'Ray açıklığı': <Ruler className="w-3.5 h-3.5 text-sky-400" />,
  'Ray profili': <Ruler className="w-3.5 h-3.5 text-neutral-400" />,
  'Pik saat kapasitesi': <Users className="w-3.5 h-3.5 text-rose-400" />,
};

const SpecRow: React.FC<{ spec: VehicleSpec }> = ({ spec }) => (
  <div className="py-2.5 first:pt-0 last:pb-0 space-y-1">
    <div className="flex items-start justify-between gap-3">
      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 shrink-0">
        {SPEC_ICONS[spec.label] ?? <Cpu className="w-3.5 h-3.5 text-neutral-400" />}
        <span>{spec.label}</span>
        {spec.provisional && (
          <span className="text-[8.5px] normal-case tracking-normal px-1.5 rounded-full bg-amber-500/15 text-amber-300">geçici</span>
        )}
        {spec.extra && (
          <span className="text-[8.5px] normal-case tracking-normal px-1.5 rounded-full bg-sky-500/15 text-sky-300">ek</span>
        )}
      </span>
      {spec.value ? (
        <strong className="text-xs font-bold text-white text-right">{spec.value}</strong>
      ) : (
        <span className="text-[10.5px] italic text-neutral-500 text-right">resmi kaynakta bulunamadı</span>
      )}
    </div>
    {spec.note && <p className="text-[10px] text-neutral-400 leading-snug">{spec.note}</p>}
    {spec.source && (
      <p className="text-[10px] text-neutral-500">
        Kaynak:{' '}
        {spec.source.url ? (
          <SourceLink label={spec.source.label} url={spec.source.url} />
        ) : (
          <span className="text-neutral-400">{spec.source.label}</span>
        )}
      </p>
    )}
  </div>
);

// --- Yıl yıl araç sayısı grafiği (araç tipine göre yığılmış) -------------------

const W = 340;
const H = 150;
const PAD = { l: 26, r: 4, t: 8, b: 20 };

const FleetChart: React.FC<{ data: VehiclesData; colors: Record<string, string>; types: string[] }> = ({
  data,
  colors,
  types,
}) => {
  const years = data.fleetByYear;
  const [sel, setSel] = useState(years[years.length - 1].year);
  const [hover, setHover] = useState<number | null>(null);
  const shownYear = hover ?? sel;
  const shown = years.find((y) => y.year === shownYear)!;
  const total = (y: (typeof years)[number]) => y.items.reduce((a, b) => a + b.count, 0);
  const yMax = niceCeil(Math.max(...years.map(total)));

  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const slot = plotW / years.length;
  const barW = Math.min(slot * 0.62, 18);
  const ticks = [0, yMax / 2, yMax];

  return (
    <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
        <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
        <span>Yıllara Göre Araç Sayısı</span>
      </h3>

      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <span className="text-[10px] uppercase tracking-wider text-neutral-400">{shown.year}</span>
        <span className="flex items-baseline gap-2 text-right">
          <span className="text-[10px] text-neutral-400">
            {shown.items.map((it) => `${it.type} ${it.count}`).join(' + ')}
          </span>
          <span className="text-base font-black text-white font-mono">{fmtInt(total(shown))}</span>
          <span className="text-[10px] text-neutral-400">{data.unit}</span>
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Yıllara göre araç sayısı grafiği"
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => {
          const y = PAD.t + plotH - (t / yMax) * plotH;
          return (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke="#262626" strokeWidth={1} />
              <text x={PAD.l - 5} y={y + 3} textAnchor="end" fontSize={9} fill="#737373" fontFamily="ui-monospace, monospace">
                {fmtInt(t)}
              </text>
            </g>
          );
        })}
        {years.map((d, i) => {
          const active = d.year === shownYear;
          const selected = d.year === sel;
          const x = PAD.l + i * slot + (slot - barW) / 2;
          let acc = 0;
          return (
            <g key={d.year} onMouseEnter={() => setHover(d.year)} onClick={() => setSel(d.year)} className="cursor-pointer">
              <title>{`${d.year}: ${d.items.map((it) => `${it.type} ${it.count}`).join(', ')} — toplam ${total(d)} ${data.unit}`}</title>
              <rect x={PAD.l + i * slot} y={PAD.t} width={slot} height={plotH} fill="transparent" />
              {types.map((t) => {
                const it = d.items.find((x) => x.type === t);
                if (!it) return null;
                const h = (it.count / yMax) * plotH;
                acc += h;
                return (
                  <rect
                    key={t}
                    x={x}
                    y={PAD.t + plotH - acc}
                    width={barW}
                    height={Math.max(h, 1)}
                    fill={colors[t]}
                    opacity={active ? 1 : 0.55}
                  />
                );
              })}
              {selected && (
                <rect
                  x={x - 0.6}
                  y={PAD.t + plotH - acc - 0.6}
                  width={barW + 1.2}
                  height={acc + 1.2}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.2}
                />
              )}
              <text
                x={PAD.l + i * slot + slot / 2}
                y={H - 7}
                textAnchor="middle"
                fontSize={8.5}
                fill={active ? '#e5e5e5' : '#737373'}
                fontWeight={active ? 700 : 400}
              >
                {`'${String(d.year).slice(2)}`}
              </text>
            </g>
          );
        })}
      </svg>

      {types.length > 1 && (
        <div className="flex flex-wrap gap-3 px-0.5">
          {types.map((t) => (
            <span key={t} className="flex items-center gap-1.5 text-[10px] text-neutral-300">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[t] }} />
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="text-[10px] text-neutral-500 leading-relaxed space-y-0.5 pt-1 border-t border-neutral-800">
        <p>
          <span className="text-neutral-400">{shown.year} kaynağı:</span> {shown.source}
        </p>
        {shown.note && <p>{shown.note}</p>}
      </div>
    </section>
  );
};

// --- Araç fotoğrafları (tipe göre sekmeli galeri + ortada açılan büyük görünüm) ---

const PhotoGallery: React.FC<{ groups: VehiclePhotoGroup[]; colors: Record<string, string> }> = ({ groups, colors }) => {
  const [gi, setGi] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const group = groups[gi];
  const photos = group.photos;

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, photos.length]);

  const cur = open !== null ? photos[open] : null;

  return (
    <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
        <Camera className="w-3.5 h-3.5 text-sky-400" />
        <span>Araç Fotoğrafları</span>
      </h3>
      {groups.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {groups.map((g, i) => (
            <button
              key={g.type}
              type="button"
              onClick={() => setGi(i)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer flex items-center gap-1.5 ${
                i === gi
                  ? 'bg-neutral-800 border-neutral-600 text-white'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: colors[g.type] ?? '#737373' }} />
              {g.title}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {photos.map((ph, i) => (
          <button
            key={ph.url}
            type="button"
            onClick={() => setOpen(i)}
            className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 cursor-zoom-in"
            aria-label={`Büyüt: ${ph.caption}`}
          >
            <img
              src={ph.thumb}
              alt={ph.caption}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 px-2 py-1 bg-gradient-to-t from-black/85 to-transparent text-[9.5px] text-neutral-100 text-left leading-tight line-clamp-2">
              {ph.caption}
            </span>
          </button>
        ))}
      </div>
      <p className="text-[10px] text-neutral-500 leading-snug">
        Fotoğraflar Wikimedia Commons'tan, yazar ve lisans bilgisiyle; büyütmek için dokunun.
      </p>

      {cur &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={cur.caption}
          >
            <div className="w-full max-w-5xl space-y-2 text-xs text-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[group.type] ?? '#737373' }} />
                  {group.title}
                  <span className="text-[10px] font-mono text-neutral-400">
                    {open! + 1}/{photos.length}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  aria-label="Kapat"
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-300 hover:text-white hover:border-neutral-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="relative rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 flex items-center justify-center">
                <img src={cur.url} alt={cur.caption} className="max-h-[75vh] w-auto max-w-full object-contain" />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))}
                      aria-label="Önceki fotoğraf"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-black/60 border border-neutral-700 text-white hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpen((i) => (i === null ? i : (i + 1) % photos.length))}
                      aria-label="Sonraki fotoğraf"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-black/60 border border-neutral-700 text-white hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
              <p className="text-[11.5px] text-neutral-200">{cur.caption}</p>
              <p className="text-[10px] text-neutral-400">
                📷 {cur.credit} ·{' '}
                <SourceLink label="Kaynak sayfası" url={cur.sourceUrl} />
              </p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

// --- Araçlar sekmesi -------------------------------------------------------------

export const OperatingLineVehicles: React.FC<{
  data: VehiclesData;
  color: string;
  /** Modal başlığı için hat adı/kodu. */
  title?: string;
  /** En üstte gösterilecek içerik ("Depoları Göster"). */
  children?: React.ReactNode;
}> = ({ data, color, title, children }) => {
  // Tüm yıllarda geçen tipler, ilk görünme sırasına göre
  const types = useMemo(() => {
    const seen: string[] = [];
    data.fleetByYear.forEach((y) => y.items.forEach((it) => !seen.includes(it.type) && seen.push(it.type)));
    data.summary.forEach((it) => !seen.includes(it.type) && seen.push(it.type));
    return seen;
  }, [data]);
  const colors = useMemo(() => typeColors(types, color), [types, color]);
  const summaryTotal = data.summary.reduce((a, b) => a + b.count, 0);

  return (
    <div className="space-y-4">
      {children}

      {/* Özet: hangi araçtan kaç tane */}
      <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>Filo Özeti</span>
          </h3>
          {data.summary.length > 0 && (
            <span className="text-[10px] text-neutral-500 font-mono">{data.summaryLabel ?? `${data.summaryYear} raporu`}</span>
          )}
        </div>
        <div className="space-y-1.5">
          {data.summary.length === 0 && (
            <p className="text-[10.5px] italic text-neutral-500">Hat bazlı araç sayısı resmi kaynakta bulunamadı.</p>
          )}
          {data.summary.map((it) => (
            <div key={it.type} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-neutral-200">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[it.type] }} />
                {it.type}
              </span>
              <span className="text-xs font-mono text-neutral-200">
                {fmtInt(it.count)} {data.unit}
              </span>
            </div>
          ))}
          {data.summary.length > 1 && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-neutral-800">
              <span className="text-[10.5px] uppercase tracking-wider text-neutral-400">Toplam</span>
              <span className="text-sm font-black font-mono text-white">
                {fmtInt(summaryTotal)} {data.unit}
              </span>
            </div>
          )}
        </div>
        {data.summaryNote && <p className="text-[10px] text-neutral-500 leading-snug">{data.summaryNote}</p>}
      </section>

      {data.photos && data.photos.length > 0 && <PhotoGallery groups={data.photos} colors={colors} />}

      {/* Teknik özellikler */}
      <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>Teknik Özellikler</span>
        </h3>
        <div className="divide-y divide-neutral-800">
          {data.specs.map((s) => (
            <SpecRow key={s.label} spec={s} />
          ))}
        </div>
      </section>

      {data.model3d && <Model3DSection model={data.model3d} title={title ?? 'Araç'} />}

      {data.fleetByYear.length > 0 && <FleetChart data={data} colors={colors} types={types} />}

      <div className="text-[10px] text-neutral-500 leading-relaxed space-y-1">
        <p>{data.scopeNote}</p>
        {data.sourceLinks && (
          <p className="flex flex-col gap-0.5">
            {data.sourceLinks.map((l) => (
              <SourceLink key={l.url} label={l.label} url={l.url} />
            ))}
          </p>
        )}
      </div>
    </div>
  );
};
