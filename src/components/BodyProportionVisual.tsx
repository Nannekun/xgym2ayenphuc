import React, { useState } from 'react';
import { Scale, Ruler, Activity, Sparkles } from 'lucide-react';
import type { Member } from '../types';
import { evaluateBmiByGender } from '../utils/nutrition';

interface Props {
  member: Member;
}

type ZoneKey = 'shoulder' | 'chest' | 'arm' | 'waist' | 'hip' | 'thigh' | 'calf';

interface ZoneSpec {
  key: ZoneKey;
  label: string;
  shortLabel: string;
  topPct: number;
  leftPct: number;
  value?: number;
  initialValue?: number;
  unit: string;
}

export const BodyProportionVisual: React.FC<Props> = ({ member }) => {
  const [activeZone, setActiveZone] = useState<ZoneKey | null>('waist');

  if (!member.metrics || member.metrics.length === 0) {
    return null;
  }

  const latest = member.metrics[member.metrics.length - 1];
  const initial = member.metrics.length > 1 ? member.metrics[0] : null;
  const isFemale = member.gender === 'female';

  const bmiEval = evaluateBmiByGender({
    weightKg: latest.weightKg,
    heightCm: member.heightCm,
    gender: member.gender,
    bodyFatPct: latest.bodyFatPct,
    waistCm: latest.waistCm,
  });

  // Gentle realistic horizontal scaling of the 3D body based on BMI (0.90 -> 1.12)
  const idealMidBmi = isFemale ? 20.5 : 22.0;
  const scaleX = Math.max(0.9, Math.min(1.12, 1 + (bmiEval.bmi - idealMidBmi) * 0.012));

  const zones: ZoneSpec[] = [
    {
      key: 'shoulder',
      label: 'Vòng vai',
      shortLabel: 'Vai',
      topPct: isFemale ? 22 : 20,
      leftPct: 50,
      value: latest.shoulderCm,
      initialValue: initial?.shoulderCm,
      unit: 'cm',
    },
    {
      key: 'chest',
      label: 'Vòng 1 (Ngực)',
      shortLabel: 'V1 Ngực',
      topPct: isFemale ? 30 : 28,
      leftPct: 50,
      value: latest.chestCm,
      initialValue: initial?.chestCm,
      unit: 'cm',
    },
    {
      key: 'arm',
      label: 'Bắp tay',
      shortLabel: 'Bắp tay',
      topPct: isFemale ? 36 : 34,
      leftPct: isFemale ? 29 : 25,
      value: latest.armCm,
      initialValue: initial?.armCm,
      unit: 'cm',
    },
    {
      key: 'waist',
      label: 'Vòng 2 (Eo)',
      shortLabel: 'V2 Eo',
      topPct: isFemale ? 42 : 42,
      leftPct: 50,
      value: latest.waistCm,
      initialValue: initial?.waistCm,
      unit: 'cm',
    },
    {
      key: 'hip',
      label: 'Vòng 3 (Mông)',
      shortLabel: 'V3 Mông',
      topPct: isFemale ? 51 : 51,
      leftPct: 50,
      value: latest.hipCm,
      initialValue: initial?.hipCm,
      unit: 'cm',
    },
    {
      key: 'thigh',
      label: 'Vòng đùi',
      shortLabel: 'Đùi',
      topPct: isFemale ? 62 : 61,
      leftPct: isFemale ? 41 : 40,
      value: latest.thighCm,
      initialValue: initial?.thighCm,
      unit: 'cm',
    },
    {
      key: 'calf',
      label: 'Bắp chân',
      shortLabel: 'Bắp chân',
      topPct: isFemale ? 79 : 79,
      leftPct: isFemale ? 59 : 60,
      value: latest.calfCm,
      initialValue: initial?.calfCm,
      unit: 'cm',
    },
  ];

  const weightDiff = initial ? Math.round((latest.weightKg - initial.weightKg) * 10) / 10 : null;
  const waistDiff = initial ? Math.round((latest.waistCm - initial.waistCm) * 10) / 10 : null;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: High-Definition 3D Body Scan Studio Display */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-2.5">
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-red-500" />
            Mô phỏng 3D cơ thể ({isFemale ? 'Nữ' : 'Nam'} · {member.heightCm} cm)
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-600/15 text-red-300 border border-red-600/35">
            3D BODY SCAN
          </span>
        </div>

        <div className="w-full bg-[#070709] border border-zinc-800 rounded-2xl p-3 relative overflow-hidden flex items-center justify-center min-h-[380px]">
          {/* Subtle studio grid backdrop */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, #27272a 1px, transparent 1px), linear-gradient(to bottom, #27272a 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-red-950/35 to-transparent pointer-events-none" />

          {/* 3D Human Render Container */}
          <div className="relative w-full max-w-[270px] aspect-[3/4.4] flex items-center justify-center">
            <img
              src={isFemale ? './body-3d-female.jpg' : './body-3d-male.jpg'}
              alt={`Mô phỏng 3D cơ thể ${isFemale ? 'Nữ' : 'Nam'}`}
              className="w-full h-full object-contain select-none transition-transform duration-500 rounded-xl mix-blend-lighten"
              style={{ transform: `scaleX(${scaleX})` }}
            />

            {/* Interactive 3D Measurement Pins overlaid on the figure */}
            {zones.map((z) => {
              const isSelected = activeZone === z.key;
              const hasVal = z.value !== undefined && z.value > 0;
              return (
                <button
                  key={z.key}
                  type="button"
                  onClick={() => setActiveZone(z.key)}
                  onMouseEnter={() => setActiveZone(z.key)}
                  style={{ top: `${z.topPct}%`, left: `${z.leftPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
                  title={`${z.label}: ${hasVal ? `${z.value} cm` : 'Chưa đo'}`}
                >
                  {/* Glowing measurement dot */}
                  <span
                    className={`block rounded-full transition-all ${
                      isSelected
                        ? 'w-3.5 h-3.5 bg-red-500 ring-4 ring-red-500/40 shadow-[0_0_12px_#ef4444]'
                        : hasVal
                        ? 'w-2.5 h-2.5 bg-red-400/90 ring-2 ring-black/80 hover:scale-125'
                        : 'w-2 h-2 bg-zinc-500/80 ring-2 ring-black/70 hover:bg-red-400'
                    }`}
                  />
                  {/* Floating badge when selected or for key 3-round measurements */}
                  {(isSelected || (hasVal && (z.key === 'chest' || z.key === 'waist' || z.key === 'hip'))) && (
                    <span
                      className={`absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-semibold border backdrop-blur-md transition ${
                        isSelected
                          ? 'bg-red-600/95 text-white border-red-400 shadow-lg z-20'
                          : 'bg-black/80 text-zinc-200 border-zinc-700/80'
                      }`}
                    >
                      {z.shortLabel}: {hasVal ? `${z.value}cm` : '—'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-2 text-[11px] text-slate-400 text-center">
          Chạm vào từng điểm đỏ trên mô hình 3D hoặc bảng số đo bên cạnh để xem chi tiết
        </p>
      </div>

      {/* RIGHT: Gender-Specific Automatic BMI + Complete Body Circumference Table */}
      <div className="lg:col-span-7 space-y-5">
        {/* Automatic BMI Panel */}
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-red-400" />
                Đánh giá BMI tự động riêng cho {isFemale ? '👩 Nữ' : '👨 Nam'}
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

          {/* BMI Scale Bar */}
          <div className="space-y-1.5">
            <div className="relative h-2.5 rounded-full overflow-hidden bg-gradient-to-r from-sky-500 via-emerald-500 via-50% via-amber-400 to-rose-600">
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_8px_#fff] rounded-full transition-all duration-500"
                style={{ left: `calc(${bmiEval.progressPct}% - 3px)` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>15 (Gầy)</span>
              <span>{isFemale ? '18.0 – 22.4 (Chuẩn Nữ)' : '18.5 – 23.4 (Chuẩn Nam)'}</span>
              <span>25</span>
              <span>30+</span>
            </div>
          </div>
        </div>

        {/* Detailed 7-Zone Body Measurements Grid (Vòng 1, 2, 3, Vai, Bắp tay, Đùi, Bắp chân) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              Bảng số đo chi tiết 3 vòng &amp; Tay – Đùi – Chân
            </span>
            <span className="text-[11px] text-slate-400">
              Cập nhật: {latest.date}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {zones.map((z) => {
              const isSelected = activeZone === z.key;
              const diff =
                z.value !== undefined && z.initialValue !== undefined
                  ? Math.round((z.value - z.initialValue) * 10) / 10
                  : null;
              return (
                <button
                  key={z.key}
                  type="button"
                  onClick={() => setActiveZone(z.key)}
                  className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-red-950/40 border-red-500/70'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] text-slate-400">{z.label}</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {z.value !== undefined ? `${z.value} cm` : '—'}
                  </div>
                  <div className="text-[10px] mt-0.5 text-slate-400">
                    {diff !== null ? (
                      <span className={diff === 0 ? 'text-slate-500' : z.key === 'waist' ? (diff < 0 ? 'text-emerald-400' : 'text-amber-300') : (diff > 0 ? 'text-emerald-400' : 'text-sky-300')}>
                        {diff > 0 ? `+${diff}` : diff} cm vs đầu vào
                      </span>
                    ) : (
                      <span>{z.value !== undefined ? 'Lần đo đầu' : 'Chưa nhập'}</span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Extra WHtR / Weight Diff tile to fill 8-slot grid evenly */}
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <Activity className="w-3 h-3 text-red-400" />
                Eo / Cao (WHtR)
              </div>
              <div className="text-base font-bold text-white mt-0.5">{bmiEval.whtr ?? '—'}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{bmiEval.whtrLabel}</div>
            </div>
          </div>
        </div>

        {/* Compact Body Fat + Progress Summary */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-[11px]">Phân loại % Mỡ ({isFemale ? 'Nữ' : 'Nam'})</div>
            <div className="text-white font-semibold mt-0.5">
              {latest.bodyFatPct}% · <span className="text-slate-300 font-normal">{bmiEval.bodyFatLabel}</span>
            </div>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            <div className="text-slate-400 text-[11px]">Tiến độ Cân nặng &amp; Eo</div>
            <div className="text-white font-semibold mt-0.5">
              {weightDiff !== null ? `${weightDiff > 0 ? '+' : ''}${weightDiff} kg` : 'Lần đo đầu'}
              {waistDiff !== null ? ` · Eo ${waistDiff > 0 ? '+' : ''}${waistDiff} cm` : ''}
            </div>
          </div>
        </div>

        {/* Gender-Specific Coaching Advice */}
        <div className="bg-red-950/25 border border-red-800/35 rounded-xl p-3 text-xs text-slate-200 flex items-start gap-2 leading-relaxed">
          <Sparkles className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{bmiEval.advice}</span>
        </div>
      </div>
    </div>
  );
};
