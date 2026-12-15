import React, { useState } from 'react';
import { Scale, Ruler, Activity, Sparkles } from 'lucide-react';
import type { BodyMetric, Member } from '../types';
import { evaluateBmiByGender } from '../utils/nutrition';

interface Props {
  member: Member;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Compute normalized visual half-widths (in SVG px) from real body measurements
 */
function computeBodyShape(metric: BodyMetric, heightCm: number, gender: 'male' | 'female') {
  const isFemale = gender === 'female';
  const hM = Math.max(1.3, heightCm / 100);
  const bmi = metric.weightKg / (hM * hM);

  // Estimate chest & hip if not explicitly provided
  const estChest =
    metric.chestCm ||
    Math.round((isFemale ? 84 : 94) + (metric.muscleMassKg - (isFemale ? 21 : 32)) * 0.8 + (metric.bodyFatPct - (isFemale ? 22 : 18)) * 0.45);
  const estHip =
    metric.hipCm ||
    Math.round((isFemale ? 91 : 93) + (metric.bodyFatPct - (isFemale ? 22 : 18)) * 0.55 + (metric.muscleMassKg - (isFemale ? 21 : 32)) * 0.45);

  const shoulderBase = isFemale ? 30 : 38;
  const shoulderW = clamp(
    shoulderBase + (metric.muscleMassKg - (isFemale ? 21 : 33)) * 0.45 + (bmi - 22) * 0.4,
    24,
    49
  );
  const chestW = clamp((estChest / 100) * (isFemale ? 29 : 33), 22, 46);
  const waistW = clamp((metric.waistCm / 100) * (isFemale ? 29 : 31), 16, 44);
  const hipW = clamp((estHip / 100) * (isFemale ? 33.5 : 30.5), 22, 48);
  const armW = clamp((isFemale ? 7.5 : 9.5) + (metric.muscleMassKg - (isFemale ? 21 : 33)) * 0.14 + (metric.bodyFatPct - 20) * 0.08, 6, 14);
  const thighW = clamp((isFemale ? 13 : 14) + (estHip - 90) * 0.16 + (bmi - 22) * 0.35, 10, 21);

  return { shoulderW, chestW, waistW, hipW, armW, thighW, estChest, estHip };
}

function buildTorsoPath(cx: number, s: ReturnType<typeof computeBodyShape>) {
  // Smooth anatomical torso path from shoulders -> chest -> waist -> hips
  return [
    `M ${cx - 8} 42`, // Left neck base
    `C ${cx - 16} 44, ${cx - s.shoulderW} 46, ${cx - s.shoulderW} 56`, // Left shoulder
    `C ${cx - s.shoulderW + 1} 68, ${cx - s.chestW} 76, ${cx - s.chestW + 1} 86`, // Left chest
    `C ${cx - s.chestW + 2} 98, ${cx - s.waistW} 106, ${cx - s.waistW} 116`, // Left waist
    `C ${cx - s.waistW} 126, ${cx - s.hipW} 136, ${cx - s.hipW} 152`, // Left hip
    `C ${cx - s.hipW} 162, ${cx - s.thighW * 1.45} 168, ${cx - 2} 168`, // Left pelvis bottom
    `L ${cx + 2} 168`, // Center crotch
    `C ${cx + s.thighW * 1.45} 168, ${cx + s.hipW} 162, ${cx + s.hipW} 152`, // Right hip
    `C ${cx + s.hipW} 136, ${cx + s.waistW} 126, ${cx + s.waistW} 116`, // Right waist
    `C ${cx + s.waistW} 106, ${cx + s.chestW - 2} 98, ${cx + s.chestW - 1} 86`, // Right chest
    `C ${cx + s.chestW} 76, ${cx + s.shoulderW - 1} 68, ${cx + s.shoulderW} 56`, // Right shoulder
    `C ${cx + s.shoulderW} 46, ${cx + 16} 44, ${cx + 8} 42`, // Right neck base
    'Z',
  ].join(' ');
}

export const BodyProportionVisual: React.FC<Props> = ({ member }) => {
  const [showCompare, setShowCompare] = useState(true);

  if (!member.metrics || member.metrics.length === 0) {
    return null;
  }

  const latest = member.metrics[member.metrics.length - 1];
  const initial = member.metrics.length > 1 ? member.metrics[0] : null;

  const bmiEval = evaluateBmiByGender({
    weightKg: latest.weightKg,
    heightCm: member.heightCm,
    gender: member.gender,
    bodyFatPct: latest.bodyFatPct,
    waistCm: latest.waistCm,
  });

  const cx = 110;
  const cur = computeBodyShape(latest, member.heightCm, member.gender);
  const initShape = initial ? computeBodyShape(initial, member.heightCm, member.gender) : null;

  const weightDiff = initial ? Math.round((latest.weightKg - initial.weightKg) * 10) / 10 : null;
  const waistDiff = initial ? Math.round((latest.waistCm - initial.waistCm) * 10) / 10 : null;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* LEFT: Parametric Body Silhouette SVG */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-2">
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-red-400" />
            Mô phỏng tỷ lệ cơ thể ({member.gender === 'female' ? 'Nữ' : 'Nam'})
          </div>
          {initial && (
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className={`text-[11px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                showCompare
                  ? 'bg-red-600/20 border-red-500/40 text-red-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              {showCompare ? 'Đang so sánh đầu vào' : 'So sánh đầu vào'}
            </button>
          )}
        </div>

        <div className="w-full bg-slate-950/90 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 220 275" className="w-full max-w-[235px] h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Subtle measurement grid */}
            <line x1="18" y1="78" x2="202" y2="78" stroke="#27272a" strokeDasharray="2 3" />
            <line x1="18" y1="116" x2="202" y2="116" stroke="#dc2626" strokeOpacity="0.35" strokeDasharray="3 3" />
            <line x1="18" y1="152" x2="202" y2="152" stroke="#27272a" strokeDasharray="2 3" />

            {/* Ghost Initial Silhouette (for visual progress comparison) */}
            {showCompare && initShape && (
              <path
                d={buildTorsoPath(cx, initShape)}
                fill="none"
                stroke="#71717a"
                strokeWidth="1.4"
                strokeDasharray="4 3"
                opacity="0.7"
              />
            )}

            {/* Head & Neck */}
            <circle cx={cx} cy="22" r="14" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
            <rect x={cx - 6} y="35" width="12" height="9" rx="3" fill="#18181b" />

            {/* Left & Right Arms */}
            <path
              d={`M ${cx - cur.shoulderW} 56 L ${cx - cur.shoulderW - cur.armW * 0.9} 122 C ${cx - cur.shoulderW - cur.armW * 0.9} 130, ${cx - cur.shoulderW + 2} 130, ${cx - cur.shoulderW + 3} 120 L ${cx - cur.chestW + 1} 76 Z`}
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.3"
            />
            <path
              d={`M ${cx + cur.shoulderW} 56 L ${cx + cur.shoulderW + cur.armW * 0.9} 122 C ${cx + cur.shoulderW + cur.armW * 0.9} 130, ${cx + cur.shoulderW - 2} 130, ${cx + cur.shoulderW - 3} 120 L ${cx + cur.chestW - 1} 76 Z`}
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.3"
            />

            {/* Left & Right Legs */}
            <path
              d={`M ${cx - cur.hipW + 3} 156 L ${cx - cur.thighW * 1.15} 252 C ${cx - cur.thighW * 1.15} 260, ${cx - 5} 260, ${cx - 5} 252 L ${cx - 3} 166 Z`}
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.3"
            />
            <path
              d={`M ${cx + cur.hipW - 3} 156 L ${cx + cur.thighW * 1.15} 252 C ${cx + cur.thighW * 1.15} 260, ${cx + 5} 260, ${cx + 5} 252 L ${cx + 3} 166 Z`}
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.3"
            />

            {/* Main Sculpted Torso */}
            <path
              d={buildTorsoPath(cx, cur)}
              fill="url(#bodyFill)"
              stroke="#ef4444"
              strokeWidth="1.8"
            />

            <defs>
              <linearGradient id="bodyFill" x1="110" y1="42" x2="110" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#991b1b" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#dc2626" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.42" />
              </linearGradient>
            </defs>

            {/* Callout Badges directly on silhouette */}
            {/* Height callout (left vertical) */}
            <line x1="16" y1="12" x2="16" y2="256" stroke="#3f3f46" strokeWidth="1" />
            <text x="12" y="138" fill="#a1a1aa" fontSize="9" textAnchor="middle" transform="rotate(-90 12 138)">
              {member.heightCm} cm
            </text>

            {/* Chest / Muscle callout (top right) */}
            <text x="214" y="75" fill="#d4d4d8" fontSize="9.5" textAnchor="end" fontWeight="600">
              {latest.chestCm ? `Ngực ${latest.chestCm}cm` : `Cơ ${latest.muscleMassKg}kg`}
            </text>

            {/* Waist callout (middle right, crimson highlight) */}
            <circle cx={cx + cur.waistW} cy="116" r="3" fill="#ef4444" />
            <text x="214" y="113" fill="#fca5a5" fontSize="10" textAnchor="end" fontWeight="700">
              Eo {latest.waistCm}cm
            </text>

            {/* Hip / Body Fat callout (bottom right) */}
            <circle cx={cx + cur.hipW} cy="152" r="2.5" fill="#f87171" />
            <text x="214" y="150" fill="#d4d4d8" fontSize="9.5" textAnchor="end" fontWeight="600">
              {latest.hipCm ? `Mông ${latest.hipCm}cm` : `Mỡ ${latest.bodyFatPct}%`}
            </text>
          </svg>
        </div>

        {initial && showCompare && (
          <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-0.5 bg-red-500 inline-block" /> Hiện tại ({latest.date})
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-0.5 border-t border-dashed border-zinc-400 inline-block" /> Đầu vào ({initial.date})
            </span>
          </div>
        )}
      </div>

      {/* RIGHT: Separate Automatic Gender-Specific BMI & Composition Analysis */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-red-400" />
              Đánh giá BMI tự động riêng cho {member.gender === 'female' ? '👩 Nữ' : '👨 Nam'}
            </div>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="text-3xl font-extrabold text-white">{bmiEval.bmi}</span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${bmiEval.badgeCls}`}>
                {bmiEval.label}
              </span>
            </div>
          </div>

          <div className="text-right text-xs">
            <div className="text-slate-400">{bmiEval.idealRangeLabel}</div>
            <div className="text-slate-200 font-medium mt-0.5">
              Cân chuẩn: <strong className="text-emerald-400">{bmiEval.idealWeightMin} – {bmiEval.idealWeightMax} kg</strong>
            </div>
          </div>
        </div>

        {/* Visual BMI Gauge Bar */}
        <div className="space-y-1.5">
          <div className="relative h-3 rounded-full overflow-hidden bg-gradient-to-r from-sky-500 via-emerald-500 via-50% via-amber-400 to-rose-600">
            <div
              className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_8px_#fff] rounded-full transition-all duration-500"
              style={{ left: `calc(${bmiEval.progressPct}% - 3px)` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>15 (Gầy)</span>
            <span>{member.gender === 'female' ? '18.0 – 22.4 (Chuẩn Nữ)' : '18.5 – 23.4 (Chuẩn Nam)'}</span>
            <span>25</span>
            <span>30+ (Cao)</span>
          </div>
        </div>

        {/* Sub-metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-[11px]">Phân loại % Mỡ</div>
            <div className="text-white font-semibold mt-0.5">{latest.bodyFatPct}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{bmiEval.bodyFatLabel}</div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-[11px]">Tỷ lệ Eo / Chiều cao</div>
            <div className="text-white font-semibold mt-0.5">{bmiEval.whtr ?? '—'}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{bmiEval.whtrLabel}</div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 col-span-2 sm:col-span-1">
            <div className="text-slate-400 text-[11px] flex items-center gap-1">
              <Activity className="w-3 h-3 text-red-400" />
              Thay đổi từ đầu vào
            </div>
            <div className="text-white font-semibold mt-0.5">
              {weightDiff !== null ? `${weightDiff > 0 ? '+' : ''}${weightDiff} kg` : 'Lần đo đầu'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {waistDiff !== null ? `Eo: ${waistDiff > 0 ? '+' : ''}${waistDiff} cm` : 'Chưa có kỳ trước'}
            </div>
          </div>
        </div>

        {/* Smart Gender-Specific Advice */}
        <div className="bg-red-950/25 border border-red-800/35 rounded-xl p-3 text-xs text-slate-200 flex items-start gap-2 leading-relaxed">
          <Sparkles className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{bmiEval.advice}</span>
        </div>
      </div>
    </div>
  );
};
