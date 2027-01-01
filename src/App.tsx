import React, { useEffect, useMemo, useState } from 'react';
import { BaseMapStyle, DatePoint, KmlLayerItem, TimeFilterMode } from './types';
import { INITIAL_SAMPLE_LAYERS } from './data/sampleLayers';
import { EarthMap } from './components/EarthMap';
import { TimelineSlider } from './components/TimelineSlider';
import { GaragePanel } from './components/GaragePanel';
import { VehiclesPage } from './components/VehiclesPage';
import { VehicleCatalogPage } from './components/VehicleCatalogPage';
import { BusMakersPage } from './components/BusMakersPage';
import { TenderTrackingPage } from './components/TenderTrackingPage';
import { FleetPanel } from './components/FleetPanel';
import { IettGarage, getOpenGarages } from './data/iettGaragesData';
import { StationDetailsPanel } from './components/StationDetailsPanel';
import { fetchStationEntrances, EntranceState } from './utils/stationEntrances';
import { LineDetailsPanel } from './components/LineDetailsPanel';
import { YearlyStatsModal } from './components/YearlyStatsModal';
import { ConstructionLinesModal } from './components/ConstructionLinesModal';
import { ConstructionLineDetailsPanel } from './components/ConstructionLineDetailsPanel';
import { UNDER_CONSTRUCTION_LINES, PLANNED_PROJECT_LINES, FutureProjectLine } from './data/futureProjectsData';
import { CONSTRUCTION_SEGMENTS, isBuiltInYear } from './data/constructionHistory';
import { LineDetail, getLineDetail } from './data/linesData';
import { getLayerOperator } from './utils/lineStats';
import { MayorLineEvent } from './data/mayorLineEvents';
import { AddressFinder } from './components/AddressFinder';
import { AddressResult } from './utils/geocode';
import { NearbyLine, findNearbyLines } from './utils/nearbyLines';
import { ChevronUp } from 'lucide-react';

export type OperatorFilter = 'all' | 'İBB' | 'İETT' | 'UAB';

// İETT modunda haritaya verilen boş katman listesi (her çizimde yeni dizi oluşmasın diye sabit)
const NO_LAYERS: KmlLayerItem[] = [];
const NO_FUTURE_LINES: FutureProjectLine[] = [];
const NO_GARAGES: IettGarage[] = [];

