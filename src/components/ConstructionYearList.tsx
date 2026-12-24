import React from 'react';
import { FutureProjectLine, UNDER_CONSTRUCTION_LINES } from '../data/futureProjectsData';
import { SegmentYearInfo, toMapLine } from '../data/constructionHistory';

interface Props {
  year: number;
  items: SegmentYearInfo[];
  selectedId?: string;
  onSelectLine: (line: FutureProjectLine | null) => void;
  onShowOnMap: () => void;
  /** Güncel listenin içinde ek bölüm olarak gösterilirken */
  embedded?: boolean;
}

const SourceLink: React.FC<{ label: string; url?: string }> = ({ label, url }) =>
  url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="underline text-sky-300 hover:text-sky-200"
    >
      {label}
    </a>
  ) : (
    <span>{label}</span>
  );

export const ConstructionYearList: React.FC<Props> = ({ year, items, selectedId, onSelectLine, onShowOnMap, embedded }) => {
  const card = ({ segment: s, stopped, badges, openedThisYear, pauses }: SegmentYearInfo) => {
    const selected = selectedId === s.id;
    const current = UNDER_CONSTRUCTION_LINES.find((l) => l.id === s.futureLineId);
    const select = () => {
      onSelectLine(selected ? null : toMapLine(s));
      if (!selected && window.innerWidth < 768) onShowOnMap();
    };
    return (
      <div
        key={s.id}
        onClick={select}
        className={`rounded-2xl border p-3 cursor-pointer space-y-1.5 ${
          selected
            ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/50'
            : 'bg-neutral-900/60 border-neutral-800/80 hover:border-neutral-700'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <span style={{ backgroundColor: s.color }} className="px-2.5 py-1 rounded-xl font-black text-xs text-white shrink-0 min-w-[48px] text-center">
            {s.code}
          </span>
          <div className="min-w-0">
            <h3 className="font-bold text-xs sm:text-sm text-white leading-tight">{s.section}</h3>
            <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
              {s.authority} • {s.km ?? '—'} km
            </p>
          </div>
        </div>
        {(stopped || badges.length > 0) && (
          <div className="flex flex-wrap gap-1">
            {stopped && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">Duruyor</span>}
            {badges.map((b) => (
              <span key={b} className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">{b}</span>
            ))}
          </div>
        )}
        <p className="text-[11px] text-neutral-300">
          Başlangıç: {s.startText} (<SourceLink {...s.source} />)
        </p>
        {openedThisYear.length > 0 && (
          <p className="text-[11px] text-emerald-300">
            {year} yılında açılan:{' '}
            {openedThisYear.map((o) => o.text).join(', ')}
          </p>
        )}
        {pauses.map((p) => (
          <p key={p.from.year * 12 + p.from.month} className="text-[11px] text-neutral-400 leading-snug">
            {p.text}{' '}
            {p.sources.map((src, i) => (
              <React.Fragment key={src.label}>
                {i > 0 && ', '}
                <SourceLink {...src} />
              </React.Fragment>
            ))}
          </p>
        ))}
        {s.note && <p className="text-[11px] text-neutral-500 leading-snug">{s.note}</p>}
        {current && !embedded && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectLine(current);
            }}
            className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
          >
            Bugünkü durumu ve detayları gör →
          </button>
        )}
      </div>
    );
  };

  if (embedded) return <>{items.map(card)}</>;

  const working = items.filter((i) => !i.stopped);
  const stoppedItems = items.filter((i) => i.stopped);
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
      {items.length === 0 && (
        <p className="py-12 text-center text-neutral-400 text-xs">{year} yılı için kayıtlı bir inşaat yok.</p>
      )}
      {working.map(card)}
      {stoppedItems.length > 0 && <span className="block px-1 pt-2 text-[11px] font-semibold text-red-300">İnşaatı duranlar</span>}
      {stoppedItems.map(card)}
      <p className="px-1 pt-2 text-[10px] text-neutral-500 leading-snug">
        Başlangıç tarihi doğrulanamayan kesimler (T2 nostaljik tramvay, T3 Kadıköy – Moda, M1’in Esenler sonrası uzatmaları,
        Aksaray – Yenikapı, F3) listede yoktur.
      </p>
    </div>
  );
};
