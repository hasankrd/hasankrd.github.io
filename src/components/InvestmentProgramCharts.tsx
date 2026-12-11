import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { FutureProjectLine } from '../data/futureProjectsData';

type Programs = NonNullable<FutureProjectLine['investmentPrograms']>;
type Item = Programs[number]['items'][number];

/**
 * Yatırım programı kalemlerinin program yıllarına göre tutar grafikleri.
 * Veri doğrudan investmentPrograms'tan türetilir; ayrı bir veri girilmez.
 * Kalem adları yıllar arasında küçük farklar gösterebildiği için eşleştirme
 * ad kalıbıyla yapılır.
 */
interface Series {
  title: string;
  foreignCredit?: boolean;
  match?: (it: Item) => boolean; // yoksa "toplam" serisidir
}

const isMetro = (it: Item) => /(Metrosu|Metro Hattı Yapımı)$/.test(it.name);
const isKontrol = (it: Item) => /Kontrollük/.test(it.name);
const isArac = (it: Item) => /Araç Alımı/.test(it.name);

const SERIES: Series[] = [
  { title: 'Toplam' },
  { title: 'Sefaköy-Avcılar-Beylikdüzü Metro Hattı Kontrollük, Mühendislik ve Danışmanlık Hizmet Alımı', match: (it) => !it.foreignCredit && isKontrol(it) },
  { title: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', match: (it) => !it.foreignCredit && isMetro(it) },
  { title: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', match: (it) => !it.foreignCredit && isArac(it) },
  { title: 'Sefaköy-Avcılar-Beylikdüzü Metrosu', foreignCredit: true, match: (it) => !!it.foreignCredit && isMetro(it) },
  { title: 'Sefaköy-Beylikdüzü Metro Hattı Araç Alımı', foreignCredit: true, match: (it) => !!it.foreignCredit && isArac(it) },
];

interface Point {
  year: number;
  amount: number | null; // bin TL; null = o yılın programında kalem yok
  endYear?: string;
}

const buildPoints = (programs: Programs, s: Series): Point[] =>
  programs
    .map((p) => {
      const year = Number(p.year);
      if (!s.match) {
        // Toplam: dış kredi tablosu ana kalemlerin tekrarı olduğundan yalnızca dış kredisiz kalemler toplanır
        const own = p.items.filter((it) => !it.foreignCredit);
        return { year, amount: own.length ? own.reduce((a, it) => a + it.amountThousandTL, 0) : null };
      }
      const it = p.items.find(s.match);
      return { year, amount: it ? it.amountThousandTL : null, endYear: it?.endYear };
    })
    .sort((a, b) => a.year - b.year);

const W = 320;
const PAD = { l: 38, r: 8, t: 16, b: 22 };
const H = 160;
const BAR = '#fcd34d'; // amber-300: bölümün vurgu rengi
const BAR_FC = '#7dd3fc'; // sky-300: "Dış kredi" etiketinin rengi
const GRID = '#262626';
const AXIS = '#737373';
const MONO = 'ui-monospace, monospace';

const niceCeil = (v: number) => {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 4 ? 4 : n <= 5 ? 5 : 10;
  return step * pow;
};

const fmt = (v: number) => v.toLocaleString('tr-TR', { maximumFractionDigits: v < 10 ? 1 : 0 });

const BarChart: React.FC<{ points: Point[]; color: string; large?: boolean }> = ({ points, color, large }) => {
  const max = Math.max(0, ...points.map((p) => p.amount ?? 0));
  const inMillions = max >= 100000; // ≥ 100 milyon TL ise milyon TL, değilse bin TL
  const div = inMillions ? 1000 : 1;
  const unit = inMillions ? 'milyon TL' : 'bin TL';
  const top = niceCeil(max / div);
  const ticks = [0, top / 2, top];

  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const step = plotW / points.length;
  const barW = Math.min(18, step - 6);
  const xc = (i: number) => PAD.l + step * i + step / 2;
  const y = (v: number) => PAD.t + plotH - (v / top) * plotH;

  return (
    <div>
      <p className={`${large ? 'text-xs' : 'text-[10px]'} text-neutral-500 mb-1`}>Programa yazılan tutar, {unit} (nominal)</p>
      <svg viewBox={`0 0 ${W} ${H}`} className={`w-full h-auto ${large ? "max-h-[60vh]" : ""}`} role="img" aria-label={`Yıllara göre tutar, ${unit}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
            <text x={PAD.l - 4} y={y(t) + 3} textAnchor="end" fontSize="8.5" fill={AXIS} fontFamily={MONO}>
              {fmt(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const v = p.amount === null ? null : p.amount / div;
          const h = v === null ? 0 : Math.max(0, y(0) - y(v));
          const r = Math.min(4, h);
          const x = xc(i) - barW / 2;
          const label = v !== null && (large || v >= top * 0.06);
          const tip =
            p.amount === null
              ? `${p.year} programında bu kalem yok`
              : `${p.year} programı: ${p.amount.toLocaleString('tr-TR')} bin TL${p.endYear ? ` • bitiş ${p.endYear}` : ''}`;
          return (
            <g key={p.year}>
              {h > 0.5 && (
                <path
                  d={`M${x},${y(0)} V${y(v!) + r} Q${x},${y(v!)} ${x + r},${y(v!)} H${x + barW - r} Q${x + barW},${y(v!)} ${x + barW},${y(v!) + r} V${y(0)} Z`}
                  fill={color}
                  pointerEvents="none"
                />
              )}
              {label && (
                <text x={xc(i)} y={y(v!) - 3} textAnchor="middle" fontSize={large ? 6.5 : 7.5} fill="#e5e5e5" fontFamily={MONO} pointerEvents="none">
                  {inMillions && v! < 1 ? `${p.amount!.toLocaleString('tr-TR')} bin` : fmt(v!)}
                </text>
              )}
              {v === null && (
                <text x={xc(i)} y={y(0) - 3} textAnchor="middle" fontSize="7" fill="#525252" fontFamily={MONO} pointerEvents="none">
                  yok
                </text>
              )}
              {/* geniş, görünmez hover alanı */}
              <rect x={xc(i) - step / 2} y={PAD.t} width={step} height={plotH} fill="transparent">
                <title>{tip}</title>
              </rect>
              <text x={xc(i)} y={H - 6} textAnchor="middle" fontSize="8.5" fill={AXIS} fontFamily={MONO}>
                {`'${String(p.year).slice(2)}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const ChartCard: React.FC<{ programs: Programs; index: number; large?: boolean }> = ({ programs, index, large }) => {
  const s = SERIES[index];
  const points = buildPoints(programs, s);
  return (
    <figure className={`rounded-lg bg-neutral-950/60 border border-neutral-800 ${large ? 'p-4 sm:p-5' : 'p-2.5'}`}>
      <figcaption className={`${large ? 'text-base' : 'text-[11px] pr-14'} font-semibold text-neutral-200 mb-1 leading-snug`}>
        <span className={`${large ? 'text-xs' : 'text-[10px]'} font-mono text-neutral-500 mr-1.5`}>
          {index + 1}/{SERIES.length}
        </span>
        {s.foreignCredit && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 mr-1.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 align-middle">
            Dış kredi
          </span>
        )}
        {s.title}
      </figcaption>
      <BarChart points={points} color={s.foreignCredit ? BAR_FC : BAR} large={large} />
      <p className={`${large ? 'text-xs' : 'text-[10px]'} text-neutral-500 mt-1 leading-snug`}>
        {!s.match
          ? 'Dış kredisiz kalemlerin toplamı. Dış kredili yatırımlar tablosu aynı kalemleri tekrar listelediği için toplama eklenmedi.'
          : points.some((p) => p.amount === null)
            ? '"yok": o yılın programında bu kalem bulunmuyor.'
            : ''}{' '}
        Birkaç bin TL'lik tutarlar çok küçük çubuk olarak görünür; üzerine gelince kesin tutar ve bitiş yılı görünür.
      </p>
    </figure>
  );
};

const ArrowButton: React.FC<{ dir: 'prev' | 'next'; onClick: () => void; large?: boolean }> = ({ dir, onClick, large }) => {
  const Icon = dir === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={dir === 'prev' ? 'Önceki grafik' : 'Sonraki grafik'}
      className={`shrink-0 flex items-center justify-center rounded-full bg-neutral-800/90 border border-neutral-700 text-neutral-100 hover:bg-neutral-700 cursor-pointer ${
        large ? 'w-11 h-11 sm:w-12 sm:h-12' : 'w-7 h-7'
      }`}
    >
      <Icon className={large ? 'w-6 h-6' : 'w-4 h-4'} />
    </button>
  );
};

const Dots: React.FC<{ index: number; onSelect: (i: number) => void }> = ({ index, onSelect }) => (
  <div className="flex justify-center gap-1.5 mt-2">
    {SERIES.map((_, i) => (
      <button
        key={i}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(i);
        }}
        aria-label={`${i + 1}. grafik`}
        className={`w-2 h-2 rounded-full cursor-pointer ${i === index ? 'bg-amber-300' : 'bg-neutral-700 hover:bg-neutral-500'}`}
      />
    ))}
  </div>
);

