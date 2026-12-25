import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import type { StationEntrance } from '../utils/stationEntrances';
import { IettGarage, garageArea } from '../data/iettGaragesData';
import { BaseMapStyle, DatePoint, KmlLayerItem, TimeFilterMode } from '../types';
import { isLayerActiveAtDate, formatDateLong } from '../utils/dateUtils';
import { Compass, Navigation, ZoomIn, ZoomOut, Satellite, Map as MapIcon, Moon, X, HardHat, Train, Eye, EyeOff } from 'lucide-react';
import { getOfficialMetroColor } from '../data/metroColors';
import { FutureProjectLine } from '../data/futureProjectsData';
import { LineDetail, getLineDetail } from '../data/linesData';
import { getDepotsForLine } from '../data/depotsData';
import { AddressResult } from '../utils/geocode';
import {
  DISTRICT_CLASSES,
  DISTRICT_POPULATION_SOURCE,
  NEIGHBORHOOD_CLASSES,
  NO_POPULATION_COLOR,
  getDistrictColor,
  getNeighborhoodColor,
} from '../data/districtClasses';

interface EarthMapProps {
  layers: KmlLayerItem[];
  currentDate: DatePoint;
  filterMode: TimeFilterMode;
  baseMapStyle: BaseMapStyle;
  onChangeBaseMapStyle?: (style: BaseMapStyle) => void;
  onSelectPlacemark?: (feature: any, layer: KmlLayerItem) => void;
  onUnselect?: () => void;
  activePlacemark?: any;
  /** Girişleri gösterilen istasyonun konumu [lng, lat] ve girişleri */
  entranceStation?: [number, number] | null;
  entrances?: StationEntrance[] | null;
  flyToCoords?: [number, number] | null; // [lng, lat]
  selectedConstructionLine?: FutureProjectLine | null;
  onUnselectConstructionLine?: () => void;
  onOpenConstructionDetails?: () => void;
  onOpenConstructionList?: () => void;
  selectedLine?: LineDetail | null;
  onSelectLine?: (line: LineDetail | null) => void;
  operatorFilter?: 'all' | 'İBB' | 'İETT' | 'UAB';
  garages?: IettGarage[]; // İETT modunda gösterilecek garajlar
  garageYear?: number;
  selectedGarageId?: string | null;
  onSelectGarage?: (id: string) => void;
  onChangeOperatorFilter?: (filter: 'all' | 'İBB' | 'İETT' | 'UAB') => void;
  /** Depoları gösterilecek işletmedeki hattın kodu; null ise depo katmanı boş kalır. */
  depotLineCode?: string | null;
  /** İlçeleri nüfusa göre renklendirilmiş olarak göster */
  showDistricts?: boolean;
  onHideDistricts?: () => void;
  /** Aranan adres: işaret, yakınlık çemberi ve çevredeki inşaat/proje hatları çizilir */
  address?: AddressResult | null;
  addressRadiusKm?: number;
  /** Arttıkça harita yeniden adrese odaklanır */
  addressFocusKey?: number;
  nearbyFutureLines?: FutureProjectLine[];
  onSelectFutureLine?: (line: FutureProjectLine) => void;
  isAddressPanelOpen?: boolean;
}

// Wayback releases per year from official Esri Wayback archive
export const WAYBACK_YEAR_RELEASES: Record<number, { releaseId: string; dateStr: string }> = {
  2014: { releaseId: '10', dateStr: '2014-02-20' },
  2015: { releaseId: '1431', dateStr: '2015-09-16' },
  2016: { releaseId: '388', dateStr: '2016-04-20' },
  2017: { releaseId: '577', dateStr: '2017-01-11' },
  2018: { releaseId: '239', dateStr: '2018-11-29' },
  2019: { releaseId: '645', dateStr: '2019-06-26' },
  2020: { releaseId: '119', dateStr: '2020-10-14' },
  2021: { releaseId: '1049', dateStr: '2021-01-13' },
  2022: { releaseId: '4905', dateStr: '2022-06-29' },
  2023: { releaseId: '1034', dateStr: '2023-10-11' },
  2024: { releaseId: '12428', dateStr: '2024-06-06' },
  2025: { releaseId: '6543', dateStr: '2025-03-27' },
  2026: { releaseId: '10842', dateStr: '2026-05-28' },
};

export interface SatelliteEraInfo {
  year: number;
  label: string;
  source: string;
  isWayback: boolean;
  isVintage1989: boolean;
  url: string;
  attribution: string;
}

export function getSatelliteEra(year: number, forceModern: boolean = false): SatelliteEraInfo {
  if (forceModern || year >= 2026) {
    return {
      year,
      label: '2026 Modern Satellite',
      source: 'Current High-Resolution Earth Imagery',
      isWayback: false,
      isVintage1989: false,
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
    };
  }

  if (year >= 2014) {
    const wb = WAYBACK_YEAR_RELEASES[year] || WAYBACK_YEAR_RELEASES[2014];
    return {
      year,
      label: `${year} Wayback Satellite Archive`,
      source: `Esri Wayback Archive (${wb.dateStr})`,
      isWayback: true,
      isVintage1989: false,
      url: `https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/${wb.releaseId}/{z}/{y}/{x}`,
      attribution: `Esri Wayback Imagery (${wb.dateStr})`,
    };
  }

  // Pre-2014 era (1989 - 2013)
  return {
    year,
    label: year === 1989 ? '1989 Historical Satellite' : `${year} Historical Satellite Era`,
    source: year === 1989 ? 'Landsat 5 Era Archival Tone' : 'Archival Satellite Base',
    isWayback: false,
    isVintage1989: true,
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/10/{z}/{y}/{x}',
    attribution: 'Archival Orbital Imagery (1989 Landsat-5 multispectral tone)',
  };
}

// Tile layer definitions
const TILE_PROVIDERS: Record<BaseMapStyle, { url: string; attribution: string; maxZoom?: number; subdomains?: string[] }> = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  hybrid: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'OpenTopoMap',
    maxZoom: 17,
  },
  night: {
    url: 'https://map1.vis.earthdata.nasa.gov/wmts-webmerc/VIIRS_CityLights_2012/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg',
    attribution: 'NASA Earth at Night',
    maxZoom: 8,
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: 'CARTO',
    maxZoom: 19,
    subdomains: ['a', 'b', 'c', 'd'],
  },
};

// ESRI Reference Labels & Borders overlay (for hybrid view)
const HYBRID_LABELS_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

// Strict geographical bounds for Türkiye: [SouthWest, NorthEast]
// Latitude: ~35.4°N to ~42.6°N, Longitude: ~25.2°E to ~45.0°E
const TURKEY_BOUNDS: L.LatLngBoundsExpression = [
  [35.4, 25.2],
  [42.6, 45.0],
];

// Istanbul Coordinates (centered on M1 Emniyet - Kocatepe corridor)
const ISTANBUL_CENTER: L.LatLngExpression = [41.033, 28.918];
const ISTANBUL_DEFAULT_ZOOM = 13;
const NO_LINES: FutureProjectLine[] = [];
/** Mahalle adları bu yakınlaştırmadan itibaren yazılır. */
const NEIGHBORHOOD_LABEL_ZOOM = 13;
/** Bu yakınlaştırmadan itibaren mahalle nüfusları da yazılır; ilçe adları gizlenir. */
const NEIGHBORHOOD_POPULATION_ZOOM = 14;
const TURKEY_MIN_ZOOM = 6; // Strict min zoom to never allow zooming out of Türkiye

