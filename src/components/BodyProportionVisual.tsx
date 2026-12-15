import React, { useState } from 'react';
import { Scale, Ruler, Activity, Sparkles } from 'lucide-react';
import type { Member } from '../types';
import { evaluateBmiByGender } from '../utils/nutrition';

interface Props {
  member: Member;
}

type ZoneKey =
  | 'shoulder'
  | 'chest'
  | 'waist'
  | 'lowerBelly'
  | 'hip'
  | 'armRight'
  | 'armLeft'
  | 'thighRight'
  | 'thighLeft'
  | 'calfRight'
  | 'calfLeft';

interface ZoneSpec {
  key: ZoneKey;
  label: string;
  shortLabel: string;
  topPct: number;
  leftPct: number;
  labelSide?: 'left' | 'right';
  value?: number;
  initialValue?: number;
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

  // Gentle realistic horizontal scaling of the 3D body based on BMI
  const idealMidBmi = isFemale ? 20.5 : 22.0;
  const scaleX = Math.max(0.9, Math.min(1.12, 1 + (bmiEval.bmi - idealMidBmi) * 0.012));

  // Resolve Left/Right with legacy fallback
  const armL = latest.armLeftCm ?? latest.armCm;
  const armR = latest.armRightCm ?? latest.armCm;
  const thighL = latest.thighLeftCm ?? latest.thighCm;
  const thighR = latest.thighRightCm ?? latest.thighCm;
  const calfL = latest.calfLeftCm ?? latest.calfCm;
  const calfR = latest.calfRightCm ?? latest.calfCm;

  const initArmL = initial?.armLeftCm ?? initial?.armCm;
  const initArmR = initial?.armRightCm ?? initial?.armCm;
  const initThighL = initial?.thighLeftCm ?? initial?.thighCm;
  const initThighR = initial?.thighRightCm ?? initial?.thighCm;
  const initCalfL = initial?.calfLeftCm ?? initial?.calfCm;
  const initCalfR = initial?.calfRightCm ?? initial?.calfCm;

  // Front-facing person: viewer's left = person's RIGHT side; viewer's right = person's LEFT side
  const pins: ZoneSpec[] = [
    {
      key: 'shoulder',
      label: 'Vòng vai',
      shortLabel: 'Vai',
      topPct: isFemale ? 21 : 20,
      leftPct: 50,
      labelSide: 'right',
      value: latest.shoulderCm,
      initialValue: initial?.shoulderCm,
    },
    {
      key: 'chest',
      label: 'Vòng 1 (Ngực)',
      shortLabel: 'V1 Ngực',
      topPct: isFemale ? 29 : 27,
      leftPct: 50,
      labelSide: 'right',
      value: latest.chestCm,
      initialValue: initial?.chestCm,
    },
    {
      key: 'armRight',
      label: 'Bắp tay phải',
      shortLabel: 'Tay P',
      topPct: isFemale ? 35 : 34,
      leftPct: isFemale ? 29 : 24,
      labelSide: 'left',
      value: armR,
      initialValue: initArmR,
    },
    {
      key: 'armLeft',
      label: 'Bắp tay trái',
      shortLabel: 'Tay T',
      topPct: isFemale ? 35 : 34,
      leftPct: isFemale ? 71 : 76,
      labelSide: 'right',
      value: armL,
      initialValue: initArmL,
    },
    {
      key: 'waist',
      label: 'Vòng 2 — Eo',
      shortLabel: 'Eo',
      topPct: 40,
      leftPct: 50,
      labelSide: 'right',
      value: latest.waistCm,
      initialValue: initial?.waistCm,
    },
    {
      key: 'lowerBelly',
      label: 'Vòng 2 — Bụng dưới',
      shortLabel: 'Bụng dưới',
      topPct: 46,
      leftPct: 50,
      labelSide: 'left',
      value: latest.lowerBellyCm,
      initialValue: initial?.lowerBellyCm,
    },
    {
      key: 'hip',
      label: 'Vòng 3 (Mông)',
      shortLabel: 'V3 Mông',
      topPct: 52,
      leftPct: 50,
      labelSide: 'right',
      value: latest.hipCm,
      initialValue: initial?.hipCm,
    },
    {
      key: 'thighRight',
      label: 'Đùi phải',
      shortLabel: 'Đùi P',
      topPct: 62,
      leftPct: isFemale ? 41 : 40,
      labelSide: 'left',
      value: thighR,
      initialValue: initThighR,
    },
    {
      key: 'thighLeft',
      label: 'Đùi trái',
      shortLabel: 'Đùi T',
      topPct: 62,
      leftPct: isFemale ? 59 : 60,
      labelSide: 'right',
      value: thighL,
      initialValue: initThighL,
    },
    {
      key: 'calfRight',
      label: 'Bắp chân phải',
      shortLabel: 'Chân P',
      topPct: 79,
      leftPct: isFemale ? 42 : 41,
      labelSide: 'left',
      value: calfR,
      initialValue: initCalfR,
    },
    {
      key: 'calfLeft',
      label: 'Bắp chân trái',
      shortLabel: 'Chân T',
      topPct: 79,
      leftPct: isFemale ? 58 : 59,
      labelSide: 'right',
      value: calfL,
      initialValue: initCalfL,
    },
  ];

