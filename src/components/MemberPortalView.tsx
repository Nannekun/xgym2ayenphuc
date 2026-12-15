import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Dumbbell,
  Utensils,
  Target,
  Droplets,
  Flame,
  Info,
} from 'lucide-react';
import type { Member, MemberActivityEvent } from '../types';
import { GOAL_LABELS, getLatestMetric } from '../utils/nutrition';
import { TrainingStyleGuideCard } from './TrainingStyleGuideCard';
import { findExerciseByName } from '../data/exerciseLibrary';
import { ExerciseVisualPreview } from './ExerciseVisualPreview';
import { BodyProportionVisual } from './BodyProportionVisual';

interface Props {
  members: Member[];
  lockedMemberId?: string;
  onUpdateMember: (id: string, payload: Partial<Member>) => Promise<void>;
  onLogMemberActivity?: (
    memberId: string,
    payload: Partial<Member>,
    activity?: Omit<MemberActivityEvent, 'id' | 'timestamp' | 'readByPt'>
  ) => Promise<void>;
}

export const MemberPortalView: React.FC<Props> = ({
  members,
  lockedMemberId,
  onUpdateMember,
  onLogMemberActivity,
}) => {
  const [selectedId, setSelectedId] = useState(lockedMemberId || members[0]?.id || '');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const member = members.find((m) => m.id === (lockedMemberId || selectedId)) || members[0];

  if (!member) return null;

  const latest = getLatestMetric(member);
  const goal = GOAL_LABELS[member.goalType];
  const safeDayIdx = selectedDayIdx < member.workoutPlan.length ? selectedDayIdx : 0;
  const todayWorkout = member.workoutPlan[safeDayIdx];

  const toggleEx = async (exId: string) => {
    if (!todayWorkout) return;
    const targetEx = todayWorkout.exercises.find((e) => e.id === exId);
    const nextCompleted = !targetEx?.completed;

    const updated = member.workoutPlan.map((d, idx) =>
      idx !== safeDayIdx
        ? d
        : {
            ...d,
            exercises: d.exercises.map((ex) =>
              ex.id === exId ? { ...ex, completed: nextCompleted } : ex
            ),
          }
    );

    const updatedDay = updated[safeDayIdx];
    const doneCount = updatedDay.exercises.filter((e) => e.completed).length;
    const totalCount = updatedDay.exercises.length;

    if (onLogMemberActivity && nextCompleted && targetEx) {
      await onLogMemberActivity(
        member.id,
        { workoutPlan: updated },
        {
          memberId: member.id,
          memberName: member.name,
          deviceUserId: member.deviceUserId,
          ptName: member.ptName,
          type: 'exercise_done',
          title: `Hoàn thành bài: ${targetEx.name}`,
          detail: `${todayWorkout.day} (${todayWorkout.focus}) · Tiến độ ${doneCount}/${totalCount} bài`,
        }
      );
    } else {
      await onUpdateMember(member.id, { workoutPlan: updated });
    }
  };

  const toggleMeal = async (mealId: string) => {
    const targetMeal = member.nutritionPlan.meals.find((m) => m.id === mealId);
    const nextCompleted = !targetMeal?.completed;

    const updatedMeals = member.nutritionPlan.meals.map((m) =>
      m.id === mealId ? { ...m, completed: nextCompleted } : m
    );
    const nextPlan = { ...member.nutritionPlan, meals: updatedMeals };
    const nextEatenCal = updatedMeals.filter((m) => m.completed).reduce((s, m) => s + m.calories, 0);
    const doneMeals = updatedMeals.filter((m) => m.completed).length;

    if (onLogMemberActivity && nextCompleted && targetMeal) {
      await onLogMemberActivity(
        member.id,
        { nutritionPlan: nextPlan },
        {
          memberId: member.id,
          memberName: member.name,
          deviceUserId: member.deviceUserId,
          ptName: member.ptName,
          type: 'meal_done',
          title: `Đã ăn xong bữa ${targetMeal.slot} (${targetMeal.time})`,
          detail: `${targetMeal.foods} · Đã nạp ${nextEatenCal}/${member.nutritionPlan.targetCalories} kcal (${doneMeals}/${updatedMeals.length} bữa)`,
        }
      );
    } else {
      await onUpdateMember(member.id, { nutritionPlan: nextPlan });
    }
  };

  const eatenCal = member.nutritionPlan.meals
    .filter((m) => m.completed)
    .reduce((sum, m) => sum + m.calories, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Selector only shown in Admin preview mode; hidden when a real Member is logged in */}
      {!lockedMemberId && (
        <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Chế độ xem thử giao diện Học viên (Mobile)
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Chọn một học viên để xem lịch tập &amp; thực đơn cá nhân hóa mà họ nhìn thấy trên điện thoại
            </p>
          </div>
          <select
            value={member.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                #{m.deviceUserId} — {m.name} ({GOAL_LABELS[m.goalType].label})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Personal Goal Card */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950/60 border border-slate-800 rounded-3xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate-400">Xin chào,</p>
            <h2 className="text-2xl font-bold text-white mt-0.5">{member.name}</h2>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full border ${goal.bg}`}>
            {goal.label}
          </span>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
          <Target className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs text-slate-400">Mục tiêu cá nhân của bạn</div>
            <div className="text-sm text-white font-medium mt-0.5">{member.goalSummary}</div>
            <div className="text-xs text-indigo-300 mt-1">
              Hiện tại: {latest?.weightKg ?? '—'} kg ({latest?.bodyFatPct ?? '—'}% mỡ) → Đích: {member.targetWeightKg} kg ({member.targetBodyFatPct}% mỡ)
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-slate-950/60 rounded-2xl p-3 text-center">
            <Flame className="w-4 h-4 text-amber-400 mx-auto" />
            <div className="text-sm font-bold text-white mt-1">
              {eatenCal} / {member.nutritionPlan.targetCalories}
            </div>
            <div className="text-[11px] text-slate-400">Kcal hôm nay</div>
          </div>
          <div className="bg-slate-950/60 rounded-2xl p-3 text-center">
            <Dumbbell className="w-4 h-4 text-emerald-400 mx-auto" />
            <div className="text-sm font-bold text-white mt-1">{member.totalSessionsThisMonth} buổi</div>
            <div className="text-[11px] text-slate-400">Tập tháng này</div>
          </div>
          <div className="bg-slate-950/60 rounded-2xl p-3 text-center">
            <Droplets className="w-4 h-4 text-sky-400 mx-auto" />
            <div className="text-sm font-bold text-white mt-1">{member.nutritionPlan.waterLiters} Lít</div>
            <div className="text-[11px] text-slate-400">Mục tiêu nước</div>
          </div>
        </div>
      </div>

      {/* Member's Body Proportion Visual & Automatic Gender-Specific BMI */}
      <BodyProportionVisual member={member} />

      {/* Member's Training Style Explanation & Role Models */}
      <TrainingStyleGuideCard styleType={member.goalType} />

      {/* Today's Workout Checklist with Day Selector */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-indigo-400" />
            Bài tập {todayWorkout ? `— ${todayWorkout.day} (${todayWorkout.focus})` : ''}
          </h3>
          {member.workoutPlan.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {member.workoutPlan.map((d, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                    safeDayIdx === idx
                      ? 'bg-red-600 text-white border-red-500 font-semibold'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {d.day}
                </button>
              ))}
            </div>
          )}
        </div>
        {todayWorkout ? (
          <div className="space-y-2.5">
            {todayWorkout.exercises.map((ex) => {
              const matched = findExerciseByName(ex.name);
              const isExpanded = expandedExId === ex.id;
              return (
                <div key={ex.id} className="space-y-2">
                  <div
                    className={`p-3.5 rounded-2xl border flex items-center gap-3 transition ${
                      ex.completed
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button
                      onClick={() => toggleEx(ex.id)}
                      className="cursor-pointer shrink-0"
                    >
                      {ex.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 hover:text-emerald-400" />
                      )}
                    </button>
                    <div className="flex-1 cursor-pointer" onClick={() => toggleEx(ex.id)}>
                      <div className={`text-sm font-medium ${ex.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                        {ex.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {ex.sets} hiệp × {ex.reps} · {ex.weight} · Nghỉ {ex.restSec}s
                      </div>
                    </div>
                    {matched && (
                      <button
                        type="button"
                        onClick={() => setExpandedExId(isExpanded ? null : ex.id)}
                        className={`text-[11px] px-2.5 py-1.5 rounded-xl border flex items-center gap-1 shrink-0 cursor-pointer transition ${
                          isExpanded
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-slate-700'
                        }`}
                      >
                        <Info className="w-3.5 h-3.5" />
                        Minh họa
                      </button>
                    )}
                  </div>
                  {isExpanded && matched && <ExerciseVisualPreview exercise={matched} />}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400">Hôm nay là ngày nghỉ phục hồi.</p>
        )}
      </div>

      {/* Today's Meal Plan Checklist */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <Utensils className="w-4 h-4 text-emerald-400" />
            Thực đơn hôm nay
          </h3>
          <span className="text-xs text-slate-400">
            P {member.nutritionPlan.proteinG}g · C {member.nutritionPlan.carbsG}g · F {member.nutritionPlan.fatG}g
          </span>
        </div>

        <div className="space-y-2.5">
          {member.nutritionPlan.meals.map((meal) => (
            <div
              key={meal.id}
              onClick={() => toggleMeal(meal.id)}
              className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${
                meal.completed
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              {meal.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-300">
                    {meal.slot} ({meal.time})
                  </span>
                  <span className="text-xs text-slate-400">{meal.calories} kcal</span>
                </div>
                <p className={`text-sm mt-1 ${meal.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                  {meal.foods}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
