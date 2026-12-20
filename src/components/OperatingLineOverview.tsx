import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, CalendarClock, ChevronLeft, ChevronRight, Clock, ExternalLink, Layers, Route, Timer, Users } from 'lucide-react';
import { OperatingLineProfile, RidershipYear, yearTotal } from '../data/operatingLineProfiles';

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const MONTHS_LONG = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const fmtInt = (v: number) => v.toLocaleString('tr-TR');
const fmtMillion = (v: number) => (v / 1_000_000).toLocaleString('tr-TR', { maximumFractionDigits: 1 });

/** Açılış tarihinden bugüne tamamlanan yıl sayısı. */
const yearsSince = (isoDate: string, now = new Date()) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  let years = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) years -= 1;
  return Math.max(0, years);
};

export const SourceLink: React.FC<{ label: string; url: string }> = ({ label, url }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-sky-300/90 hover:text-sky-200 underline decoration-sky-500/30 underline-offset-2"
  >
    <span>{label}</span>
    <ExternalLink className="w-3 h-3 shrink-0" />
  </a>
);

const Kpi: React.FC<{ icon: React.ReactNode; label: string; value: string; sub?: string; className?: string }> = ({
  icon,
  label,
  value,
  sub,
  className = '',
}) => (
  <div className={`${className} p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex flex-col shadow-sm min-w-0`}>
    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
      {icon}
      <span className="truncate">{label}</span>
    </span>
    <span className="text-lg font-black text-white mt-1 leading-tight">{value}</span>
    {sub && <span className="text-[10px] text-neutral-400 mt-0.5 leading-snug">{sub}</span>}
  </div>
);

// --- Aylık yolcu grafiği -------------------------------------------------------

const W = 340;
const H = 150;
const PAD = { l: 24, r: 4, t: 8, b: 20 };

export const niceCeil = (v: number) => {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = [1, 1.2, 1.5, 1.6, 1.8, 2, 2.5, 3, 4, 5, 6, 8, 10].find((c) => n <= c) ?? 10;
  return step * pow;
};

