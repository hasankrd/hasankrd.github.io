import React, { useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { HardHat, Landmark, RotateCcw, Route, TrainFront, X } from 'lucide-react';
import { MayorTerm, formatMayorDay } from '../data/mayorsData';
import { MayorLineEvent, MayorLineEventKind, SECTIONS_WITHOUT_START_DATE, getMayorLineEvents } from '../data/mayorLineEvents';
import { GOVERNMENT_SOURCES, getRulingPeriods } from '../data/governmentsData';
import { getOfficialMetroColor } from '../data/metroColors';

interface MayorDetailsCardProps {
  mayor: MayorTerm;
  hideRail?: boolean; // İETT modunda raylı sistem listeleri gösterilmez
  onClose: () => void;
  /** Satıra tıklanınca hattın detay panelini açar */
  onSelectLine?: (event: MayorLineEvent) => void;
  /** Hattı zaman çizgisindeki "Hat Seç" ile gösterir */
  onShowOnTimeline?: (event: MayorLineEvent) => void;
}

const formatKm = (km: number) =>
  `${km.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;

/** Listenin toplam uzunluğu; Bakanlığın yaptıkları varsa belediyeninkinden ayrı da yazılır */
function kmSummary(list: MayorLineEvent[]) {
  const sum = (events: MayorLineEvent[]) => events.reduce((total, e) => total + (e.km ?? 0), 0);
  const uab = sum(list.filter((e) => e.builder === 'UAB'));
  const total = sum(list);
  return { total, uab, other: total - uab };
}

const SECTIONS = [
  { kind: 'construction', title: 'İnşaatı başlayan', Icon: HardHat, color: 'text-amber-300' },
  { kind: 'restart', title: 'Duran inşaatı yeniden başlayan', Icon: RotateCcw, color: 'text-sky-300' },
  { kind: 'opening', title: 'Açılan', Icon: TrainFront, color: 'text-emerald-300' },
] as const;

export const MayorDetailsCard: React.FC<MayorDetailsCardProps> = ({ mayor, hideRail = false, onClose, onSelectLine, onShowOnTimeline }) => {
  const sectionRefs = useRef<Partial<Record<MayorLineEventKind, HTMLElement | null>>>({});
  const ruling = useMemo(() => getRulingPeriods(mayor), [mayor]);
  const events = useMemo(() => getMayorLineEvents(mayor.id), [mayor.id]);
  // Hükümet listesi 1983'ten başlar; hat kayıtları da eski dönemleri kapsamaz
  const beforeData = mayor.start.year < 1984;
  if (beforeData && Object.values(events).every((list) => list.length === 0)) hideRail = true;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${mayor.name} dönemi`}
        data-mayor-card
        onClick={(e) => e.stopPropagation()}
        className="relative w-[min(460px,94vw)] max-h-[85vh] flex flex-col rounded-2xl bg-neutral-950/98 border border-neutral-700 shadow-2xl text-left select-text"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
          title="Kapat (Esc)"
          aria-label="Kapat"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="shrink-0 p-4 pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2 pr-6">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: mayor.color }} />
            <span className="text-sm font-bold text-white">{mayor.name}</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-300">
            {mayor.partyFull}
            {mayor.role ? ` · ${mayor.role}` : ''}
          </div>
          <div className="mt-1 text-[11px] font-mono text-cyan-300">
            {formatMayorDay(mayor.start)} – {mayor.end ? formatMayorDay(mayor.end) : 'Görevde'}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {!hideRail && SECTIONS.map(({ kind, title, Icon, color }) =>
              kind === 'restart' && events[kind].length === 0 ? null : (
                <button
                  key={kind}
                  type="button"
                  onClick={() => sectionRefs.current[kind]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  title={`${title}: listeye git`}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10.5px] font-semibold cursor-pointer ${color}`}
                >
                  <Icon className="w-3 h-3" />
                  {kind === 'restart' ? 'Yeniden başlayan' : title}
                  <span className="font-mono font-bold text-white">{events[kind].length}</span>
                  {events[kind].length > 0 && (
                    <span className="font-mono text-neutral-300">· {formatKm(kmSummary(events[kind]).total)}</span>
                  )}
                </button>
              )
            )}
          </div>
        </div>

        <div className="min-h-0 overflow-y-auto p-4 pt-3 space-y-3">
          {beforeData ? (
            <p className="text-[11px] text-neutral-400">Bu dönem için ülke iktidarı bilgisi henüz eklenmedi.</p>
          ) : (
          <section data-kind="ruling">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-violet-300">
              <Landmark className="w-3.5 h-3.5" />
              Ülkede iktidar
            </h3>
            <ul className="mt-1 divide-y divide-neutral-800/70">
              {ruling.map((p) => (
                <li key={`${p.parties}-${p.start.year}-${p.start.month}`} className="py-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="text-[11.5px] font-semibold text-neutral-100">
                      {p.parties}
                      {p.type && <span className="ml-1.5 text-[10px] font-medium text-neutral-400">{p.type}</span>}
                    </span>
                    {ruling.length > 1 && (
                      <span className="text-[10px] font-mono text-cyan-300">
                        {formatMayorDay(p.start)} – {p.end ? formatMayorDay(p.end) : 'bugün'}
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] text-neutral-400">{p.partyNames}</div>
                  <div className="text-[10.5px] text-neutral-400">
                    Hükümet başkanı: {p.heads.join(', ')}
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-[10px] text-neutral-500">
              {GOVERNMENT_SOURCES.map((src, i) => (
                <React.Fragment key={src.url}>
                  {i > 0 && ' · '}
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="hover:text-sky-300 hover:underline">
                    {src.label}
                  </a>
                </React.Fragment>
              ))}
            </p>
          </section>
          )}
          <p className="text-[10px] text-neutral-500">
            Görev tarihleri:{' '}
            {mayor.sources.map((src, i) => (
              <React.Fragment key={src.url}>
                {i > 0 && ' · '}
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="hover:text-sky-300 hover:underline">
                  {src.label}
                </a>
              </React.Fragment>
            ))}
          </p>
          {!hideRail && SECTIONS.map(({ kind, title, Icon, color }) => {
            const list = events[kind];
            const km = kmSummary(list);
            if (kind === 'restart' && list.length === 0) return null;
            return (
              <section
                key={kind}
                data-kind={kind}
                ref={(el) => {
                  sectionRefs.current[kind] = el;
                }}
              >
                <h3 className={`flex items-center gap-1.5 text-xs font-bold ${color}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {title}
                  <span className="font-semibold text-neutral-500">({list.length})</span>
                </h3>
                {list.length > 0 && (
                  <p className="mt-0.5 text-[10.5px] text-neutral-300">
                    Toplam <b className="text-white">{formatKm(km.total)}</b>
                    {km.uab > 0 && (km.other > 0 ? ` (İBB ${formatKm(km.other)} · UAB ${formatKm(km.uab)})` : ' (UAB)')}
                  </p>
                )}
                {list.length === 0 ? (
                  <p className="mt-1 text-[11px] text-neutral-400">Bu dönemde kayıt yok.</p>
                ) : (
                  <ul className="mt-1 divide-y divide-neutral-800/70">
                    {list.map((e) => (
                      <li key={`${e.code}-${e.section}`} className="flex items-start gap-2 py-1.5">
                        <span
                          className="mt-0.5 shrink-0 min-w-[36px] px-1 py-0.5 rounded-md text-[10px] font-extrabold text-white text-center"
                          style={{
                            backgroundColor: getOfficialMetroColor(e.code) ?? '#52525b',
                            textShadow: '0 0 2px rgba(0,0,0,0.8)',
                          }}
                        >
                          {e.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onSelectLine?.(e)}
                            title="Hattın detaylarını aç"
                            className="text-left text-[11.5px] font-semibold text-neutral-100 hover:text-white hover:underline cursor-pointer"
                          >
                            {e.section}
                          </button>
                          {e.builder === 'UAB' && (
                            <span
                              title="Ulaştırma ve Altyapı Bakanlığı yaptı"
                              className="ml-1.5 px-1 py-px rounded bg-sky-500/20 border border-sky-500/40 text-[9px] font-bold text-sky-300"
                            >
                              UAB
                            </span>
                          )}
                          {e.note && <span className="block text-[10.5px] text-neutral-400">{e.note}</span>}
                          <button
                            type="button"
                            onClick={() => onShowOnTimeline?.(e)}
                            className="mt-1 flex w-fit items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-semibold text-emerald-300 cursor-pointer"
                          >
                            <Route className="w-3 h-3" />
                            Zaman çizgisinde göster
                          </button>
                        </div>
                        <span className="mt-0.5 shrink-0 text-[10.5px] font-mono text-cyan-300 text-right">
                          {e.dateText ?? formatMayorDay(e.date)}
                          <span className="block font-bold text-white">{e.km === null ? 'istasyon' : formatKm(e.km)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          {!hideRail && (
          <p className="pt-2 border-t border-neutral-800 text-[10px] leading-relaxed text-neutral-500">
            Liste olayın tarihine göredir; bir hattın inşaatı bir dönemde başlayıp başka bir dönemde açılmış olabilir.
            “UAB” etiketli kesimleri belediye değil, Ulaştırma ve Altyapı Bakanlığı yaptı. İnşaat başlangıcı için
            doğrulanabilir tarih bulunamayanlar: {SECTIONS_WITHOUT_START_DATE}. Uzunluklar haritadaki güzergâhtan
            ölçüldü, resmî değerlerden biraz farklı olabilir; inşaatı süren veya başlarken kapsamı daha geniş olan hatlarda
            planlanan uzunluk yazılıdır.
          </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