/** Panel içindeki grafik (oklarla gezilir) + tıklayınca açılan büyük görünüm (pop-up). */
export const InvestmentProgramCharts: React.FC<{ programs: Programs }> = ({ programs }) => {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const n = SERIES.length;
  const prev = () => setIndex((i) => (i - 1 + n) % n);
  const next = () => setIndex((i) => (i + 1) % n);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (programs.length < 2) return null;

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
          <ChartCard programs={programs} index={index} />
        </div>
        <div className="flex items-center justify-between mt-2">
          <ArrowButton dir="prev" onClick={prev} />
          <Dots index={index} onSelect={setIndex} />
          <ArrowButton dir="next" onClick={next} />
        </div>
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[3000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-8"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Yatırım programı grafikleri"
          >
            <div
              className="relative w-full max-w-5xl max-h-full overflow-auto rounded-2xl border border-neutral-800 bg-neutral-950 p-3 sm:p-6 text-neutral-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm font-bold">İBB Yatırım ve Hizmet Programlarında</p>
                  <p className="text-[11px] text-neutral-400">Kalemler program yıllarına göre • ← → tuşlarıyla da gezilebilir</p>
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
              <div className="flex items-center gap-2 sm:gap-4">
                <ArrowButton dir="prev" onClick={prev} large />
                <div className="flex-1 min-w-0">
                  <ChartCard programs={programs} index={index} large />
                </div>
                <ArrowButton dir="next" onClick={next} large />
              </div>
              <Dots index={index} onSelect={setIndex} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
