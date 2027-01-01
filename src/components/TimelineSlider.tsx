import React, { useEffect, useMemo, useState } from 'react';
import { DatePoint, KmlLayerItem, TimeFilterMode } from '../types';
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  dateToMonthIndex,
  findAdjacentLayerDates,
  formatDateLong,
  monthIndexToDate,
} from '../utils/dateUtils';
import {
  BarChart3,
  BookOpen, Factory, Gavel,
  Bus,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  DraftingCompass,
  HardHat,
  Landmark,
  Map as MapIcon,
  MapPin,
  Route,
  TrainFront,
  Warehouse,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { TIMELINE_LINES, timelineCodeOf, timelineKindOf } from '../data/timelineLines';
import { MayorDetailsCard } from './MayorDetailsCard';
import { MayorLineEvent } from '../data/mayorLineEvents';
import { ISTANBUL_MAYORS, FIRST_MAYOR_YEAR, formatMayorDay, mayorDayToIndex } from '../data/mayorsData';
import { calculateNetworkStats } from '../utils/lineStats';

interface TimelineSliderProps {
  currentDate: DatePoint;
  onChangeDate: (date: DatePoint) => void;
  layers: KmlLayerItem[];
  filterMode: TimeFilterMode;
  onChangeFilterMode: (mode: TimeFilterMode) => void;
  minYear?: number;
  maxYear?: number;
  isConstructionActive?: boolean;
  isProjectsActive?: boolean;
  onToggleConstruction?: () => void;
  onToggleProjects?: () => void;
  onOpenYearlyStats?: () => void;
  onHide?: () => void; // Zaman çizelgesi panelini tamamen gizler
  onEnterIettMode?: () => void; // Raylı sistemleri gizleyip İETT moduna geçer
  isIettMode?: boolean; // İETT modunda raylı sisteme özgü düğme ve veriler gizlenir
  onExitIettMode?: () => void;
  showGarages?: boolean; // İETT garajları haritada gösteriliyor mu
  onToggleGarages?: () => void;
  onOpenVehicles?: () => void; // Filo raporu sayfası (İstatistik düğmesi)
  onOpenCatalog?: () => void; // Araç Kataloğu (yalnız İETT modu)
  onOpenMakers?: () => void; // Otobüs Üreticileri (yalnız İETT modu)
  onOpenTenders?: () => void; // İhale Takip (yalnız İETT modu)
  showFleet?: boolean; // Zaman çizgisine bağlı filo paneli açık mı
  onToggleFleet?: () => void;
  showDistricts?: boolean; // Haritada ilçeler (nüfusa göre) gösteriliyor mu
  onToggleDistricts?: () => void;
  isAddressOpen?: boolean; // Adres arama paneli açık mı
  onToggleAddress?: () => void;
  onSelectMayorLine?: (event: MayorLineEvent) => void; // Belediye başkanı kartında bir hatta tıklanınca
}

export const TimelineSlider: React.FC<TimelineSliderProps> = ({
  currentDate,
  onChangeDate,
  layers,
  filterMode,
  onChangeFilterMode,
  minYear = 1989,
  maxYear = 2026,
  isConstructionActive = false,
  isProjectsActive = false,
  onToggleConstruction,
  onToggleProjects,
  onOpenYearlyStats,
  onHide,
  onEnterIettMode,
  isIettMode = false,
  onExitIettMode,
  showGarages = false,
  onToggleGarages,
  onOpenVehicles,
  onOpenCatalog,
  onOpenMakers,
  onOpenTenders,
  showFleet = false,
  onToggleFleet,
  showDistricts = false,
  onToggleDistricts,
  isAddressOpen = false,
  onToggleAddress,
  onSelectMayorLine,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1000); // ms per month
  const [isMobileCollapsed, setIsMobileCollapsed] = useState<boolean>(false);
  const [showMayors, setShowMayors] = useState<boolean>(false);
  const [selectedMayorId, setSelectedMayorId] = useState<string | null>(null);
  const [selectedLineCode, setSelectedLineCode] = useState<string>('');

  const today = useMemo(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  }, []);

  // Başkanlar açıkken çizelge ilk başkana kadar geri gider
  const effectiveMinYear = Math.min(minYear, today.year, showMayors ? FIRST_MAYOR_YEAR : minYear);
  const effectiveMaxYear = Math.max(maxYear, today.year);

  const minIndex = useMemo(() => dateToMonthIndex({ year: effectiveMinYear, month: 1 }), [effectiveMinYear]);
  const maxIndex = useMemo(() => dateToMonthIndex({ year: effectiveMaxYear, month: 12 }), [effectiveMaxYear]);
  const totalMonths = maxIndex - minIndex + 1;

  const currentIdx = dateToMonthIndex(currentDate);
  const isToday = currentDate.year === today.year && currentDate.month === today.month;

  const handleGoToToday = () => {
    onChangeDate(today);
  };

  // Network kilometer statistics: Cumulative Network vs Newly Opened, and Metro İstanbul vs UAB builders
  const cumulativeStats = useMemo(
    () => calculateNetworkStats(layers, currentDate, 'cumulative'),
    [layers, currentDate]
  );

  const exactMonthStats = useMemo(
    () => calculateNetworkStats(layers, currentDate, 'exact-month'),
    [layers, currentDate]
  );

  const activeStats = filterMode === 'cumulative' ? cumulativeStats : exactMonthStats;

  // Year tick markers for the timeline rail (clean 1989 to 2026 spacing)
  const yearMarkers = useMemo(() => {
    const list: { year: number; percent: number; showLabel: boolean; showLabelMobile: boolean; isMajor: boolean }[] = [];
    for (let y = effectiveMinYear; y <= effectiveMaxYear; y++) {
      const idx = dateToMonthIndex({ year: y, month: 1 });
      const percent = ((idx - minIndex) / (totalMonths - 1)) * 100;
      
      const isStart = y === effectiveMinYear;
      const isEnd = y === effectiveMaxYear;
      const isTenYear = y % 10 === 0;
      // Avoid crowding next to the start and end years
      const clear = (gap: number) => y - effectiveMinYear >= gap && effectiveMaxYear - y >= gap;
      const longRange = effectiveMaxYear - effectiveMinYear > 60;
      const isFiveYear = y % 5 === 0 && clear(3);
      const showLabel = isStart || isEnd || isFiveYear;
      const showLabelMobile = isStart || isEnd || (longRange ? y % 20 === 0 && clear(8) : isTenYear);
      const isMajor = showLabel || y % 5 === 0;

      list.push({ year: y, percent, showLabel, showLabelMobile, isMajor });
    }
    return list;
  }, [effectiveMinYear, effectiveMaxYear, minIndex, totalMonths]);

  // Find date points on timeline
  const dateMilestones = useMemo(() => {
    const dateMap = new Map<number, { color: string; date: DatePoint }>();
    layers.forEach((l) => {
      const idx = dateToMonthIndex(l.date);
      if (!dateMap.has(idx)) {
        dateMap.set(idx, { color: l.color, date: l.date });
      }
    });

    return Array.from(dateMap.entries()).map(([idx, data]) => {
      const percent = Math.min(100, Math.max(0, ((idx - minIndex) / (totalMonths - 1)) * 100));
      return {
        idx,
        percent,
        ...data,
      };
    });
  }, [layers, minIndex, totalMonths]);

  const selectedLine = TIMELINE_LINES.find((l) => l.code === selectedLineCode) ?? null;

  // Selected line's events on the rail
  const lineEvents = useMemo(() => {
    const span = totalMonths - 1;
    return (selectedLine?.events ?? []).map(({ m, kind }) => {
      const idx = dateToMonthIndex({ year: m.year, month: m.month });
      const raw = ((idx - minIndex) / span) * 100;
      return { m, kind, idx, percent: Math.min(100, Math.max(0, raw)), beforeRange: raw < 0 };
    });
  }, [selectedLine, minIndex, totalMonths]);

  // Bilgi kutusu açık tutulan olay ("Zaman çizgisinde göster" ya da işarete dokununca)
  const [pinnedEvent, setPinnedEvent] = useState<number | null>(null);
  // Tarih olaydan uzaklaşınca kutu kapanır
  const pinned = lineEvents[pinnedEvent ?? -1];
  const openPin = pinned && (pinned.beforeRange || pinned.idx === currentIdx) ? pinnedEvent : null;
  const selectLine = (code: string) => {
    setSelectedLineCode(code);
    setPinnedEvent(null);
  };
  const handleShowOnTimeline = (event: MayorLineEvent) => {
    const line = TIMELINE_LINES.find((l) => l.code === timelineCodeOf(event));
    if (!line) return;
    const index = line.events.findIndex(
      (e) => e.kind === timelineKindOf(event) && e.m.year === event.date.year && e.m.month === event.date.month
    );
    setSelectedMayorId(null);
    setIsPlaying(false);
    setIsMobileCollapsed(false);
    setSelectedLineCode(line.code);
    setPinnedEvent(index >= 0 ? index : null);
    // 1989'dan önceki olaylarda çizgi ve harita tarihi değişmez
    const date = { year: event.date.year, month: event.date.month };
    if (dateToMonthIndex(date) >= minIndex) onChangeDate(date);
  };

  // Shaded period on the rail: first event → today
  const lineSpan = useMemo(() => {
    const firstOpening = lineEvents.find((e) => e.kind === 'opening');
    if (!firstOpening) return null;
    const first = firstOpening.percent;
    return { left: first, width: 100 - first };
  }, [lineEvents]);

  // Construction period on the rail: construction start → first opening
  const constructionSpan = useMemo(() => {
    const start = lineEvents.find((e) => e.kind === 'construction-start');
    const firstOpening = lineEvents.find((e) => e.kind === 'opening');
    if (!start) return null;
    // Henüz açılmamış hatta inşaat dönemi bugüne kadar sürer
    const end = firstOpening?.percent ?? ((dateToMonthIndex(today) - minIndex) / (totalMonths - 1)) * 100;
    if (end <= start.percent) return null;
    return { left: start.percent, width: end - start.percent };
  }, [lineEvents, today, minIndex, totalMonths]);

  // Mayor segments drawn above the timeline rail (same scale as the slider)
  const mayorSegments = useMemo(() => {
    const span = totalMonths - 1;
    const toPercent = (x: number) => Math.min(100, Math.max(0, ((x - minIndex) / span) * 100));
    const todayIdx = dateToMonthIndex(today) + 1;
    return ISTANBUL_MAYORS.map((m) => {
      const startIdx = mayorDayToIndex(m.start);
      const endIdx = m.end ? mayorDayToIndex(m.end) : Math.max(todayIdx, maxIndex);
      const left = toPercent(startIdx);
      const right = toPercent(endIdx);
      return { mayor: m, startIdx, endIdx, left, width: right - left };
    }).filter((seg) => seg.width > 0);
  }, [minIndex, maxIndex, totalMonths, today]);

  // Mayor in office at the middle of the selected month
  const currentMayor = useMemo(() => {
    const mid = currentIdx + 0.5;
    let found: (typeof mayorSegments)[number] | null = null;
    for (const seg of mayorSegments) {
      if (seg.startIdx <= mid && mid < seg.endIdx) found = seg;
    }
    return found?.mayor ?? null;
  }, [mayorSegments, currentIdx]);

  const selectedMayor = useMemo(
    () => ISTANBUL_MAYORS.find((m) => m.id === selectedMayorId) ?? null,
    [selectedMayorId]
  );

  // Close the mayor details card with Escape
  useEffect(() => {
    if (!selectedMayorId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMayorId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedMayorId]);

  // İETT moduna geçince seçili raylı hat bırakılır
  useEffect(() => {
    if (!isIettMode) return;
    setSelectedLineCode('');
    setPinnedEvent(null);
  }, [isIettMode]);

  // Çizelge kısalınca (başkanlar gizlenince) tarih en baştaki yıla çekilir
  useEffect(() => {
    if (currentIdx < minIndex) onChangeDate(monthIndexToDate(minIndex));
  }, [currentIdx, minIndex, onChangeDate]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      const nextIdx = currentIdx >= maxIndex ? minIndex : currentIdx + 1;
      onChangeDate(monthIndexToDate(nextIdx));
    }, playSpeed);

    return () => clearInterval(timer);
  }, [isPlaying, currentIdx, maxIndex, minIndex, playSpeed, onChangeDate]);

  // Slider change handler
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newIdx = parseInt(e.target.value, 10);
    onChangeDate(monthIndexToDate(newIdx));
  };

  // Step 1 month backwards
  const handleStepPrev = () => {
    const prevIdx = Math.max(minIndex, currentIdx - 1);
    onChangeDate(monthIndexToDate(prevIdx));
  };

  // Step 1 month forwards
  const handleStepNext = () => {
    const nextIdx = Math.min(maxIndex, currentIdx + 1);
    onChangeDate(monthIndexToDate(nextIdx));
  };

  // Jump to previous / next milestone date
  const { prevDate, nextDate } = useMemo(() => {
    if (lineEvents.length > 0) {
      const inRange = lineEvents.filter((e) => !e.beforeRange);
      const prev = [...inRange].reverse().find((e) => e.idx < currentIdx);
      const next = inRange.find((e) => e.idx > currentIdx);
      return {
        prevDate: prev ? monthIndexToDate(prev.idx) : null,
        nextDate: next ? monthIndexToDate(next.idx) : null,
      };
    }
    return findAdjacentLayerDates(layers, currentDate);
  }, [layers, currentDate, lineEvents, currentIdx]);

  const handleJumpPrev = () => {
    if (prevDate) onChangeDate(prevDate);
  };

  const handleJumpNext = () => {
    if (nextDate) onChangeDate(nextDate);
  };

  return (
    <div className="relative w-full bg-neutral-900/98 backdrop-blur-xl border-t border-neutral-800 shadow-2xl px-2.5 py-2 sm:px-6 sm:py-3 short:py-1.5 short:pl-[max(1rem,env(safe-area-inset-left))] short:pr-[max(1rem,env(safe-area-inset-right))] z-40 transition-all select-none pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] short:pb-[max(0.375rem,env(safe-area-inset-bottom,0px))]">
      {/* Zaman çizelgesini gizle: panelin üst kenarından taşan sekme */}
      {onHide && (
        <button
          type="button"
          onClick={onHide}
          title="Zaman çizelgesini gizle"
          aria-label="Zaman çizelgesini gizle"
          className="absolute -top-7 left-3 sm:left-auto sm:right-6 flex items-center gap-1 h-7 px-2.5 rounded-t-lg bg-neutral-900/98 border border-b-0 border-neutral-800 text-[11px] font-semibold text-neutral-300 hover:text-white cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          <span>Gizle</span>
        </button>
      )}
      <div className={`relative max-w-7xl mx-auto flex flex-col gap-1.5 sm:gap-3 short:gap-1 ${isIettMode ? 'sm:pl-[306px]' : 'sm:pl-[318px]'}`}>
        {/* Mod değiştirme (desktop): panelin en solunda */}
        {isIettMode ? (
        <button
          type="button"
          onClick={onExitIettMode}
          title="Raylı sistemlere dön"
          className="hidden sm:flex absolute left-0 top-0 bottom-0 w-[68px] flex-col items-center justify-center gap-1.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer bg-neutral-800/90 hover:bg-neutral-700 text-cyan-300 hover:text-cyan-200 border-cyan-500/30 hover:border-cyan-500/60"
        >
          <TrainFront className="w-5 h-5 shrink-0" />
          <span>Raylı Sisteme Dön</span>
        </button>
        ) : (
        <button
          type="button"
          onClick={onEnterIettMode}
          title="İETT moduna geç"
          className="hidden sm:flex absolute left-0 top-0 bottom-0 w-[68px] flex-col items-center justify-center gap-1.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer bg-neutral-800/90 hover:bg-neutral-700 text-red-300 hover:text-red-200 border-red-500/30 hover:border-red-500/60"
        >
          <Bus className="w-5 h-5 shrink-0" />
          <span>İETT Moduna Geç</span>
        </button>
        )}

        {/* Hat seçici (desktop): left of the mayors button */}
        {!isIettMode && (
        <label
          title="Seçtiğiniz hattın açılış ve uzatma tarihlerini tarih çizgisinde gösterir"
          className={`hidden sm:flex absolute left-[74px] top-0 bottom-0 w-[80px] flex-col items-center justify-center gap-1.5 px-1.5 rounded-xl border transition-all shadow-sm cursor-pointer ${
            selectedLine
              ? 'bg-neutral-950 border-2'
              : 'bg-neutral-800/90 hover:bg-neutral-700 border-emerald-500/30 hover:border-emerald-500/60'
          }`}
          style={selectedLine ? { borderColor: selectedLine.color } : undefined}
        >
          {selectedLine && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                selectLine('');
              }}
              title="Hat seçimini temizle"
              aria-label="Hat seçimini temizle"
              className="absolute top-1 right-1 p-0.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-700 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <Route className="w-5 h-5 shrink-0" style={{ color: selectedLine?.color ?? '#6ee7b7' }} />
          <span className="text-[10.5px] font-semibold leading-tight text-center text-emerald-200">Hat Seç</span>
          <select
            value={selectedLineCode}
            onChange={(e) => selectLine(e.target.value)}
            className="w-full rounded-md bg-neutral-900 border border-neutral-700 text-[11px] font-bold text-white px-1 py-0.5 cursor-pointer focus:outline-none focus:border-emerald-400"
          >
            <option value="">Yok</option>
            <optgroup label="İşletmede">
              {TIMELINE_LINES.filter((l) => l.status === 'active').map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code}
                </option>
              ))}
            </optgroup>
            <optgroup label="İnşaatta">
              {TIMELINE_LINES.filter((l) => l.status === 'construction').map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        )}

        {/* İlçeler toggle (desktop): hat seçici ile belediye başkanları arasında */}
        <button
          type="button"
          onClick={onToggleDistricts}
          title="İstanbul'un ilçelerini nüfusa göre renklendirilmiş olarak haritada göster / gizle"
          aria-pressed={showDistricts}
          className={`hidden sm:flex absolute ${isIettMode ? 'left-[74px]' : 'left-[160px]'} top-0 h-[calc(50%-3px)] w-[68px] flex-col items-center justify-center gap-0.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer ${
            showDistricts
              ? 'bg-sky-600 text-white font-bold border-sky-400 shadow-sky-500/25 ring-2 ring-sky-400/40'
              : 'bg-neutral-800/90 hover:bg-neutral-700 text-sky-300 hover:text-sky-200 border-sky-500/30 hover:border-sky-500/60'
          }`}
        >
          <MapIcon className="w-4 h-4 shrink-0" />
          <span>İlçeleri</span>
          <span className={`text-[9px] font-bold uppercase tracking-wider ${showDistricts ? 'text-white/90' : 'text-sky-400/80'}`}>
            {showDistricts ? 'Gizle' : 'Göster'}
          </span>
        </button>

        {/* Garajlar (desktop, yalnız İETT modu): İlçeler düğmesinin sağında. */}
        {isIettMode && (
          <button
            type="button"
            onClick={onToggleGarages}
            aria-pressed={showGarages}
            title="İETT garajlarını haritada göster / gizle"
            className={`hidden sm:flex absolute left-[148px] top-0 h-[calc(50%-3px)] w-[68px] flex-col items-center justify-center gap-0.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer ${
              showGarages
                ? 'bg-orange-600 text-white font-bold border-orange-400 ring-2 ring-orange-400/40'
                : 'bg-neutral-800/90 hover:bg-neutral-700 text-orange-300 hover:text-orange-200 border-orange-500/30 hover:border-orange-500/60'
            }`}
          >
            <Warehouse className="w-4 h-4 shrink-0" />
            <span>Garajları</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${showGarages ? 'text-white/90' : 'text-orange-400/80'}`}>
              {showGarages ? 'Gizle' : 'Göster'}
            </span>
          </button>
        )}

        {/* Araçlar (desktop, yalnız İETT modu): Garajlar düğmesinin altında */}
        {isIettMode && (
          <button
            type="button"
            onClick={onToggleFleet}
            aria-pressed={showFleet}
            title="Seçili tarihteki İETT filosunu göster / gizle"
            className={`hidden sm:flex absolute left-[148px] bottom-0 h-[calc(50%-3px)] w-[68px] flex-col items-center justify-center gap-0.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer ${
              showFleet
                ? 'bg-emerald-600 text-white font-bold border-emerald-400 ring-2 ring-emerald-400/40'
                : 'bg-neutral-800/90 hover:bg-neutral-700 text-emerald-300 hover:text-emerald-200 border-emerald-500/30 hover:border-emerald-500/60'
            }`}
          >
            <Bus className="w-4 h-4 shrink-0" />
            <span>Araçlar</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${showFleet ? 'text-white/90' : 'text-emerald-400/80'}`}>
              {showFleet ? 'Gizle' : 'Göster'}
            </span>
          </button>
        )}

        {/* Adres Ara (desktop): İlçeler düğmesinin altında */}
        <button
          type="button"
          onClick={onToggleAddress}
          title="Adresinizi girin; yakınındaki işletmedeki, inşa halindeki ve proje aşamasındaki hatları görün"
          aria-pressed={isAddressOpen}
          className={`hidden sm:flex absolute ${isIettMode ? 'left-[74px]' : 'left-[160px]'} bottom-0 h-[calc(50%-3px)] w-[68px] flex-col items-center justify-center gap-0.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer ${
            isAddressOpen
              ? 'bg-violet-600 text-white font-bold border-violet-400 shadow-violet-500/25 ring-2 ring-violet-400/40'
              : 'bg-neutral-800/90 hover:bg-neutral-700 text-violet-300 hover:text-violet-200 border-violet-500/30 hover:border-violet-500/60'
          }`}
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>Adrese Yakın</span>
          <span className={`text-[9px] font-bold uppercase tracking-wider ${isAddressOpen ? 'text-white/90' : 'text-violet-400/80'}`}>
            {isAddressOpen ? 'Kapat' : 'Hatlar'}
          </span>
        </button>

        {/* Belediye Başkanları toggle (desktop) */}
        <button
          type="button"
          onClick={() => {
          setShowMayors((v) => !v);
          setSelectedMayorId(null);
        }}
          title="İstanbul Büyükşehir Belediye Başkanlarını tarih çizgisinin üzerinde göster / gizle"
          aria-pressed={showMayors}
          className={`hidden sm:flex absolute ${isIettMode ? 'left-[222px]' : 'left-[234px]'} top-0 bottom-0 w-[74px] flex-col items-center justify-center gap-1.5 px-1 rounded-xl text-[10.5px] font-semibold leading-tight text-center border transition-all active:scale-95 shadow-sm cursor-pointer ${
            showMayors
              ? 'bg-rose-500 text-white font-bold border-rose-400 shadow-rose-500/25 ring-2 ring-rose-400/40'
              : 'bg-neutral-800/90 hover:bg-neutral-700 text-rose-300 hover:text-rose-200 border-rose-500/30 hover:border-rose-500/60'
          }`}
        >
          <Landmark className="w-5 h-5 shrink-0" />
          <span>Belediye Başkanları</span>
          <span className={`text-[9px] font-bold uppercase tracking-wider ${showMayors ? 'text-white/90' : 'text-rose-400/80'}`}>
            {showMayors ? 'Gizle' : 'Göster'}
          </span>
        </button>

        {/* If Mobile Collapsed: Show minimal slim bar */}
        {isMobileCollapsed ? (
          <div className="flex sm:hidden short:flex items-center justify-between gap-1.5 py-0.5">
            <button
              type="button"
              onClick={isIettMode ? onExitIettMode : onEnterIettMode}
              title={isIettMode ? 'Raylı sistemlere dön' : 'İETT moduna geç'}
              aria-label={isIettMode ? 'Raylı sistemlere dön' : 'İETT moduna geç'}
              className={`p-1.5 rounded-xl bg-neutral-800 border ${isIettMode ? 'text-cyan-300 border-cyan-500/30' : 'text-red-300 border-red-500/30'}`}
            >
              {isIettMode ? <TrainFront className="w-3.5 h-3.5" /> : <Bus className="w-3.5 h-3.5" />}
            </button>

            {/* Active Date Badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-950/80 border border-cyan-500/40 shadow-inner">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="grid justify-items-center font-heading text-xs font-bold text-white tracking-wide">
                {/* Tüm ay adları üst üste: genişlik en uzununa sabit kalır, oynatma düğmeleri kaymaz */}
                {MONTH_NAMES_SHORT.map((m, k) => (
                  <span key={m} aria-hidden={k !== currentDate.month - 1}
                    className={`col-start-1 row-start-1 ${k === currentDate.month - 1 ? '' : 'invisible'}`}>
                    {m.toUpperCase()}
                  </span>
                ))}
              </span>
              <span className="font-heading text-xs font-bold text-cyan-400 tabular-nums">
                {currentDate.year}
              </span>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleStepPrev}
                className="p-1 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white"
                title="Önceki Ay"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-1.5 rounded-lg text-neutral-950 font-bold ${
                  isPlaying ? 'bg-amber-500' : 'bg-cyan-500'
                }`}
                title={isPlaying ? 'Duraklat' : 'Oynat'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />}
              </button>
              <button
                type="button"
                onClick={handleStepNext}
                className="p-1 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white"
                title="Sonraki Ay"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Km indicator */}
            <div className="px-2 py-0.5 rounded-lg bg-neutral-950/80 border border-neutral-800 text-[10px] font-mono text-cyan-300">
              {isIettMode ? '—' : `${activeStats.totalKm.toFixed(0)} km`}
            </div>

            {/* Quick Construction Lines button */}
            {!isIettMode && (
            <button
              type="button"
              onClick={onToggleConstruction}
              className={`p-1.5 rounded-xl border text-xs font-semibold ${
                isConstructionActive
                  ? 'bg-amber-500 text-neutral-950 border-amber-400 font-bold'
                  : 'bg-neutral-800 text-amber-400 border-amber-500/30'
              }`}
              title="İnşaat Hatları"
            >
              <HardHat className="w-3.5 h-3.5" />
            </button>
            )}

            {/* Expand Chevron */}
            <button
              type="button"
              onClick={() => setIsMobileCollapsed(false)}
              className="p-1.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700"
              title="Zaman Çizelgesini Genişlet"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        ) : null}

        {/* Full View (Always shown on desktop, hidden on mobile if collapsed) */}
        <div className={`flex flex-col gap-2 sm:gap-3 short:gap-1 ${isMobileCollapsed ? 'hidden sm:flex short:hidden' : 'flex'}`}>
          {/* Top Section: Date Badge, Playback Controls, Filter Mode, and Stats */}
          <div className="flex flex-col xl:flex-row xl:items-center short:flex-row short:items-center justify-between gap-2 sm:gap-3">
            {/* Row 1: Date Badge, Jump to Today, and Playback */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              {/* Active Date Badge & Today Button */}
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-neutral-950/80 border border-cyan-500/40 shadow-inner shrink-0">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
                  <span className="grid justify-items-center font-heading text-xs sm:text-base font-bold text-white tracking-wide">
                    {/* Tüm ay adları üst üste: genişlik en uzununa sabit kalır, oynatma düğmeleri kaymaz */}
                    {MONTH_NAMES_FULL.map((m, k) => (
                      <span key={m} aria-hidden={k !== currentDate.month - 1}
                        className={`col-start-1 row-start-1 ${k === currentDate.month - 1 ? '' : 'invisible'}`}>
                        {m.toUpperCase()}
                      </span>
                    ))}
                  </span>
                  <span className="font-heading text-xs sm:text-base font-bold text-cyan-400 tabular-nums">
                    {currentDate.year}
                  </span>
                  {currentDate.year === 1875 && (
                    <span className="ml-0.5 sm:ml-1 px-1 py-0.5 rounded text-[8.5px] sm:text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      TÜNEL
                    </span>
                  )}
                </div>

                {currentDate.year === 1875 && (
                  <button
                    type="button"
                    onClick={() => onChangeDate({ year: 1989, month: 3 })}
                    title="1989 Modern Metro Dönemine Git (M1 Açılışı)"
                    className="flex items-center gap-1 px-2 py-1 rounded-xl border text-[11px] font-semibold bg-neutral-800 hover:bg-neutral-700 text-cyan-300 border-neutral-700 transition-all cursor-pointer"
                  >
                    <span>1989</span>
                  </button>
                )}

                {/* Jump to Today Button */}
                <button
                  type="button"
                  onClick={handleGoToToday}
                  title={`Bugüne Git (${MONTH_NAMES_SHORT[today.month - 1]} ${today.year})`}
                  className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border text-[10.5px] sm:text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer shrink-0 ${
                    isToday
                      ? 'bg-cyan-500 text-neutral-950 border-cyan-400 font-bold shadow-cyan-500/20'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white border-neutral-700'
                  }`}
                >
                  <Clock className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isToday ? 'text-neutral-950' : 'text-cyan-400'}`} />
                  <span>Bugün</span>
                </button>
              </div>

              {/* Center Playback Controls */}
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {/* Jump to previous milestone (desktop) */}
                <button
                  type="button"
                  onClick={handleJumpPrev}
                  disabled={!prevDate}
                  title={prevDate ? `Önceki Açılışa Git (${formatDateLong(prevDate)})` : 'Daha önceki açılış yok'}
                  className="hidden sm:flex p-1.5 sm:p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 disabled:hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {/* Step 1 month back */}
                <button
                  type="button"
                  onClick={handleStepPrev}
                  title="Önceki Ay"
                  className="p-1 sm:p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {/* Play / Pause */}
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? 'Zaman Çizelgesini Duraklat' : 'Zaman Çizelgesini Oynat'}
                  className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl transition-all shadow-lg cursor-pointer ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold shadow-amber-500/30 ring-2 ring-amber-400'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold shadow-cyan-500/30 ring-2 ring-cyan-300'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current translate-x-0.5" />
                  )}
                </button>

                {/* Step 1 month forward */}
                <button
                  type="button"
                  onClick={handleStepNext}
                  title="Sonraki Ay"
                  className="p-1 sm:p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {/* Jump to next milestone (desktop) */}
                <button
                  type="button"
                  onClick={handleJumpNext}
                  disabled={!nextDate}
                  title={nextDate ? `Sonraki Açılışa Git (${formatDateLong(nextDate)})` : 'Daha sonraki açılış yok'}
                  className="hidden sm:flex p-1.5 sm:p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 disabled:hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {/* Mobile Minimize Chevron */}
                <button
                  type="button"
                  onClick={() => setIsMobileCollapsed(true)}
                  className="sm:hidden short:block p-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-neutral-700/60 ml-0.5"
                  title="Küçült"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Controls: Yıllık İstatistik, Filter Mode Tabs, and Km Stats Breakdown */}
            <div className="flex items-center justify-between sm:justify-end sm:max-xl:flex-wrap gap-1.5 sm:gap-2 shrink-0">
              {/* Yıllık İstatistik Button (Desktop) */}
              <div className={`hidden h-[46px] ${isIettMode ? 'sm:grid grid-cols-2 content-center gap-x-1 gap-y-0.5' : 'sm:flex flex-col justify-center gap-0.5'}`}>
              <button
                type="button"
                onClick={() => {
                  if (!isIettMode) return onOpenYearlyStats?.();
                  setIsPlaying(false);
                  onOpenVehicles?.();
                }}
                title={isIettMode ? 'İETT filo raporu' : 'Yıl yıl raylı sistem açılış ve kilometre istatistikleri tablosunu görüntüle'}
                className={`hidden sm:flex items-center ${isIettMode ? 'justify-center' : ''} gap-1.5 px-2.5 ${isIettMode ? 'h-[22px] rounded-lg text-[11px]' : 'py-1.5 rounded-xl text-xs'} font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-cyan-300 hover:text-white border border-neutral-800 hover:border-cyan-500/50 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                {isIettMode ? (
                  <span className="short:hidden">Filo Raporu</span>
                ) : (
                  <span className="short:hidden sm:max-[1420px]:hidden">Yıllık İstatistik</span>
                )}
              </button>
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenTenders?.(); }}
                  title="İETT ihale takibi"
                  className="flex items-center justify-center gap-1.5 px-2.5 h-[22px] rounded-lg text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-violet-300 hover:text-white border border-neutral-800 hover:border-violet-500/50 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Gavel className="w-3.5 h-3.5 shrink-0" />
                  <span className="short:hidden">İhale Takip</span>
                </button>
              )}
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenMakers?.(); }}
                  title="Otobüs üreticileri"
                  className="flex items-center gap-1.5 px-2.5 h-[22px] rounded-lg text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-amber-300 hover:text-white border border-neutral-800 hover:border-amber-500/50 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Factory className="w-3.5 h-3.5 shrink-0" />
                  <span className="short:hidden">Otobüs Üreticileri</span>
                </button>
              )}
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenCatalog?.(); }}
                  title="İETT araç kataloğu"
                  className="flex items-center gap-1.5 px-2.5 h-[22px] rounded-lg text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-emerald-300 hover:text-white border border-neutral-800 hover:border-emerald-500/50 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="short:hidden">Araç Kataloğu</span>
                </button>
              )}
              </div>

              {/* Filter Mode Selector with Km Display under each tab */}
              <div className="flex items-center bg-neutral-950/90 rounded-xl p-0.5 sm:p-1 border border-neutral-800 text-xs shadow-inner flex-1 sm:flex-initial justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => onChangeFilterMode('cumulative')}
                  className={`flex-1 sm:flex-initial px-2 sm:px-3 py-1 rounded-lg transition-all text-center flex flex-col items-center justify-center min-w-[70px] sm:min-w-[95px] cursor-pointer ${
                    filterMode === 'cumulative'
                      ? 'bg-cyan-500 text-neutral-950 font-bold shadow-md shadow-cyan-500/20'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Seçili tarihte işletmede olan tüm aktif hat ve istasyonları gösterir"
                >
                  <span className="text-[9.5px] sm:text-[11px] font-semibold leading-tight">Kümülatif</span>
                  <span
                    className={`text-[8.5px] sm:text-[10px] font-mono font-bold leading-tight mt-0.5 ${
                      filterMode === 'cumulative' ? 'text-neutral-950 font-extrabold' : 'text-cyan-400'
                    }`}
                  >
                    {isIettMode ? '—' : `${cumulativeStats.totalKm.toFixed(1)} km`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeFilterMode('exact-month')}
                  className={`flex-1 sm:flex-initial px-2 sm:px-3 py-1 rounded-lg transition-all text-center flex flex-col items-center justify-center min-w-[70px] sm:min-w-[95px] cursor-pointer ${
                    filterMode === 'exact-month'
                      ? 'bg-cyan-500 text-neutral-950 font-bold shadow-md shadow-cyan-500/20'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Yalnızca bu ay içinde hizmete açılan yeni hat ve istasyonları gösterir"
                >
                  <span className="text-[9.5px] sm:text-[11px] font-semibold leading-tight">Yeni Açılan</span>
                  <span
                    className={`text-[8.5px] sm:text-[10px] font-mono font-bold leading-tight mt-0.5 ${
                      filterMode === 'exact-month' ? 'text-neutral-950 font-extrabold' : 'text-cyan-400'
                    }`}
                  >
                    {isIettMode ? '—' : `${exactMonthStats.totalKm.toFixed(1)} km`}
                  </span>
                </button>
              </div>

              {/* Total Km and Builder Breakdown (Metro İstanbul / İETT / UAB) */}
              {!isIettMode && (
              <div className="flex short:hidden items-center gap-0.5 sm:gap-2 text-[8.5px] sm:text-[11px] px-1 sm:px-2 py-1 sm:py-1.5 rounded-lg bg-neutral-950/80 border border-neutral-800 shadow-sm whitespace-nowrap">
                {/* Toplam, yandaki seçili sekmede zaten yazdığı için dar ekranlarda gizlenir */}
                <div className="flex max-[1500px]:hidden items-center gap-1 text-neutral-300">
                  <span className="text-neutral-400 hidden xs:inline">
                    {filterMode === 'cumulative' ? 'Top:' : 'Açılan:'}
                  </span>
                  <span className="font-bold text-white font-mono">{activeStats.totalKm.toFixed(1)} km</span>
                </div>
                <span className="max-[1500px]:hidden text-neutral-700">|</span>
                <div className="flex items-center gap-1" title="Metro İstanbul (İBB) hat uzunluğu">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                  <span className="text-neutral-400">İBB:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {activeStats.metroIstanbulKm.toFixed(1)}
                  </span>
                </div>
                <span className="text-neutral-700">|</span>
                <div className="flex items-center gap-1" title="İETT (F2, T2) hat uzunluğu">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0"></span>
                  <span className="text-neutral-400">İETT:</span>
                  <span className="font-bold text-rose-400 font-mono">
                    {activeStats.iettKm.toFixed(1)}
                  </span>
                </div>
                <span className="text-neutral-700">|</span>
                <div className="flex items-center gap-1" title="UAB hat uzunluğu">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0"></span>
                  <span className="text-neutral-400">UAB:</span>
                  <span className="font-bold text-sky-400 font-mono">
                    {activeStats.uabKm.toFixed(1)}
                  </span>
                </div>
              </div>
              )}
            </div>
          </div>

          {/* Middle/Bottom row: The Interactive Slider Rail + Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-4 pt-0.5">
            {/* Mobile: line selector + mayors button */}
            <div className={`sm:hidden flex items-center ${isIettMode ? 'gap-1 [&>button]:px-1.5 max-[439px]:[&>button:not(:first-child)>svg]:hidden' : 'gap-1.5'}`}>
              <button
                type="button"
                onClick={isIettMode ? onExitIettMode : onEnterIettMode}
                title={isIettMode ? 'Raylı sistemlere dön' : 'İETT moduna geç'}
                aria-label={isIettMode ? 'Raylı sistemlere dön' : 'İETT moduna geç'}
                className={`flex items-center justify-center p-1.5 rounded-xl border bg-neutral-800/90 active:scale-95 shadow-sm cursor-pointer shrink-0 min-h-[32px] ${isIettMode ? 'text-cyan-300 border-cyan-500/30' : 'text-red-300 border-red-500/30'}`}
              >
                {isIettMode ? <TrainFront className="w-3.5 h-3.5 shrink-0" /> : <Bus className="w-3.5 h-3.5 shrink-0" />}
              </button>
              {!isIettMode && (
              <select
                value={selectedLineCode}
                onChange={(e) => selectLine(e.target.value)}
                title="Hat seç"
                className="w-[68px] shrink-0 rounded-xl bg-neutral-800/90 border text-[11px] font-bold text-white px-1.5 py-1.5 min-h-[32px] cursor-pointer focus:outline-none"
                style={{ borderColor: selectedLine?.color ?? 'rgba(16,185,129,0.35)' }}
              >
                <option value="">Hat seç</option>
                <optgroup label="İşletmede">
                  {TIMELINE_LINES.filter((l) => l.status === 'active').map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="İnşaatta">
                  {TIMELINE_LINES.filter((l) => l.status === 'construction').map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code}
                    </option>
                  ))}
                </optgroup>
              </select>
              )}
              {selectedLine && (
                <button
                  type="button"
                  onClick={() => selectLine('')}
                  title="Hat seçimini temizle"
                  aria-label="Hat seçimini temizle"
                  className="p-1.5 rounded-lg bg-neutral-800/90 border border-neutral-700 text-neutral-400 hover:text-white cursor-pointer min-h-[32px]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              {/* İlçeler (mobile) */}
              <button
                type="button"
                onClick={onToggleDistricts}
                title="İstanbul'un ilçelerini nüfusa göre renklendirilmiş olarak haritada göster / gizle"
                aria-pressed={showDistricts}
                aria-label={showDistricts ? 'İlçeleri gizle' : 'İlçeleri göster'}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all active:scale-95 shadow-sm cursor-pointer shrink-0 leading-tight min-h-[32px] ${
                  showDistricts
                    ? 'bg-sky-600 text-white font-bold border-sky-400 ring-2 ring-sky-400/40'
                    : 'bg-neutral-800/90 text-sky-300 border-sky-500/30'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 shrink-0" />
                <span>İlçeler</span>
              </button>
              {isIettMode && (
                <button
                  type="button"
                  onClick={onToggleGarages}
                  aria-pressed={showGarages}
                  title="İETT garajlarını haritada göster / gizle"
                  className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold border active:scale-95 shadow-sm cursor-pointer shrink-0 leading-tight min-h-[32px] ${
                    showGarages ? 'bg-orange-600 text-white border-orange-400' : 'bg-neutral-800/90 text-orange-300 border-orange-500/30'
                  }`}
                >
                  <Warehouse className="w-3.5 h-3.5 shrink-0" />
                  <span>Garajlar</span>
                </button>
              )}
              {isIettMode && (
                <button
                  type="button"
                  onClick={onToggleFleet}
                  aria-pressed={showFleet}
                  title="Seçili tarihteki İETT filosunu göster / gizle"
                  className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold border active:scale-95 shadow-sm cursor-pointer shrink-0 leading-tight min-h-[32px] ${
                    showFleet ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-neutral-800/90 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  <Bus className="w-3.5 h-3.5 shrink-0" />
                  <span>Araçlar</span>
                </button>
              )}
              {/* Adres Ara (mobile) */}
              <button
                type="button"
                onClick={onToggleAddress}
                title="Adresinizi girin; yakınındaki işletmedeki, inşa halindeki ve proje aşamasındaki hatları görün"
                aria-pressed={isAddressOpen}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition-all active:scale-95 shadow-sm cursor-pointer shrink-0 leading-tight min-h-[32px] ${
                  isAddressOpen
                    ? 'bg-violet-600 text-white font-bold border-violet-400 ring-2 ring-violet-400/40'
                    : 'bg-neutral-800/90 text-violet-300 border-violet-500/30'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Adres</span>
              </button>
            {/* Belediye Başkanlarını Göster (left of the rail) */}
              <button
                type="button"
                onClick={() => {
                  setShowMayors((v) => !v);
                  setSelectedMayorId(null);
                }}
                title="Seçili tarihte görevde olan İstanbul Büyükşehir Belediye Başkanlarını tarih çizgisinin üzerinde göster"
                aria-pressed={showMayors}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all active:scale-95 shadow-sm cursor-pointer shrink-0 leading-tight min-h-[32px] ${
                  showMayors
                    ? 'bg-rose-500 text-white font-bold border-rose-400 shadow-rose-500/25 ring-2 ring-rose-400/40'
                    : 'bg-neutral-800/90 hover:bg-neutral-700 text-rose-300 hover:text-rose-200 border-rose-500/30 hover:border-rose-500/60'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                <span>Başkanlar</span>
              </button>
            </div>

            {/* Continuous Range Track & Year Markers */}
            <div className="relative flex-1 min-w-0 pt-0.5 pb-1 px-3 sm:px-0">
              {/* Selected mayor info card */}
              {selectedMayor && (
                <MayorDetailsCard
          hideRail={isIettMode}
                  mayor={selectedMayor}
                  onClose={() => setSelectedMayorId(null)}
                  onShowOnTimeline={handleShowOnTimeline}
                  onSelectLine={(event) => {
                    setSelectedMayorId(null);
                    onSelectMayorLine?.(event);
                  }}
                />
              )}

              {/* Mayors band above the rail */}
              {/* Space is always reserved so the panel height does not change when toggled */}
              {(
                <div
                  className={`relative w-full mb-1 ${showMayors ? '' : 'invisible pointer-events-none'}`}
                  aria-hidden={!showMayors}
                >
                  <div className="relative w-full h-5 sm:h-6 rounded-md bg-neutral-950/70 border border-neutral-800 overflow-hidden">
                    {mayorSegments.map((seg) => {
                      const m = seg.mayor;
                      const isCurrent = currentMayor?.id === m.id;
                      return (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => setSelectedMayorId(selectedMayorId === m.id ? null : m.id)}
                          title={`${m.name} (${m.partyFull}${m.acting ? ', vekil' : ''}) · ${formatMayorDay(m.start)} – ${m.end ? formatMayorDay(m.end) : 'Görevde'}`}
                          style={{
                            left: `${seg.left}%`,
                            width: `${seg.width}%`,
                            backgroundColor: `${m.color}${isCurrent ? 'cc' : '40'}`,
                            borderColor: m.color,
                            backgroundImage: m.acting
                              ? 'repeating-linear-gradient(135deg, rgba(0,0,0,0.25) 0 4px, transparent 4px 8px)'
                              : undefined,
                          }}
                          className={`absolute top-0 bottom-0 border-l flex items-center justify-center overflow-hidden cursor-pointer transition-colors hover:brightness-125 ${
                            isCurrent ? 'ring-1 ring-inset ring-white/70 z-10' : ''
                          }`}
                        >
                          <span
                            className={`px-1 truncate text-[9px] sm:text-[10.5px] font-semibold ${
                              isCurrent ? 'text-white' : 'text-neutral-200'
                            } ${seg.width >= 9 ? 'inline' : seg.width >= 4 ? 'hidden sm:inline' : 'hidden'}`}
                          >
                            {seg.width >= 14 ? m.name : m.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Current mayor caption */}
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-neutral-400 min-h-[14px]">
                    {currentMayor ? (
                      <>
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: currentMayor.color }} />
                        <span>
                          {formatDateLong(currentDate)}:{' '}
                          <button
                            type="button"
                            onClick={() => setSelectedMayorId(currentMayor.id)}
                            className="font-bold text-white hover:underline cursor-pointer"
                          >
                            {currentMayor.name}
                          </button>{' '}
                          <span className="text-neutral-500">
                            ({currentMayor.party}
                            {currentMayor.acting ? ', başkanvekili' : ''})
                          </span>
                        </span>
                      </>
                    ) : (
                      <span>Bu tarih için kayıt yok</span>
                    )}
                  </div>
                </div>
              )}

              {/* Range Track */}
              <div className="relative flex items-center h-7 touch-manipulation">
                <input
                  type="range"
                  min={minIndex}
                  max={maxIndex}
                  value={Math.max(minIndex, currentIdx)}
                  onChange={handleSliderChange}
                  className="w-full h-2.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 z-20 focus:outline-none"
                />

                {/* Selected line: shaded service period + event markers */}
                {selectedLine && lineSpan && (
                  <div
                    className="absolute h-2.5 rounded-lg pointer-events-none z-[25] opacity-35"
                    style={{ left: `${lineSpan.left}%`, width: `${lineSpan.width}%`, backgroundColor: selectedLine.color }}
                  />
                )}
                {selectedLine && constructionSpan && (
                  <div
                    className="absolute h-2.5 rounded-lg pointer-events-none z-[25] opacity-60"
                    style={{
                      left: `${constructionSpan.left}%`,
                      width: `${constructionSpan.width}%`,
                      backgroundImage: `repeating-linear-gradient(135deg, ${selectedLine.color} 0 3px, transparent 3px 7px)`,
                    }}
                  />
                )}
                {selectedLine && (
                  <div className="absolute inset-x-0 h-2.5 pointer-events-none z-30">
                    {lineEvents.map((ev, i) => {
                      const isFirst = lineEvents.findIndex((e) => e.kind === 'opening') === i;
                      const kindLabel =
                        ev.kind === 'construction-start'
                          ? 'İnşaat başlangıcı'
                          : ev.kind === 'restart'
                          ? 'İnşaat yeniden başladı'
                          : ev.kind === 'other'
                          ? 'Gelişme'
                          : isFirst
                          ? 'İlk açılış'
                          : 'Açılış / uzatma';
                      const isOpening = ev.kind === 'opening';
                      return (
                        <div
                          key={`${ev.m.date}-${i}`}
                          style={{ left: `${ev.percent}%` }}
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center group pointer-events-auto cursor-pointer"
                          onClick={() => {
                            setPinnedEvent(openPin === i ? null : i);
                            if (!ev.beforeRange) onChangeDate({ year: ev.m.year, month: ev.m.month });
                          }}
                        >
                          <span
                            style={{ backgroundColor: isOpening ? selectedLine.color : '#0a0a0a', borderColor: selectedLine.color }}
                            className={`block border-2 shadow-md transition-transform group-hover:scale-125 ${
                              isOpening ? 'w-3.5 h-3.5 sm:w-4 sm:h-4 rotate-45 rounded-[3px]' : 'w-3.5 h-3.5 rounded-full'
                            } ${ev.idx === currentIdx ? 'ring-2 ring-white' : ''}`}
                          />
                          <div
                            data-line-event-info={openPin === i ? 'pinned' : undefined}
                            className={`absolute bottom-6 ${
                              openPin === i ? 'flex' : openPin === null ? 'hidden group-hover:flex pointer-events-none' : 'hidden'
                            } flex-col gap-0.5 w-[230px] px-2.5 py-2 rounded-lg bg-neutral-950 border text-left shadow-2xl z-50`}
                            // Kutu (230px) çizginin iki ucundan da taşmaz
                            style={{ borderColor: selectedLine.color, left: `${-2.3 * ev.percent}px` }}
                          >
                            {openPin === i && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPinnedEvent(null);
                                }}
                                title="Bilgiyi kapat"
                                aria-label="Bilgiyi kapat"
                                className="absolute top-0.5 right-0.5 p-1.5 rounded-md text-neutral-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <span className="pr-5 text-[10px] uppercase tracking-wider font-semibold" style={{ color: selectedLine.color }}>
                              {selectedLine.code} · {kindLabel}
                            </span>
                            <span className="text-[11px] font-bold text-white">{ev.m.title}</span>
                            <span className="text-[10.5px] font-mono text-cyan-300">
                              {ev.m.date}
                              {ev.m.lengthKm ? ` · ${ev.m.lengthKm.toLocaleString('tr-TR')} km` : ''}
                            </span>
                            {ev.m.description && (
                              <span className="text-[10.5px] text-neutral-300 leading-snug">{ev.m.description}</span>
                            )}
                            {ev.beforeRange && (
                              <span className="text-[10px] text-amber-300">Tarih çizgisinin başlangıcından (1989) önce</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Milestone Dots on Timeline */}
                <div className={`absolute inset-x-0 h-2.5 pointer-events-none z-10 ${selectedLine ? 'opacity-25' : ''}`}>
                  {dateMilestones.map((marker) => (
                    <div
                      key={marker.idx}
                      style={{ left: `${marker.percent}%` }}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center group pointer-events-auto cursor-pointer"
                      onClick={() => onChangeDate(marker.date)}
                    >
                      {/* Glowing Milestone Pip */}
                      <span
                        style={{ backgroundColor: marker.color }}
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border-2 border-neutral-900 shadow-md transform transition-transform group-hover:scale-150"
                      />
                      {/* Tooltip on hover showing date */}
                      <div className="absolute bottom-5 hidden group-hover:flex flex-col items-center whitespace-nowrap px-2 py-1 rounded-md bg-neutral-950 border border-cyan-500/40 text-[11px] text-cyan-300 shadow-2xl z-30">
                        <span className="font-semibold">{formatDateLong(marker.date)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Year Markers underneath: calibrated spacing for mobile vs desktop */}
              <div className="relative w-full h-4 mt-0.5 pointer-events-none">
                {yearMarkers.map((item) => (
                  <div
                    key={item.year}
                    style={{ left: `${item.percent}%` }}
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                  >
                    <div
                      className={`w-px ${
                        item.isMajor ? 'h-1.5 sm:h-2 bg-neutral-500' : 'h-1 bg-neutral-700'
                      } mb-0.5`}
                    />
                    {item.showLabel && (
                      <span
                        className={`text-[8.5px] sm:text-[10px] font-mono tracking-wider font-semibold ${
                          item.year === currentDate.year ? 'text-cyan-400 font-bold' : 'text-neutral-400'
                        } ${item.showLabelMobile ? 'inline' : 'hidden sm:inline'}`}
                      >
                        {item.year}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons: 3-item grid on mobile, stacked on desktop */}
            <div className="grid grid-cols-3 sm:flex sm:flex-col short:flex-row gap-1.5 shrink-0 justify-center w-full sm:w-auto">
              {/* İnşaası Devam Edenler */}
              {!isIettMode && (
              <button
                type="button"
                onClick={onToggleConstruction}
                title="İnşaası devam eden raylı sistem hatlarını görüntüle"
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-all active:scale-95 shadow-sm whitespace-nowrap cursor-pointer min-h-[36px] sm:min-h-[38px] short:min-h-[32px] ${
                  isConstructionActive
                    ? 'bg-amber-500 text-neutral-950 font-bold border-amber-400 shadow-amber-500/25 ring-2 ring-amber-400/40'
                    : 'bg-neutral-800/90 hover:bg-neutral-700 text-amber-400 hover:text-amber-300 border-amber-500/30 hover:border-amber-500/60'
                }`}
              >
                <HardHat className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  <span className="sm:hidden short:inline">İnşaat</span>
                  <span className="hidden sm:inline short:hidden">İnşaası Devam Edenler</span>
                </span>
              </button>
              )}

              {/* Proje Aşamasındakiler */}
              {!isIettMode && (
              <button
                type="button"
                onClick={onToggleProjects}
                title="Proje ve planlama aşamasındaki raylı sistem hatlarını görüntüle"
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-all active:scale-95 shadow-sm whitespace-nowrap cursor-pointer min-h-[36px] sm:min-h-[38px] short:min-h-[32px] ${
                  isProjectsActive
                    ? 'bg-indigo-500 text-white font-bold border-indigo-400 shadow-indigo-500/25 ring-2 ring-indigo-400/40'
                    : 'bg-neutral-800/90 hover:bg-neutral-700 text-indigo-400 hover:text-indigo-300 border-indigo-500/30 hover:border-indigo-500/60'
                }`}
              >
                <DraftingCompass className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  <span className="sm:hidden short:inline">Projeler</span>
                  <span className="hidden sm:inline short:hidden">Proje Aşamasındakiler</span>
                </span>
              </button>
              )}

              {/* Yıllık İstatistik Button (Mobile only inside grid) */}
              <button
                type="button"
                onClick={() => {
                  if (!isIettMode) return onOpenYearlyStats?.();
                  setIsPlaying(false);
                  onOpenVehicles?.();
                }}
                title={isIettMode ? 'İETT filo raporu' : 'Yıllık İstatistikler'}
                className="sm:hidden flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-cyan-300 hover:text-white border border-neutral-800 transition-all shadow-sm active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px]"
              >
                <BarChart3 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{isIettMode ? 'Filo Raporu' : 'İstatistik'}</span>
              </button>
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenTenders?.(); }}
                  title="İETT ihale takibi"
                  className="sm:hidden flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-violet-300 border border-neutral-800 cursor-pointer whitespace-nowrap min-h-[36px]"
                >
                  <Gavel className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">İhale Takip</span>
                </button>
              )}
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenMakers?.(); }}
                  title="Otobüs üreticileri"
                  className="sm:hidden flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-amber-300 border border-neutral-800 cursor-pointer whitespace-nowrap min-h-[36px]"
                >
                  <Factory className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Üreticiler</span>
                </button>
              )}
              {isIettMode && (
                <button
                  type="button"
                  onClick={() => { setIsPlaying(false); onOpenCatalog?.(); }}
                  title="İETT araç kataloğu"
                  className="sm:hidden flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-950/90 hover:bg-neutral-800 text-emerald-300 border border-neutral-800 cursor-pointer whitespace-nowrap min-h-[36px]"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Araç Kataloğu</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