export default function App() {
  // Layers state containing Istanbul and Türkiye historical time series
  const [layers] = useState<KmlLayerItem[]>(INITIAL_SAMPLE_LAYERS);

  // İETT modu: raylı sistem katmanları ve araçları gizlenir; içeriği ileride eklenecek
  const [isIettMode, setIsIettMode] = useState<boolean>(false);

  // Current Date in Timeline: defaults to the last date (today / end of timeline) on page load and refresh
  const [currentDate, setCurrentDate] = useState<DatePoint>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });

  // İETT garajları: yalnız İETT modunda; seçili tarihte açılmamış olanlar gösterilmez
  const [showGarages, setShowGarages] = useState<boolean>(false);
  const [selectedGarageId, setSelectedGarageId] = useState<string | null>(null);
  const openGarages = useMemo(() => getOpenGarages(currentDate), [currentDate]);
  const garagesVisible = isIettMode && showGarages;
  // Filo paneli zaman çizgisine bağlıdır; garaj listesiyle aynı yeri kullanır
  const [showFleet, setShowFleet] = useState<boolean>(false);
  const fleetVisible = isIettMode && showFleet;
  const [showVehicles, setShowVehicles] = useState<boolean>(false);
  const [showCatalog, setShowCatalog] = useState<boolean>(false);
  const [showMakers, setShowMakers] = useState<boolean>(false);
  const [showTenders, setShowTenders] = useState<boolean>(false);

  // Filter mode: 'cumulative' (Active Railway Network at Selected Date)
  const [filterMode, setFilterMode] = useState<TimeFilterMode>('cumulative');

  // Base map imagery style: 'hybrid' (satellite with district borders & labels), 'satellite', or 'night'
  const [baseMapStyle, setBaseMapStyle] = useState<BaseMapStyle>('hybrid');

  // Ana sayfa işletmeci filtresi: tüm hatlar, yalnız İBB, yalnız İETT ya da yalnız UAB işletmesindeki hatlar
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

  // "Adres Ara": girilen adrese odaklanır ve yakındaki işletmedeki / inşa halindeki / proje hatlarını listeler
  const [isAddressOpen, setIsAddressOpen] = useState<boolean>(false);
  const [address, setAddress] = useState<AddressResult | null>(null);
  const [addressRadiusKm, setAddressRadiusKm] = useState<number>(2);
  const [addressFocusKey, setAddressFocusKey] = useState<number>(0);
  const nearbyLines = useMemo(() => (address ? findNearbyLines(address.position, layers) : null), [address, layers]);
  const nearbyFutureLines = useMemo(
    () =>
      nearbyLines
        ? [...nearbyLines.construction, ...nearbyLines.project].flatMap((l) =>
            l.futureLine && l.distanceKm <= addressRadiusKm ? [l.futureLine] : []
          )
        : [],
    [nearbyLines, addressRadiusKm]
  );
  const closeAddress = () => {
    setIsAddressOpen(false);
    setAddress(null);
  };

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

  // Yıl değişince o yıla ait olmayan inşaat seçimi haritadan kalkar
  useEffect(() => {
    setSelectedConstructionLine((line) => {
      if (!line || line.category !== 'construction') return line;
      if (line.historical) {
        const segment = CONSTRUCTION_SEGMENTS.find((s) => s.id === line.id);
        return segment && isBuiltInYear(segment, currentDate.year) ? line : null;
      }
      return currentDate.year >= new Date().getFullYear() ? line : null;
    });
  }, [currentDate.year]);

  const handleSelectLine = (line: LineDetail | null) => {
    setSelectedLine(line);
    if (line) {
      setSelectedFeature(null);
      setSelectedLayer(null);
    }
  };

  const handleSelectAddress = (result: AddressResult) => {
    setAddress(result);
    setAddressFocusKey((k) => k + 1);
    // Listelenen işletmedeki hatların hepsi haritada görünsün: bugünün tarihi ve tüm işletmeciler
    const now = new Date();
    setCurrentDate({ year: now.getFullYear(), month: now.getMonth() + 1 });
    setFilterMode('cumulative');
    setOperatorFilter('all');
    setSelectedConstructionLine(null);
    setIsConstructionDetailsOpen(false);
    handleSelectLine(null);
    setSelectedFeature(null);
    setSelectedLayer(null);
  };

  const handleSelectFutureLine = (line: FutureProjectLine) => {
    setListMode(line.category);
    setSelectedConstructionLine(line);
    openConstructionDetails();
  };

  const handleSelectMayorLine = (event: MayorLineEvent) => {
    const future = event.futureLineId && UNDER_CONSTRUCTION_LINES.find((l) => l.id === event.futureLineId);
    if (future) {
      handleSelectFutureLine(future);
      return;
    }
    const line = getLineDetail(event.code);
    if (!line) return;
    setSelectedConstructionLine(null);
    setIsConstructionDetailsOpen(false);
    handleSelectLine(line);
  };

  const handleSelectNearbyLine = (line: NearbyLine) => {
    if (line.futureLine) {
      handleSelectFutureLine(line.futureLine);
    } else if (line.operatingLine) {
      setSelectedConstructionLine(null);
      setIsConstructionDetailsOpen(false);
      handleSelectLine(line.operatingLine);
    }
  };

  // İETT moduna geçerken açık raylı sistem panelleri ve seçimleri kapatılır
  const enterIettMode = () => {
    handleSelectLine(null);
    setSelectedFeature(null);
    setSelectedLayer(null);
    setFlyToCoords(null);
    setSelectedConstructionLine(null);
    setIsConstructionModalOpen(false);
    setIsConstructionDetailsOpen(false);
    setIsYearlyStatsOpen(false);
    closeAddress();
    setIsIettMode(true);
  };

  // Seçili M2 istasyonunun girişleri (şimdilik yalnız M2)
  const entranceStation = useMemo<[number, number] | null>(() => {
    if (selectedFeature?.geometry?.type !== 'Point') return null;
    const name: string = selectedFeature.properties?.name || '';
    const isM2 =
      selectedFeature.properties?.lineCode === 'M2' ||
      selectedLayer?.category?.includes('M2') ||
      selectedLayer?.name?.includes('M2') ||
      name.includes('(M2)');
    if (!isM2) return null;
    const [lng, lat] = selectedFeature.geometry.coordinates;
    return [lng, lat];
  }, [selectedFeature, selectedLayer]);

  const [entranceResult, setEntranceResult] = useState<{ station: [number, number]; state: EntranceState } | null>(null);
  useEffect(() => {
    if (!entranceStation) return;
    const controller = new AbortController();
    const set = (state: EntranceState) => setEntranceResult({ station: entranceStation, state });
    set({ status: 'loading' });
    fetchStationEntrances(entranceStation[0], entranceStation[1], controller.signal)
      .then((items) => set({ status: 'ready', items }))
      .catch(() => {
        if (!controller.signal.aborted) set({ status: 'error' });
      });
    return () => controller.abort();
  }, [entranceStation]);
  // Başka istasyona geçildiği anda eski istasyonun girişleri görünmesin
  const entrances: EntranceState | null = !entranceStation
    ? null
    : entranceResult?.station === entranceStation
    ? entranceResult.state
    : { status: 'loading' };

  const handleSelectStationFromLine = (stationName: string) => {
    const cleanTarget = stationName.trim().toLowerCase();
    // Aynı ya da benzer adlı istasyonlarda (ör. M5/M12 Çarşı) önce seçili hattın katmanlarına bakılır
    const code = selectedLine?.code;
    const isOwn = (l: KmlLayerItem) =>
      l.geoJson?.features?.some((f) => f.geometry?.type === 'Point' && f.properties?.lineCode === code) ?? false;
    const ordered = code ? [...layers.filter(isOwn), ...layers.filter((l) => !isOwn(l))] : layers;
    for (const l of ordered) {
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
            currentDate={currentDate}
            onChangeDate={setCurrentDate}
            onClose={() => {
              setIsConstructionModalOpen(false);
              setSelectedConstructionLine(null);
              setIsConstructionDetailsOpen(false);
            }}
            onMinimize={() => setIsConstructionModalOpen(false)}
            selectedLine={selectedConstructionLine}
            onSelectLine={(line) => {
              setSelectedConstructionLine(line);
              if (line && !line.historical) {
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
            layers={isIettMode ? NO_LAYERS : visibleLayers}
            operatorFilter={operatorFilter}
            onChangeOperatorFilter={isIettMode ? undefined : setOperatorFilter}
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
            entranceStation={entranceStation}
            entrances={entrances?.status === 'ready' ? entrances.items : null}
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
            garages={garagesVisible ? openGarages : NO_GARAGES}
            garageYear={currentDate.year}
            selectedGarageId={selectedGarageId}
            onSelectGarage={setSelectedGarageId}
            address={address}
            addressRadiusKm={addressRadiusKm}
            addressFocusKey={addressFocusKey}
            nearbyFutureLines={isIettMode ? NO_FUTURE_LINES : nearbyFutureLines}
            onSelectFutureLine={handleSelectFutureLine}
            isAddressPanelOpen={isAddressOpen || garagesVisible || fleetVisible}
          />

          {garagesVisible && !isAddressOpen && (
            <GaragePanel
              garages={openGarages}
              year={currentDate.year}
              selectedId={selectedGarageId}
              onSelect={(id) => setSelectedGarageId((v) => (v === id ? null : id))}
              onClose={() => setShowGarages(false)}
            />
          )}

          {fleetVisible && !isAddressOpen && (
            <FleetPanel year={currentDate.year} month={currentDate.month} onClose={() => setShowFleet(false)} />
          )}

          {isAddressOpen && (
            <AddressFinder
              address={address}
              nearby={nearbyLines}
              hideLines={isIettMode}
              radiusKm={addressRadiusKm}
              onChangeRadius={(km) => {
                setAddressRadiusKm(km);
                setAddressFocusKey((k) => k + 1);
              }}
              onSelectAddress={handleSelectAddress}
              onRefocus={() => setAddressFocusKey((k) => k + 1)}
              onSelectLine={handleSelectNearbyLine}
              onClose={closeAddress}
            />
          )}

          {/* Right-Side Station Details Pop-up / Drawer */}
          <StationDetailsPanel
            feature={selectedFeature}
            layer={selectedLayer}
            entrances={entrances}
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
          {isConstructionDetailsOpen && selectedConstructionLine && !selectedConstructionLine.historical && !selectedLine && (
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
        onEnterIettMode={enterIettMode}
        isIettMode={isIettMode}
        onOpenCatalog={() => setShowCatalog(true)}
        onOpenMakers={() => setShowMakers(true)}
        onOpenTenders={() => setShowTenders(true)}
        onOpenVehicles={() => {
          setShowVehicles(true);
        }}
        showFleet={showFleet}
        onToggleFleet={() => {
          setShowGarages(false);
          if (isAddressOpen) {
            closeAddress();
            setShowFleet(true);
          } else setShowFleet((v) => !v);
        }}
        showGarages={showGarages}
        onToggleGarages={() => {
          // Adres paneli açıkken basılırsa garaj listesi öne gelir
          setShowFleet(false);
          if (isAddressOpen) {
            closeAddress();
            setShowGarages(true);
          } else setShowGarages((v) => !v);
        }}
        onExitIettMode={() => {
          closeAddress();
          setIsIettMode(false);
          // Raylı sistem çizelgesi 1989’dan başlar
          setCurrentDate((d) => (d.year < 1989 ? { year: 1989, month: 1 } : d));
        }}
        currentDate={currentDate}
        onChangeDate={setCurrentDate}
        layers={isIettMode ? NO_LAYERS : layers}
        filterMode={filterMode}
        onChangeFilterMode={setFilterMode}
        minYear={isIettMode ? 1926 : 1989} // İETT modunda otobüs dönemi 1926’ya kadar gider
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
        isAddressOpen={isAddressOpen}
        onToggleAddress={() => (isAddressOpen ? closeAddress() : setIsAddressOpen(true))}
        onSelectMayorLine={handleSelectMayorLine}
      />
      )}
      {isIettMode && showCatalog && <VehicleCatalogPage onClose={() => setShowCatalog(false)} />}
      {isIettMode && showMakers && <BusMakersPage onClose={() => setShowMakers(false)} />}
      {isIettMode && showTenders && <TenderTrackingPage onClose={() => setShowTenders(false)} />}

      {isIettMode && showVehicles && (
        <VehiclesPage initialYear={currentDate.year} onClose={() => setShowVehicles(false)} />
      )}
    </div>
  );
}

