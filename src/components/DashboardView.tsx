import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudRain,
  CloudSun,
  Cpu,
  Download,
  Droplets,
  ExternalLink,
  Filter,
  Leaf,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Sprout,
  Sun,
  Thermometer,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CropProfile,
  SOIL_PRESETS,
  SoilInput,
  SoilTexture,
} from '../data/cropsData';
import {
  detectCurrentRwandaSeason,
  fetchWeatherByCoordinates,
  findNearestStation,
  METEO_RWANDA_STATIONS,
  MeteoDayForecast,
  MeteoRwandaStation,
  RWANDA_SEASONS,
  RwandaSeasonCode,
} from '../data/meteoRwandaData';
import { LanguageCode, TRANSLATIONS } from '../data/translations';
import { CropPrediction, diagnoseSoil, predictCrops } from '../utils/soilPredictor';
import { FarmLocationMap } from './FarmLocationMap';
import { SoilRadarChart } from './SoilRadarChart';

interface SavedPlot {
  id: string;
  savedAt: string;
  season: RwandaSeasonCode;
  input: SoilInput;
  topCropName: string;
  topScore: number;
}

interface DashboardViewProps {
  lang: LanguageCode;
  soilInput: SoilInput;
  onChangeSoilInput: (next: SoilInput) => void;
}

type OperationMode = 'automatic' | 'manual';
type RightPanelTab = 'crops' | 'diagnostics' | 'saved';

