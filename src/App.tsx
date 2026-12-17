import React, { useEffect, useMemo, useState } from 'react';
import { BaseMapStyle, DatePoint, KmlLayerItem, TimeFilterMode } from './types';
import { INITIAL_SAMPLE_LAYERS } from './data/sampleLayers';
import { EarthMap } from './components/EarthMap';
import { TimelineSlider } from './components/TimelineSlider';
import { StationDetailsPanel } from './components/StationDetailsPanel';
import { LineDetailsPanel } from './components/LineDetailsPanel';
import { YearlyStatsModal } from './components/YearlyStatsModal';
import { ConstructionLinesModal } from './components/ConstructionLinesModal';
import { ConstructionLineDetailsPanel } from './components/ConstructionLineDetailsPanel';
import { UNDER_CONSTRUCTION_LINES, PLANNED_PROJECT_LINES, FutureProjectLine } from './data/futureProjectsData';
import { LineDetail, getLineDetail } from './data/linesData';
import { getLayerOperator } from './utils/lineStats';
import { ChevronUp } from 'lucide-react';

export type OperatorFilter = 'all' | 'İBB' | 'UAB';

export default function App() {
  // Layers state containing Istanbul and Türkiye historical time series
  const [layers] = useState<KmlLayerItem[]>(INITIAL_SAMPLE_LAYERS);

  // Current Date in Timeline: defaults to the last date (today / end of timeline) on page load and refresh
  const [currentDate, setCurrentDate] = useState<DatePoint>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });

  // Filter mode: 'cumulative' (Active Railway Network at Selected Date)
  const [filterMode, setFilterMode] = useState<TimeFilterMode>('cumulative');

  // Base map imagery style: 'hybrid' (satellite with district borders & labels), 'satellite', or 'night'
  const [baseMapStyle, setBaseMapStyle] = useState<BaseMapStyle>('hybrid');

  // Ana sayfa işletmeci filtresi: tüm hatlar, yalnız İBB ya da yalnız UAB işletmesindeki hatlar
  const [operatorFilter, setOperatorFilter] = useState<OperatorFilter>('all');
  const visibleLayers = useMemo(
    () => (operatorFilter === 'all' ? layers : layers.filter((l) => getLayerOperator(l) === operatorFilter)),
    [layers, operatorFilter]
  );

  // Selected feature for station inspection on click
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<KmlLayerItem | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | null>(null);

  // Selected transit line for rich inspection (LineDetailsPanel)
  const [selectedLine, setSelectedLine] = useState<LineDetail | null>(null);
  // Hat detaylarındaki "Depoları Göster" düğmesi: haritada yalnızca bu hattın depoları çizilir
  const [showDepots, setShowDepots] = useState<boolean>(false);
  useEffect(() => {
    setShowDepots(false);
  }, [selectedLine?.code]);

  // Alttaki zaman çizelgesi gizlenebilir; tercih bu tarayıcıda hatırlanır
  const [isTimelineHidden, setIsTimelineHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('timelineHidden') === '1';
    } catch {
      return false;
    }
  });
  const setTimelineHidden = (hidden: boolean) => {
    setIsTimelineHidden(hidden);
    try {
      localStorage.setItem('timelineHidden', hidden ? '1' : '0');
    } catch {
      /* depolama kullanılamıyorsa yalnızca bu oturumda geçerli */
    }
  };

  // Zaman çizelgesindeki "İlçeler" düğmesi: ilçeleri nüfusa göre renklendirilmiş olarak haritada gösterir
  const [showDistricts, setShowDistricts] = useState<boolean>(false);

  // Yearly statistics popup modal state (displayed directly on map)
  const [isYearlyStatsOpen, setIsYearlyStatsOpen] = useState<boolean>(false);

  // Construction lines modal and active line on map
  const [isConstructionModalOpen, setIsConstructionModalOpen] = useState<boolean>(false);
  // Sol listede hangi bölüm gösteriliyor: inşaatı devam edenler veya proje aşamasındakiler
  const [listMode, setListMode] = useState<'construction' | 'project'>('construction');
  const [selectedConstructionLine, setSelectedConstructionLine] = useState<FutureProjectLine | null>(null);
  const [isConstructionDetailsOpen, setIsConstructionDetailsOpen] = useState<boolean>(false);

  const openConstructionDetails = () => {
    setIsConstructionDetailsOpen(true);
    setSelectedLine(null);
    setSelectedFeature(null);
    setSelectedLayer(null);
  };

  // Aynı sol paneli istenen bölümle açar; aynı bölümün butonuna tekrar basılırsa kapatır
  const handleToggleList = (mode: 'construction' | 'project') => {
    if (isConstructionModalOpen && listMode === mode) {
      setIsConstructionModalOpen(false);
      return;
    }
    if (listMode !== mode) {
      setSelectedConstructionLine(null);
      setIsConstructionDetailsOpen(false);
    }
    setListMode(mode);
    setIsConstructionModalOpen(true);
  };
  const handleToggleConstruction = () => handleToggleList('construction');

  // Synchronize selected construction line if dataset updates
  useEffect(() => {
    if (selectedConstructionLine) {
      const refreshed = [...UNDER_CONSTRUCTION_LINES, ...PLANNED_PROJECT_LINES].find(
        (l: FutureProjectLine) => l.id === selectedConstructionLine.id
      );
      if (refreshed && refreshed !== selectedConstructionLine) {
        setSelectedConstructionLine(refreshed);
      }
    }
  }, [selectedConstructionLine]);

  const handleToggleProjects = () => handleToggleList('project');

  const handleSelectLine = (line: LineDetail | null) => {
    setSelectedLine(line);
    if (line) {
      setSelectedFeature(null);
      setSelectedLayer(null);
    }
  };

  const handleSelectStationFromLine = (stationName: string) => {
    const cleanTarget = stationName.trim().toLowerCase();
    for (const l of layers) {
      if (!l.geoJson?.features) continue;
      for (const feat of l.geoJson.features) {
        if (feat.geometry?.type === 'Point') {
          const fn = (feat.properties?.name || '').trim().toLowerCase();
          if (fn.includes(cleanTarget) || cleanTarget.includes(fn)) {
            const coords = (feat.geometry as any).coordinates;
            if (Array.isArray(coords)) {
              setFlyToCoords([coords[0], coords[1]]);
            }
            setSelectedFeature(feat);
            setSelectedLayer(l);
            setSelectedLine(null); // Switch view to station details
            return;
          }
        }
      }
    }
  };

  return (
    <div className="flex flex-col w-screen h-[100dvh] min-h-[100dvh] overflow-hidden bg-neutral-950 font-sans select-none touch-manipulation overscroll-none">
      {/* Main View Area - Split layout on desktop, overlay drawer on mobile */}
      <main className="relative flex-1 w-full h-full overflow-hidden flex flex-row">
        {/* Under Construction Lines List Panel on the Left Side of the Map */}
        {isConstructionModalOpen && (
          <ConstructionLinesModal
            key={listMode}
            isOpen={isConstructionModalOpen}
            mode={listMode}
            onClose={() => {
              setIsConstructionModalOpen(false);
              setSelectedConstructionLine(null);
              setIsConstructionDetailsOpen(false);
            }}
            onMinimize={() => setIsConstructionModalOpen(false)}
            selectedLine={selectedConstructionLine}
            onSelectLine={(line) => {
              setSelectedConstructionLine(line);
              if (line) {
                openConstructionDetails();
              } else {
                setIsConstructionDetailsOpen(false);
              }
            }}
          />
        )}

        {/* Map View Area */}
        <div className="relative flex-1 h-full overflow-hidden min-w-0">
          <EarthMap
            layers={visibleLayers}
            operatorFilter={operatorFilter}
            onChangeOperatorFilter={setOperatorFilter}
            currentDate={currentDate}
            filterMode={filterMode}
            baseMapStyle={baseMapStyle}
            onChangeBaseMapStyle={setBaseMapStyle}
            onSelectPlacemark={(feature, layer) => {
              const geomType = feature?.geometry?.type;
              const isLine = geomType === 'LineString' || geomType === 'MultiLineString';
              if (isLine) {
                const lineInfo = getLineDetail(feature.properties?.lineCode || layer.category || layer.name || feature.properties?.name);
                if (lineInfo) {
                  handleSelectLine(lineInfo);
                  return;
                }
              }
              setSelectedFeature(feature);
              setSelectedLayer(layer);
              setSelectedLine(null);
            }}
            onUnselect={() => {
              setSelectedFeature(null);
              setSelectedLayer(null);
              setSelectedLine(null);
            }}
            activePlacemark={selectedFeature}
            flyToCoords={flyToCoords}
            selectedConstructionLine={selectedConstructionLine}
            onUnselectConstructionLine={() => {
              setSelectedConstructionLine(null);
              setIsConstructionDetailsOpen(false);
            }}
            onOpenConstructionDetails={openConstructionDetails}
            onOpenConstructionList={() => {
              if (selectedConstructionLine) setListMode(selectedConstructionLine.category);
              setIsConstructionModalOpen(true);
            }}
            selectedLine={selectedLine}
            onSelectLine={handleSelectLine}
            depotLineCode={showDepots && selectedLine ? selectedLine.code : null}
            showDistricts={showDistricts}
            onHideDistricts={() => setShowDistricts(false)}
          />

          {/* Right-Side Station Details Pop-up / Drawer */}
          <StationDetailsPanel
            feature={selectedFeature}
            layer={selectedLayer}
            onClose={() => {
              setSelectedFeature(null);
              setSelectedLayer(null);
            }}
            onFlyToCoordinates={(coords) => {
              setFlyToCoords(coords);
            }}
            onSelectLine={handleSelectLine}
          />

          {/* Right-Side Line Details Pop-up / Drawer */}
          {selectedLine && (
            <LineDetailsPanel
              line={selectedLine}
              onClose={() => setSelectedLine(null)}
              onSelectStation={handleSelectStationFromLine}
              showDepots={showDepots}
              onToggleDepots={() => setShowDepots((v) => !v)}
              onFlyToLine={() => {
                // If the selected line has stations, center map
                if (selectedLine.stations && selectedLine.stations.length > 0) {
                  handleSelectStationFromLine(selectedLine.stations[0].name);
                }
              }}
            />
          )}

          {/* Right-Side Construction Line Details */}
          {isConstructionDetailsOpen && selectedConstructionLine && !selectedLine && (
            <ConstructionLineDetailsPanel
              line={selectedConstructionLine}
              onClose={() => setIsConstructionDetailsOpen(false)}
              onOpenRelatedLine={(id) => {
                // İlgili hattı (ör. inşaatı süren etap) kendi bölümünün listesiyle birlikte açar
                const target = [...UNDER_CONSTRUCTION_LINES, ...PLANNED_PROJECT_LINES].find((l) => l.id === id);
                if (!target) return;
                setListMode(target.category);
                setIsConstructionModalOpen(true);
                setSelectedConstructionLine(target);
                openConstructionDetails();
              }}
            />
          )}

          {/* Yearly Statistics Pop-up directly on the Map */}
          <YearlyStatsModal
            isOpen={isYearlyStatsOpen}
            onClose={() => setIsYearlyStatsOpen(false)}
            layers={layers}
            onSelectYear={(date) => {
              setCurrentDate(date);
              setIsYearlyStatsOpen(false);
            }}
            currentDate={currentDate}
          />

          {/* Zaman çizelgesi gizliyken haritanın altında küçük "göster" butonu */}
          {isTimelineHidden && !isConstructionModalOpen && (
            <button
              type="button"
              onClick={() => setTimelineHidden(false)}
              title="Zaman çizelgesini göster"
              className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-900/95 backdrop-blur-xl border border-neutral-700 text-xs font-semibold text-neutral-200 hover:text-white shadow-2xl cursor-pointer"
            >
              <ChevronUp className="w-4 h-4 text-cyan-400" />
              <span>Zaman Çizelgesi</span>
            </button>
          )}
        </div>
      </main>

      {/* Bottom Timeline Date Slider with 2 Action Buttons on the Right (hidden while the construction lines panel is open) */}
      {!isConstructionModalOpen && !isTimelineHidden && (
      <TimelineSlider
        currentDate={currentDate}
        onChangeDate={setCurrentDate}
        layers={layers}
        filterMode={filterMode}
        onChangeFilterMode={setFilterMode}
        minYear={1989}
        maxYear={2026}
        isConstructionActive={
          (isConstructionModalOpen && listMode === 'construction') ||
          selectedConstructionLine?.category === 'construction'
        }
        isProjectsActive={
          (isConstructionModalOpen && listMode === 'project') ||
          selectedConstructionLine?.category === 'project'
        }
        onToggleConstruction={handleToggleConstruction}
        onToggleProjects={handleToggleProjects}
        onOpenYearlyStats={() => setIsYearlyStatsOpen(true)}
        onHide={() => setTimelineHidden(true)}
        showDistricts={showDistricts}
        onToggleDistricts={() => setShowDistricts((v) => !v)}
      />
      )}
    </div>
  );
}

