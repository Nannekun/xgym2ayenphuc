import React from 'react';
import { PlayCircle, Wrench, Gauge, Target, Lightbulb } from 'lucide-react';
import type { ExerciseTemplate, MuscleGroupId } from '../data/exerciseLibrary';

interface Props {
  exercise: ExerciseTemplate;
}

const MuscleMapSvg: React.FC<{ group: MuscleGroupId }> = ({ group }) => {
  const is = (g: MuscleGroupId) => group === g;
  const activeFill = '#ef4444';
  const activeStroke = '#fbbf24';
  const idleFill = '#1e293b';

  return (
    <div className="flex items-center justify-center gap-3 bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 shrink-0">
      {/* FRONT VIEW */}
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 80 155" className="w-14 h-28" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Head */}
          <circle cx="40" cy="14" r="9" fill="#334155" />
          {/* Neck */}
          <rect x="36" y="22" width="8" height="6" rx="2" fill="#334155" />
          {/* Shoulders */}
          <ellipse
            cx="22"
            cy="34"
            rx="7"
            ry="6"
            fill={is('shoulders') || is('cardio') ? activeFill : idleFill}
            stroke={is('shoulders') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <ellipse
            cx="58"
            cy="34"
            rx="7"
            ry="6"
            fill={is('shoulders') || is('cardio') ? activeFill : idleFill}
            stroke={is('shoulders') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Chest */}
          <path
            d="M27 30H53L51 47H29L27 30Z"
            fill={is('chest') || is('cardio') ? activeFill : idleFill}
            stroke={is('chest') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Core / Abs */}
          <rect
            x="30"
            y="49"
            width="20"
            height="28"
            rx="5"
            fill={is('core') || is('rehab') || is('cardio') ? activeFill : idleFill}
            stroke={is('core') || is('rehab') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Arms */}
          <rect
            x="14"
            y="40"
            width="9"
            height="34"
            rx="4.5"
            fill={is('arms') ? activeFill : idleFill}
            stroke={is('arms') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <rect
            x="57"
            y="40"
            width="9"
            height="34"
            rx="4.5"
            fill={is('arms') ? activeFill : idleFill}
            stroke={is('arms') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Quads / Legs */}
          <rect
            x="26"
            y="80"
            width="12"
            height="40"
            rx="5"
            fill={is('legs') || is('cardio') || is('rehab') ? activeFill : idleFill}
            stroke={is('legs') || is('rehab') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <rect
            x="42"
            y="80"
            width="12"
            height="40"
            rx="5"
            fill={is('legs') || is('cardio') || is('rehab') ? activeFill : idleFill}
            stroke={is('legs') || is('rehab') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Lower legs */}
          <rect x="28" y="122" width="9" height="28" rx="4" fill={is('legs') || is('cardio') ? activeFill : '#1e293b'} />
          <rect x="43" y="122" width="9" height="28" rx="4" fill={is('legs') || is('cardio') ? activeFill : '#1e293b'} />
        </svg>
        <span className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">Trước</span>
      </div>

      {/* BACK VIEW */}
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 80 155" className="w-14 h-28" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Head */}
          <circle cx="40" cy="14" r="9" fill="#334155" />
          {/* Neck */}
          <rect x="36" y="22" width="8" height="6" rx="2" fill="#334155" />
          {/* Rear Delts / Shoulders */}
          <ellipse
            cx="22"
            cy="34"
            rx="7"
            ry="6"
            fill={is('shoulders') || is('back') ? activeFill : idleFill}
            stroke={is('shoulders') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <ellipse
            cx="58"
            cy="34"
            rx="7"
            ry="6"
            fill={is('shoulders') || is('back') ? activeFill : idleFill}
            stroke={is('shoulders') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Back & Lats */}
          <path
            d="M25 30H55L49 68H31L25 30Z"
            fill={is('back') || is('rehab') ? activeFill : idleFill}
            stroke={is('back') || is('rehab') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Triceps / Arms */}
          <rect
            x="14"
            y="40"
            width="9"
            height="34"
            rx="4.5"
            fill={is('arms') ? activeFill : idleFill}
            stroke={is('arms') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <rect
            x="57"
            y="40"
            width="9"
            height="34"
            rx="4.5"
            fill={is('arms') ? activeFill : idleFill}
            stroke={is('arms') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Glutes */}
          <ellipse
            cx="33"
            cy="78"
            rx="8.5"
            ry="9"
            fill={is('glutes') || is('cardio') ? activeFill : idleFill}
            stroke={is('glutes') ? activeStroke : '#475569'}
            strokeWidth="1.4"
          />
          <ellipse
            cx="47"
            cy="78"
            rx="8.5"
            ry="9"
            fill={is('glutes') || is('cardio') ? activeFill : idleFill}
            stroke={is('glutes') ? activeStroke : '#475569'}
            strokeWidth="1.4"
          />
          {/* Hamstrings */}
          <rect
            x="26"
            y="89"
            width="12"
            height="31"
            rx="5"
            fill={is('glutes') || is('legs') || is('cardio') ? activeFill : idleFill}
            stroke={is('glutes') || is('legs') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          <rect
            x="42"
            y="89"
            width="12"
            height="31"
            rx="5"
            fill={is('glutes') || is('legs') || is('cardio') ? activeFill : idleFill}
            stroke={is('glutes') || is('legs') ? activeStroke : '#475569'}
            strokeWidth="1.2"
          />
          {/* Calves */}
          <rect x="28" y="122" width="9" height="28" rx="4" fill={is('legs') || is('cardio') ? activeFill : '#1e293b'} />
          <rect x="43" y="122" width="9" height="28" rx="4" fill={is('legs') || is('cardio') ? activeFill : '#1e293b'} />
        </svg>
        <span className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">Sau</span>
      </div>
    </div>
  );
};

export const ExerciseVisualPreview: React.FC<Props> = ({ exercise }) => {
  const cleanSearchName = exercise.name.split('(')[0].trim();
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    cleanSearchName + ' proper form tutorial'
  )}`;

  const diffColor =
    exercise.difficulty === 'Cơ bản'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : exercise.difficulty === 'Trung cấp'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

  return (
    <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-3.5 flex flex-col sm:flex-row gap-4 items-center sm:items-start">
      <MuscleMapSvg group={exercise.muscleGroup} />

      <div className="flex-1 space-y-2.5 min-w-0 w-full">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h4 className="text-sm font-bold text-white leading-snug">{exercise.name}</h4>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${diffColor}`}>
            {exercise.difficulty}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-red-200">
            <Target className="w-3 h-3 text-red-400" />
            {exercise.primaryMuscle}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
            <Wrench className="w-3 h-3 text-indigo-400" />
            {exercise.equipment}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
            <Gauge className="w-3 h-3 text-emerald-400" />
            Gợi ý: {exercise.defaultSets}×{exercise.defaultReps} · Nghỉ {exercise.defaultRestSec}s
          </span>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 text-xs text-amber-100 leading-relaxed flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{exercise.tip}</span>
        </div>

        <div className="pt-0.5">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 hover:text-rose-200 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 px-3 py-1.5 rounded-xl transition"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            Xem video hướng dẫn kỹ thuật chuẩn (YouTube)
          </a>
        </div>
      </div>
    </div>
  );
};
