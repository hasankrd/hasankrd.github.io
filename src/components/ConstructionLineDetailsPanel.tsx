import React, { useState } from 'react';
import { FutureProjectLine, PROJECT_CLASS_LABELS } from '../data/futureProjectsData';
import { InvestmentProgramCharts } from './InvestmentProgramCharts';
import { AlertTriangle, Building, Check, MapPin, ChevronDown, DraftingCompass, ExternalLink, FileText, HardHat, Landmark, History, Megaphone, Ruler, Train, TrainFront, X } from 'lucide-react';

interface ConstructionLineDetailsPanelProps {
  line: FutureProjectLine;
  onClose: () => void;
  onOpenRelatedLine?: (id: string) => void; // relatedLine bağlantısına tıklanınca o hattı açar
}

/**
 * Sağda açılan inşaat hattı detay paneli.
 * Uzatması yapılan mevcut hattın (ör. M1B) bilgileri burada gösterilmez;
 * yalnızca inşaat hattının kendi kaynaklı bilgileri yer alır.
 */
export const ConstructionLineDetailsPanel: React.FC<ConstructionLineDetailsPanelProps> = ({ line, onClose, onOpenRelatedLine }) => {
  const progress = line.progressPercent;
  const isProject = line.category === 'project';
  const [isChronologyOpen, setIsChronologyOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isProgramsOpen, setIsProgramsOpen] = useState(false);
  const [isPostsOpen, setIsPostsOpen] = useState(false);
  const [isVehiclesOpen, setIsVehiclesOpen] = useState(false);
  const [isTechOpen, setIsTechOpen] = useState(false);

  // Paylaşımları platform → hesap sırasıyla grupla
  const postGroups = (line.officialPosts || []).reduce<
    { platform: string; accounts: { account: string; posts: { url: string; date?: string; title?: string }[] }[] }[]
  >((groups, p) => {
    let g = groups.find((x) => x.platform === p.platform);
    if (!g) {
      g = { platform: p.platform, accounts: [] };
      groups.push(g);
    }
    let a = g.accounts.find((x) => x.account === p.account);
    if (!a) {
      a = { account: p.account, posts: [] };
      g.accounts.push(a);
    }
    a.posts.push({ url: p.url, date: p.date, title: p.title });
    return groups;
  }, []);

  // Aynı hattın diğer etabına bağlantı (inşaat ↔ proje)
  // İlgili hat bağlantıları (ör. inşaatı süren etap, devamındaki proje etabı); simge hedefin bölümüne göre
  const relatedLinks = [...(line.relatedLine ? [line.relatedLine] : []), ...(line.relatedLines ?? [])];
  const relatedLineButton =
    relatedLinks.length > 0 && onOpenRelatedLine ? (
      <div className="flex flex-col gap-1.5">
        {relatedLinks.map((rel) => (
          <button
            key={rel.id}
            type="button"
            onClick={() => onOpenRelatedLine(rel.id)}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-neutral-700 bg-neutral-800/70 hover:bg-neutral-700 px-3 py-2 text-[11px] font-semibold text-neutral-100 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {rel.id.startsWith('const-') ? (
                <HardHat className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <DraftingCompass className="w-3.5 h-3.5 text-indigo-300" />
              )}
              {rel.label}
            </span>
            <span aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    ) : null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="sm:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-[490] animate-in fade-in"
      />

      <aside
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className="fixed inset-x-0 bottom-0 sm:absolute sm:top-4 sm:right-4 sm:bottom-auto sm:left-auto z-[500] w-full sm:max-w-md lg:max-w-[460px] max-h-[85vh] bg-neutral-950/98 backdrop-blur-2xl border-t sm:border border-neutral-800 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden text-neutral-100 select-text pointer-events-auto animate-in slide-in-from-bottom duration-300 sm:animate-slide-in-right"
        aria-label={isProject ? 'Proje Hattı Detay Paneli' : 'İnşaat Hattı Detay Paneli'}
      >
        {/* Mobile handle */}
        <div onClick={onClose} className="sm:hidden flex items-center justify-center py-2 shrink-0 cursor-pointer">
          <div className="w-12 h-1.5 bg-neutral-700 hover:bg-neutral-600 rounded-full transition-colors" />
        </div>

        {/* Header */}
        <div className="px-4 sm:px-5 pt-1 sm:pt-4 pb-4 border-b border-neutral-800 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span
                style={{ backgroundColor: line.color }}
                className="px-2.5 py-1 rounded-xl text-white text-xs font-black tracking-wider uppercase shadow-lg flex items-center gap-1.5 border border-white/20"
              >
                <Train className="w-3.5 h-3.5" />
                <span>{line.code}</span>
              </span>
              <span
                className={`px-2.5 py-1 rounded-xl bg-neutral-900 border text-xs font-semibold flex items-center gap-1.5 ${
                  isProject ? 'border-indigo-500/40 text-indigo-300' : 'border-amber-500/40 text-amber-300'
                }`}
              >
                {isProject ? <DraftingCompass className="w-3.5 h-3.5" /> : <HardHat className="w-3.5 h-3.5" />}
                <span>{line.statusText}</span>
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white font-heading leading-tight">{line.name}</h2>
            <p className="text-[11px] text-neutral-400 mt-1 font-mono">
              {line.lengthKm ?? '—'} km • {line.stationCount ?? '—'} istasyon • {line.authority}
            </p>
            {line.projectClass && (
              <p className="text-[11px] text-indigo-300 mt-1">
                {line.projectClass}. sınıf · {PROJECT_CLASS_LABELS[line.projectClass]}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors border border-neutral-700/60 shrink-0 cursor-pointer"
            title="Paneli Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {/* Progress */}
          {progress !== undefined && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-3.5">
              <div className="flex items-center justify-between gap-3 text-xs mb-2">
                <span className="text-neutral-400">
                  Fiziki ilerleme <span className="font-mono font-bold text-white">%{progress.toLocaleString('tr-TR')}</span>
                </span>
                {line.targetYear && (
                  <span className="text-neutral-400 text-right">
                    Hedef açılış{' '}
                    <span className="font-mono font-bold text-white bg-neutral-950 px-1.5 py-0.5 rounded-lg border border-neutral-800">
                      {line.targetYear}
                    </span>
                  </span>
                )}
              </div>
              <div className="h-2 rounded-full bg-neutral-950 overflow-hidden border border-neutral-800">
                <div style={{ width: `${progress}%` }} className="h-full rounded-full bg-amber-400" />
              </div>
              {(line.progressAsOf || line.progressSource) && (
                <p className="text-[10px] text-neutral-500 mt-2">
                  {[line.progressAsOf, line.progressSource && `Kaynak: ${line.progressSource}`].filter(Boolean).join(' • ')}
                </p>
              )}
              {line.targetYear && line.targetSource && (
                <p className="text-[10px] text-neutral-500 mt-0.5">Hedef açılış kaynağı: {line.targetSource}</p>
              )}
            </div>
          )}

          {/* Öne çıkan not: hattın kapsamını/durumunu değiştiren önemli bilgi */}
          {line.notice && (
            <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{line.notice.title}</span>
              </div>
              <p className="text-xs text-neutral-100 leading-snug">{line.notice.text}</p>
              {line.notice.sources && line.notice.sources.length > 0 && (
                <p className="text-[10px] text-neutral-400 mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>Kaynak:</span>
                  {line.notice.sources.map((src, j) =>
                    src.url ? (
                      <a key={j} href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-neutral-600 hover:text-neutral-200">
                        {src.label}
                      </a>
                    ) : (
                      <span key={j} className="text-neutral-300">{src.label}</span>
                    )
                  )}
                </p>
              )}
            </div>
          )}

          {/* Project stages (proje aşamasındaki hatlar) */}
          {line.projectStages && line.projectStages.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-3.5">
              <p className="text-xs text-neutral-400 mb-3">Proje aşaması</p>
              <ol className="space-y-0">
                {line.projectStages.map((st, i) => {
                  const isLast = i === line.projectStages!.length - 1;
                  return (
                    <li key={i} className="relative flex gap-3 pb-3 last:pb-0">
                      {!isLast && (
                        <span
                          className={`absolute left-[9px] top-5 bottom-0 w-px ${
                            st.status === 'done' ? 'bg-indigo-400/70' : 'bg-neutral-700'
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 mt-0.5 w-[19px] h-[19px] shrink-0 rounded-full flex items-center justify-center border ${
                          st.status === 'done'
                            ? 'bg-indigo-500 border-indigo-400 text-white'
                            : st.status === 'current'
                            ? 'bg-neutral-950 border-amber-400 ring-2 ring-amber-400/30'
                            : 'bg-neutral-950 border-neutral-700'
                        }`}
                      >
                        {st.status === 'done' && <Check className="w-3 h-3" />}
                        {st.status === 'current' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold flex flex-wrap items-baseline gap-x-2">
                          <span
                            className={
                              st.status === 'done'
                                ? 'text-white'
                                : st.status === 'current'
                                ? 'text-amber-300'
                                : 'text-neutral-500'
                            }
                          >
                            {st.label}
                          </span>
                          {st.date && <span className="text-[10px] font-mono text-neutral-400">{st.date}</span>}
                        </p>
                        {st.note && <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">{st.note}</p>}
                        {st.sources && st.sources.length > 0 && (
                          <p className="text-[10px] text-neutral-500 mt-0.5 flex flex-wrap gap-x-2">
                            <span>Kaynak:</span>
                            {st.sources.map((src, j) =>
                              src.url ? (
                                <a
                                  key={j}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline decoration-neutral-600 hover:text-neutral-300"
                                >
                                  {src.label}
                                </a>
                              ) : (
                                // Bağlantısı olmayan belge kaynağı (ör. faaliyet raporu)
                                <span key={j} className="text-neutral-400">{src.label}</span>
                              )
                            )}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {line.targetYear && (
                <p className="text-[11px] text-neutral-400 mt-3 pt-2 border-t border-neutral-800">
                  Hedef açılış <span className="font-mono font-bold text-white">{line.targetYear}</span>
                  {line.targetSource && <span className="text-neutral-500"> • {line.targetSource}</span>}
                </p>
              )}
            </div>
          )}

          {/* Güzergah kaynağı */}
          {line.routeSource && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Güzergah ve istasyon konumları</span>
              </div>
              <p className="text-[11px] text-neutral-300 leading-snug">{line.routeSource.text}</p>
              {line.routeSource.sources && line.routeSource.sources.length > 0 && (
                <p className="text-[10px] text-neutral-500 mt-1 flex flex-wrap gap-x-2">
                  <span>Kaynak:</span>
                  {line.routeSource.sources.map((src, j) =>
                    src.url ? (
                      <a key={j} href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-neutral-600 hover:text-neutral-300">
                        {src.label}
                      </a>
                    ) : (
                      <span key={j}>{src.label}</span>
                    )
                  )}
                </p>
              )}
              {relatedLineButton && <div className="mt-2.5">{relatedLineButton}</div>}
            </div>
          )}

          {/* Güzergah kutusu olmayan hatlarda ilgili hat bağlantısı ayrı gösterilir */}
          {!line.routeSource && relatedLineButton}

          {/* Proje müellifi */}
          {line.designer && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1.5">
                <DraftingCompass className="w-3.5 h-3.5" />
                <span>Proje müellifi</span>
              </div>
              <p className="text-sm font-semibold text-white">{line.designer}</p>
              {line.designerSources && line.designerSources.length > 0 && (
                <p className="text-[10px] text-neutral-500 mt-1 flex flex-wrap gap-x-2">
                  <span>Kaynak:</span>
                  {line.designerSources.map((src, j) => (
                    <a key={j} href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-neutral-600 hover:text-neutral-300">
                      {src.label}
                    </a>
                  ))}
                </p>
              )}
            </div>
          )}

          {/* Progress details link */}
          {line.progressDetailsUrl && (
            <a
              href={line.progressDetailsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 p-3.5 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-200">İlerleme detayları</p>
                <p className="text-[11px] text-neutral-400 truncate">
                  Aylık ilerleme ve şantiye durumu için metrometre.com'a göz atın
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-amber-300 shrink-0" />
            </a>
          )}

          {/* Contractor & tender */}
          {line.contractor && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>Yüklenici</span>
              </div>
              <p className="text-sm font-semibold text-white">{line.contractor}</p>
              {(line.tenderDate || line.tenderAmount) && (
                <p className="text-[11px] text-neutral-400 mt-1">
                  İhale: {[line.tenderDate, line.tenderAmount].filter(Boolean).join(' · ')}
                </p>
              )}
              {line.contractorLinks && line.contractorLinks.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {line.contractorLinks.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>{l.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Collapsible technical details */}
          {line.technicalDetails && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsTechOpen((v) => !v)}
                aria-expanded={isTechOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <Ruler className="w-3.5 h-3.5 text-amber-300" />
                  Teknik Detaylar
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isTechOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isTechOpen && (
                <div className="px-3.5 pb-3.5 border-t border-neutral-800 pt-3 space-y-3">
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                    {line.technicalDetails.rows.map((r, i) => (
                      <React.Fragment key={i}>
                        <dt className="text-[11px] text-neutral-500">{r.label}</dt>
                        <dd className="text-[11px] text-neutral-200 text-right tabular-nums">{r.value}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                  {line.technicalDetails.notes && line.technicalDetails.notes.length > 0 && (
                    <ul className="space-y-1.5 list-disc pl-4">
                      {line.technicalDetails.notes.map((n, i) => (
                        <li key={i} className="text-[11px] text-neutral-300 leading-snug">{n}</li>
                      ))}
                    </ul>
                  )}
                  <p className="text-[10px] text-neutral-500 flex flex-wrap gap-x-2">
                    <span>Kaynak:</span>
                    {line.technicalDetails.sources.map((s, j) =>
                      s.url ? (
                        <a key={j} href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-neutral-600 hover:text-neutral-300">
                          {s.label}
                        </a>
                      ) : (
                        <span key={j}>{s.label}</span>
                      )
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Collapsible vehicles */}
          {line.vehicles && line.vehicles.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsVehiclesOpen((v) => !v)}
                aria-expanded={isVehiclesOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <TrainFront className="w-3.5 h-3.5 text-amber-300" />
                  Araçlar
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isVehiclesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isVehiclesOpen && (
                <dl className="px-3.5 pb-3.5 border-t border-neutral-800 pt-3 space-y-2.5">
                  {line.vehicles.map((v, i) => (
                    <div key={i}>
                      <dt className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">{v.label}</dt>
                      <dd className="text-xs text-neutral-200 leading-snug mt-0.5">{v.value}</dd>
                      <p className="text-[10px] text-neutral-500 mt-0.5 flex flex-wrap gap-x-2">
                        <span>Kaynak:</span>
                        {v.sources.map((s, j) => (
                          <a
                            key={j}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-neutral-600 hover:text-neutral-300"
                          >
                            {s.label}
                          </a>
                        ))}
                      </p>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          {/* Collapsible line chronology */}
          {line.chronology && line.chronology.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsChronologyOpen((v) => !v)}
                aria-expanded={isChronologyOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <History className="w-3.5 h-3.5 text-amber-300" />
                  Hat Kronolojisi
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isChronologyOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isChronologyOpen && (
                <ol className="px-3.5 pb-3.5 space-y-3 border-t border-neutral-800 pt-3">
                  {line.chronology.map((item, i) => (
                    <li key={i} className="relative pl-4">
                      <span
                        style={{ backgroundColor: line.color }}
                        className="absolute left-0 top-1.5 w-2 h-2 rounded-full"
                      />
                      <p className="text-[11px] font-mono font-bold text-amber-300">{item.date}</p>
                      <p className="text-xs text-neutral-200 leading-snug mt-0.5">{item.text}</p>
                      <p className="text-[10px] text-neutral-500 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span>Kaynak:</span>
                        {item.sources.map((s, j) =>
                          s.url ? (
                            <a
                              key={j}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-neutral-600 hover:text-neutral-300"
                            >
                              {s.label}
                            </a>
                          ) : (
                            // Bağlantısı olmayan belge kaynağı (ör. basılı/PDF rapor adı)
                            <span key={j} className="text-neutral-400">{s.label}</span>
                          )
                        )}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* Collapsible activity reports (faaliyet raporlarında hattın yıl yıl geçişi) */}
          {line.activityReports && line.activityReports.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsReportsOpen((v) => !v)}
                aria-expanded={isReportsOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <FileText className="w-3.5 h-3.5 text-amber-300" />
                  Faaliyet Raporlarında
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isReportsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isReportsOpen && (
                <ol className="px-3.5 pb-3.5 space-y-3 border-t border-neutral-800 pt-3">
                  {line.activityReports.map((r, i) => (
                    <li key={i} className="relative pl-4">
                      <span
                        style={{ backgroundColor: r.text ? line.color : undefined }}
                        className={`absolute left-0 top-1.5 w-2 h-2 rounded-full ${r.text ? '' : 'bg-neutral-700'}`}
                      />
                      <p className="text-[11px] font-mono font-bold text-amber-300">{r.year}</p>
                      {r.text ? (
                        <p className="text-xs text-neutral-200 leading-snug mt-0.5">{r.text}</p>
                      ) : (
                        <p className="text-xs text-neutral-500 italic leading-snug mt-0.5">Raporda hatla ilgili bilgi yok.</p>
                      )}
                      <p className="text-[10px] text-neutral-500 mt-1">
                        Kaynak: <span className="text-neutral-400">İBB {r.year} Yılı Faaliyet Raporu</span>
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* Collapsible investment programs (İBB Yatırım ve Hizmet Programı kalemleri) */}
          {line.investmentPrograms && line.investmentPrograms.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsProgramsOpen((v) => !v)}
                aria-expanded={isProgramsOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <Landmark className="w-3.5 h-3.5 text-amber-300" />
                  Yatırım Programlarında
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isProgramsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isProgramsOpen && (
                <div className="px-3.5 pb-3.5 space-y-4 border-t border-neutral-800 pt-3">
                  <InvestmentProgramCharts programs={line.investmentPrograms} />
                  {line.investmentPrograms.map((prog, i) => (
                    <div key={i}>
                      <p className="text-[11px] font-mono font-bold text-amber-300 mb-1.5">{prog.year} Yatırım Programı</p>
                      <ul className="space-y-1.5">
                        {prog.items.map((it, j) => (
                          <li key={j} className="rounded-lg bg-neutral-950/60 border border-neutral-800 px-2.5 py-1.5">
                            <p className="text-xs text-neutral-200 leading-snug flex flex-wrap items-center gap-1.5">
                              {it.foreignCredit && (
                                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                  Dış kredi
                                </span>
                              )}
                              <span>{it.name}</span>
                            </p>
                            <p className="text-[10px] text-neutral-400 mt-0.5 font-mono">
                              Bitiş {it.endYear} • {prog.year} tutarı{' '}
                              <span className="text-white font-bold">{it.amountThousandTL.toLocaleString('tr-TR')} bin TL</span>
                            </p>
                          </li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-neutral-500 mt-1">
                        Kaynak:{' '}
                        {prog.url ? (
                          <a href={prog.url} target="_blank" rel="noopener noreferrer" className="underline decoration-neutral-600 hover:text-neutral-300">
                            İBB {prog.year} Yatırım ve Hizmet Programı
                          </a>
                        ) : (
                          <span className="text-neutral-400">İBB {prog.year} Yatırım ve Hizmet Programı</span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Collapsible official posts */}
          {postGroups.length > 0 && (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsPostsOpen((v) => !v)}
                aria-expanded={isPostsOpen}
                className="w-full flex items-center justify-between gap-2 p-3.5 text-left hover:bg-neutral-800/40 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                  <Megaphone className="w-3.5 h-3.5 text-amber-300" />
                  Yetkili Paylaşımları
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform ${isPostsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isPostsOpen && (
                <div className="px-3.5 pb-3.5 border-t border-neutral-800 pt-3 space-y-3">
                  {postGroups.map((g) => (
                    <div key={g.platform}>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-neutral-500 mb-1.5">
                        {g.platform === 'X' ? 'Twitter / X' : g.platform}
                      </p>
                      <div className="space-y-2">
                        {g.accounts.map((a) => (
                          <div key={a.account}>
                            <p className="text-xs font-semibold text-neutral-200">{a.account}</p>
                            <div className="flex flex-col gap-1 mt-1">
                              {a.posts.map((p, i) => (
                                <a
                                  key={p.url}
                                  href={p.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-200 hover:text-white hover:border-neutral-600 transition-colors"
                                >
                                  <span className="flex items-center gap-1.5 min-w-0">
                                    <ExternalLink className="w-3 h-3 shrink-0 text-neutral-500" />
                                    <span className="truncate">{p.title || `Video ${i + 1}`}</span>
                                  </span>
                                  {p.date && <span className="font-mono text-[10px] text-neutral-500 shrink-0">{p.date}</span>}
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
