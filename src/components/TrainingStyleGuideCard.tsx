import React from 'react';
import { BookOpen, Star, Eye, ClipboardList, Target, Dumbbell, Utensils } from 'lucide-react';
import type { GoalType } from '../types';
import { GOAL_LABELS } from '../utils/nutrition';

interface Props {
  styleType: GoalType;
  compact?: boolean;
}

export const TrainingStyleGuideCard: React.FC<Props> = ({ styleType, compact = false }) => {
  const meta = GOAL_LABELS[styleType] || GOAL_LABELS.fitness_toning;

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header & Explanation */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cẩm nang phong cách
            </span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${meta.bg}`}>
            {meta.label}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {meta.explanation}
        </p>
      </div>

      {/* Role Models & Visual Physique */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3.5 space-y-2">
          <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5" />
            Hình mẫu / VĐV tiêu biểu đang theo đuổi
          </div>
          <div className="flex flex-wrap gap-1.5">
            {meta.roleModels.map((person, idx) => (
              <span
                key={idx}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200 font-medium"
              >
                {person}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3.5 space-y-1.5">
          <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Hình thể &amp; Kết quả hướng tới
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{meta.visualLook}</p>
        </div>
      </div>

      {/* Concrete Example Session & PT Focus */}
      {!compact && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5" />
              Ví dụ 1 buổi tập điển hình
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{meta.sampleSession}</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Chỉ số PT cần theo dõi sát
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{meta.ptFocus}</p>
          </div>
        </div>
      )}

      {/* Training & Nutrition Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="bg-indigo-950/35 border border-indigo-500/25 rounded-xl p-3 text-xs">
          <div className="font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
            <Dumbbell className="w-3.5 h-3.5" />
            Phương pháp tập luyện
          </div>
          <p className="text-slate-300 leading-relaxed">{meta.trainingMethod}</p>
        </div>
        <div className="bg-emerald-950/35 border border-emerald-500/25 rounded-xl p-3 text-xs">
          <div className="font-semibold text-emerald-300 mb-1 flex items-center gap-1.5">
            <Utensils className="w-3.5 h-3.5" />
            Chiến lược dinh dưỡng
          </div>
          <p className="text-slate-300 leading-relaxed">{meta.nutritionMethod}</p>
        </div>
      </div>
    </div>
  );
};