const MonthlyChart: React.FC<{ data: RidershipYear; months: (number | null)[]; yMax: number; color: string }> = ({
  data,
  months,
  yMax,
  color,
}) => {
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => setHover(null), [data.year]);

  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const slot = plotW / 12;
  const barW = slot * 0.66;
  const ticks = [0, yMax / 2, yMax];
  const vals = months.map((v) => v ?? -1);
  const maxIdx = vals.indexOf(Math.max(...vals));
  const shown = hover ?? maxIdx;
  const shownVal = months[shown];

  return (
    <div>
      <div className="h-9 flex items-end justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <div className="text-[10px] text-neutral-400">
            {MONTHS_LONG[shown]} {data.year}
            {hover === null && <span className="text-neutral-500"> · en yoğun ay</span>}
          </div>
          <div className="text-sm font-bold text-white font-mono leading-tight">
            {shownVal === null ? 'veri yok' : `${fmtInt(shownVal)} yolcu`}
          </div>
        </div>
        <span className="text-[9px] text-neutral-500 shrink-0">eksen: milyon yolcu</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label={`${data.year} yılı aylık yolcu sayıları grafiği`}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => {
          const y = PAD.t + plotH - (t / yMax) * plotH;
          return (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke="#262626" strokeWidth={1} />
              <text x={PAD.l - 5} y={y + 3} textAnchor="end" fontSize={9} fill="#737373" fontFamily="ui-monospace, monospace">
                {fmtMillion(t)}
              </text>
            </g>
          );
        })}
        {months.map((v, i) => {
          const h = ((v ?? 0) / yMax) * plotH;
          const x = PAD.l + i * slot + (slot - barW) / 2;
          const y = PAD.t + plotH - h;
          const active = i === shown;
          return (
            <g
              key={i}
              onMouseEnter={() => setHover(i)}
              onClick={() => setHover(i)}
              className="cursor-pointer"
            >
              <rect x={PAD.l + i * slot} y={PAD.t} width={slot} height={plotH} fill="transparent" />
              <rect
                x={x}
                y={y}
                width={barW}
                height={v === null ? 0 : Math.max(h, 1)}
                rx={2.5}
                fill={color}
                opacity={active ? 1 : 0.55}
                style={{ transition: 'y 300ms ease, height 300ms ease, opacity 150ms' }}
              />
              <text
                x={PAD.l + i * slot + slot / 2}
                y={H - 7}
                textAnchor="middle"
                fontSize={8.5}
                fill={active ? '#e5e5e5' : '#737373'}
                fontWeight={active ? 700 : 400}
              >
                {MONTHS[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};


/** Yıllık toplamlar; seçili yıl vurgulanır, bir yıla tıklanınca aylık grafik o yıla geçer. */
const YearlyChart: React.FC<{
  years: RidershipYear[]; // yeniden eskiye
  selectedYear: number;
  onSelectYear: (year: number) => void;
  color: string;
}> = ({ years, selectedYear, onSelectYear, color }) => {
  const [hover, setHover] = useState<number | null>(null);
  const asc = useMemo(() => [...years].sort((a, b) => a.year - b.year), [years]);
  const yMax = useMemo(() => niceCeil(Math.max(...asc.map((y) => yearTotal(y)))), [asc]);
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const slot = plotW / asc.length;
  const barW = slot * 0.66;
  const ticks = [0, yMax / 2, yMax];
  const shownYear = hover ?? selectedYear;
  const shown = asc.find((y) => y.year === shownYear) ?? asc[asc.length - 1];

  return (
    <div>
      <div className="h-9 flex items-end justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <div className="text-[10px] text-neutral-400">{shown.year} yılı toplamı</div>
          <div className="text-sm font-bold text-white font-mono leading-tight">{fmtInt(yearTotal(shown))} yolcu</div>
        </div>
        <span className="text-[9px] text-neutral-500 shrink-0">eksen: milyon yolcu</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Yıllara göre toplam yolcu sayıları grafiği"
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => {
          const y = PAD.t + plotH - (t / yMax) * plotH;
          return (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke="#262626" strokeWidth={1} />
              <text x={PAD.l - 5} y={y + 3} textAnchor="end" fontSize={9} fill="#737373" fontFamily="ui-monospace, monospace">
                {fmtMillion(t)}
              </text>
            </g>
          );
        })}
        {asc.map((d, i) => {
          const h = (yearTotal(d) / yMax) * plotH;
          const x = PAD.l + i * slot + (slot - barW) / 2;
          const y = PAD.t + plotH - h;
          const active = d.year === shownYear;
          const selected = d.year === selectedYear;
          return (
            <g
              key={d.year}
              onMouseEnter={() => setHover(d.year)}
              onClick={() => onSelectYear(d.year)}
              className="cursor-pointer"
            >
              <title>{`${d.year}: ${fmtInt(yearTotal(d))} yolcu`}</title>
              <rect x={PAD.l + i * slot} y={PAD.t} width={slot} height={plotH} fill="transparent" />
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(h, 1)}
                rx={2.5}
                fill={color}
                opacity={active ? 1 : 0.55}
                stroke={selected ? '#ffffff' : 'none'}
                strokeWidth={selected ? 1.2 : 0}
              />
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
    </div>
  );
};

const RidershipSection: React.FC<{ ridership: NonNullable<OperatingLineProfile['ridership']>; color: string }> = ({
  ridership,
  color,
}) => {
  const years = ridership.years; // yeniden eskiye
  const [idx, setIdx] = useState(0);
  const data = years[idx];
  // Yıllar arası karşılaştırma kolay olsun diye tüm yıllar aynı ölçekte çizilir
  const yMax = useMemo(
    () => niceCeil(Math.max(...years.flatMap((y) => (y.months ?? []).map((v) => v ?? 0)))),
    [years]
  );
  const prev = years[idx + 1];
  // Önceki yılın verisi yalnızca kısmi aylardan oluşuyorsa (hattın açıldığı yıl) değişim yüzdesi gösterilmez
  const prevPartial = !!prev?.partial || (!!prev?.months && prev.months.some((v) => v === null));
  const curPartial = !!data.partial || (!!data.months && data.months.some((v) => v === null));
  const change =
    prev && !prevPartial && !curPartial ? ((yearTotal(data) - yearTotal(prev)) / yearTotal(prev)) * 100 : null;
  const olderDisabled = idx >= years.length - 1;
  const newerDisabled = idx <= 0;
  // Hiçbir yılda aylık döküm yoksa (ör. TCDD raporları) yalnızca yıllık grafik gösterilir
  const monthlyAvailable = years.some((y) => y.months);

  if (!monthlyAvailable) {
    return (
      <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Yıllara Göre Yolcu Sayısı</span>
        </h3>
        <p className="text-[10px] text-neutral-500">
          {years[years.length - 1].year}–{years[0].year} · aylık döküm yayımlanmıyor; bir yıla dokununca ayrıntısı görünür
        </p>
        <YearlyChart
          years={years}
          selectedYear={data.year}
          onSelectYear={(y) => setIdx(Math.max(0, years.findIndex((d) => d.year === y)))}
          color={color}
        />
        <div className="text-[10px] text-neutral-500 leading-relaxed px-0.5 space-y-0.5">
          <p>
            <span className="text-neutral-400">{data.year} kaynağı:</span> {data.source}
          </p>
          {data.note && <p>Not: {data.note}</p>}
        </div>
        <div className="text-[10px] text-neutral-500 leading-relaxed space-y-1 pt-1 border-t border-neutral-800">
          <p>{ridership.scopeNote}</p>
          {ridership.sourceLinks && (
            <p className="flex flex-col gap-0.5">
              {ridership.sourceLinks.map((l) => (
                <SourceLink key={l.url} label={l.label} url={l.url} />
              ))}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-emerald-400" />
          <span>Aylık Yolcu Sayısı</span>
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIdx((i) => Math.min(i + 1, years.length - 1))}
            disabled={olderDisabled}
            aria-label="Önceki yıl"
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-300 hover:text-white hover:border-neutral-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="w-12 text-center text-sm font-black text-white font-mono">{data.year}</span>
          <button
            type="button"
            onClick={() => setIdx((i) => Math.max(i - 1, 0))}
            disabled={newerDisabled}
            aria-label="Sonraki yıl"
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-300 hover:text-white hover:border-neutral-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <span className="text-[10px] uppercase tracking-wider text-neutral-400">{data.year} toplamı</span>
        <span className="flex items-baseline gap-2">
          <span className="text-base font-black text-white font-mono">{fmtInt(yearTotal(data))}</span>
          {change !== null && (
            <span className={`text-[10px] font-mono ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {change >= 0 ? '+' : '−'}%{Math.abs(change).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ({prev.year}'e göre)
            </span>
          )}
        </span>
      </div>

      {data.months ? (
        <MonthlyChart data={data} months={data.months} yMax={yMax} color={color} />
      ) : (
        <div className="h-28 flex items-center justify-center rounded-xl border border-dashed border-neutral-800 text-[11px] text-neutral-500 text-center px-4">
          {data.year} faaliyet raporunda aylık döküm yok; yalnızca yıllık toplam verilmiş.
        </div>
      )}
      <div className="text-[10px] text-neutral-500 leading-relaxed px-0.5 space-y-0.5">
        <p>
          <span className="text-neutral-400">{data.year} kaynağı:</span> {data.source}
        </p>
        {data.reportedTotal === null && data.sum !== null && (
          <p>Raporda yıllık toplam verilmemiş; toplam aylardan hesaplandı.</p>
        )}
        {data.note && !/yıllık toplam sütunu yok|aylık döküm yok/.test(data.note) && <p>Not: {data.note}</p>}
      </div>

      <div className="pt-3 border-t border-neutral-800 space-y-1">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Yıllara Göre Yolcu Sayısı</span>
        </h3>
        <p className="text-[10px] text-neutral-500">
          {years[years.length - 1].year}–{years[0].year} · bir yıla dokununca aylık grafik o yıla geçer
        </p>
        <YearlyChart
          years={years}
          selectedYear={data.year}
          onSelectYear={(y) => setIdx(Math.max(0, years.findIndex((d) => d.year === y)))}
          color={color}
        />
      </div>

      <div className="text-[10px] text-neutral-500 leading-relaxed space-y-1 pt-1 border-t border-neutral-800">
        <p>{ridership.scopeNote}</p>
        {ridership.sourceLinks && (
          <p className="flex flex-col gap-0.5">
            {ridership.sourceLinks.map((l) => (
              <SourceLink key={l.url} label={l.label} url={l.url} />
            ))}
          </p>
        )}
      </div>
    </section>
  );
};

// --- Genel Bakış ----------------------------------------------------------------

export const OperatingLineOverview: React.FC<{
  profile: OperatingLineProfile;
  color: string;
  /** KPI kartlarının altına yerleştirilecek ek içerik (ör. "Depoları Göster"). */
  children?: React.ReactNode;
}> = ({ profile, color, children }) => {
  const o = profile.overview;
  const years = yearsSince(o.serviceStart);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5">
        <Kpi
          icon={<CalendarClock className="w-3.5 h-3.5 text-cyan-400" />}
          label="Hizmette"
          className="col-span-2"
          value={years > 0 ? `${years} yıl` : 'Yeni açıldı'}
          sub={o.serviceStartLabel}
        />
        <Kpi
          icon={<Route className="w-3.5 h-3.5 text-emerald-400" />}
          label="Uzunluk"
          value={`${o.lengthKm.toLocaleString('tr-TR')} km`}
          sub={o.lengthNote}
        />
        <Kpi icon={<Layers className="w-3.5 h-3.5 text-amber-400" />} label="İstasyon" value={`${o.stationCount}`} sub={o.stationNote} />
        <Kpi
          icon={<Timer className="w-3.5 h-3.5 text-purple-400" />}
          label="Sefer süresi"
          value={o.travelTime}
          sub={o.travelTimeNote}
        />
        {o.headway && (
          <Kpi
            icon={<Clock className="w-3.5 h-3.5 text-sky-400" />}
            label="Sefer sıklığı"
            value={o.headway}
            sub={o.headwayNote}
          />
        )}
      </div>
      <p className="text-[10px] text-neutral-500 -mt-1.5 px-0.5">
        Kaynak: <SourceLink label={o.source.label} url={o.source.url} />
      </p>

      {children}

      {profile.ridership && <RidershipSection ridership={profile.ridership} color={color} />}
    </div>
  );
};
