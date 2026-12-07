import React from 'react';
import { SoilInput } from '../data/cropsData';
import { CropPrediction } from '../utils/soilPredictor';

interface SoilRadarChartProps {
  input: SoilInput;
  selectedPrediction: CropPrediction | null;
}

export const SoilRadarChart: React.FC<SoilRadarChartProps> = ({ input, selectedPrediction }) => {
  // Normalize 5 key parameters to 0-100 scale for clean visual comparison
  const normSoil = {
    pH: Math.min(100, Math.max(0, Math.round(((input.ph - 3.5) / (9.0 - 3.5)) * 100))),
    N: Math.min(100, Math.max(0, Math.round((input.nitrogen / 140) * 100))),
    P: Math.min(100, Math.max(0, Math.round((input.phosphorus / 140) * 100))),
    K: Math.min(100, Math.max(0, Math.round((input.potassium / 200) * 100))),
    Moisture: Math.min(100, Math.max(0, Math.round((input.moisture / 95) * 100))),
  };

  const targetMid = selectedPrediction
    ? {
        pH: Math.round(
          (((selectedPrediction.crop.ph.optMin + selectedPrediction.crop.ph.optMax) / 2 - 3.5) / (9.0 - 3.5)) *
            100
        ),
        N: Math.round(
          ((selectedPrediction.crop.nitrogen.optMin + selectedPrediction.crop.nitrogen.optMax) / 2 / 140) * 100
        ),
        P: Math.round(
          ((selectedPrediction.crop.phosphorus.optMin + selectedPrediction.crop.phosphorus.optMax) / 2 / 140) * 100
        ),
        K: Math.round(
          ((selectedPrediction.crop.potassium.optMin + selectedPrediction.crop.potassium.optMax) / 2 / 200) * 100
        ),
        Moisture: Math.round(
          ((selectedPrediction.crop.moisture.optMin + selectedPrediction.crop.moisture.optMax) / 2 / 95) * 100
        ),
      }
    : null;

  const axes = [
    { key: 'pH' as const, label: 'Acidity (pH)', raw: `${input.ph.toFixed(1)}` },
    { key: 'N' as const, label: 'Nitrogen (N)', raw: `${input.nitrogen} mg/kg` },
    { key: 'P' as const, label: 'Phosphorus (P)', raw: `${input.phosphorus} mg/kg` },
    { key: 'K' as const, label: 'Potassium (K)', raw: `${input.potassium} mg/kg` },
    { key: 'Moisture' as const, label: 'Moisture', raw: `${input.moisture}%` },
  ];

  const cx = 140;
  const cy = 135;
  const maxR = 92;

  const getPoint = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length;
    const r = (pct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const soilPolygon = axes
    .map((a, idx) => {
      const pt = getPoint(idx, normSoil[a.key]);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const targetPolygon = targetMid
    ? axes
        .map((a, idx) => {
          const pt = getPoint(idx, targetMid[a.key]);
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ')
    : '';

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <div className="w-[280px] shrink-0">
        <svg viewBox="0 0 280 270" className="w-full h-auto overflow-visible" role="img" aria-label="Soil nutrient radar comparison">
          {/* Concentric rings */}
          {[25, 50, 75, 100].map((level) => {
            const pts = axes
              .map((_, i) => {
                const p = getPoint(i, level);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={level}
                points={pts}
                fill="none"
                className="stroke-slate-200 dark:stroke-slate-700/70"
                strokeWidth="1"
              />
            );
          })}

          {/* Spokes & Labels */}
          {axes.map((axis, idx) => {
            const outer = getPoint(idx, 100);
            const labelPt = getPoint(idx, 120);
            return (
              <g key={axis.key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  className="stroke-slate-200 dark:stroke-slate-700/70"
                  strokeWidth="1"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[10px] font-medium"
                >
                  {axis.key}
                </text>
              </g>
            );
          })}

          {/* Ideal crop polygon */}
          {targetPolygon && (
            <polygon
              points={targetPolygon}
              className="fill-emerald-500/15 stroke-emerald-500"
              strokeWidth="1.75"
              strokeDasharray="4 3"
            />
          )}

          {/* Measured soil polygon */}
          <polygon
            points={soilPolygon}
            className="fill-blue-500/25 stroke-blue-500"
            strokeWidth="2"
          />

          {axes.map((a, idx) => {
            const pt = getPoint(idx, normSoil[a.key]);
            return <circle key={a.key} cx={pt.x} cy={pt.y} r="3.5" className="fill-blue-500" />;
          })}
        </svg>

        <div className="flex items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-400 mt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
            Your Soil
          </span>
          {selectedPrediction && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm border border-emerald-500 bg-emerald-500/25 inline-block" />
              {selectedPrediction.crop.name} Ideal
            </span>
          )}
        </div>
      </div>

      {/* Linear Nutrient Bars */}
      <div className="flex-1 w-full space-y-3">
        {axes.map((axis) => {
          const valPct = normSoil[axis.key];
          const idealPct = targetMid ? targetMid[axis.key] : null;
          return (
            <div key={axis.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">{axis.label}</span>
                <span className="font-mono-tabular text-slate-600 dark:text-slate-400">{axis.raw}</span>
              </div>
              <div className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
                  style={{ width: `${valPct}%` }}
                />
                {idealPct !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-emerald-500"
                    style={{ left: `${idealPct}%` }}
                    title={`Optimal target for ${selectedPrediction?.crop.name}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
