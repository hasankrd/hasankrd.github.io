import React, { useEffect, useState } from 'react';
import { BaseMapStyle, DatePoint, KmlLayerItem, TimeFilterMode } from './types';
import { INITIAL_SAMPLE_LAYERS } from './data/sampleLayers';
import { EarthMap } from './components/EarthMap';
import { TimelineSlider } from './components/TimelineSlider';
import { StationDetailsPanel } from './components/StationDetailsPanel';
import { LineDetailsPanel } from './components/LineDetailsPanel';
import { YearlyStatsModal } from './components/YearlyStatsModal';
import { ConstructionLinesModal } from './components/ConstructionLinesModal';
import { FutureProjectsModal } from './components/FutureProjectsModal';
import { ConstructionLineDetailsPanel } from './components/ConstructionLineDetailsPanel';
import { UNDER_CONSTRUCTION_LINES, FutureProjectLine } from './data/futureProjectsData';
import { LineDetail, getLineDetail } from './data/linesData';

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

  // Selected feature for station inspection on click
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<KmlLayerItem | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | null>(null);

  // Selected transit line for rich inspection (LineDetailsPanel)
  const [selectedLine, setSelectedLine] = useState<LineDetail | null>(null);

  // Yearly statistics popup modal state (displayed directly on map)
  const [isYearlyStatsOpen, setIsYearlyStatsOpen] = useState<boolean>(false);

  // Construction lines modal and active line on map
  const [isConstructionModalOpen, setIsConstructionModalOpen] = useState<boolean>(false);
  const [selectedConstructionLine, setSelectedConstructionLine] = useState<FutureProjectLine | null>(null);
  const [isConstructionDetailsOpen, setIsConstructionDetailsOpen] = useState<boolean>(false);

  const openConstructionDetails = () => {
    setIsConstructionDetailsOpen(true);
    setSelectedLine(null);
    setSelectedFeature(null);
    setSelectedLayer(null);
  };

  // Planned Projects button state (reserved for future instructions)
  const [isProjectsActive, setIsProjectsActive] = useState<boolean>(false);

  const handleToggleConstruction = () => {
    setIsConstructionModalOpen((prev) => !prev);
  };

  // Synchronize selected construction line if dataset updates
  useEffect(() => {
    if (selectedConstructionLine) {
      const refreshed = UNDER_CONSTRUCTION_LINES.find((l: FutureProjectLine) => l.id === selectedConstructionLine.id);
      if (refreshed && refreshed !== selectedConstructionLine) {
        setSelectedConstructionLine(refreshed);
      }
    }
  }, [selectedConstructionLine]);

  const handleToggleProjects = () => {
    setIsProjectsActive((prev) => !prev);
  };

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
            isOpen={isConstructionModalOpen}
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
            layers={layers}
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
            onOpenConstructionList={() => setIsConstructionModalOpen(true)}
            selectedLine={selectedLine}
            onSelectLine={handleSelectLine}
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

          {/* Planned Projects Modal */}
          {isProjectsActive && (
            <FutureProjectsModal
              isOpen={isProjectsActive}
              onClose={() => setIsProjectsActive(false)}
              initialTab="project"
              showConstructionOnMap={false}
              showProjectsOnMap={false}
              onToggleConstructionOnMap={() => {}}
              onToggleProjectsOnMap={() => {}}
            />
          )}
        </div>
      </main>

      {/* Bottom Timeline Date Slider with 2 Action Buttons on the Right (hidden while the construction lines panel is open) */}
      {!isConstructionModalOpen && (
      <TimelineSlider
        currentDate={currentDate}
        onChangeDate={setCurrentDate}
        layers={layers}
        filterMode={filterMode}
        onChangeFilterMode={setFilterMode}
        minYear={1989}
        maxYear={2026}
        isConstructionActive={isConstructionModalOpen || selectedConstructionLine !== null}
        isProjectsActive={isProjectsActive}
        onToggleConstruction={handleToggleConstruction}
        onToggleProjects={handleToggleProjects}
        onOpenYearlyStats={() => setIsYearlyStatsOpen(true)}
      />
      )}
    </div>
  );
}

