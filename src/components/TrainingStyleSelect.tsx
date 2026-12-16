import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Sparkles, Star, Dumbbell, Utensils } from 'lucide-react';
import type { GoalType } from '../types';
import { GOAL_LABELS } from '../utils/nutrition';

interface Props {
  value: GoalType;
  onChange: (value: GoalType) => void;
  prefixLabel?: string;
  popupSide?: 'right' | 'left';
  size?: 'sm' | 'md';
}

export const TrainingStyleSelect: React.FC<Props> = ({
  value,
  onChange,
  prefixLabel,
  popupSide = 'right',
  size = 'md',
}) => {
  const [open, setOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<GoalType>(value);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedMeta = GOAL_LABELS[value] || GOAL_LABELS.fitness_toning;
  const previewMeta = GOAL_LABELS[hoveredKey] || selectedMeta;

  useEffect(() => {
    setHoveredKey(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const entries = Object.entries(GOAL_LABELS) as [GoalType, (typeof GOAL_LABELS)[GoalType]][];

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setHoveredKey(value);
        }}
        className={`w-full bg-slate-950 border rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer outline-none ${
          open ? 'border-red-500 ring-1 ring-red-500/40' : 'border-slate-700 hover:border-slate-600'
        } ${size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3 py-2 text-sm'}`}
      >
        <span className="truncate text-white font-medium">
          {prefixLabel ? <span className="text-slate-400 font-normal">{prefixLabel} </span> : null}
          {selectedMeta.label}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180 text-red-400' : ''}`}
        />
      </button>

      {/* Dropdown List + Floating Hover Explanation Popup */}
      {open && (
        <div className="absolute left-0 mt-1.5 z-50 w-full min-w-[260px]">
          <div className="relative bg-[#121215] border border-zinc-700 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-visible">
            {/* Options List */}
            <div className="p-1.5 space-y-0.5 max-h-80 overflow-y-auto">
              {entries.map(([key, meta]) => {
                const isSelected = key === value;
                const isHovered = key === hoveredKey;
                return (
                  <button
                    key={key}
                    type="button"
                    onMouseEnter={() => setHoveredKey(key)}
                    onFocus={() => setHoveredKey(key)}
                    onClick={() => {
                      onChange(key);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl transition flex items-start justify-between gap-2 cursor-pointer ${
                      isHovered
                        ? 'bg-red-600/20 border border-red-500/40'
                        : isSelected
                        ? 'bg-zinc-800/80 border border-transparent'
                        : 'border border-transparent hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <span className={meta.color}>●</span>
                        <span className="truncate">{meta.label}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {meta.vnTranslation}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {/* Mobile inline preview (shown below list on small screens) */}
            <div className="md:hidden border-t border-zinc-800 p-3 bg-[#09090b] rounded-b-2xl space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{previewMeta.label}</span>
                <span className="text-[10px] text-red-300 font-medium">Dịch nghĩa</span>
              </div>
              <div className="text-[11px] font-medium text-red-300">{previewMeta.vnTranslation}</div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">{previewMeta.explanation}</p>
            </div>

            {/* Desktop Floating Hover Tooltip Popup beside the dropdown */}
            <div
              className={`hidden md:block absolute top-0 w-80 bg-[#0d0d10] border border-red-600/45 rounded-2xl p-4 shadow-[0_20px_60px_rgba(0,0,0,0.9)] space-y-3 z-50 ${
                popupSide === 'left' ? 'right-[calc(100%+10px)]' : 'left-[calc(100%+10px)]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${previewMeta.bg}`}>
                    {previewMeta.label}
                  </span>
                  <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-red-400" />
                    Giải thích
                  </span>
                </div>
                <div className="text-xs font-semibold text-red-300 pt-1">
                  Dịch nghĩa: {previewMeta.vnTranslation}
                </div>
              </div>

              <p className="text-xs text-zinc-200 leading-relaxed">
                {previewMeta.explanation}
              </p>

              <div className="space-y-1.5 pt-1 border-t border-zinc-800/90 text-[11px]">
                <div className="text-amber-300 font-medium flex items-center gap-1.5">
                  <Star className="w-3 h-3 shrink-0" />
                  <span>Hình mẫu: {previewMeta.roleModels.slice(0, 3).join(', ')}</span>
                </div>
                <div className="text-zinc-300 flex items-start gap-1.5">
                  <Dumbbell className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                  <span>{previewMeta.trainingMethod}</span>
                </div>
                <div className="text-zinc-300 flex items-start gap-1.5">
                  <Utensils className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{previewMeta.nutritionMethod}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
