import React, { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { LocateFixed, MapPin } from 'lucide-react';

interface FarmLocationMapProps {
  coords: { lat: number; lng: number };
  areaLabel: string;
  onSelectCoords: (next: { lat: number; lng: number }, fromGps: boolean) => void;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

export const FarmLocationMap: React.FC<FarmLocationMapProps> = ({
  coords,
  areaLabel,
  onSelectCoords,
}) => {
  const [locating, setLocating] = useState(false);
  const [geoNote, setGeoNote] = useState<string | null>(null);
  const [camera, setCamera] = useState<{ center: { lat: number; lng: number }; zoom: number }>({
    center: coords,
    zoom: 11,
  });

  useEffect(() => {
    setCamera((prev) => ({
      center: coords,
      zoom: prev.zoom < 10 ? 11 : prev.zoom,
    }));
  }, [coords.lat, coords.lng]);

  const handleLocateGps = () => {
    if (!navigator.geolocation) {
      setGeoNote('GPS geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setGeoNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        onSelectCoords(next, true);
        setCamera({ center: next, zoom: 13 });
        setLocating(false);
        setGeoNote(`GPS locked: ${next.lat.toFixed(4)}, ${next.lng.toFixed(4)}`);
      },
      () => {
        setLocating(false);
        setGeoNote('GPS permission denied. Click anywhere on the map to pin your field.');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="font-medium text-slate-900 dark:text-white truncate">{areaLabel}</span>
          <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
            ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)})
          </span>
        </div>

        <button
          type="button"
          onClick={handleLocateGps}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          <span>{locating ? 'Locating GPS...' : 'Sync Current Area (GPS)'}</span>
        </button>
      </div>

      {geoNote && (
        <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">{geoNote}</p>
      )}

      {MAPS_API_KEY ? (
        <div className="w-full h-56 rounded-xl overflow-hidden border border-emerald-200/80 dark:border-emerald-800/70 bg-[#06140d]">
          <APIProvider apiKey={MAPS_API_KEY} language="en" region="RW">
            <GoogleMap
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              mapId="DEMO_MAP_ID"
              center={camera.center}
              zoom={camera.zoom}
              onCameraChanged={(ev) => setCamera(ev.detail)}
              onClick={(ev) => {
                if (ev.detail.latLng) {
                  onSelectCoords(
                    {
                      lat: Number(ev.detail.latLng.lat.toFixed(5)),
                      lng: Number(ev.detail.latLng.lng.toFixed(5)),
                    },
                    false
                  );
                  setGeoNote('Field pin updated from Google Maps click.');
                }
              }}
              gestureHandling="greedy"
              disableDefaultUI={false}
              style={{ width: '100%', height: '100%' }}
            >
              <AdvancedMarker position={coords} title={areaLabel}>
                <Pin background="#10b981" glyphColor="#04110b" borderColor="#ffffff" />
              </AdvancedMarker>
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div className="w-full h-44 rounded-xl border border-emerald-200/80 dark:border-emerald-800/70 bg-slate-50 dark:bg-[#06140d] flex flex-col items-center justify-center p-4 text-center text-xs text-slate-600 dark:text-slate-400">
          <MapPin className="w-6 h-6 text-emerald-500 mb-1.5" />
          <span>Google Maps key missing. Use GPS sync or district selector to update field coordinates.</span>
        </div>
      )}
    </div>
  );
};