const STORAGE_KEY = 'terracrop_saved_plots_v1';
const TEXTURES: SoilTexture[] = ['Loamy', 'Volcanic', 'Clay', 'Sandy', 'Silty', 'Peaty'];
const CATEGORIES: Array<'All' | CropProfile['category']> = [
  'All',
  'Cereal',
  'Legume',
  'Tuber',
  'Cash Crop',
  'Vegetable',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  soilInput,
  onChangeSoilInput,
}) => {
  const t = TRANSLATIONS[lang].dashboard;

  // Top Control Bar State (Live Clock, Rwanda Season 3A/3B/3C, Auto vs Manual)
  const [now, setNow] = useState<Date>(() => new Date());
  const [season, setSeason] = useState<RwandaSeasonCode>(() => detectCurrentRwandaSeason());
  const [mode, setMode] = useState<OperationMode>('automatic');

  // Automatic Sensor Waiting / Streaming State & System Network State
  const [isSystemOnline, setIsSystemOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [sensorConnected, setSensorConnected] = useState<boolean>(false);
  const [sensorPacketsCount, setSensorPacketsCount] = useState<number>(0);
  const [sensorStatusNote, setSensorStatusNote] = useState<string>(
    'Waiting for 7-in-1 Soil Sensor stream (ESP32 / USB / CSV)...'
  );

  // Manual Entry Draft State (typed by hand, then committed via "Analyze Soil")
  const [manualDraft, setManualDraft] = useState<SoilInput>(soilInput);
  const [analysisFeedback, setAnalysisFeedback] = useState<string | null>(null);

  // Right Workspace State
  const [rightTab, setRightTab] = useState<RightPanelTab>('crops');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CropProfile['category']>('All');
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [showHardwareGuide, setShowHardwareGuide] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Location & Meteo Rwanda State
  const [selectedStationId, setSelectedStationId] = useState<string>('musanze');
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number }>({
    lat: METEO_RWANDA_STATIONS[0].lat,
    lng: METEO_RWANDA_STATIONS[0].lon,
  });
  const [liveTempC, setLiveTempC] = useState<number>(METEO_RWANDA_STATIONS[0].avgTempC);
  const [liveHumidity, setLiveHumidity] = useState<number>(METEO_RWANDA_STATIONS[0].humidityPct);
  const [fiveDayForecast, setFiveDayForecast] = useState<MeteoDayForecast[]>(
    METEO_RWANDA_STATIONS[0].fiveDay
  );
  const [isSyncingWeather, setIsSyncingWeather] = useState<boolean>(false);
  const [weatherSourceLabel, setWeatherSourceLabel] = useState<string>('Meteo Rwanda');

  // Live 1-second clock tick & browser online/offline telemetry
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    const goOnline = () => setIsSystemOnline(true);
    const goOffline = () => setIsSystemOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const activeStation: MeteoRwandaStation = useMemo(
    () =>
      METEO_RWANDA_STATIONS.find((s) => s.id === selectedStationId) ??
      METEO_RWANDA_STATIONS[0],
    [selectedStationId]
  );

  const syncAreaWeather = async (
    lat: number,
    lng: number,
    station: MeteoRwandaStation,
    areaName: string
  ) => {
    setIsSyncingWeather(true);
    const live = await fetchWeatherByCoordinates(lat, lng, station);
    setLiveTempC(live.tempC);
    setLiveHumidity(live.humidityPct);
    setFiveDayForecast(live.fiveDay);
    setWeatherSourceLabel(
      live.isLiveSync
        ? `Live Area Sync · ${station.district}`
        : `Meteo Rwanda Baseline · ${station.district}`
    );
    setIsSyncingWeather(false);

    const updated: SoilInput = {
      ...soilInput,
      region: areaName,
      temperature: live.tempC,
      rainfall: station.seasonalRainfallMm,
    };
    onChangeSoilInput(updated);
    setManualDraft((prev) => ({
      ...prev,
      region: areaName,
      temperature: live.tempC,
      rainfall: station.seasonalRainfallMm,
    }));
  };

  // Initial weather sync for default station
  useEffect(() => {
    void syncAreaWeather(
      activeStation.lat,
      activeStation.lon,
      activeStation,
      `${activeStation.district}, ${activeStation.province}`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectMapCoords = (next: { lat: number; lng: number }, fromGps: boolean) => {
    setMapCoords(next);
    const nearest = findNearestStation(next.lat, next.lng);
    setSelectedStationId(nearest.id);
    const areaLabel = fromGps
      ? `GPS (${next.lat.toFixed(3)}, ${next.lng.toFixed(3)}) · Near ${nearest.district}`
      : `Map Pin · Near ${nearest.district}`;
    void syncAreaWeather(next.lat, next.lng, nearest, areaLabel);
  };

  const handleDistrictChange = (stationId: string) => {
    const found = METEO_RWANDA_STATIONS.find((s) => s.id === stationId) ?? METEO_RWANDA_STATIONS[0];
    setSelectedStationId(found.id);
    setMapCoords({ lat: found.lat, lng: found.lon });
    void syncAreaWeather(
      found.lat,
      found.lon,
      found,
      `${found.district}, ${found.province}`
    );
  };

  const [savedPlots, setSavedPlots] = useState<SavedPlot[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPlot[]) : [];
    } catch {
      return [];
    }
  });

  const predictions = useMemo(() => predictCrops(soilInput), [soilInput]);
  const soilDiagnosis = useMemo(() => diagnoseSoil(soilInput), [soilInput]);

  const filteredPredictions = useMemo(() => {
    if (categoryFilter === 'All') return predictions;
    return predictions.filter((p) => p.crop.category === categoryFilter);
  }, [predictions, categoryFilter]);

  const activePrediction: CropPrediction | null = useMemo(() => {
    if (selectedCropId) {
      const found = predictions.find((p) => p.crop.id === selectedCropId);
      if (found) return found;
    }
    return filteredPredictions[0] ?? predictions[0] ?? null;
  }, [selectedCropId, predictions, filteredPredictions]);

  // Automatic Mode: Connect real USB/Serial ESP32 7-in-1 sensor (if Web Serial supported)
  const handleConnectUsbSensor = async () => {
    const navSerial = (
      navigator as unknown as {
        serial?: {
          requestPort: () => Promise<{
            open: (opts: { baudRate: number }) => Promise<void>;
            readable?: ReadableStream<Uint8Array>;
          }>;
        };
      }
    ).serial;

    if (!navSerial) {
      setSensorStatusNote(
        'Browser Web Serial unavailable here. Use Import CSV/JSON or Read Sensor Probe Sample below.'
      );
      return;
    }

    try {
      const port = await navSerial.requestPort();
      await port.open({ baudRate: 9600 });
      setSensorConnected(true);
      setSensorStatusNote('Connected to 7-in-1 Sensor USB port. Listening for JSON/CSV packets...');

      if (port.readable) {
        const reader = port.readable.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('{')) continue;
            try {
              const packet = JSON.parse(trimmed) as Partial<SoilInput>;
              onChangeSoilInput({
                ...soilInput,
                moisture: typeof packet.moisture === 'number' ? packet.moisture : soilInput.moisture,
                soilTemp: typeof packet.soilTemp === 'number' ? packet.soilTemp : soilInput.soilTemp,
                ec: typeof packet.ec === 'number' ? packet.ec : soilInput.ec,
                ph: typeof packet.ph === 'number' ? packet.ph : soilInput.ph,
                nitrogen: typeof packet.nitrogen === 'number' ? packet.nitrogen : soilInput.nitrogen,
                phosphorus:
                  typeof packet.phosphorus === 'number' ? packet.phosphorus : soilInput.phosphorus,
                potassium: typeof packet.potassium === 'number' ? packet.potassium : soilInput.potassium,
              });
              setSensorPacketsCount((c) => c + 1);
            } catch {
              // Ignore partial serial line
            }
          }
        }
      }
    } catch {
      setSensorStatusNote('USB sensor connection canceled. Waiting for hardware stream...');
    }
  };

  // Automatic Mode: Capture a simulated live probe packet from field hardware for instant demo
  const handleSimulateProbePacket = () => {
    const jitter = (val: number, delta: number, min: number, max: number, digits = 0) => {
      const next = val + (Math.random() * 2 - 1) * delta;
      const clamped = Math.min(max, Math.max(min, next));
      return Number(clamped.toFixed(digits));
    };

    const nextReading: SoilInput = {
      ...soilInput,
      moisture: jitter(soilInput.moisture, 4, 22, 84, 0),
      soilTemp: jitter(soilInput.soilTemp, 0.8, 15, 31, 1),
      ec: jitter(soilInput.ec, 35, 180, 950, 0),
      ph: jitter(soilInput.ph, 0.2, 4.8, 7.2, 1),
      nitrogen: jitter(soilInput.nitrogen, 5, 25, 115, 0),
      phosphorus: jitter(soilInput.phosphorus, 4, 20, 95, 0),
      potassium: jitter(soilInput.potassium, 8, 45, 165, 0),
    };
    onChangeSoilInput(nextReading);
    setManualDraft(nextReading);
    setSensorConnected(true);
    setSensorPacketsCount((c) => c + 1);
    setSensorStatusNote(
      `7-in-1 Sensor synchronized · Packet #${sensorPacketsCount + 1} received for ${activeStation.district}`
    );
  };

  const handleImportSensorFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '').trim();
        let nextValues: Partial<SoilInput> = {};
        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(text) as Record<string, unknown>;
          nextValues = {
            ph: typeof parsed.ph === 'number' ? parsed.ph : soilInput.ph,
            nitrogen: typeof parsed.nitrogen === 'number' ? parsed.nitrogen : soilInput.nitrogen,
            phosphorus:
              typeof parsed.phosphorus === 'number' ? parsed.phosphorus : soilInput.phosphorus,
            potassium: typeof parsed.potassium === 'number' ? parsed.potassium : soilInput.potassium,
            moisture: typeof parsed.moisture === 'number' ? parsed.moisture : soilInput.moisture,
            soilTemp: typeof parsed.soilTemp === 'number' ? parsed.soilTemp : soilInput.soilTemp,
            ec: typeof parsed.ec === 'number' ? parsed.ec : soilInput.ec,
            organicMatter:
              typeof parsed.organicMatter === 'number'
                ? parsed.organicMatter
                : soilInput.organicMatter,
          };
        } else {
          const lines = text.split(/\r?\n/).filter(Boolean);
          if (lines.length >= 2) {
            const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
            const cols = lines[1].split(',').map((c) => c.trim());
            headers.forEach((h, i) => {
              const num = parseFloat(cols[i]);
              if (Number.isNaN(num)) return;
              if (h.includes('ph')) nextValues.ph = Math.min(9, Math.max(3.5, num));
              else if (h === 'n' || h.includes('nitro'))
                nextValues.nitrogen = Math.min(140, Math.max(0, num));
              else if (h === 'p' || h.includes('phos'))
                nextValues.phosphorus = Math.min(140, Math.max(0, num));
              else if (h === 'k' || h.includes('potas'))
                nextValues.potassium = Math.min(200, Math.max(0, num));
              else if (h.includes('moist')) nextValues.moisture = Math.min(95, Math.max(10, num));
              else if (
                h.includes('soiltemp') ||
                h.includes('soil_temp') ||
                h.includes('probe_temp')
              )
                nextValues.soilTemp = Math.min(38, Math.max(10, num));
              else if (h === 'ec' || h.includes('conduct') || h.includes('salin'))
                nextValues.ec = Math.min(2500, Math.max(50, num));
              else if (h.includes('org') || h === 'om')
                nextValues.organicMatter = Math.min(10, Math.max(0.5, num));
            });
          }
        }
        const merged = { ...soilInput, ...nextValues };
        onChangeSoilInput(merged);
        setManualDraft(merged);
        setSensorConnected(true);
        setSensorPacketsCount((c) => c + 1);
        setSensorStatusNote(`Loaded 7-in-1 probe data from ${file.name}`);
      } catch {
        setSensorStatusNote('Could not parse file. Expected CSV or JSON sensor export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Manual Mode: Commit typed values and run full analysis
  const handleRunManualAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    const committed: SoilInput = {
      ...manualDraft,
      region: `${activeStation.district}, ${activeStation.province}`,
      temperature: liveTempC,
      rainfall: activeStation.seasonalRainfallMm,
    };
    onChangeSoilInput(committed);
    setSelectedCropId(null);
    setAnalysisFeedback(
      `Analysis complete for Season 3${season} · Top match updated`
    );
    window.setTimeout(() => setAnalysisFeedback(null), 3200);
  };

  const handleSavePlot = () => {
    const top = predictions[0];
    const newPlot: SavedPlot = {
      id: `${Date.now()}`,
      savedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      season,
      input: soilInput,
      topCropName: top ? top.crop.name : 'N/A',
      topScore: top ? top.overallScore : 0,
    };
    const next = [newPlot, ...savedPlots].slice(0, 10);
    setSavedPlots(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setSaveMessage(`Saved "${soilInput.plotName || 'Farm Plot'}"`);
    window.setTimeout(() => setSaveMessage(null), 2600);
  };

  const handleDeletePlot = (id: string) => {
    const next = savedPlots.filter((p) => p.id !== id);
    setSavedPlots(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Plot Name', soilInput.plotName],
      ['Rwanda Season', `Season 3${season} (${RWANDA_SEASONS[season].months})`],
      ['Operating Mode', mode.toUpperCase()],
      ['Area / Station', `${soilInput.region} (${mapCoords.lat.toFixed(4)}, ${mapCoords.lng.toFixed(4)})`],
      ['Weather Temp (C)', String(soilInput.temperature)],
      ['Seasonal Rainfall (mm)', String(soilInput.rainfall)],
      ['Soil Texture', soilInput.texture],
      ['Soil Moisture (%)', String(soilInput.moisture)],
      ['Soil Probe Temp (C)', String(soilInput.soilTemp)],
      ['EC Salinity (uS/cm)', String(soilInput.ec)],
      ['Soil pH', String(soilInput.ph)],
      ['Nitrogen (mg/kg)', String(soilInput.nitrogen)],
      ['Phosphorus (mg/kg)', String(soilInput.phosphorus)],
      ['Potassium (mg/kg)', String(soilInput.potassium)],
      ['Organic Matter (%)', String(soilInput.organicMatter)],
      [],
      ['Rank', 'Crop', 'Category', 'Suitability Score (%)', 'Status', 'Expected Yield', 'Advice'],
      ...predictions.map((p, idx) => [
        String(idx + 1),
        p.crop.name,
        p.crop.category,
        String(p.overallScore),
        p.status,
        p.crop.expectedYieldRange,
        p.amendmentAdvice.join(' | '),
      ]),
    ];

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `${(soilInput.plotName || 'soil-report').toLowerCase().replace(/\s+/g, '-')}-season3${season}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const cropName = (crop: CropProfile) =>
    lang === 'rw' ? crop.nameRw : lang === 'fr' ? crop.nameFr : crop.name;

  const statusTone = (status: CropPrediction['status']) => {
    switch (status) {
      case 'Highly Suited':
        return 'text-emerald-600 dark:text-emerald-400';
      case 'Moderately Suited':
        return 'text-blue-600 dark:text-blue-400';
      case 'Marginal Fit':
        return 'text-amber-600 dark:text-amber-400';
      default:
        return 'text-rose-600 dark:text-rose-400';
    }
  };

  const renderConditionIcon = (cond: MeteoDayForecast['condition']) => {
    switch (cond) {
      case 'Sunny':
        return <Sun className="w-4 h-4 text-amber-400 mx-auto" />;
      case 'Partly Cloudy':
        return <CloudSun className="w-4 h-4 text-amber-300 mx-auto" />;
      case 'Light Rain':
        return <CloudRain className="w-4 h-4 text-sky-400 mx-auto" />;
      default:
        return <Cloud className="w-4 h-4 text-sky-500 mx-auto" />;
    }
  };

  const formattedClock = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const seasonMeta = RWANDA_SEASONS[season];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Clean Command & Season Bar (Inspired by Reference Screenshot) */}
      <section className="w-full px-5 py-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-white dark:bg-[#06150e] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Live Clock + Divider + Date & Rwanda Season 3A/3B/3C */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div>
            <span className="block text-[11px] font-semibold tracking-wider text-cyan-600 dark:text-cyan-400">
              CURRENT TIME
            </span>
            <span className="block font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-none mt-1">
              {formattedClock}
            </span>
          </div>

          <div className="hidden sm:block h-10 w-px bg-slate-200 dark:bg-emerald-900/70" />

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <span>{formattedDate}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {lang === 'rw' ? seasonMeta.nameRw : `Season 3${season} (${seasonMeta.months})`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span
                className={
                  isSystemOnline
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'font-semibold text-rose-600 dark:text-rose-400'
                }
              >
                {isSystemOnline ? 'System Online' : 'System Offline'}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  sensorConnected
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'font-semibold text-amber-600 dark:text-amber-400'
                }
              >
                {sensorConnected ? 'Hardware Online' : 'Hardware Offline'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Area: <strong className="text-slate-900 dark:text-white">{activeStation.district}</strong></span>
              <span aria-hidden="true">·</span>
              <div className="inline-flex items-center gap-1" role="group" aria-label="Rwanda Agricultural Season">
                {(['A', 'B', 'C'] as RwandaSeasonCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSeason(code)}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      season === code
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-[#0b2317] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    3{code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Mode Telemetry Status + [ Automatic | Manual ] Switch */}
        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-4">
          <div className="flex items-center gap-2 text-xs font-medium">
            {mode === 'automatic' ? (
              <>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    sensorConnected ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span className={sensorConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}>
                  {sensorConnected ? 'Automatic Active · Sensor Synced' : 'Automatic Active · Waiting for Sensor'}
                </span>
              </>
            ) : (
              <span className="text-sky-600 dark:text-sky-400 font-semibold">
                Manual Entry Active
              </span>
            )}
          </div>

          <div className="inline-flex items-center p-1 rounded-xl border border-slate-200 dark:border-emerald-800/80 bg-slate-100 dark:bg-[#04110b]">
            <button
              type="button"
              onClick={() => setMode('automatic')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'automatic'
                  ? 'bg-emerald-500/20 text-emerald-700 dark:bg-[#0d3b27] dark:text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Automatic
            </button>
            <button
              type="button"
              onClick={() => {
                setManualDraft(soilInput);
                setMode('manual');
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'manual'
                  ? 'bg-emerald-500/20 text-emerald-700 dark:bg-[#0d3b27] dark:text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Manual
            </button>
          </div>
        </div>
      </section>

      {/* Main Uncluttered 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Mode-Driven Input / Sync */}
        <div className="lg:col-span-5 space-y-5">
          {mode === 'automatic' ? (
            <>
              {/* Automatic Card 1: 7-in-1 Soil Sensor Listener */}
              <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14] space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Radio className="w-4 h-4 text-emerald-500" />
                      <span>7-in-1 Soil Sensor Stream</span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {sensorStatusNote}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.json"
                      onChange={handleImportSensorFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={handleConnectUsbSensor}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Connect Sensor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {/* Live 7-in-1 Telemetry Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: 'Moisture', value: `${soilInput.moisture}%` },
                    { label: 'Soil Temp', value: `${soilInput.soilTemp}°C` },
                    { label: 'EC Salinity', value: `${soilInput.ec} µS` },
                    { label: 'Soil pH', value: `${soilInput.ph.toFixed(1)}` },
                    { label: 'Nitrogen (N)', value: `${soilInput.nitrogen} mg` },
                    { label: 'Phosphorus (P)', value: `${soilInput.phosphorus} mg` },
                    { label: 'Potassium (K)', value: `${soilInput.potassium} mg` },
                    { label: 'Org. Matter', value: `${soilInput.organicMatter.toFixed(1)}%` },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#06140d] border border-slate-200/80 dark:border-emerald-900/50"
                    >
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        {item.label}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-white">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-emerald-900/50">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {sensorConnected
                      ? `Live stream active · ${sensorPacketsCount} reading(s) synced`
                      : 'No USB probe plugged in? Simulate an incoming probe read:'}
                  </span>
                  <button
                    type="button"
                    onClick={handleSimulateProbePacket}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-300 dark:border-amber-700/70 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Read Live Probe Packet</span>
                  </button>
                </div>
              </div>

              {/* Automatic Card 2: Google Maps Current Area Sync + Meteo Rwanda */}
              <div className="p-5 rounded-2xl border border-sky-200/80 dark:border-sky-900/50 bg-white dark:bg-[#0a1d14] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Google Maps & Meteo Rwanda Sync
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {weatherSourceLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void syncAreaWeather(
                        mapCoords.lat,
                        mapCoords.lng,
                        activeStation,
                        soilInput.region
                      )
                    }
                    disabled={isSyncingWeather}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingWeather ? 'animate-spin' : ''}`} />
                    <span>Sync</span>
                  </button>
                </div>

                <FarmLocationMap
                  coords={mapCoords}
                  areaLabel={soilInput.region}
                  onSelectCoords={handleSelectMapCoords}
                />

                {/* Compact District Selector & 5-day Forecast */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-emerald-900/50 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <select
                      value={selectedStationId}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-emerald-800 bg-slate-50 dark:bg-[#06140d] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                    >
                      {METEO_RWANDA_STATIONS.map((station) => (
                        <option key={station.id} value={station.id}>
                          {station.district} — {station.agroZone}
                        </option>
                      ))}
                    </select>
                    <a
                      href="https://www.meteorwanda.gov.rw"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      <span>Meteo Rwanda</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-5 gap-2 text-center">
                    {fiveDayForecast.map((day) => (
                      <div
                        key={day.day}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-[#06140d] border border-slate-200/70 dark:border-emerald-900/40 space-y-0.5"
                      >
                        <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {day.day}
                        </span>
                        {renderConditionIcon(day.condition)}
                        <span className="block font-mono-tabular text-xs font-semibold text-slate-900 dark:text-white">
                          {day.tempC}°
                        </span>
                        <span className="block font-mono-tabular text-[10px] text-sky-600 dark:text-sky-400">
                          {day.rainMm}mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* MANUAL MODE: Hand-Typed All-in-One Soil Sensor Form + "Make Analysis" */
            <form
              onSubmit={handleRunManualAnalysis}
              className="p-5 sm:p-6 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14] space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Manual All-in-One Sensor Entry
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Type readings from your 7-in-1 probe LCD, then run analysis.
                  </p>
                </div>

                <select
                  aria-label="Load quick soil preset"
                  defaultValue=""
                  onChange={(e) => {
                    const preset = SOIL_PRESETS.find((p) => p.id === e.target.value);
                    if (preset) {
                      setManualDraft({
                        ...preset.input,
                        region: `${activeStation.district}, ${activeStation.province}`,
                        temperature: liveTempC,
                        rainfall: activeStation.seasonalRainfallMm,
                      });
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-emerald-800 bg-slate-50 dark:bg-[#06140d] text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <option value="" disabled>
                    Quick Preset...
                  </option>
                  {SOIL_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Farm Plot Name
                  </label>
                  <input
                    type="text"
                    value={manualDraft.plotName}
                    onChange={(e) =>
                      setManualDraft((prev) => ({ ...prev, plotName: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg text-sm border border-slate-300 dark:border-emerald-800 bg-slate-50 dark:bg-[#06140d] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Meteo Rwanda Area
                  </label>
                  <select
                    value={selectedStationId}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm border border-slate-300 dark:border-emerald-800 bg-slate-50 dark:bg-[#06140d] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    {METEO_RWANDA_STATIONS.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.district} ({station.avgTempC}°C)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Soil Texture Compact Pills */}
              <div>
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Soil Texture
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {TEXTURES.map((tex) => (
                    <button
                      key={tex}
                      type="button"
                      onClick={() => setManualDraft((prev) => ({ ...prev, texture: tex }))}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        manualDraft.texture === tex
                          ? 'bg-[#10b981] border-[#10b981] text-slate-950 font-semibold'
                          : 'border-slate-200 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#06140d] text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      {tex}
                    </button>
                  ))}
                </div>
              </div>

              {/* 7-in-1 Hand-Typed Numeric Inputs */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-emerald-900/50">
                <NumericField
                  label="1. Soil Moisture (%)"
                  value={manualDraft.moisture}
                  min={10}
                  max={95}
                  step={1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, moisture: v }))}
                />
                <NumericField
                  label="2. Soil Temp (°C)"
                  value={manualDraft.soilTemp}
                  min={10}
                  max={38}
                  step={0.1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, soilTemp: v }))}
                />
                <NumericField
                  label="3. EC Salinity (µS/cm)"
                  value={manualDraft.ec}
                  min={50}
                  max={2500}
                  step={10}
                  onChange={(v) => setManualDraft((p) => ({ ...p, ec: v }))}
                />
                <NumericField
                  label="4. Soil pH"
                  value={manualDraft.ph}
                  min={3.5}
                  max={9.0}
                  step={0.1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, ph: v }))}
                />
                <NumericField
                  label="5. Nitrogen N (mg/kg)"
                  value={manualDraft.nitrogen}
                  min={0}
                  max={140}
                  step={1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, nitrogen: v }))}
                />
                <NumericField
                  label="6. Phosphorus P (mg/kg)"
                  value={manualDraft.phosphorus}
                  min={0}
                  max={140}
                  step={1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, phosphorus: v }))}
                />
                <NumericField
                  label="7. Potassium K (mg/kg)"
                  value={manualDraft.potassium}
                  min={0}
                  max={200}
                  step={1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, potassium: v }))}
                />
                <NumericField
                  label="Organic Matter (%)"
                  value={manualDraft.organicMatter}
                  min={0.5}
                  max={10.0}
                  step={0.1}
                  onChange={(v) => setManualDraft((p) => ({ ...p, organicMatter: v }))}
                />
              </div>

              {analysisFeedback && (
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {analysisFeedback}
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-slate-950 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Analyze Soil & Recommend Crops</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const reset = {
                      ...SOIL_PRESETS[0].input,
                      region: `${activeStation.district}, ${activeStation.province}`,
                      temperature: liveTempC,
                      rainfall: activeStation.seasonalRainfallMm,
                    };
                    setManualDraft(reset);
                    onChangeSoilInput(reset);
                  }}
                  aria-label="Reset manual fields"
                  className="p-2.5 rounded-xl border border-slate-300 dark:border-emerald-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: Clean Spotlight + Tabbed Results (No Vertical Clutter) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Top Recommendation Card + Compact Actions */}
          {activePrediction && (
            <div className="p-5 rounded-2xl border border-emerald-300/80 dark:border-emerald-700/60 bg-white dark:bg-[#0a1d14] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-200/70 dark:border-emerald-900/50">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Season 3{season} Recommendation · {activeStation.district}
                </span>
                <div className="flex items-center gap-2">
                  {saveMessage && (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {saveMessage}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSavePlot}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-emerald-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Plot</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#10b981] hover:bg-[#059669] text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <div className="sm:col-span-4 rounded-xl overflow-hidden border border-emerald-200/70 dark:border-emerald-900/60 bg-emerald-950 min-h-[160px]">
                  <img
                    src={activePrediction.crop.image}
                    alt={cropName(activePrediction.crop)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="sm:col-span-8 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {activePrediction.crop.category} · {activePrediction.crop.scientificName}
                      </span>
                      <span className="font-mono-tabular text-2xl font-bold text-emerald-600 dark:text-amber-300">
                        {activePrediction.overallScore}%
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {cropName(activePrediction.crop)}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activePrediction.crop.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-emerald-200/70 dark:border-emerald-900/60 text-xs">
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">{t.expectedYield}</span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                        {activePrediction.crop.expectedYieldRange}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">{t.maturity}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {activePrediction.crop.maturityDays}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-400">Rotate With</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate block">
                        {activePrediction.crop.rotationPartner}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Clean Tab Switcher for Right Panel */}
          <div className="rounded-2xl border border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0a1d14] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-emerald-900/50 bg-slate-50/70 dark:bg-[#06140d]">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'crops' as const, label: `African Crops (${predictions.length})` },
                  { id: 'diagnostics' as const, label: `Soil Health (${soilDiagnosis.fertilityIndex}/100)` },
                  { id: 'saved' as const, label: `Saved Plots (${savedPlots.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRightTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      rightTab === tab.id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-emerald-950/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowHardwareGuide((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>7-in-1 Probe Diagram</span>
                {showHardwareGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {showHardwareGuide && (
              <div className="p-4 border-b border-slate-200 dark:border-emerald-900/50 bg-[#04110b] flex flex-col sm:flex-row items-center gap-4">
                <img
                  src="/assets/aistudio/Smart_Soil_Analyzer_in_the_Field_b8efd3be.png"
                  alt="7-in-1 Smart Soil Analyzer hardware setup in the field"
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-64 rounded-lg object-contain"
                />
                <p className="text-xs text-emerald-100/90 leading-relaxed">
                  Insert the 7-in-1 stainless probe 30–40 cm into moist soil for 10–30 seconds. Read Moisture, Soil Temp, EC Salinity, pH, N, P, and K on the LCD screen or connect via USB/CSV in Automatic mode.
                </p>
              </div>
            )}

            <div className="p-5">
              {rightTab === 'crops' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#06140d] overflow-x-auto">
                    <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 shrink-0" />
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          categoryFilter === cat
                            ? 'bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                    {filteredPredictions.map((pred, idx) => {
                      const isSelected = activePrediction?.crop.id === pred.crop.id;
                      return (
                        <div
                          key={pred.crop.id}
                          onClick={() => setSelectedCropId(pred.crop.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCropId(pred.crop.id);
                            }
                          }}
                          className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/35'
                              : 'border-slate-200 dark:border-emerald-900/50 hover:border-emerald-400/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={pred.crop.image}
                                alt={cropName(pred.crop)}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-lg object-cover border border-emerald-200/70 dark:border-emerald-800/70 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  <span className="font-mono-tabular font-semibold text-amber-600 dark:text-amber-300">
                                    #{idx + 1}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{pred.crop.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{pred.crop.expectedYieldRange}</span>
                                </div>
                                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                                  {cropName(pred.crop)}
                                </h3>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className={`block text-[11px] font-semibold ${statusTone(pred.status)}`}>
                                {pred.status}
                              </span>
                              <span className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                                {pred.overallScore}%
                              </span>
                            </div>
                          </div>

                          {isSelected && (
                            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-emerald-900/50 space-y-2 text-xs">
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
                                <span className="inline-flex items-center gap-1">
                                  <Sprout className="w-3.5 h-3.5 text-emerald-500" />
                                  Spacing: <strong className="font-mono-tabular">{pred.crop.plantingSpacing}</strong>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                                  {pred.crop.maturityDays}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Droplets className="w-3.5 h-3.5 text-sky-400" />
                                  Water: <strong>{pred.crop.waterDemand}</strong>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                                  Rotate: <strong>{pred.crop.rotationPartner}</strong>
                                </span>
                              </div>

                              {pred.limitingFactors.length > 0 && (
                                <div className="space-y-1">
                                  {pred.limitingFactors.slice(0, 2).map((f, i) => (
                                    <div key={i} className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{f}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="p-2 rounded-lg bg-slate-100 dark:bg-[#06140d] text-slate-700 dark:text-slate-200">
                                <strong>Field Action:</strong> {pred.amendmentAdvice.join(' ')}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {rightTab === 'diagnostics' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#06140d] border border-slate-200/70 dark:border-emerald-900/50">
                      <span className="block text-slate-500 dark:text-slate-400">Acidity</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {soilDiagnosis.phClassification}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#06140d] border border-slate-200/70 dark:border-emerald-900/50">
                      <span className="block text-slate-500 dark:text-slate-400">NPK Balance</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {soilDiagnosis.nitrogenLevel[0]}/{soilDiagnosis.phosphorusLevel[0]}/{soilDiagnosis.potassiumLevel[0]}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#06140d] border border-slate-200/70 dark:border-emerald-900/50">
                      <span className="block text-slate-500 dark:text-slate-400">EC Salinity</span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                        {soilInput.ec} µS/cm
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#06140d] border border-slate-200/70 dark:border-emerald-900/50">
                      <span className="block text-slate-500 dark:text-slate-400">Moisture</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {soilDiagnosis.moistureStatus}
                      </span>
                    </div>
                  </div>

                  <SoilRadarChart input={soilInput} selectedPrediction={activePrediction} />

                  <div className="pt-3 border-t border-slate-200 dark:border-emerald-900/50">
                    <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                      {t.amendmentsTitle}
                    </h3>
                    <ul className="space-y-1.5">
                      {soilDiagnosis.priorityActions.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {rightTab === 'saved' && (
                <div>
                  {savedPlots.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                      No plots saved yet. Click "Save Plot" above to store farm analyses locally.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-emerald-900/50">
                      {savedPlots.map((plot) => (
                        <div key={plot.id} className="py-2.5 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              const loaded: SoilInput = {
                                ...plot.input,
                                soilTemp: plot.input.soilTemp ?? 20,
                                ec: plot.input.ec ?? 450,
                              };
                              onChangeSoilInput(loaded);
                              setManualDraft(loaded);
                              if (plot.season) setSeason(plot.season);
                            }}
                            className="text-left flex-1 min-w-0 cursor-pointer group"
                          >
                            <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-emerald-400 truncate">
                              {plot.input.plotName || 'Unnamed Plot'} · Season 3{plot.season ?? 'A'}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {plot.input.texture} · pH {plot.input.ph} · Best: {plot.topCropName} ({plot.topScore}%)
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePlot(plot.id)}
                            aria-label={`Delete ${plot.input.plotName}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface NumericFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const NumericField: React.FC<NumericFieldProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
}) => {
  return (
    <div>
      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
        {label}
      </label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (!Number.isNaN(parsed)) {
            onChange(Math.min(max, Math.max(min, parsed)));
          }
        }}
        className="w-full px-3 py-2 font-mono-tabular text-sm rounded-lg border border-slate-300 dark:border-emerald-800 bg-slate-50 dark:bg-[#06140d] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
};