export const EarthMap: React.FC<EarthMapProps> = ({
  layers,
  currentDate,
  filterMode,
  baseMapStyle,
  onChangeBaseMapStyle,
  operatorFilter = 'all',
  garages,
  garageYear,
  selectedGarageId = null,
  onSelectGarage,
  onChangeOperatorFilter,
  onSelectPlacemark,
  onUnselect,
  activePlacemark,
  entranceStation = null,
  entrances = null,
  flyToCoords,
  selectedConstructionLine,
  onUnselectConstructionLine,
  onOpenConstructionDetails,
  onOpenConstructionList,
  selectedLine,
  onSelectLine,
  depotLineCode,
  showDistricts = false,
  onHideDistricts,
  address = null,
  addressRadiusKm = 2,
  addressFocusKey = 0,
  nearbyFutureLines = NO_LINES,
  onSelectFutureLine,
  isAddressPanelOpen = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLabelsLayerRef = useRef<L.TileLayer | null>(null);
  const geoJsonGroupRef = useRef<L.FeatureGroup | null>(null);
  const constructionGroupRef = useRef<L.FeatureGroup | null>(null);
  const depotGroupRef = useRef<L.FeatureGroup | null>(null);
  const entranceGroupRef = useRef<L.FeatureGroup | null>(null);
  const stationMarkersRef = useRef<Map<string, L.Marker>>(new Map());

  const onUnselectRef = useRef(onUnselect);
  const lastFeatureClickTimeRef = useRef<number>(0);
  useEffect(() => {
    onUnselectRef.current = onUnselect;
  }, [onUnselect]);

  const onSelectFutureLineRef = useRef(onSelectFutureLine);
  useEffect(() => {
    onSelectFutureLineRef.current = onSelectFutureLine;
  }, [onSelectFutureLine]);

  const [is3DView, setIs3DView] = useState<boolean>(false);
  const [currentZoom, setCurrentZoom] = useState<number>(ISTANBUL_DEFAULT_ZOOM);
  // Seçili proje/inşaat hattı dışındaki tüm hatları gizle (yalnızca seçilen hattı göster)
  const [isolateSelectedLine, setIsolateSelectedLine] = useState<boolean>(false);
  const isolateActive = isolateSelectedLine && !!selectedConstructionLine;
  // Başka bir hat seçildiğinde ya da seçim kaldırıldığında varsayılan görünüme dön
  useEffect(() => {
    setIsolateSelectedLine(false);
  }, [selectedConstructionLine?.id]);

  // Zoom percentage calculation: Istanbul default zoom 13 is calibrated as 100%.
  const zoomPercent = Math.max(5, Math.round(100 + (currentZoom - ISTANBUL_DEFAULT_ZOOM) * 20));
  // Only hide stations when completely zoomed out to all-Turkey view (< 10.5)
  const isZoomVeryFar = currentZoom < 10.5;
  const isZoomGte120 = zoomPercent >= 120 || currentZoom >= 13.2;

  const satelliteEra = useMemo(
    () => getSatelliteEra(currentDate.year),
    [currentDate.year]
  );

  // Initialize Map focused on Istanbul and strictly bound to Türkiye
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const initialZoom = isMobile ? 12 : ISTANBUL_DEFAULT_ZOOM;

    // Create Leaflet Map with strict Türkiye bounding box and minZoom
    const map = L.map(mapContainerRef.current, {
      center: ISTANBUL_CENTER,
      zoom: initialZoom,
      minZoom: TURKEY_MIN_ZOOM, // Cannot zoom out of Türkiye
      maxZoom: 19,
      maxBounds: TURKEY_BOUNDS, // Cannot pan outside Türkiye
      maxBoundsViscosity: 1.0, // Hard impenetrable boundary
      zoomControl: false,
      attributionControl: false,
    });

    const onZoom = () => {
      setCurrentZoom(map.getZoom());
    };
    map.on('zoom', onZoom);
    map.on('zoomend', onZoom);

    // Unselect station or line only when clicking truly empty map surface
    const handleMapClick = (e: any) => {
      // If a feature, station, or line was clicked recently, do not unselect
      if (Date.now() - lastFeatureClickTimeRef.current < 550) {
        return;
      }
      const target = e?.originalEvent?.target as HTMLElement | null;
      if (
        target &&
        target.closest(
          '.station-marker-container, .metro-station-divicon, .leaflet-marker-icon, .station-roundel, .station-label-pill, aside, path.leaflet-interactive, .metro-line-path'
        )
      ) {
        return;
      }
      onUnselectRef.current?.();
    };
    map.on('click', handleMapClick);

    // Also unselect when popup is closed, unless a new feature was just clicked
    const handlePopupClose = () => {
      if (Date.now() - lastFeatureClickTimeRef.current < 550) {
        return;
      }
      onUnselectRef.current?.();
    };
    map.on('popupclose', handlePopupClose);

    // Custom attribution (minimal)
    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);

    // Initial base layer (dynamically configured for date)
    const isSat = baseMapStyle === 'satellite' || baseMapStyle === 'hybrid';
    const config = isSat
      ? {
          url: satelliteEra.url,
          attribution: satelliteEra.attribution,
          maxZoom: 19,
          subdomains: ['a', 'b', 'c'],
        }
      : TILE_PROVIDERS[baseMapStyle] || TILE_PROVIDERS.satellite;

    const tileLayer = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom || 19,
      subdomains: config.subdomains || ['a', 'b', 'c'],
    }).addTo(map);
    baseTileLayerRef.current = tileLayer;

    if (isSat && satelliteEra.isVintage1989) {
      setTimeout(() => {
        tileLayer.getContainer()?.classList.add('vintage-1989-satellite');
      }, 50);
    }

    // Hybrid labels
    if (baseMapStyle === 'hybrid' || baseMapStyle === 'satellite') {
      const labels = L.tileLayer(HYBRID_LABELS_URL, {
        maxZoom: 19,
        opacity: 0.85,
      }).addTo(map);
      overlayLabelsLayerRef.current = labels;
    }

    // Feature group for GeoJSON overlays
    const fg = L.featureGroup().addTo(map);
    geoJsonGroupRef.current = fg;

    // Seçili inşaat/proje hattı diğer hatların üstünde çizilsin diye ayrı bir katman (pane)
    const constructionPane = map.createPane('constructionPane');
    constructionPane.style.zIndex = '450';

    // Feature group for selected construction line overlay
    const constrFg = L.featureGroup().addTo(map);
    constructionGroupRef.current = constrFg;

    // Depo sahaları: hatların üstünde, istasyon etiketlerinin altında
    const depotPane = map.createPane('depotPane');
    depotPane.style.zIndex = '460';
    const depotFg = L.featureGroup().addTo(map);
    depotGroupRef.current = depotFg;
    // İstasyon girişleri istasyon işaretlerinin üstünde çizilir
    const entrancePane = map.createPane('entrancePane');
    entrancePane.style.zIndex = '620';
    entranceGroupRef.current = L.featureGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.off('click', handleMapClick);
      map.off('popupclose', handlePopupClose);
      map.off('zoom', onZoom);
      map.off('zoomend', onZoom);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // ResizeObserver to automatically adjust Leaflet viewport when side panel toggles
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });
    observer.observe(mapContainerRef.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Close popup if placemark is unselected
  useEffect(() => {
    if (!activePlacemark && mapInstanceRef.current) {
      mapInstanceRef.current.closePopup();
    }
  }, [activePlacemark]);

  // Handle external flyTo requests (e.g. from FeatureInspector)
  useEffect(() => {
    if (!flyToCoords || !mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([flyToCoords[1], flyToCoords[0]], 16, {
      duration: 1.0,
      easeLinearity: 0.25,
    });
  }, [flyToCoords]);

  // Update base tile layer on style change, year change, or forceModernSatellite toggle
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    const isSat = baseMapStyle === 'satellite' || baseMapStyle === 'hybrid';
    const config = isSat
      ? {
          url: satelliteEra.url,
          attribution: satelliteEra.attribution,
          maxZoom: 19,
          subdomains: ['a', 'b', 'c'],
        }
      : TILE_PROVIDERS[baseMapStyle] || TILE_PROVIDERS.satellite;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }
    if (overlayLabelsLayerRef.current) {
      map.removeLayer(overlayLabelsLayerRef.current);
      overlayLabelsLayerRef.current = null;
    }

    const newBase = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom || 19,
      subdomains: config.subdomains || ['a', 'b', 'c'],
    }).addTo(map);
    baseTileLayerRef.current = newBase;

    // Apply or remove vintage filter container class
    if (isSat && satelliteEra.isVintage1989) {
      const applyVintageClass = () => {
        const container = newBase.getContainer();
        if (container) {
          container.classList.add('vintage-1989-satellite');
        }
      };
      applyVintageClass();
      setTimeout(applyVintageClass, 50);
    }

    if (baseMapStyle === 'hybrid' || baseMapStyle === 'satellite') {
      const labels = L.tileLayer(HYBRID_LABELS_URL, {
        maxZoom: 19,
        opacity: 0.85,
      }).addTo(map);
      overlayLabelsLayerRef.current = labels;
    }
  }, [baseMapStyle, satelliteEra]);

  // Update features and interactive station markers
  useEffect(() => {
    if (!mapInstanceRef.current || !geoJsonGroupRef.current) return;

    const group = geoJsonGroupRef.current;
    group.clearLayers();
    stationMarkersRef.current.clear();

    // Filter active layers matching current timeline date
    const activeLayers = isolateActive
      ? []
      : layers.filter((layer) => isLayerActiveAtDate(layer, currentDate, filterMode));

    activeLayers.forEach((layer) => {
      if (!layer.geoJson || !layer.geoJson.features) return;

      const isT1Layer = layer.category?.includes('T1') || layer.name.includes('T1');
      const isMarmarayLayer =
        layer.category?.toLowerCase().includes('marmaray') ||
        layer.name.toLowerCase().includes('marmaray') ||
        layer.id.toLowerCase().includes('marmaray');
      const defaultColor = isT1Layer ? '#004B86' : isMarmarayLayer ? '#65656A' : '#EE2229';
      const layerColor = layer.color || defaultColor;

      const leafletGeoJson = L.geoJSON(layer.geoJson, {
        style: (feature) => {
          const props = feature?.properties || {};
          const style = props.style || {};
          const isMarmarayFeature =
            isMarmarayLayer ||
            props.lineCode === 'B1' ||
            props.lineCode === 'Marmaray' ||
            props.name?.includes('(Marmaray)') ||
            props.name?.includes('(B1)');
          const lineCode = props.lineCode || (isMarmarayFeature ? 'B1' : undefined);
          const officialColor = lineCode ? getOfficialMetroColor(lineCode) : undefined;
          const finalColor = officialColor || style.color || layerColor;
          const isLine = feature?.geometry?.type === 'LineString' || feature?.geometry?.type === 'MultiLineString';
          const isSelectedThisLine = Boolean(
            selectedLine &&
            (selectedLine.code === lineCode ||
             props.lineCode === selectedLine.code ||
             layer.name.toUpperCase().includes(selectedLine.code) ||
             layer.category?.toUpperCase().includes(selectedLine.code) ||
             props.name?.toUpperCase().includes(selectedLine.code))
          );
          const isMobileDevice = typeof window !== 'undefined' && window.innerWidth < 640;

          return {
            color: isSelectedThisLine ? '#38bdf8' : finalColor,
            weight: isLine ? (isSelectedThisLine ? 9 : (isMobileDevice ? 7 : 5)) : 4,
            opacity: isSelectedThisLine ? 1.0 : 0.95,
            fillColor: style.fill || finalColor,
            fillOpacity: style.fill ? 0.35 : 0.25,
            lineCap: 'round',
            lineJoin: 'round',
            className: isLine ? 'metro-line-path' : '',
          };
        },
        pointToLayer: (feature, latlng) => {
          const props = feature?.properties || {};
          const fullStationName = props.name || 'Station';
          const cleanStationName = fullStationName
            .replace(/\s+Station(\s*\([A-Za-z0-9]+\))?$/i, '')
            .replace(/\s*\([A-Za-z0-9]+\)$/i, '')
            .trim();
          const isM11 = layer.category?.includes('M11') || layer.name.includes('M11') || props.lineCode === 'M11' || props.name?.includes('(M11)');
          const isMarmaray = layer.category?.toLowerCase().includes('marmaray') || layer.name.toLowerCase().includes('marmaray') || props.lineCode === 'B1' || props.lineCode === 'Marmaray' || props.name?.includes('(Marmaray)') || props.name?.includes('(B1)');
          const isM8 = layer.category?.includes('M8') || layer.name.includes('M8') || props.lineCode === 'M8';
          const isF4 = layer.category?.includes('F4') || layer.name.includes('F4') || props.lineCode === 'F4';
          const isM9 = layer.category?.includes('M9') || layer.name.includes('M9') || props.lineCode === 'M9';
          const isT6 = layer.category?.includes('T6') || layer.name.includes('T6') || props.lineCode === 'T6' || props.name?.includes('(T6)');
          const isT5 = layer.category?.includes('T5') || layer.name.includes('T5') || props.lineCode === 'T5';
          const isM7 = layer.category?.includes('M7') || layer.name.includes('M7') || props.lineCode === 'M7';
          const isM5 = layer.category?.includes('M5') || layer.name.includes('M5') || props.lineCode === 'M5';
          const isM6 = layer.category?.includes('M6') || layer.name.includes('M6') || props.lineCode === 'M6';
          const isM4 = layer.category?.includes('M4') || layer.name.includes('M4') || props.lineCode === 'M4';
          const isM3 = layer.category?.includes('M3') || layer.name.includes('M3') || props.lineCode === 'M3';
          const isT4 = layer.category?.includes('T4') || layer.name.includes('T4') || props.lineCode === 'T4';
          const isT2 = layer.category?.includes('T2') || layer.name.includes('T2') || props.lineCode === 'T2';
          const isF3 = layer.category?.includes('F3') || layer.name.includes('F3') || props.lineCode === 'F3' || props.name?.includes('(F3)');
          const isF2 = layer.category?.includes('F2') || layer.name.includes('F2') || props.lineCode === 'F2' || props.name?.includes('(F2)');
          const isF1 = layer.category?.includes('F1') || layer.name.includes('F1') || props.lineCode === 'F1';
          const isT3 = layer.category?.includes('T3') || layer.name.includes('T3') || props.lineCode === 'T3';
          const isM2 = layer.category?.includes('M2') || layer.name.includes('M2') || props.lineCode === 'M2';
          const isT1 = isT1Layer || props.name?.includes('(T1)') || props.lineCode === 'T1';
          const isM1B = layer.name.includes('M1B') || props.lineCode === 'M1B' || props.name?.includes('(M1B)');
          const lineCode = props.lineCode || (isF3 ? 'F3' : isF2 ? 'F2' : isT6 ? 'T6' : isM11 ? 'M11' : isMarmaray ? 'B1' : isM8 ? 'M8' : isF4 ? 'F4' : isM9 ? 'M9' : isT5 ? 'T5' : isM7 ? 'M7' : isM5 ? 'M5' : isM6 ? 'M6' : isM4 ? 'M4' : isM3 ? 'M3' : isT4 ? 'T4' : isT2 ? 'T2' : isF1 ? 'F1' : isT3 ? 'T3' : isM2 ? 'M2' : isT1 ? 'T1' : isM1B ? 'M1B' : 'M1');
          const markerColor =
            getOfficialMetroColor(lineCode) ||
            props.style?.color ||
            layer.color ||
            '#EE2229';
          const isSelected = activePlacemark?.properties?.name === fullStationName;

          // Custom Interactive Station DivIcon with Visible Name Badge & Touch-Friendly Hit Target
          const icon = L.divIcon({
            className: 'metro-station-divicon',
            html: `
              <div class="station-marker-container ${isSelected ? 'is-active' : ''}" style="
                width: 32px;
                height: 32px;
                position: relative;
                cursor: pointer;
                user-select: none;
                pointer-events: auto;
                touch-action: manipulation;
              ">
                <!-- Transit Roundel Pin: exactly centered at (16, 16) directly on the track line -->
                <div class="station-roundel" style="
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 32px;
                  height: 32px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                ">
                  <div style="
                    width: ${isSelected ? '18px' : '14px'};
                    height: ${isSelected ? '18px' : '14px'};
                    border-radius: 50%;
                    background: #ffffff;
                    border: 3.5px solid ${markerColor};
                    box-shadow: 0 1px 5px rgba(0, 0, 0, 0.9)${isSelected ? ', 0 0 0 2px #ffffff' : ''};
                    transition: all 0.2s ease;
                  "></div>
                </div>

                <!-- Prominent Station Name Pill: floats to the right without ever displacing the roundel pin -->
                <div class="station-label-pill" style="
                  position: absolute;
                  left: 34px;
                  top: 50%;
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  padding: 4px 10px 4px 6px;
                  border-radius: 20px;
                  background: rgba(10, 15, 29, 0.94);
                  border: 1px solid ${isSelected ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)'};
                  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.7);
                  backdrop-filter: blur(12px);
                  -webkit-backdrop-filter: blur(12px);
                  white-space: nowrap;
                  pointer-events: auto;
                ">
                  <span style="
                    background: ${markerColor};
                    color: #ffffff;
                    font-size: 9px;
                    font-weight: 800;
                    padding: 1.5px 5.5px;
                    border-radius: 6px;
                    line-height: 1.2;
                    letter-spacing: 0.5px;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.4);
                  ">${lineCode}</span>
                  <span style="
                    color: #ffffff;
                    font-size: 12px;
                    font-weight: 600;
                    white-space: nowrap;
                    letter-spacing: -0.01em;
                    text-shadow: 0 1px 2px rgba(0,0,0,0.9);
                  ">${cleanStationName}</span>
                </div>
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -18],
          });

          const marker = L.marker(latlng, { icon, riseOnHover: true });
          stationMarkersRef.current.set(fullStationName, marker);
          return marker;
        },
        onEachFeature: (feature, leafletLayer) => {
          const props = feature.properties || {};
          const title = props.name || 'Site Feature';
          const cleanTitle = title
            .replace(/\s+Station(\s*\([A-Za-z0-9]+\))?$/i, '')
            .replace(/\s*\([A-Za-z0-9]+\)$/i, '')
            .trim();
          const desc = props.description || '';
          const layerDate = formatDateLong(layer.date);
          const isStation = feature.geometry?.type === 'Point';
          const isM11 = layer.category?.includes('M11') || layer.name.includes('M11') || props.lineCode === 'M11' || props.name?.includes('(M11)');
          const isMarmaray = layer.category?.toLowerCase().includes('marmaray') || layer.name.toLowerCase().includes('marmaray') || props.lineCode === 'B1' || props.lineCode === 'Marmaray' || props.name?.includes('(Marmaray)') || props.name?.includes('(B1)');
          const isM8 = layer.category?.includes('M8') || layer.name.includes('M8') || props.lineCode === 'M8';
          const isF4 = layer.category?.includes('F4') || layer.name.includes('F4') || props.lineCode === 'F4';
          const isM9 = layer.category?.includes('M9') || layer.name.includes('M9') || props.lineCode === 'M9';
          const isT6 = layer.category?.includes('T6') || layer.name.includes('T6') || props.lineCode === 'T6' || props.name?.includes('(T6)');
          const isT5 = layer.category?.includes('T5') || layer.name.includes('T5') || props.lineCode === 'T5';
          const isM7 = layer.category?.includes('M7') || layer.name.includes('M7') || props.lineCode === 'M7';
          const isM5 = layer.category?.includes('M5') || layer.name.includes('M5') || props.lineCode === 'M5';
          const isM6 = layer.category?.includes('M6') || layer.name.includes('M6') || props.lineCode === 'M6';
          const isM4 = layer.category?.includes('M4') || layer.name.includes('M4') || props.lineCode === 'M4';
          const isM3 = layer.category?.includes('M3') || layer.name.includes('M3') || props.lineCode === 'M3';
          const isT4 = layer.category?.includes('T4') || layer.name.includes('T4') || props.lineCode === 'T4';
          const isT2 = layer.category?.includes('T2') || layer.name.includes('T2') || props.lineCode === 'T2';
          const isF3 = layer.category?.includes('F3') || layer.name.includes('F3') || props.lineCode === 'F3' || props.name?.includes('(F3)');
          const isF2 = layer.category?.includes('F2') || layer.name.includes('F2') || props.lineCode === 'F2' || props.name?.includes('(F2)');
          const isF1 = layer.category?.includes('F1') || layer.name.includes('F1') || props.lineCode === 'F1';
          const isT3 = layer.category?.includes('T3') || layer.name.includes('T3') || props.lineCode === 'T3';
          const isM2 = layer.category?.includes('M2') || layer.name.includes('M2') || props.lineCode === 'M2';
          const isT1 = isT1Layer || props.name?.includes('(T1)') || props.lineCode === 'T1';
          const isM1B = layer.name.includes('M1B') || props.lineCode === 'M1B' || props.name?.includes('(M1B)');
          const lineCode = props.lineCode || (isF3 ? 'F3' : isF2 ? 'F2' : isT6 ? 'T6' : isM11 ? 'M11' : isMarmaray ? 'B1' : isM8 ? 'M8' : isF4 ? 'F4' : isM9 ? 'M9' : isT5 ? 'T5' : isM7 ? 'M7' : isM5 ? 'M5' : isM6 ? 'M6' : isM4 ? 'M4' : isM3 ? 'M3' : isT4 ? 'T4' : isT2 ? 'T2' : isF1 ? 'F1' : isT3 ? 'T3' : isM2 ? 'M2' : isT1 ? 'T1' : isM1B ? 'M1B' : 'M1');
          const markerColor =
            getOfficialMetroColor(lineCode) ||
            props.style?.color ||
            layer.color ||
            '#EE2229';

          const popupContent = `
            <div style="min-width: 230px; max-width: 320px; font-family: 'Inter', sans-serif;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="background: ${markerColor}; color: #ffffff; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
                    ${isStation ? `${lineCode} İSTASYONU` : `${lineCode} HATTI`}
                  </span>
                </div>
                <span style="padding: 2px 7px; border-radius: 4px; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); color: #38bdf8; font-size: 11px; font-weight: 600;">
                  📅 ${layerDate}
                </span>
              </div>
              <h4 style="font-size: 15px; font-weight: 700; color: #f8fafc; margin: 0 0 6px 0; line-height: 1.3;">
                ${cleanTitle}
              </h4>
              ${
                desc
                  ? `<div style="font-size: 12px; color: #cbd5e1; line-height: 1.5; margin-bottom: 8px; max-height: 140px; overflow-y: auto;">
                      ${desc}
                    </div>`
                  : ''
              }
              ${
                isStation
                  ? `<div style="display: flex; align-items: center; justify-content: flex-end; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 11px; color: #94a3b8;">
                      <span style="color: #38bdf8; font-weight: 600;">Opened ${String(layer.date.month).padStart(2, '0')}-${layer.date.year}</span>
                    </div>`
                  : ''
              }
            </div>
          `;

          if (!isStation) {
            leafletLayer.on('mouseover', () => {
              (leafletLayer as any).setStyle?.({
                weight: 9,
                opacity: 1,
              });
            });
            leafletLayer.on('mouseout', () => {
              (leafletLayer as any).setStyle?.({
                weight: selectedLine?.code === lineCode ? 9 : (typeof window !== 'undefined' && window.innerWidth < 640 ? 7 : 5),
                opacity: 0.95,
              });
            });
          }

          leafletLayer.on('click', (e: any) => {
            lastFeatureClickTimeRef.current = Date.now();
            if (e?.originalEvent) {
              L.DomEvent.stopPropagation(e.originalEvent);
              if (e.originalEvent.stopPropagation) {
                e.originalEvent.stopPropagation();
              }
            }

            if (!isStation) {
              // Line clicked! Open rich Line Detail panel
              const lineDetail = getLineDetail(lineCode || props.lineCode || layer.category || layer.name || props.name);
              if (lineDetail && onSelectLine) {
                onSelectLine(lineDetail);
                return;
              }
            }

            const map = mapInstanceRef.current;
            if (map && isStation && e.latlng) {
              map.flyTo(e.latlng, Math.max(map.getZoom(), 15), {
                duration: 0.8,
                easeLinearity: 0.25,
              });
            }
            if (onSelectPlacemark) {
              onSelectPlacemark(feature, layer);
            }
          });
        },
      });

      group.addLayer(leafletGeoJson);
    });
  }, [layers, currentDate, filterMode, onSelectPlacemark, activePlacemark, selectedLine, onSelectLine, isolateActive]);

  // Render selected construction line on map if user selected one from the list
  useEffect(() => {
    if (!mapInstanceRef.current || !constructionGroupRef.current) return;
    const group = constructionGroupRef.current;
    group.clearLayers();

    if (!selectedConstructionLine) return;

    // Convert [lng, lat] coordinates to Leaflet's [lat, lng]
    const latLngs: L.LatLngExpression[][] = (
      selectedConstructionLine.paths ?? [selectedConstructionLine.coordinates]
    ).map((path) => path.map(([lng, lat]) => [lat, lng] as L.LatLngExpression));

    if (selectedConstructionLine.coordinates.length === 0) return;

    // Parlama: hattın arkasında bulanık, yavaşça nabız gibi atan geniş bir hale
    L.polyline(latLngs, {
      pane: 'constructionPane',
      color: selectedConstructionLine.color,
      weight: 26,
      opacity: 0.55,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
      className: 'construction-glow',
    }).addTo(group);

    // İkinci, daha sıkı parlama katmanı
    L.polyline(latLngs, {
      pane: 'constructionPane',
      color: selectedConstructionLine.color,
      weight: 14,
      opacity: 0.5,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
      className: 'construction-glow-inner',
    }).addTo(group);

    // Koyu kontur: hattı alttaki uydu görüntüsünden ve diğer hatlardan ayırır
    L.polyline(latLngs, {
      pane: 'constructionPane',
      color: '#0a0a0a',
      weight: 10,
      opacity: 0.75,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
    }).addTo(group);

    // Main dashed construction track
    const mainLine = L.polyline(latLngs, {
      pane: 'constructionPane',
      color: selectedConstructionLine.color,
      weight: 6,
      opacity: 1,
      dashArray: '10, 6',
      lineCap: 'round',
      lineJoin: 'round',
      className: 'metro-line-path cursor-pointer',
    }).addTo(group);

    // Wide transparent touch buffer for effortless touch target on mobile
    const touchBuffer = L.polyline(latLngs, {
      pane: 'constructionPane',
      color: 'transparent',
      weight: 24,
      opacity: 0.001,
      className: 'cursor-pointer',
    }).addTo(group);

    const handleConstructionLineClick = (e: any) => {
      lastFeatureClickTimeRef.current = Date.now();
      if (e?.originalEvent) {
        L.DomEvent.stopPropagation(e.originalEvent);
        if (e.originalEvent.stopPropagation) e.originalEvent.stopPropagation();
      }
      // Uzatması yapılan mevcut hattın (ör. M1B) değil, inşaat hattının kendi detay paneli açılır.
      onOpenConstructionDetails?.();
    };

    mainLine.on('click', handleConstructionLineClick);
    touchBuffer.on('click', handleConstructionLineClick);

    // Add station markers along the construction route
    if (selectedConstructionLine.stations) {
      selectedConstructionLine.stations.forEach((st) => {
        if (!st.coordinates) return;
        const [lng, lat] = st.coordinates;
        const icon = L.divIcon({
          className: 'construction-station-divicon',
          html: `
            <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer; user-select: none;">
              <div style="
                width: 14px;
                height: 14px;
                border-radius: 50%;
                background: #0a0a0a;
                border: 3px solid ${selectedConstructionLine.color};
                box-shadow: 0 0 10px ${selectedConstructionLine.color}aa, inset 0 0 4px ${selectedConstructionLine.color};
              "></div>
              <div style="
                margin-top: 3px;
                background: rgba(10, 10, 10, 0.9);
                border: 1px solid ${selectedConstructionLine.color}88;
                border-radius: 5px;
                padding: 1px 6px;
                font-family: 'Inter', sans-serif;
                font-size: 10px;
                font-weight: 700;
                color: #ffffff;
                white-space: nowrap;
                box-shadow: 0 2px 6px rgba(0,0,0,0.8);
              ">
                ${st.name}
              </div>
            </div>
          `,
          iconSize: [80, 32],
          iconAnchor: [40, 7],
        });

        const marker = L.marker([lat, lng], { icon }).addTo(group);
        marker.bindPopup(`
          <div style="font-family: 'Inter', sans-serif; min-width: 190px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
              <span style="background: ${selectedConstructionLine.color}; color: #ffffff; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
                ${selectedConstructionLine.code}
              </span>
              <span style="font-size: 10px; color: ${selectedConstructionLine.category === 'project' ? '#a5b4fc' : '#fbbf24'}; font-weight: 700;">${selectedConstructionLine.category === 'project' ? 'Proje Aşamasında' : 'İnşaatı Sürüyor'}</span>
            </div>
            <h4 style="font-size: 13px; font-weight: 700; color: #f8fafc; margin: 0 0 4px 0;">
              ${st.name} İstasyonu
            </h4>
            <div style="font-size: 11px; color: #94a3b8;">
              ${selectedConstructionLine.name}
            </div>
            ${
              st.transfers && st.transfers.length > 0
                ? `<div style="margin-top: 6px; padding-top: 5px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 10px; color: #38bdf8; display: flex; align-items: center; gap: 4px; flex-wrap: wrap;">
                    <span style="font-weight: 600;">🔄 Aktarma:</span>
                    ${st.transfers
                      .map(
                        (t: string) =>
                          `<span style="background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.4); color: #bae6fd; padding: 1px 5px; border-radius: 4px; font-weight: 700;">${t}</span>`
                      )
                      .join(' ')}
                  </div>`
                : ''
            }
          </div>
        `);
      });
    }

    // Hattı, üstteki bilgi şeridi ve sağdaki (mobilde alttaki) detay paneli tarafından
    // örtülmeyen görünür alanın ortasına sığdır.
    const map = mapInstanceRef.current;
    const bounds = mainLine.getBounds();
    const fitToVisibleArea = () => {
      const size = map.getSize();
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      const margin = isMobile ? 24 : 48;
      const topBanner = isMobile ? 64 : 80;
      let paddingTopLeft: L.PointExpression;
      let paddingBottomRight: L.PointExpression;
      if (isMobile) {
        // Mobilde detay paneli alttan açılır (en fazla ekranın %85'i); hattı üst kısma yerleştir.
        const bottomSheet = Math.min(size.y * 0.55, Math.max(size.y - topBanner - 160, 0));
        paddingTopLeft = [margin, topBanner];
        paddingBottomRight = [margin, bottomSheet + margin];
      } else {
        // Masaüstünde detay paneli sağda (lg: 460px, sm–md: 448px) + 16px kenar boşluğu.
        const panelWidth = window.innerWidth >= 1024 ? 460 : 448;
        const rightCover = Math.min(panelWidth + 16 + margin, Math.max(size.x - 320, margin));
        paddingTopLeft = [margin, topBanner];
        paddingBottomRight = [rightCover, margin];
      }
      map.fitBounds(bounds, {
        paddingTopLeft,
        paddingBottomRight,
        maxZoom: 15,
        animate: true,
        duration: 1.0,
      });
    };
    // Sol liste açılırken harita yeniden boyutlanabilir; boyut oturduktan sonra sığdır.
    const fitTimer = window.setTimeout(() => {
      map.invalidateSize();
      fitToVisibleArea();
    }, 60);
    return () => window.clearTimeout(fitTimer);
  }, [selectedConstructionLine]);

  // Seçili işletmedeki hattın depolarını (yalnızca "Depoları Göster" açıkken) çiz
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = depotGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    if (!depotLineCode) return;

    const depots = getDepotsForLine(depotLineCode);
    if (depots.length === 0) return;
    const color = getOfficialMetroColor(depotLineCode) || '#f59e0b';
    const escapeHtml = (t: string) =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const bounds = L.latLngBounds([]);
    depots.forEach((d) => {
      const [lng, lat] = d.position;
      bounds.extend([lat, lng]);

      if (d.outline && d.outline.length > 2) {
        const poly = L.polygon(
          d.outline.map(([x, y]) => [y, x] as L.LatLngTuple),
          {
            pane: 'depotPane',
            color,
            weight: 2,
            opacity: 0.95,
            dashArray: '6, 4',
            fillColor: color,
            fillOpacity: 0.18,
            interactive: false,
          }
        ).addTo(group);
        bounds.extend(poly.getBounds());
      }

      const icon = L.divIcon({
        className: 'depot-divicon',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;user-select:none;">
            <div style="width:24px;height:24px;border-radius:7px;background:#0a0a0a;border:2px solid ${color};
                        box-shadow:0 0 10px ${color}99;display:flex;align-items:center;justify-content:center;
                        color:#fff;font:800 10px 'Inter',sans-serif;">D</div>
            <div style="margin-top:3px;background:rgba(10,10,10,0.9);border:1px solid ${color}88;border-radius:5px;
                        padding:1px 6px;font:700 10px 'Inter',sans-serif;color:#fff;white-space:nowrap;
                        box-shadow:0 2px 6px rgba(0,0,0,0.8);">${escapeHtml(d.name)}</div>
          </div>`,
        iconSize: [120, 44],
        iconAnchor: [60, 12],
      });

      const marker = L.marker([lat, lng], { icon, pane: 'depotPane', riseOnHover: true }).addTo(group);
      const sources = (d.sources ?? [])
        .map(
          (s) =>
            `<a href="${encodeURI(s.url)}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;">${escapeHtml(s.label)}</a>`
        )
        .join('<br/>');
      marker.bindPopup(`
        <div style="font-family:'Inter',sans-serif;min-width:200px;max-width:260px;">
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;">
            ${d.lineCodes
              .map(
                (c) =>
                  `<span style="background:${getOfficialMetroColor(c) || color};color:#fff;font-size:10px;font-weight:800;padding:2px 6px;border-radius:4px;">${escapeHtml(c)}</span>`
              )
              .join('')}
            <span style="font-size:10px;color:#fbbf24;font-weight:700;align-self:center;">Depo Sahası</span>
          </div>
          <h4 style="font-size:13px;font-weight:700;color:#f8fafc;margin:0 0 4px 0;">${escapeHtml(d.name)}</h4>
          ${d.note ? `<div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">${escapeHtml(d.note)}</div>` : ''}
          ${sources ? `<div style="font-size:10px;color:#94a3b8;border-top:1px solid rgba(255,255,255,0.1);padding-top:4px;">Kaynak:<br/>${sources}</div>` : ''}
        </div>
      `);
    });

    // Depoları sağdaki (mobilde alttaki) hat paneli tarafından örtülmeyen alana sığdır
    if (bounds.isValid()) {
      const size = map.getSize();
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      const margin = isMobile ? 24 : 64;
      const panelWidth = window.innerWidth >= 1024 ? 460 : 448;
      const paddingTopLeft: L.PointExpression = [margin, isMobile ? 64 : 80];
      const paddingBottomRight: L.PointExpression = isMobile
        ? [margin, Math.min(size.y * 0.55, Math.max(size.y - 224, 0)) + margin]
        : [Math.min(panelWidth + 16 + margin, Math.max(size.x - 320, margin)), margin];
      map.fitBounds(bounds, { paddingTopLeft, paddingBottomRight, maxZoom: 16, animate: true, duration: 1.0 });
    }
  }, [depotLineCode]);

  // İlçeler: hatların altında, nüfusa göre renkli. Sınır verisi ilk açılışta yüklenir.
  // Seçili istasyonun giriş/çıkışları
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = entranceGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    if (!entranceStation || !entrances || entrances.length === 0) return;
    const escapeHtml = (t: string) =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const bounds = L.latLngBounds([[entranceStation[1], entranceStation[0]]]);
    entrances.forEach((e) => {
      bounds.extend([e.lat, e.lng]);
      const label = e.ref ? escapeHtml(e.ref.slice(0, 3)) : '↓';
      const icon = L.divIcon({
        className: 'entrance-divicon',
        html: `<div style="width:22px;height:22px;border-radius:6px;background:#059669;border:2px solid #fff;
                 box-shadow:0 1px 6px rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;
                 color:#fff;font:800 10px 'Inter',sans-serif;cursor:pointer;">${label}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([e.lat, e.lng], { icon, pane: 'entrancePane', riseOnHover: true })
        .bindPopup(`
          <div style="font-family:'Inter',sans-serif;min-width:150px;color:#f8fafc;">
            <div style="font-size:12px;font-weight:700;">${escapeHtml(e.name || (e.ref ? `Giriş ${e.ref}` : 'İstasyon girişi'))}</div>
            ${e.wheelchair ? '<div style="font-size:11px;color:#94a3b8;">Tekerlekli sandalyeye uygun</div>' : ''}
            <a href="https://www.openstreetmap.org/node/${Number(e.id)}" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:#7dd3fc;">Kaynak: OpenStreetMap</a>
          </div>`)
        .addTo(group);
    });

    // Girişleri istasyon panelinin örtmediği alana sığdır
    const size = map.getSize();
    const isMobile = window.innerWidth < 640;
    const margin = isMobile ? 24 : 64;
    const panelWidth = window.innerWidth >= 1024 ? 450 : 448;
    map.fitBounds(bounds, {
      paddingTopLeft: [margin, isMobile ? 64 : 80],
      paddingBottomRight: isMobile
        ? [margin, Math.min(size.y * 0.55, Math.max(size.y - 224, 0)) + margin]
        : [Math.min(panelWidth + 16 + margin, Math.max(size.x - 320, margin)), margin],
      maxZoom: 17,
    });
  }, [entranceStation, entrances]);

  const districtPolygonsRef = useRef<L.Polygon[]>([]);
  const [districtsFailed, setDistrictsFailed] = useState<boolean>(false);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !showDistricts) return;
    let cancelled = false;
    const group = L.layerGroup();
    setDistrictsFailed(false);

    import('../data/districtsData')
      .then(({ ISTANBUL_DISTRICTS }) => {
        if (cancelled) return;
        if (!map.getPane('districtPane')) {
          const fillPane = map.createPane('districtPane');
          fillPane.style.zIndex = '350';
          fillPane.style.pointerEvents = 'none';
          const labelPane = map.createPane('districtLabelPane');
          labelPane.style.zIndex = '610';
          labelPane.style.pointerEvents = 'none';
        }
        const renderer = L.svg({ pane: 'districtPane', padding: 0.5 });
        ISTANBUL_DISTRICTS.forEach((d) => {
          const polygon = L.polygon(d.rings, {
            pane: 'districtPane',
            renderer,
            interactive: false,
            color: '#1e293b',
            weight: 1.2,
            opacity: 0.9,
            fillColor: getDistrictColor(d.population),
            fillOpacity: 0.8,
          }).addTo(group);
          districtPolygonsRef.current.push(polygon);
          L.marker([d.label[1], d.label[0]], {
            pane: 'districtLabelPane',
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: 'district-label',
              html: `<div><b>${d.name.toLocaleUpperCase('tr-TR')}</b><span>${d.population.toLocaleString('tr-TR')}</span></div>`,
              iconSize: [0, 0],
            }),
          }).addTo(group);
        });
        group.addTo(map);
      })
      .catch(() => {
        if (!cancelled) setDistrictsFailed(true);
      });

    return () => {
      cancelled = true;
      districtPolygonsRef.current = [];
      group.remove();
    };
  }, [showDistricts]);

  // Mahalleler: ilçe katmanı açıkken lejanttaki düğmeyle, ilçe dolgusunun yerine çizilir (ilçe sınırları kalır).
  const [showNeighborhoods, setShowNeighborhoods] = useState<boolean>(false);
  const [neighborhoodStatus, setNeighborhoodStatus] = useState<'idle' | 'loading' | 'failed'>('idle');
  useEffect(() => {
    if (!showDistricts) setShowNeighborhoods(false);
  }, [showDistricts]);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !showDistricts || !showNeighborhoods) return;
    let cancelled = false;
    let updateLabels: (() => void) | null = null;
    const group = L.layerGroup();
    const labels = L.layerGroup();
    setNeighborhoodStatus('loading');

    import('../data/neighborhoodsData')
      .then(({ ISTANBUL_NEIGHBORHOODS }) => {
        if (cancelled) return;
        setNeighborhoodStatus('idle');
        if (!map.getPane('neighborhoodPane')) {
          const pane = map.createPane('neighborhoodPane');
          pane.style.zIndex = '345'; // ilçe sınırlarının hemen altında
          pane.style.pointerEvents = 'none';
        }
        const renderer = L.canvas({ pane: 'neighborhoodPane', padding: 0.3 });
        ISTANBUL_NEIGHBORHOODS.forEach((n) => {
          L.polygon(n.rings, {
            pane: 'neighborhoodPane',
            renderer,
            interactive: false,
            color: '#475569',
            weight: 0.8,
            opacity: 0.9,
            fillColor: getNeighborhoodColor(n.population),
            fillOpacity: 0.8,
          }).addTo(group);
        });
        group.addTo(map);
        labels.addTo(map);

        if (!map.getPane('neighborhoodLabelPane')) {
          const pane = map.createPane('neighborhoodLabelPane');
          pane.style.zIndex = '590'; // istasyonların hemen altında
          pane.style.pointerEvents = 'none';
        }

        // Yalnızca ekrandaki mahallelerin adı yazılır; istasyon adlarına, ilçe adlarına veya birbirine
        // binen adlar biraz kaydırılır, yine sığmıyorsa yakınlaştırılana kadar atlanır.
        const drawLabels = () => {
          labels.clearLayers();
          if (cancelled || map.getZoom() < NEIGHBORHOOD_LABEL_ZOOM) return;
          const withPopulation = map.getZoom() >= NEIGHBORHOOD_POPULATION_ZOOM;
          const origin = map.getContainer().getBoundingClientRect();
          const taken: [number, number, number, number][] = [];
          // İstasyon adları %120 ölçekten (13,2) itibaren, öncesinde yalnızca seçili istasyonda görünür
          const pills =
            map.getZoom() >= 13.2 ? '.station-label-pill' : '.station-marker-container.is-active .station-label-pill';
          map
            .getContainer()
            .querySelectorAll(`${pills}, .district-label:not(.neighborhood-label) > div`)
            .forEach((el) => {
              const b = el.getBoundingClientRect();
              if (b.width > 0) {
                taken.push([b.left - origin.left, b.top - origin.top, b.right - origin.left, b.bottom - origin.top]);
              }
            });
          const view = map.getBounds().pad(0.05);
          ISTANBUL_NEIGHBORHOODS.forEach((n) => {
            const at: L.LatLngTuple = [n.label[1], n.label[0]];
            if (!view.contains(at)) return;
            const showCount = withPopulation && n.population !== null;
            const p = map.latLngToContainerPoint(at);
            const halfW = n.name.length * (withPopulation ? 3.3 : 2.9) + 3;
            const halfH = showCount ? 14 : 8;
            const shift = [0, -20, 20].find((dy) => {
              const box = [p.x - halfW, p.y + dy - halfH, p.x + halfW, p.y + dy + halfH];
              return !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
            });
            if (shift === undefined) return;
            taken.push([p.x - halfW, p.y + shift - halfH, p.x + halfW, p.y + shift + halfH]);
            L.marker(at, {
              pane: 'neighborhoodLabelPane',
              interactive: false,
              keyboard: false,
              icon: L.divIcon({
                className: `district-label neighborhood-label${withPopulation ? '' : ' neighborhood-label-small'}`,
                html: `<div style="margin-top:${shift}px"><b>${n.name}</b>${
                  showCount ? `<span>${n.population!.toLocaleString('tr-TR')}</span>` : ''
                }</div>`,
                iconSize: [0, 0],
              }),
            }).addTo(labels);
          });
        };
        // İstasyon adlarının görünürlüğü yakınlaştırmadan hemen sonra değiştiği için kısa bir gecikmeyle çizilir
        let timer = 0;
        updateLabels = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(drawLabels, 120);
        };
        updateLabels();
        map.on('moveend', updateLabels);
      })
      .catch(() => {
        if (!cancelled) setNeighborhoodStatus('failed');
      });

    return () => {
      cancelled = true;
      setNeighborhoodStatus('idle');
      if (updateLabels) map.off('moveend', updateLabels);
      group.remove();
      labels.remove();
    };
  }, [showDistricts, showNeighborhoods]);

  // Mahalleler açıkken ilçelerin dolgusu kaldırılır, yalnızca kalın sınırı kalır
  useEffect(() => {
    const on = showNeighborhoods && neighborhoodStatus === 'idle';
    districtPolygonsRef.current.forEach((p) =>
      p.setStyle(on ? { fillOpacity: 0, weight: 2.4, color: '#0f172a' } : { fillOpacity: 0.8, weight: 1.2, color: '#1e293b' })
    );
  }, [showNeighborhoods, neighborhoodStatus]);

  // İlçe adları açıkken uydu haritasının kendi yer adları gizlenir (çift yazı olmasın)
  useEffect(() => {
    overlayLabelsLayerRef.current?.setOpacity(showDistricts ? 0 : 0.85);
  }, [showDistricts, baseMapStyle, satelliteEra]);

  // İETT garajları: işaretler seçili tarihe göre yeniden çizilir
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !garages?.length) return;
    const group = L.layerGroup().addTo(map);
    garages.forEach((g) => {
      if (!g.position) return;
      const selected = g.id === selectedGarageId;
      const area = garageArea(g, garageYear ?? 0);
      const marker = L.marker(g.position, {
        zIndexOffset: selected ? 1500 : 500,
        riseOnHover: true,
        icon: L.divIcon({
          className: 'garage-divicon',
          html: `<div style="width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:${
            g.kind === 'Park' ? '#a16207' : '#ea580c'
          };border:2px ${g.approx ? 'dashed' : 'solid'} #fff;color:#fff;font:800 13px sans-serif;box-shadow:0 2px 8px #0009;${
            selected ? 'transform:scale(1.35);' : ''
          }">G</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        }),
      }).addTo(group);
      marker.bindTooltip(
        `<b>${g.name}</b><br>${g.district} · Açılış ${g.openYear ?? '?'}${
          area ? `<br>${area.m2.toLocaleString('tr-TR')} m²` : ''
        }`,
        { direction: 'top', offset: [0, -14], permanent: selected }
      );
      marker.on('click', () => onSelectGarage?.(g.id));
    });
    return () => {
      group.remove();
    };
  }, [garages, garageYear, selectedGarageId, onSelectGarage]);

  // Garajlar ilk açıldığında hepsi görünecek şekilde uzaklaş (panel payı bırakılır)
  const hasGarages = !!garages?.length;
  useEffect(() => {
    const map = mapInstanceRef.current;
    const points = (garages ?? []).flatMap((g) => (g.position ? [g.position] : []));
    if (!map || !hasGarages || points.length < 2) return;
    const wide = map.getSize().x >= 640;
    map.flyToBounds(L.latLngBounds(points), {
      paddingTopLeft: wide ? [350, 70] : [24, Math.round(map.getSize().y * 0.6)],
      paddingBottomRight: wide ? [80, 40] : [50, 24],
      duration: 0.8,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasGarages]);

  // Listeden seçilen garaja yaklaş
  useEffect(() => {
    const map = mapInstanceRef.current;
    const g = garages?.find((x) => x.id === selectedGarageId);
    if (map && g?.position) map.flyTo(g.position, 15, { duration: 0.8 });
    // Yalnızca seçim değişince uçulur; tarih değişimi haritayı oynatmaz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGarageId]);

  // Aranan adres: işaret + yakınlık çemberi
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !address) return;
    const [lng, lat] = address.position;
    const circle = L.circle([lat, lng], {
      pane: 'depotPane',
      radius: addressRadiusKm * 1000,
      interactive: false,
      color: '#a78bfa',
      weight: 2,
      dashArray: '4 6',
      fillColor: '#8b5cf6',
      fillOpacity: 0.07,
    }).addTo(map);
    const marker = L.marker([lat, lng], {
      interactive: false,
      keyboard: false,
      zIndexOffset: 2000,
      icon: L.divIcon({
        className: 'address-divicon',
        html: `<svg width="34" height="42" viewBox="0 0 34 42" xmlns="http://www.w3.org/2000/svg"><path d="M17 1C8.2 1 1 8.1 1 16.9 1 28.6 17 41 17 41s16-12.4 16-24.1C33 8.1 25.8 1 17 1z" fill="#7c3aed" stroke="#fff" stroke-width="2"/><circle cx="17" cy="17" r="6" fill="#fff"/></svg>`,
        iconSize: [34, 42],
        iconAnchor: [17, 41],
      }),
    }).addTo(map);
    return () => {
      circle.remove();
      marker.remove();
    };
  }, [address, addressRadiusKm]);

  // Adrese odaklan: çember, adres panelinin örtmediği alana sığdırılır
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !address || !addressFocusKey) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      const [lng, lat] = address.position;
      const size = map.getSize();
      const isMobile = window.innerWidth < 640;
      map.fitBounds(L.latLng(lat, lng).toBounds(addressRadiusKm * 2000), {
        paddingTopLeft: isMobile ? [12, 48 + Math.min(size.y * 0.58, 340)] : [Math.min(352, size.x * 0.45), 72],
        paddingBottomRight: isMobile ? [12, 8] : [72, 16],
        maxZoom: 16,
        animate: true,
        duration: 1.0,
      });
    }, 60);
    return () => window.clearTimeout(timer);
    // Yalnızca istek üzerine (addressFocusKey) odaklanır
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressFocusKey]);

  // Adresin çevresindeki inşaat (uzun kesik) ve proje (noktalı) hatları
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || nearbyFutureLines.length === 0) return;
    const group = L.layerGroup();
    nearbyFutureLines.forEach((line) => {
      if (line.id === selectedConstructionLine?.id || line.coordinates.length === 0) return;
      const path = line.coordinates.map(([x, y]) => [y, x] as L.LatLngTuple);
      const open = (e: L.LeafletMouseEvent) => {
        lastFeatureClickTimeRef.current = Date.now();
        L.DomEvent.stopPropagation(e);
        onSelectFutureLineRef.current?.(line);
      };
      const isProject = line.category === 'project';
      L.polyline(path, { pane: 'constructionPane', color: '#0a0a0a', weight: 9, opacity: 0.7, interactive: false }).addTo(group);
      L.polyline(path, {
        pane: 'constructionPane',
        color: line.color,
        weight: 5,
        dashArray: isProject ? '1 9' : '12 7',
        lineCap: isProject ? 'round' : 'butt',
        className: 'nearby-future-line',
      })
        .on('click', open)
        .addTo(group);
      L.polyline(path, { pane: 'constructionPane', color: 'transparent', weight: 22, opacity: 0.001 })
        .bindTooltip(
          `${line.code} ${line.shortName} · ${isProject ? 'Proje aşamasında' : 'İnşa halinde'}`,
          { sticky: true }
        )
        .on('click', open)
        .addTo(group);
      line.stations.forEach((s) => {
        if (!s.coordinates) return;
        L.circleMarker([s.coordinates[1], s.coordinates[0]], {
          pane: 'constructionPane',
          radius: 5,
          color: line.color,
          weight: 2.5,
          fillColor: '#0a0a0a',
          fillOpacity: 1,
        })
          .bindTooltip(`${s.name} (${line.code})`)
          .on('click', open)
          .addTo(group);
      });
    });
    group.addTo(map);
    return () => {
      group.remove();
    };
  }, [nearbyFutureLines, selectedConstructionLine]);

  // Zoom controls
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();

  // Reset to Istanbul view
  const handleResetToIstanbul = () => {
    mapInstanceRef.current?.flyTo(ISTANBUL_CENTER, ISTANBUL_DEFAULT_ZOOM, { duration: 1.2 });
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-neutral-950">
      {/* 3D Tilt perspective wrapper */}
      <div
        className={`w-full h-full transition-transform duration-700 ease-out ${
          is3DView ? 'scale-105 [transform:perspective(1200px)_rotateX(25deg)] origin-bottom' : ''
        } ${isZoomVeryFar ? 'zoom-very-far' : ''} ${isZoomGte120 ? 'zoom-gte-120' : 'zoom-lt-120'} ${
          currentZoom < 10 ? 'district-labels-hidden' : currentZoom < 12 ? 'district-labels-small' : ''
        } ${showNeighborhoods ? (currentZoom >= NEIGHBORHOOD_POPULATION_ZOOM ? 'neighborhoods-near' : 'neighborhoods-far') : ''}`}
      >
        <div ref={mapContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      </div>

      {/* Floating Pill Banner when a construction line is selected on the map */}
      {selectedConstructionLine && (
        <div className="absolute top-2.5 sm:top-4 left-2.5 right-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-xl z-[450] flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3.5 py-1.5 rounded-2xl bg-neutral-950/95 backdrop-blur-xl border border-amber-500/50 shadow-2xl pointer-events-auto animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span
              style={{ backgroundColor: selectedConstructionLine.color }}
              className="w-2.5 h-2.5 rounded-full ring-2 ring-amber-400 animate-pulse shrink-0"
            />
            <span className="font-bold text-white text-xs font-heading shrink-0">
              {selectedConstructionLine.code}
            </span>
            <span className="text-xs text-neutral-300 font-medium truncate max-w-[120px] sm:max-w-none">
              {selectedConstructionLine.shortName}
            </span>
            {selectedConstructionLine.coordinates.length === 0 && (
              <span
                className="text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700 shrink-0"
                title="Açık kaynaklarda bu hattın güzergahı bulunamadığı için haritada gösterilmiyor"
              >
                Güzergah bilgisi yok
              </span>
            )}
            {selectedConstructionLine.progressPercent !== undefined ? (
              <span className="text-[10px] font-mono px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                %{selectedConstructionLine.progressPercent.toLocaleString('tr-TR')}
              </span>
            ) : (
              selectedConstructionLine.category === 'project' && (
                <span className="text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shrink-0">
                  Proje
                </span>
              )
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsolateSelectedLine((v) => !v)}
              aria-pressed={isolateSelectedLine}
              className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                isolateSelectedLine
                  ? 'bg-indigo-500/30 text-indigo-200 border-indigo-400/60 hover:bg-indigo-500/40'
                  : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:bg-neutral-700 hover:text-white'
              }`}
              title={isolateSelectedLine ? 'Diğer hatları da göster' : 'Haritada yalnızca seçilen hattı göster'}
            >
              {isolateSelectedLine ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span className="hidden sm:inline">{isolateSelectedLine ? 'Tüm hatlar' : 'Yalnız bu hat'}</span>
            </button>

            {onOpenConstructionDetails && !selectedConstructionLine.historical && (
              <button
                type="button"
                onClick={onOpenConstructionDetails}
                className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-white px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 transition-colors cursor-pointer"
                title="Hattın detaylarını görüntüle"
              >
                <Train className="w-3 h-3" />
                <span>Detaylar</span>
              </button>
            )}

            {onOpenConstructionList && (
              <button
                type="button"
                onClick={onOpenConstructionList}
                className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 px-2 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-amber-500/30 transition-colors cursor-pointer"
                title="Hat listesini aç"
              >
                Liste
              </button>
            )}

            <button
              type="button"
              onClick={onUnselectConstructionLine}
              className="flex items-center gap-1 text-[11px] font-medium text-neutral-400 hover:text-white px-2 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors cursor-pointer"
              title="Seçili hattı haritadan kaldır"
            >
              <span>Kaldır</span>
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Top Left: İşletmeci filtresi (Tümü / İBB / İETT / UAB) */}
      {onChangeOperatorFilter && (
        <div
          className={`absolute ${selectedConstructionLine ? 'top-[5.25rem] sm:top-16' : 'top-12 sm:top-4'} left-2.5 sm:left-4 z-[400] flex items-center bg-neutral-950/90 backdrop-blur-md rounded-xl p-0.5 border border-neutral-800 shadow-xl pointer-events-auto transition-all`}
        >
          <span className="hidden sm:inline px-2 text-[11px] text-neutral-400 font-medium">İşletmeci:</span>
          {([
            { key: 'all', label: 'Tümü', dot: '', title: 'Tüm hatları göster' },
            { key: 'İBB', label: 'İBB', dot: 'bg-emerald-400', title: 'Yalnızca İBB (Metro İstanbul) işletmesindeki hatlar' },
            { key: 'İETT', label: 'İETT', dot: 'bg-rose-400', title: 'Yalnızca İETT işletmesindeki hatlar: F2 Tarihi Tünel, T2 Taksim–Tünel Nostaljik Tramvayı' },
            { key: 'UAB', label: 'UAB', dot: 'bg-sky-400', title: 'Yalnızca UAB (TCDD Taşımacılık) işletmesindeki hatlar: Marmaray, M11' },
          ] as const).map((opt) => {
            const active = operatorFilter === opt.key;
            const activeCls =
              opt.key === 'İBB'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : opt.key === 'İETT'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : opt.key === 'UAB'
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-cyan-500 text-neutral-950 border-cyan-400';
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeOperatorFilter(opt.key)}
                title={opt.title}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-all cursor-pointer ${
                  active ? `${activeCls} font-bold` : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`}></span>}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* İlçe katmanı lejantı */}
      {showDistricts && (
        <div
          className={`absolute ${
            selectedConstructionLine ? 'top-[7.75rem] sm:top-28' : 'top-[5.5rem] sm:top-16'
          } left-2.5 ${isAddressPanelOpen ? 'max-sm:hidden sm:left-[352px]' : 'sm:left-4'} z-[400] ${showNeighborhoods ? 'w-[204px]' : 'w-[148px]'} sm:w-[176px] pointer-events-auto`}
        >
        <div className="bg-neutral-950/90 backdrop-blur-md rounded-xl p-2 sm:p-2.5 border border-neutral-800 shadow-xl">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] sm:text-xs font-bold text-white">{showNeighborhoods ? 'Mahalle nüfusu' : 'İlçe nüfusu'}</span>
            <button
              type="button"
              onClick={onHideDistricts}
              title="İlçeleri gizle"
              aria-label="İlçeleri gizle"
              className="p-0.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {districtsFailed ? (
            <p className="mt-1 text-[10.5px] text-amber-300">İlçe verisi yüklenemedi. Kapatıp yeniden açmayı deneyin.</p>
          ) : (
            <ul
              className={`mt-1 ${showNeighborhoods ? 'grid grid-cols-2 gap-x-2 gap-y-0.5 sm:block sm:space-y-0.5' : 'space-y-0.5'}`}
            >
              {(showNeighborhoods ? NEIGHBORHOOD_CLASSES : DISTRICT_CLASSES).map((c) => (
                <li key={c.color} className="flex items-center gap-2 text-[10.5px] sm:text-[11px] text-neutral-300">
                  <span className="w-4 h-3 rounded-sm border border-neutral-600 shrink-0" style={{ backgroundColor: c.color }} />
                  <span>{c.label}</span>
                </li>
              ))}
              {showNeighborhoods && (
                <li className="col-span-2 flex items-center gap-2 text-[10.5px] sm:text-[11px] text-neutral-300">
                  <span className="w-4 h-3 rounded-sm border border-neutral-600 shrink-0" style={{ backgroundColor: NO_POPULATION_COLOR }} />
                  <span>Sanayi / serbest bölge</span>
                </li>
              )}
            </ul>
          )}
          <a
            href={DISTRICT_POPULATION_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 block text-[9.5px] leading-tight text-sky-300 hover:underline"
          >
            Kaynak: {DISTRICT_POPULATION_SOURCE.label}
          </a>
        </div>
        <button
          type="button"
          onClick={() => setShowNeighborhoods((v) => !v)}
          aria-pressed={showNeighborhoods}
          title="İstanbul'un mahallelerini nüfusa göre renklendirilmiş olarak haritada göster / gizle"
          className={`mt-1.5 w-full flex items-center justify-center gap-1.5 px-2 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold border shadow-xl backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
            showNeighborhoods
              ? 'bg-sky-600 text-white border-sky-400'
              : 'bg-neutral-950/90 hover:bg-neutral-800 text-sky-300 hover:text-sky-200 border-sky-500/40'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5 shrink-0" />
          <span>
            {showNeighborhoods && neighborhoodStatus === 'loading'
              ? 'Yükleniyor…'
              : showNeighborhoods
              ? 'Mahalleleri Gizle'
              : 'Mahalleleri Göster'}
          </span>
        </button>
        {neighborhoodStatus === 'failed' && (
          <p className="mt-1 px-2 py-1 rounded-lg bg-neutral-950/90 text-[10.5px] text-amber-300">
            Mahalle verisi yüklenemedi. Kapatıp yeniden açmayı deneyin.
          </p>
        )}
        {showNeighborhoods && neighborhoodStatus === 'idle' && currentZoom < NEIGHBORHOOD_LABEL_ZOOM && (
          <p className="mt-1 px-2 py-1 rounded-lg bg-neutral-950/90 text-[10px] text-neutral-300">
            Mahalle adları için yakınlaştırın
          </p>
        )}
        </div>
      )}

      {/* Top Right: Base Map Style Switcher & 3D Perspective Tilt Toggle */}
      <div className={`absolute ${selectedConstructionLine ? 'top-12 sm:top-4' : 'top-2.5 sm:top-4'} right-2.5 sm:right-4 z-[400] flex items-center gap-1 sm:gap-2 pointer-events-auto transition-all`}>
        {onChangeBaseMapStyle && (
          <div className="flex items-center bg-neutral-950/90 backdrop-blur-md rounded-xl p-0.5 border border-neutral-800 shadow-xl">
            <button
              type="button"
              onClick={() => onChangeBaseMapStyle('hybrid')}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                baseMapStyle === 'hybrid'
                  ? 'bg-cyan-500 text-neutral-950 font-bold shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="İlçe ve cadde etiketli hibrit uydu haritası"
            >
              <MapIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Hibrit</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeBaseMapStyle('satellite')}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                baseMapStyle === 'satellite'
                  ? 'bg-cyan-500 text-neutral-950 font-bold shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Yüksek çözünürlüklü uydu haritası"
            >
              <Satellite className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Uydu</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeBaseMapStyle('night')}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                baseMapStyle === 'night'
                  ? 'bg-cyan-500 text-neutral-950 font-bold shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Gece şehir ışıkları görünümü"
            >
              <Moon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Gece</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIs3DView(!is3DView)}
          title="3B Perspektif Eğimi Aç / Kapat"
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-2 rounded-xl border shadow-xl backdrop-blur-md text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
            is3DView
              ? 'bg-cyan-500 text-neutral-950 border-cyan-400 shadow-cyan-500/20 font-semibold'
              : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border-neutral-700/60'
          }`}
        >
          <Navigation className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${is3DView ? 'text-neutral-950' : 'text-cyan-400'}`} />
          <span>3B</span>
          <span className="hidden sm:inline">{is3DView ? ' Açık' : ' Görünüm'}</span>
        </button>
      </div>

      {/* Right Side Navigation Tools: placed bottom-right on mobile to stay clear of top headers */}
      <div className="absolute right-2.5 sm:right-4 bottom-4 sm:bottom-auto sm:top-18 short:top-auto short:bottom-6 z-[400] flex flex-col gap-1.5 sm:gap-2 short:gap-1 pointer-events-auto">
        {/* Reset to Istanbul Center */}
        <button
          type="button"
          onClick={handleResetToIstanbul}
          title="İstanbul'a Odaklan"
          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-cyan-400 rounded-xl border border-neutral-700/60 shadow-xl backdrop-blur-md transition-transform active:scale-95"
        >
          <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
        </button>

        {/* Zoom In */}
        <button
          type="button"
          onClick={handleZoomIn}
          title="Yakınlaştır"
          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-xl border border-neutral-700/60 shadow-xl backdrop-blur-md transition-colors"
        >
          <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Zoom Percentage / Toggle Station Names Display at %120 */}
        <button
          type="button"
          onClick={() => {
            if (currentZoom < 14) {
              mapInstanceRef.current?.flyTo(mapInstanceRef.current.getCenter(), 14, { duration: 0.8 });
            } else {
              mapInstanceRef.current?.flyTo(mapInstanceRef.current.getCenter(), 13, { duration: 0.8 });
            }
          }}
          title={
            isZoomGte120
              ? `Ölçek: %${zoomPercent} (İstasyon isimleri görünür). %100'e dönmek için tıklayın`
              : `Ölçek: %${zoomPercent}. %120'ye geçip istasyon isimlerini görmek için tıklayın`
          }
          className={`w-8 sm:w-10 py-0.5 sm:py-1 flex flex-col items-center justify-center rounded-xl border shadow-xl backdrop-blur-md transition-all text-center cursor-pointer select-none ${
            isZoomGte120
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-cyan-500/10'
              : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 border-neutral-700/60'
          }`}
        >
          <span className="text-[9px] sm:text-[10px] font-mono font-bold leading-tight">%{zoomPercent}</span>
          <span className="text-[7px] sm:text-[7.5px] font-semibold tracking-wider text-neutral-400 uppercase leading-none hidden sm:inline">
            {isZoomGte120 ? 'İsimler' : 'Noktalar'}
          </span>
        </button>

        {/* Zoom Out */}
        <button
          type="button"
          onClick={handleZoomOut}
          title="Uzaklaştır (Türkiye Sınırları İçinde)"
          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-xl border border-neutral-700/60 shadow-xl backdrop-blur-md transition-colors"
        >
          <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
};