  const torsoZones = pins.filter((p) =>
    ['chest', 'waist', 'lowerBelly', 'hip', 'shoulder'].includes(p.key)
  );

  const limbPairs: {
    title: string;
    leftKey: ZoneKey;
    rightKey: ZoneKey;
    leftVal?: number;
    rightVal?: number;
    initLeft?: number;
    initRight?: number;
  }[] = [
    {
      title: 'Bắp tay',
      leftKey: 'armLeft',
      rightKey: 'armRight',
      leftVal: armL,
      rightVal: armR,
      initLeft: initArmL,
      initRight: initArmR,
    },
    {
      title: 'Vòng đùi',
      leftKey: 'thighLeft',
      rightKey: 'thighRight',
      leftVal: thighL,
      rightVal: thighR,
      initLeft: initThighL,
      initRight: initThighR,
    },
    {
      title: 'Bắp chân',
      leftKey: 'calfLeft',
      rightKey: 'calfRight',
      leftVal: calfL,
      rightVal: calfR,
      initLeft: initCalfL,
      initRight: initCalfR,
    },
  ];

  const formatDiff = (cur?: number, init?: number) => {
    if (cur === undefined || init === undefined) return null;
    const d = Math.round((cur - init) * 10) / 10;
    return d;
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: High-Definition 3D Body Scan Studio Display */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-2.5">
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-red-500" />
            Mô phỏng 3D ({isFemale ? 'Nữ' : 'Nam'} · {member.heightCm} cm)
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-600/15 text-red-300 border border-red-600/35">
            3D BODY SCAN
          </span>
        </div>

        <div className="w-full bg-[#070709] border border-zinc-800 rounded-2xl p-3 relative overflow-hidden flex items-center justify-center min-h-[400px]">
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, #27272a 1px, transparent 1px), linear-gradient(to bottom, #27272a 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-red-950/35 to-transparent pointer-events-none" />

          {/* Left/Right orientation guide */}
          <span className="absolute top-2.5 left-3 text-[10px] font-mono text-zinc-500 uppercase">Phải (R)</span>
          <span className="absolute top-2.5 right-3 text-[10px] font-mono text-zinc-500 uppercase">Trái (L)</span>

          <div className="relative w-full max-w-[270px] aspect-[3/4.4] flex items-center justify-center">
            <img
              src={isFemale ? './body-3d-female.jpg' : './body-3d-male.jpg'}
              alt={`Mô phỏng 3D cơ thể ${isFemale ? 'Nữ' : 'Nam'}`}
              className="w-full h-full object-contain select-none transition-transform duration-500 rounded-xl mix-blend-lighten"
              style={{ transform: `scaleX(${scaleX})` }}
            />

            {/* 11 Interactive Measurement Pins */}
            {pins.map((z) => {
              const isSelected = activeZone === z.key;
              const hasVal = z.value !== undefined && z.value > 0;
              const showDefaultLabel =
                isSelected ||
                (hasVal && (z.key === 'chest' || z.key === 'waist' || z.key === 'lowerBelly' || z.key === 'hip'));

              return (
                <button
                  key={z.key}
                  type="button"
                  onClick={() => setActiveZone(z.key)}
                  onMouseEnter={() => setActiveZone(z.key)}
                  style={{ top: `${z.topPct}%`, left: `${z.leftPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                  title={`${z.label}: ${hasVal ? `${z.value} cm` : 'Chưa đo'}`}
                >
                  <span
                    className={`block rounded-full transition-all ${
                      isSelected
                        ? 'w-3.5 h-3.5 bg-red-500 ring-4 ring-red-500/40 shadow-[0_0_12px_#ef4444]'
                        : hasVal
                        ? 'w-2.5 h-2.5 bg-red-400/90 ring-2 ring-black/80 hover:scale-125'
                        : 'w-2 h-2 bg-zinc-500/80 ring-2 ring-black/70 hover:bg-red-400'
                    }`}
                  />
                  {showDefaultLabel && (
                    <span
                      className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-semibold border backdrop-blur-md transition ${
                        z.labelSide === 'left' ? 'right-4' : 'left-4'
                      } ${
                        isSelected
                          ? 'bg-red-600/95 text-white border-red-400 shadow-lg z-30'
                          : 'bg-black/80 text-zinc-200 border-zinc-700/80 z-20'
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
          Chạm vào từng điểm trên mô hình 3D hoặc bảng số đo để soi chi tiết từng vùng
        </p>
      </div>

      {/* RIGHT: Gender-Specific Automatic BMI + Split Vòng 2 + Left/Right Limbs */}
      <div className="lg:col-span-7 space-y-5">
        {/* Automatic BMI Panel */}
        <div className="space-y-3">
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

        {/* Section 1: 3 Vòng (tách riêng Eo & Bụng dưới) + Vai */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              Số đo 3 vòng (tách riêng Eo &amp; Bụng dưới) + Vai
            </span>
            <span className="text-[11px] text-slate-400">Ngày đo: {latest.date}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {torsoZones.map((z) => {
              const isSelected = activeZone === z.key;
              const diff = formatDiff(z.value, z.initialValue);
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
                      <span
                        className={
                          diff === 0
                            ? 'text-slate-500'
                            : z.key === 'waist' || z.key === 'lowerBelly'
                            ? diff < 0
                              ? 'text-emerald-400'
                              : 'text-amber-300'
                            : diff > 0
                            ? 'text-emerald-400'
                            : 'text-sky-300'
                        }
                      >
                        {diff > 0 ? `+${diff}` : diff} cm vs đầu vào
                      </span>
                    ) : (
                      <span>{z.value !== undefined ? 'Lần đo đầu' : 'Chưa nhập'}</span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* WHtR card to balance 6-item grid */}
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

        {/* Section 2: Left vs Right Limbs (Tay, Đùi, Bắp chân) */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-white">
            Chỉ số Trái / Phải (Theo dõi cân đối 2 bên cơ thể)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {limbPairs.map((pair) => {
              const asym =
                pair.leftVal !== undefined && pair.rightVal !== undefined
                  ? Math.round(Math.abs(pair.leftVal - pair.rightVal) * 10) / 10
                  : null;
              const diffL = formatDiff(pair.leftVal, pair.initLeft);
              const diffR = formatDiff(pair.rightVal, pair.initRight);

              return (
                <div
                  key={pair.title}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{pair.title}</span>
                    {asym !== null && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded border ${
                          asym >= 1
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                        }`}
                      >
                        {asym === 0 ? 'Cân đều' : `Lệch ${asym}cm`}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveZone(pair.leftKey)}
                      className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                        activeZone === pair.leftKey
                          ? 'bg-red-950/40 border-red-500/70'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">Trái (L)</div>
                      <div className="text-sm font-bold text-white">
                        {pair.leftVal !== undefined ? `${pair.leftVal}` : '—'}
                        {pair.leftVal !== undefined && <span className="text-[10px] font-normal text-slate-400"> cm</span>}
                      </div>
                      {diffL !== null && (
                        <div className="text-[9px] text-slate-400">{diffL > 0 ? `+${diffL}` : diffL}cm</div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveZone(pair.rightKey)}
                      className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                        activeZone === pair.rightKey
                          ? 'bg-red-950/40 border-red-500/70'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">Phải (R)</div>
                      <div className="text-sm font-bold text-white">
                        {pair.rightVal !== undefined ? `${pair.rightVal}` : '—'}
                        {pair.rightVal !== undefined && <span className="text-[10px] font-normal text-slate-400"> cm</span>}
                      </div>
                      {diffR !== null && (
                        <div className="text-[9px] text-slate-400">{diffR > 0 ? `+${diffR}` : diffR}cm</div>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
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
