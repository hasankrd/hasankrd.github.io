import React, { useMemo, useState } from 'react';
import { matchesSearch } from '../utils/searchUtils';
import { FutureProjectLine, PLANNED_PROJECT_LINES, PROJECT_CLASS_LABELS, UNDER_CONSTRUCTION_LINES } from '../data/futureProjectsData';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  DraftingCompass,
  HardHat,
  Layers,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ConstructionYearList } from './ConstructionYearList';
import { FIRST_CONSTRUCTION_YEAR, getSegmentsInYear } from '../data/constructionHistory';

interface ConstructionLinesModalProps {
  isOpen: boolean;
  mode?: 'construction' | 'project'; // inşaatı devam edenler veya proje aşamasındakiler
  onClose: () => void; // paneli kapatır ve seçili hattı haritadan kaldırır
  onMinimize?: () => void; // seçimi koruyarak paneli gizler (mobilde haritayı göstermek için)
  selectedLine: FutureProjectLine | null;
  onSelectLine: (line: FutureProjectLine | null) => void;
  currentDate: { year: number; month: number };
  onChangeDate: (date: { year: number; month: number }) => void;
}

export const ConstructionLinesModal: React.FC<ConstructionLinesModalProps> = ({
  isOpen,
  mode = 'construction',
  onClose,
  onMinimize,
  selectedLine,
  onSelectLine,
  currentDate,
  onChangeDate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [authorityFilter, setAuthorityFilter] = useState<'all' | 'İBB' | 'UAB'>('all');
  const [classFilter, setClassFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const isProject = mode === 'project';
  const LINES = isProject ? PLANNED_PROJECT_LINES : UNDER_CONSTRUCTION_LINES;

  const filteredLines = useMemo(() => {
    return LINES.filter((line) => {
      if (authorityFilter !== 'all' && line.authority !== authorityFilter) {
        return false;
      }
      if (isProject && classFilter !== 'all' && line.projectClass !== classFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery;
      return (
        matchesSearch(line.code, q) ||
        matchesSearch(line.name, q) ||
        matchesSearch(line.shortName, q) ||
        line.stations.some((s) => matchesSearch(s.name, q))
      );
    });
  }, [LINES, searchQuery, authorityFilter, isProject, classFilter]);

  // Proje modunda hatları sınıflarına göre grupla (1 → 4, en sonda sınıflandırılmamışlar)
  const sections = useMemo(() => {
    if (!isProject) return [{ key: 'all', title: null as string | null, lines: filteredLines }];
    const out: { key: string; title: string | null; lines: FutureProjectLine[] }[] = [];
    ([1, 2, 3, 4] as const).forEach((c) => {
      const ls = filteredLines.filter((l) => l.projectClass === c);
      if (ls.length) out.push({ key: `c${c}`, title: `${c}. ${PROJECT_CLASS_LABELS[c]}`, lines: ls });
    });
    const rest = filteredLines.filter((l) => !l.projectClass);
    if (rest.length) out.push({ key: 'none', title: 'Sınıflandırılmamış', lines: rest });
    return out;
  }, [isProject, filteredLines]);

  const totalKm = useMemo(() => {
    return LINES.reduce((sum, l) => sum + (l.lengthKm ?? 0), 0);
  }, [LINES]);

  const avgProgress = useMemo(() => {
    if (LINES.length === 0) return '0';
    const total = LINES.reduce((sum, l) => sum + (l.progressPercent || 0), 0);
    const avg = total / LINES.length;
    return avg.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  }, [LINES]);

  const classCounts = useMemo(() => {
    const c: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    LINES.forEach((l) => { if (l.projectClass) c[l.projectClass] += 1; });
    return c;
  }, [LINES]);

  const ibbCount = useMemo(() => LINES.filter((l) => l.authority === 'İBB').length, [LINES]);
  const uabCount = useMemo(() => LINES.filter((l) => l.authority === 'UAB').length, [LINES]);

  const now = new Date();
  const today = { year: now.getFullYear(), month: now.getMonth() + 1 };
  const year = Math.min(currentDate.year, today.year);
  // Geçmiş bir yıl seçiliyse güncel kartlar yerine o yılın inşaatları listelenir
  const isPast = !isProject && year < today.year;
  const yearItems = isProject ? [] : getSegmentsInYear(year, today);
  const openedThisYear = yearItems.filter((i) => !isPast && i.segment.end?.year === year);

  if (!isOpen) return null;

  const changeYear = (next: number) => {
    onSelectLine(null);
    onChangeDate({ year: next, month: next === today.year ? today.month : currentDate.month });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        onClick={onClose}
        className="md:hidden fixed inset-0 bg-black/65 backdrop-blur-xs z-[590] transition-opacity animate-in fade-in"
      />

      <aside
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className="fixed md:relative inset-y-0 left-0 z-[600] md:z-20 w-[88vw] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] md:pt-0 md:pb-0 max-w-[360px] sm:max-w-[400px] md:w-[380px] lg:w-[420px] h-full shrink-0 bg-neutral-950 border-r border-neutral-800 flex flex-col overflow-hidden text-neutral-100 select-text shadow-2xl animate-in slide-in-from-left duration-200"
        aria-label={isProject ? 'Proje Aşamasındaki Raylı Sistemler Paneli' : 'İnşaası Devam Eden Raylı Sistemler Paneli'}
      >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-neutral-800 bg-neutral-950/90 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`p-2 rounded-xl shadow-inner shrink-0 border ${isProject ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' : 'bg-amber-500/15 text-amber-400 border-amber-500/30'}`}>
            {isProject ? <DraftingCompass className="w-5 h-5" /> : <HardHat className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-white font-heading truncate flex items-center gap-1.5">
              <span>{isProject ? 'Proje Aşamasındakiler' : isPast ? `${year} Yılında İnşaat` : 'İnşaası Devam Edenler'}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full border ${isProject ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'}`}>
                {isPast ? `${yearItems.length} Kesim` : `${LINES.length} Hat`}
              </span>
            </h2>
            <p className="text-[11px] text-neutral-400 truncate">
              {isProject
                ? `${totalKm.toFixed(1)} km • Proje ve onay aşamasında`
                : isPast
                ? `${yearItems.filter((i) => !i.stopped).length} kesimde çalışma, ${yearItems.filter((i) => i.stopped).length} kesim duruyor`
                : `${totalKm.toFixed(1)} km • Ort. %${avgProgress} Tamamlandı`}
            </p>
          </div>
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

      {!isProject && (
        <div className="px-3.5 py-2 border-b border-neutral-800/80 bg-neutral-900/80 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => changeYear(year - 1)}
            disabled={year <= FIRST_CONSTRUCTION_YEAR}
            aria-label="Önceki yıl"
            className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white disabled:opacity-30 cursor-pointer"
          >
            ‹
          </button>
          <select
            value={year}
            onChange={(e) => changeYear(Number(e.target.value))}
            aria-label="Yıl seç"
            className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1 text-sm font-mono font-bold text-white cursor-pointer"
          >
            {year < FIRST_CONSTRUCTION_YEAR && <option value={year}>{year}</option>}
            {Array.from({ length: today.year - FIRST_CONSTRUCTION_YEAR + 1 }, (_, i) => today.year - i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => changeYear(Math.max(year + 1, FIRST_CONSTRUCTION_YEAR))}
            disabled={year >= today.year}
            aria-label="Sonraki yıl"
            className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white disabled:opacity-30 cursor-pointer"
          >
            ›
          </button>
        </div>
      )}

      {isPast ? (
        <ConstructionYearList
          year={year}
          items={yearItems}
          selectedId={selectedLine?.id}
          onSelectLine={onSelectLine}
          onShowOnMap={onMinimize ?? onClose}
        />
      ) : (
      <>
      {/* Search & Authority Filter */}
      <div className="px-3.5 py-2.5 bg-neutral-900/80 border-b border-neutral-800/80 flex flex-col gap-2 shrink-0">
        {isProject && (
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-5 gap-1 bg-neutral-950 rounded-xl p-0.5 border border-neutral-800 text-[11px]">
              {(['all', 1, 2, 3, 4] as const).map((c) => {
                const active = classFilter === c;
                const count = c === 'all' ? LINES.length : classCounts[c];
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setClassFilter(c)}
                    title={c === 'all' ? 'Tüm sınıflar' : `${c}. sınıf · ${PROJECT_CLASS_LABELS[c]}`}
                    className={`py-1 rounded-lg text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40 font-semibold shadow-xs'
                        : count === 0
                        ? 'text-neutral-600 hover:text-neutral-400 border border-transparent'
                        : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                    }`}
                  >
                    {c === 'all' ? `Tümü (${count})` : `${c}. Sınıf (${count})`}
                  </button>
                );
              })}
            </div>
            <p className="text-[10.5px] text-indigo-300/80 px-1 leading-tight">
              {classFilter === 'all'
                ? 'Tüm sınıflar gösteriliyor'
                : `${classFilter}. sınıf · ${PROJECT_CLASS_LABELS[classFilter]}`}
            </p>
          </div>
        )}
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isProject ? 'Hat adı, kod veya istasyon ara...' : 'Hat adı, kod veya istasyon ara (M12, M1B, M7)...'}
            className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl pl-8.5 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/80"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white text-xs"
            >
              Temizle
            </button>
          )}
        </div>

        {uabCount > 0 ? (
          <div className="flex items-center gap-1 bg-neutral-950 rounded-xl p-0.5 border border-neutral-800 text-[11px]">
            <button
              type="button"
              onClick={() => setAuthorityFilter('all')}
              className={`flex-1 py-1 rounded-lg text-center transition-all ${
                authorityFilter === 'all'
                  ? 'bg-neutral-800 text-white font-semibold shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Tümü ({LINES.length})
            </button>
            <button
              type="button"
              onClick={() => setAuthorityFilter('İBB')}
              className={`flex-1 py-1 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
                authorityFilter === 'İBB'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>İBB ({ibbCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthorityFilter('UAB')}
              className={`flex-1 py-1 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
                authorityFilter === 'UAB'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 font-semibold shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
              <span>UAB ({uabCount})</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between px-2.5 py-1 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px]">
            <span className="text-neutral-400">İdare:</span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>İBB Raylı Sistemler ({ibbCount} Proje)</span>
            </span>
          </div>
        )}
      </div>

      {/* Lines List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        <div className="text-[11px] text-neutral-400 flex items-center justify-between px-1">
          <span>Haritada görmek için bir hatta tıklayın:</span>
          {selectedLine && (
            <button
              type="button"
              onClick={() => onSelectLine(null)}
              className="text-amber-400 hover:text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <span>Seçimi Kaldır ({selectedLine.code})</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {filteredLines.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 text-xs">
            {LINES.length === 0
              ? 'Bu bölümde henüz hat yok.'
              : isProject && classFilter !== 'all' && classCounts[classFilter] === 0
              ? `${classFilter}. sınıfa (${PROJECT_CLASS_LABELS[classFilter]}) henüz hat eklenmedi.`
              : isProject
              ? 'Arama kriterlerine uygun proje hattı bulunamadı.'
              : 'Arama kriterlerine uygun inşaat hattı bulunamadı.'}
          </div>
        ) : (
          sections.map((sec) => (
            <React.Fragment key={sec.key}>
              {sec.title && (
                <div className="flex items-center justify-between gap-2 pt-2 pb-0.5 px-1">
                  <span className="text-[11px] font-semibold text-indigo-300 leading-tight">{sec.title}</span>
                  <span className="text-[10px] font-mono text-neutral-500 shrink-0">{sec.lines.length} hat</span>
                </div>
              )}
              {sec.lines.map((line) => {
            const isSelected = selectedLine?.id === line.id;
            const progress = line.progressPercent || 0;

            const handleCardClick = () => {
              if (isSelected) {
                onSelectLine(null);
              } else {
                onSelectLine(line);
                // On mobile screens, automatically close drawer so the user sees the map update immediately
                if (typeof window !== 'undefined' && window.innerWidth < 768) {
                  (onMinimize ?? onClose)();
                }
              }
            };

            return (
              <div
                key={line.id}
                onClick={handleCardClick}
                className={`rounded-2xl border p-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/50 shadow-xl shadow-amber-500/10'
                    : 'bg-neutral-900/60 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-900/90'
                }`}
              >
                <div className="flex flex-col gap-2">
                  {/* Top: Code badge and Line Name & Select Button */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        style={{ backgroundColor: line.color }}
                        className="px-2.5 py-1 rounded-xl font-heading font-black text-xs text-white shadow-md shrink-0 flex items-center justify-center min-w-[48px]"
                      >
                        {line.code}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-xs sm:text-sm text-white leading-tight">
                          {line.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                              line.authority === 'UAB'
                                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {line.authority}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono whitespace-nowrap">
                            {line.lengthKm ?? '—'} km • {line.stationCount ?? '—'} İst.
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick();
                      }}
                      aria-label="Haritada gör"
                      className={`flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] font-semibold transition-all shrink-0 active:scale-95 cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 text-neutral-950 font-bold border border-amber-400 shadow-amber-500/30'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white border border-neutral-700'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" />
                      <span className="hidden sm:inline">{isSelected ? 'Haritada' : 'Haritada Gör'}</span>
                    </button>
                  </div>

                  {/* Middle: Progress Bar & Predicted Open Date (proje hatlarında durum) */}
                  {isProject ? (
                  <div className="flex items-center gap-2 pt-1 border-t border-neutral-800/60 text-[11px] text-indigo-300">
                    <DraftingCompass className="w-3 h-3 shrink-0" />
                    <span className="truncate">{line.statusText}</span>
                  </div>
                  ) : (
                  <div className="flex items-center justify-between gap-3 pt-1 border-t border-neutral-800/60 text-xs">
                    {/* Progress */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-[10px] text-neutral-400 shrink-0">İlerleme:</span>
                      <div className="flex-1 h-2 rounded-full bg-neutral-950 overflow-hidden border border-neutral-800">
                        <div
                          style={{ width: `${progress}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            progress >= 85
                              ? 'bg-emerald-400'
                              : progress >= 70
                              ? 'bg-amber-400'
                              : 'bg-cyan-400'
                          }`}
                        />
                      </div>
                      <span className="font-mono font-bold text-[11px] text-white shrink-0">
                        %{progress.toLocaleString('tr-TR')}
                      </span>
                    </div>

                    {/* Predicted Open Time */}
                    {line.targetYear && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span className="font-bold text-white font-mono bg-neutral-950 px-1.5 py-0.5 rounded-lg border border-neutral-800 text-[10px]">
                        {line.targetYear}
                      </span>
                    </div>
                    )}
                  </div>
                  )}

                </div>
              </div>
            );
              })}
            </React.Fragment>
          ))
        )}
        {openedThisYear.length > 0 && !searchQuery.trim() && authorityFilter === 'all' && (
          <div className="pt-2 space-y-2">
            <span className="block px-1 text-[11px] font-semibold text-emerald-300">{year} yılında açılanlar</span>
            <ConstructionYearList
              embedded
              year={year}
              items={openedThisYear}
              selectedId={selectedLine?.id}
              onSelectLine={onSelectLine}
              onShowOnMap={onMinimize ?? onClose}
            />
          </div>
        )}
      </div>

      </>
      )}

      {/* Footer */}
      <div className="px-3.5 py-2.5 border-t border-neutral-800 bg-neutral-950/90 flex items-center justify-between text-[11px] text-neutral-400 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
          <span className="truncate">
            {selectedLine
              ? `${selectedLine.code} haritada gösteriliyor`
              : 'Haritada hat seçilmedi'}
          </span>
        </div>

        {selectedLine ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onMinimize ?? onClose}
              className="md:hidden px-2.5 py-1 rounded-xl text-amber-950 bg-amber-400 hover:bg-amber-300 font-bold transition-all cursor-pointer"
            >
              Haritada Gör
            </button>
            <button
              type="button"
              onClick={() => onSelectLine(null)}
              className="px-2.5 py-1 rounded-xl text-amber-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 font-semibold transition-colors cursor-pointer"
            >
              Kaldır
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-xl font-semibold bg-neutral-800 hover:bg-neutral-700 text-white transition-colors cursor-pointer"
          >
            Kapat
          </button>
        )}
      </div>
    </aside>
    </>
  );
};
