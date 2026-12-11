import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';
import { FutureProjectLine } from '../data/futureProjectsData';

type Programs = NonNullable<FutureProjectLine['investmentPrograms']>;

/**
 * Yatırım programlarındaki ana yapım kaleminin (dış kredi olmayan "…Metrosu" /
 * "…Metro Hattı Yapımı") yıllara göre tutarını ve bitiş yılını çizer.
 * Veri doğrudan investmentPrograms'tan türetilir; ayrı bir veri girilmez.
 */
const pickMain = (items: Programs[number]['items']) =>
  items.find((it) => !it.foreignCredit && /(Metrosu|Metro Hattı Yapımı)$/.test(it.name));

const W = 320;
const PAD = { l: 34, r: 8, t: 14, b: 22 };
const BAR = '#fcd34d'; // amber-300: bölümün vurgu rengi
const GRID = '#262626';
const AXIS = '#737373';

const ChartsBody: React.FC<{ programs: Programs; large?: boolean }> = ({ programs, large }) => {
  const rows = programs
    .map((p) => {
      const m = pickMain(p.items);
      return m ? { year: Number(p.year), amount: m.amountThousandTL, endYear: Number(m.endYear) } : null;
    })
    .filter((r): r is { year: number; amount: number; endYear: number } => r !== null && !isNaN(r.endYear))
    .sort((a, b) => a.year - b.year);

  if (rows.length < 2) return null;

  const plotW = W - PAD.l - PAD.r;
  const step = plotW / rows.length;
  const xc = (i: number) => PAD.l + step * i + step / 2;

  // --- Tutar çubuk grafiği (milyon TL) ---
  const H1 = 150;
  const plotH1 = H1 - PAD.t - PAD.b;
  const maxM = Math.max(...rows.map((r) => r.amount / 1000));
  const niceMax = Math.ceil(maxM / 500) * 500 || 1;
  const ticks1 = [0, niceMax / 2, niceMax];
  const y1 = (v: number) => PAD.t + plotH1 - (v / niceMax) * plotH1;
  const barW = Math.min(18, step - 6);

  // --- Bitiş yılı çizgi grafiği ---
  const H2 = 140;
  const plotH2 = H2 - PAD.t - PAD.b;
  const minY = Math.min(...rows.map((r) => r.endYear)) - 1;
  const maxY = Math.max(...rows.map((r) => r.endYear)) + 1;
  const y2 = (v: number) => PAD.t + plotH2 - ((v - minY) / (maxY - minY)) * plotH2;
  const ticks2: number[] = [];
  for (let v = minY; v <= maxY; v += 2) ticks2.push(v);
  const path = rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${xc(i).toFixed(1)},${y2(r.endYear).toFixed(1)}`).join(' ');

  const first = rows[0];
  const last = rows[rows.length - 1];

  const xLabels = (H: number) =>
    rows.map((r, i) => (
      <text key={r.year} x={xc(i)} y={H - 6} textAnchor="middle" fontSize="8.5" fill={AXIS} fontFamily="ui-monospace, monospace">
        {`'${String(r.year).slice(2)}`}
      </text>
    ));

  return (
    <div className={large ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      <figure className={`rounded-lg bg-neutral-950/60 border border-neutral-800 ${large ? 'p-4' : 'p-2.5'}`}>
        <figcaption className={`${large ? 'text-sm' : 'text-[11px]'} font-semibold text-neutral-200 mb-1`}>
          Programa yazılan yıllık tutar
          <span className={`block ${large ? 'text-xs' : 'text-[10px]'} font-normal text-neutral-500`}>Ana yapım kalemi, milyon TL (nominal)</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H1}`} className="w-full h-auto" role="img" aria-label="Yatırım programlarında ana yapım kaleminin yıllık tutarı">
          {ticks1.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y1(t)} y2={y1(t)} stroke={GRID} strokeWidth="1" />
              <text x={PAD.l - 4} y={y1(t) + 3} textAnchor="end" fontSize="8.5" fill={AXIS} fontFamily="ui-monospace, monospace">
                {t.toLocaleString('tr-TR')}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const v = r.amount / 1000;
            const h = Math.max(0, y1(0) - y1(v));
            const x = xc(i) - barW / 2;
            const big = v >= niceMax * 0.06;
            return (
              <g key={r.year}>
                {/* geniş, görünmez hover alanı */}
                <rect x={xc(i) - step / 2} y={PAD.t} width={step} height={plotH1} fill="transparent">
                  <title>{`${r.year} programı: ${r.amount.toLocaleString('tr-TR')} bin TL`}</title>
                </rect>
                {h > 0.5 && (
                  <path
                    d={`M${x},${y1(0)} V${y1(v) + Math.min(4, h)} Q${x},${y1(v)} ${x + Math.min(4, h)},${y1(v)} H${x + barW - Math.min(4, h)} Q${x + barW},${y1(v)} ${x + barW},${y1(v) + Math.min(4, h)} V${y1(0)} Z`}
                    fill={BAR}
                    pointerEvents="none"
                  />
                )}
                {big && (
                  <text x={xc(i)} y={y1(v) - 3} textAnchor="middle" fontSize="8" fill="#e5e5e5" fontFamily="ui-monospace, monospace" pointerEvents="none">
                    {Math.round(v).toLocaleString('tr-TR')}
                  </text>
                )}
              </g>
            );
          })}
          {xLabels(H1)}
        </svg>
        <p className={`${large ? 'text-xs' : 'text-[10px]'} text-neutral-500 mt-1 leading-snug`}>
          Birkaç bin TL'lik sembolik tutarlar grafikte sıfır gibi görünür; kesin değerler aşağıdaki listede. Çubuğun üzerine gelince tutar görünür.
        </p>
      </figure>

      <figure className={`rounded-lg bg-neutral-950/60 border border-neutral-800 ${large ? 'p-4' : 'p-2.5'}`}>
        <figcaption className={`${large ? 'text-sm' : 'text-[11px]'} font-semibold text-neutral-200 mb-1`}>
          Programa yazılan bitiş yılı
          <span className={`block ${large ? 'text-xs' : 'text-[10px]'} font-normal text-neutral-500`}>Ana yapım kalemi</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H2}`} className="w-full h-auto" role="img" aria-label="Yatırım programlarında ana yapım kaleminin bitiş yılı">
          {ticks2.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y2(t)} y2={y2(t)} stroke={GRID} strokeWidth="1" />
              <text x={PAD.l - 4} y={y2(t) + 3} textAnchor="end" fontSize="8.5" fill={AXIS} fontFamily="ui-monospace, monospace">
                {t}
              </text>
            </g>
          ))}
          <path d={path} fill="none" stroke={BAR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {rows.map((r, i) => (
            <g key={r.year}>
              <circle cx={xc(i)} cy={y2(r.endYear)} r="4" fill={BAR} stroke="#0a0a0a" strokeWidth="2" pointerEvents="none" />
              <rect x={xc(i) - step / 2} y={PAD.t} width={step} height={plotH2} fill="transparent">
                <title>{`${r.year} programı: bitiş ${r.endYear}`}</title>
              </rect>
            </g>
          ))}
          <text x={xc(0)} y={y2(first.endYear) + 13} textAnchor="middle" fontSize="8" fill="#e5e5e5" fontFamily="ui-monospace, monospace">
            {first.endYear}
          </text>
          <text x={xc(rows.length - 1)} y={y2(last.endYear) - 7} textAnchor="middle" fontSize="8" fill="#e5e5e5" fontFamily="ui-monospace, monospace">
            {last.endYear}
          </text>
          {xLabels(H2)}
        </svg>
        <p className={`${large ? 'text-xs' : 'text-[10px]'} text-neutral-500 mt-1 leading-snug`}>
          Program yılı {first.year} → {last.year} (+{last.year - first.year} yıl); öngörülen bitiş {first.endYear} → {last.endYear} (+{last.endYear - first.endYear} yıl).
        </p>
      </figure>
    </div>
  );
};

/** Panel içindeki küçük grafikler + tıklayınca açılan büyük görünüm (pop-up). */
export const InvestmentProgramCharts: React.FC<{ programs: Programs }> = ({ programs }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-neutral-800/90 text-neutral-200 border border-neutral-700 hover:bg-neutral-700 cursor-pointer"
          aria-label="Grafikleri büyük göster"
        >
          <Maximize2 className="w-3 h-3" /> Büyüt
        </button>
        <div onClick={() => setOpen(true)} className="cursor-zoom-in" title="Büyük görmek için tıkla">
          <ChartsBody programs={programs} />
        </div>
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[3000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-8"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Yatırım programı grafikleri"
          >
            <div
              className="relative w-full max-w-6xl max-h-full overflow-auto rounded-2xl border border-neutral-800 bg-neutral-950 p-4 sm:p-6 text-neutral-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm font-bold">İBB Yatırım ve Hizmet Programlarında</p>
                  <p className="text-[11px] text-neutral-400">Ana yapım kalemi, program yıllarına göre</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-neutral-800 text-neutral-300 cursor-pointer"
                  aria-label="Kapat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ChartsBody programs={programs} large />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
