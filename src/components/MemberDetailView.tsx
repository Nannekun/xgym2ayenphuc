import React, { useState } from 'react';
import {
  ArrowLeft,
  Activity,
  Dumbbell,
  Utensils,
  History,
  Plus,
  Trash2,
  Calculator,
  CheckCircle2,
  Circle,
  AlertCircle,
  Save,
  CalendarPlus,
  Sparkles,
} from 'lucide-react';
import {
  EXERCISE_LIBRARY,
  MUSCLE_GROUPS,
  getWorkoutProgramTemplate,
  type MuscleGroupId,
} from '../data/exerciseLibrary';
import {
  MEAL_CATEGORIES,
  MEAL_DAY_TEMPLATES,
  MEAL_LIBRARY,
  type MealCategoryId,
} from '../data/nutritionLibrary';
import { TrainingStyleGuideCard } from './TrainingStyleGuideCard';
import { ExerciseVisualPreview } from './ExerciseVisualPreview';
import { BodyProportionVisual } from './BodyProportionVisual';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import type { ActivityLevel, AttendanceLog, GoalType, Member } from '../types';
import {
  ACTIVITY_MULTIPLIERS,
  GOAL_LABELS,
  calculateNutritionTargets,
  daysUntilDate,
  formatDateTimeVi,
  getLatestMetric,
} from '../utils/nutrition';

interface Props {
  member: Member;
  isAdmin: boolean;
  logs: AttendanceLog[];
  onBack: () => void;
  onUpdateMember: (id: string, payload: Partial<Member>) => Promise<void>;
  onAddMetric: (
    id: string,
    payload: Omit<import('../types').BodyMetric, 'id'>
  ) => Promise<void>;
  onDeleteMember?: (id: string, name: string) => Promise<void>;
}

export const MemberDetailView: React.FC<Props> = ({
  member,
  isAdmin,
  logs,
  onBack,
  onUpdateMember,
  onAddMetric,
  onDeleteMember,
}) => {
  const [subTab, setSubTab] = useState<'metrics' | 'workout' | 'nutrition' | 'history'>('metrics');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Metric input state
  const latest = getLatestMetric(member);
  const [metricForm, setMetricForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    weightKg: latest?.weightKg ?? 68,
    bodyFatPct: latest?.bodyFatPct ?? 20,
    muscleMassKg: latest?.muscleMassKg ?? 30,
    waistCm: latest?.waistCm ?? 82,
    lowerBellyCm: latest?.lowerBellyCm ?? '',
    chestCm: latest?.chestCm ?? '',
    hipCm: latest?.hipCm ?? '',
    shoulderCm: latest?.shoulderCm ?? '',
    armLeftCm: latest?.armLeftCm ?? latest?.armCm ?? '',
    armRightCm: latest?.armRightCm ?? latest?.armCm ?? '',
    thighLeftCm: latest?.thighLeftCm ?? latest?.thighCm ?? '',
    thighRightCm: latest?.thighRightCm ?? latest?.thighCm ?? '',
    calfLeftCm: latest?.calfLeftCm ?? latest?.calfCm ?? '',
    calfRightCm: latest?.calfRightCm ?? latest?.calfCm ?? '',
    note: '',
  });

  // Goal & gender editing state
  const [goalForm, setGoalForm] = useState({
    gender: member.gender,
    goalType: member.goalType,
    goalSummary: member.goalSummary,
    targetWeightKg: member.targetWeightKg,
    targetBodyFatPct: member.targetBodyFatPct,
    injuries: member.injuries,
    activityLevel: member.activityLevel,
  });

  // New exercise state + smart library picker
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [showTemplateConfirm, setShowTemplateConfirm] = useState(false);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<MuscleGroupId>(
    member.gender === 'female' ? 'glutes' : 'chest'
  );
  const [exGenderFilter, setExGenderFilter] = useState<'member' | 'all' | 'female' | 'male'>('member');
  const [filterExByGoal, setFilterExByGoal] = useState(false);
  const [selectedExTemplateId, setSelectedExTemplateId] = useState('');
  const [newEx, setNewEx] = useState({ name: '', sets: 3, reps: '12', weight: '', restSec: 60, note: '' });
  const [newDayName, setNewDayName] = useState('Thứ 5');
  const [newDayFocus, setNewDayFocus] = useState('Cardio + Core');

  // New meal state + smart nutrition library picker
  const [selectedMealCat, setSelectedMealCat] = useState<MealCategoryId>('breakfast');
  const [filterMealByGoal, setFilterMealByGoal] = useState(false);
  const [selectedMealTemplateId, setSelectedMealTemplateId] = useState('');
  const [newMeal, setNewMeal] = useState({
    slot: 'Sáng',
    time: '07:30',
    foods: '',
    calories: 400,
    proteinG: 28,
    carbsG: 40,
    fatG: 14,
  });

  const filteredExercises = EXERCISE_LIBRARY.filter((ex) => {
    if (ex.muscleGroup !== selectedMuscleGroup) return false;
    if (filterExByGoal && !ex.goals.includes(goalForm.goalType)) return false;
    if (exGenderFilter === 'member') {
      return ex.genderFocus === 'both' || ex.genderFocus === goalForm.gender;
    }
    if (exGenderFilter === 'female') return ex.genderFocus === 'female' || ex.genderFocus === 'both';
    if (exGenderFilter === 'male') return ex.genderFocus === 'male' || ex.genderFocus === 'both';
    return true;
  }).sort((a, b) => {
    // Prioritize gender-specific top exercises first!
    const aMatch = a.genderFocus === goalForm.gender ? 0 : 1;
    const bMatch = b.genderFocus === goalForm.gender ? 0 : 1;
    return aMatch - bMatch;
  });

  const filteredMeals = MEAL_LIBRARY.filter(
    (ml) => ml.category === selectedMealCat && (!filterMealByGoal || ml.goals.includes(goalForm.goalType))
  );

  const handlePickExerciseTemplate = (tplId: string) => {
    setSelectedExTemplateId(tplId);
    const tpl = EXERCISE_LIBRARY.find((e) => e.id === tplId);
    if (!tpl) return;
    setNewEx({
      name: tpl.name,
      sets: tpl.defaultSets,
      reps: tpl.defaultReps,
      weight: tpl.defaultWeight,
      restSec: tpl.defaultRestSec,
      note: tpl.tip,
    });
  };

  const handlePickMealTemplate = (tplId: string) => {
    setSelectedMealTemplateId(tplId);
    const tpl = MEAL_LIBRARY.find((m) => m.id === tplId);
    if (!tpl) return;
    setNewMeal({
      slot: tpl.slot,
      time: tpl.defaultTime,
      foods: tpl.foods,
      calories: tpl.calories,
      proteinG: tpl.proteinG,
      carbsG: tpl.carbsG,
      fatG: tpl.fatG,
    });
  };

  const applyWorkoutTemplate = async (mode: 'append' | 'replace') => {
    const tpl = getWorkoutProgramTemplate(goalForm.goalType, goalForm.gender);
    if (!tpl) return;
    const clonedDays = tpl.days.map((d, dIdx) => ({
      ...d,
      exercises: d.exercises.map((ex, eIdx) => ({
        ...ex,
        id: `ex-${Date.now()}-${dIdx}-${eIdx}`,
        completed: false,
      })),
    }));
    const nextPlan = mode === 'append' ? [...member.workoutPlan, ...clonedDays] : clonedDays;
    await onUpdateMember(member.id, { workoutPlan: nextPlan });
    setSelectedDayIdx(mode === 'append' ? member.workoutPlan.length : 0);
    setShowTemplateConfirm(false);
    flashSaved(
      mode === 'append'
        ? `Đã thêm ${clonedDays.length} buổi mẫu nối tiếp vào lịch tập!`
        : `Đã thay thế bằng: ${tpl.title}`
    );
  };

  const handleApplyWorkoutTemplateClick = () => {
    if (member.workoutPlan.length === 0) {
      applyWorkoutTemplate('replace');
    } else {
      setShowTemplateConfirm(true);
    }
  };

  const handleDeleteWorkoutDay = async (dayIdx: number) => {
    const target = member.workoutPlan[dayIdx];
    if (!target) return;
    if (!window.confirm(`Xóa buổi tập "${target.day} — ${target.focus}"?`)) return;
    const updated = member.workoutPlan.filter((_, i) => i !== dayIdx);
    await onUpdateMember(member.id, { workoutPlan: updated });
    if (selectedDayIdx >= updated.length) {
      setSelectedDayIdx(Math.max(0, updated.length - 1));
    } else if (selectedDayIdx > dayIdx) {
      setSelectedDayIdx(selectedDayIdx - 1);
    }
    flashSaved(`Đã xóa buổi tập ${target.day}`);
  };

  const handleApplyMealDayTemplate = async () => {
    const tpl = MEAL_DAY_TEMPLATES[goalForm.goalType];
    if (!tpl) return;
    const clonedMeals = tpl.meals.map((m, i) => ({
      ...m,
      id: `meal-${Date.now()}-${i}`,
      completed: false,
    }));
    await onUpdateMember(member.id, {
      nutritionPlan: {
        ...member.nutritionPlan,
        notes: tpl.notes,
        meals: clonedMeals,
      },
    });
    flashSaved(`Đã áp dụng: ${tpl.title}`);
  };

  const flashSaved = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleSaveGoal = async () => {
    await onUpdateMember(member.id, goalForm);
    flashSaved('Đã cập nhật mục tiêu cá nhân!');
  };

  const handleAddMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddMetric(member.id, {
      date: metricForm.date,
      weightKg: Number(metricForm.weightKg),
      bodyFatPct: Number(metricForm.bodyFatPct),
      muscleMassKg: Number(metricForm.muscleMassKg),
      waistCm: Number(metricForm.waistCm),
      lowerBellyCm: metricForm.lowerBellyCm !== '' ? Number(metricForm.lowerBellyCm) : undefined,
      chestCm: metricForm.chestCm !== '' ? Number(metricForm.chestCm) : undefined,
      hipCm: metricForm.hipCm !== '' ? Number(metricForm.hipCm) : undefined,
      shoulderCm: metricForm.shoulderCm !== '' ? Number(metricForm.shoulderCm) : undefined,
      armLeftCm: metricForm.armLeftCm !== '' ? Number(metricForm.armLeftCm) : undefined,
      armRightCm: metricForm.armRightCm !== '' ? Number(metricForm.armRightCm) : undefined,
      thighLeftCm: metricForm.thighLeftCm !== '' ? Number(metricForm.thighLeftCm) : undefined,
      thighRightCm: metricForm.thighRightCm !== '' ? Number(metricForm.thighRightCm) : undefined,
      calfLeftCm: metricForm.calfLeftCm !== '' ? Number(metricForm.calfLeftCm) : undefined,
      calfRightCm: metricForm.calfRightCm !== '' ? Number(metricForm.calfRightCm) : undefined,
      note: metricForm.note,
    });
    setMetricForm((prev) => ({ ...prev, note: '' }));
    flashSaved('Đã lưu chỉ số InBody mới!');
  };

  const handleToggleExercise = async (dayIdx: number, exId: string) => {
    const updated = member.workoutPlan.map((d, i) =>
      i !== dayIdx
        ? d
        : {
            ...d,
            exercises: d.exercises.map((ex) =>
              ex.id === exId ? { ...ex, completed: !ex.completed } : ex
            ),
          }
    );
    await onUpdateMember(member.id, { workoutPlan: updated });
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEx.name.trim() || !member.workoutPlan[selectedDayIdx]) return;
    const updated = member.workoutPlan.map((d, i) =>
      i !== selectedDayIdx
        ? d
        : {
            ...d,
            exercises: [
              ...d.exercises,
              {
                id: 'ex-' + Date.now(),
                name: newEx.name.trim(),
                sets: Number(newEx.sets),
                reps: newEx.reps,
                weight: newEx.weight || 'Bodyweight',
                restSec: Number(newEx.restSec),
                note: newEx.note?.trim() || undefined,
                completed: false,
              },
            ],
          }
    );
    await onUpdateMember(member.id, { workoutPlan: updated });
    setNewEx({ name: '', sets: 3, reps: '12', weight: '', restSec: 60, note: '' });
    setSelectedExTemplateId('');
    flashSaved('Đã thêm bài tập vào giáo án!');
  };

  const handleDeleteExercise = async (dayIdx: number, exId: string) => {
    const updated = member.workoutPlan.map((d, i) =>
      i !== dayIdx ? d : { ...d, exercises: d.exercises.filter((ex) => ex.id !== exId) }
    );
    await onUpdateMember(member.id, { workoutPlan: updated });
  };

  const handleAddWorkoutDay = async () => {
    if (!newDayName.trim()) return;
    const updated = [
      ...member.workoutPlan,
      { day: newDayName.trim(), focus: newDayFocus.trim() || 'Tập bổ trợ', exercises: [] },
    ];
    await onUpdateMember(member.id, { workoutPlan: updated });
    setSelectedDayIdx(updated.length - 1);
    flashSaved('Đã thêm buổi tập mới!');
  };

  const handleRecalcNutrition = async () => {
    const weight = latest?.weightKg ?? member.targetWeightKg ?? 65;
    const calc = calculateNutritionTargets({
      gender: member.gender,
      age: member.age,
      heightCm: member.heightCm,
      weightKg: weight,
      activityLevel: goalForm.activityLevel,
      goalType: goalForm.goalType,
    });
    await onUpdateMember(member.id, {
      goalType: goalForm.goalType,
      activityLevel: goalForm.activityLevel,
      nutritionPlan: {
        ...member.nutritionPlan,
        ...calc,
      },
    });
    flashSaved(`Đã tính lại TDEE (${calc.tdee} kcal) & Macro theo mục tiêu mới!`);
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeal.foods.trim()) return;
    const updatedMeals = [
      ...member.nutritionPlan.meals,
      {
        id: 'meal-' + Date.now(),
        ...newMeal,
        calories: Number(newMeal.calories),
        proteinG: Number(newMeal.proteinG),
        carbsG: Number(newMeal.carbsG),
        fatG: Number(newMeal.fatG),
        completed: false,
      },
    ];
    await onUpdateMember(member.id, {
      nutritionPlan: { ...member.nutritionPlan, meals: updatedMeals },
    });
    setNewMeal({ slot: 'Bữa phụ', time: '16:00', foods: '', calories: 300, proteinG: 25, carbsG: 30, fatG: 8 });
    setSelectedMealTemplateId('');
    flashSaved('Đã thêm bữa ăn vào thực đơn!');
  };

  const handleDeleteMeal = async (mealId: string) => {
    const updatedMeals = member.nutritionPlan.meals.filter((m) => m.id !== mealId);
    await onUpdateMember(member.id, {
      nutritionPlan: { ...member.nutritionPlan, meals: updatedMeals },
    });
  };

  const handleExtendMembership = async (months: number) => {
    const base = new Date(member.expiryDate + 'T00:00:00');
    const now = new Date();
    const start = base > now ? base : now;
    start.setMonth(start.getMonth() + months);
    const nextExpiry = start.toISOString().slice(0, 10);
    await onUpdateMember(member.id, { expiryDate: nextExpiry });
    flashSaved(`Đã gia hạn thêm ${months} tháng (đến ${nextExpiry})`);
  };

  const memberLogs = logs.filter((l) => l.memberId === member.id);
  const expDays = daysUntilDate(member.expiryDate);
  const goalMeta = GOAL_LABELS[member.goalType];
  const totalMealCal = member.nutritionPlan.meals.reduce((s, m) => s + m.calories, 0);
  const totalMealP = member.nutritionPlan.meals.reduce((s, m) => s + m.proteinG, 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-start gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer mt-0.5"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-white">{member.name}</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700 font-mono">
                ID Vân tay #{member.deviceUserId}
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border ${goalMeta.bg}`}>
                {goalMeta.label}
              </span>
              {member.isInsideGym && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Đang tập trong phòng
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {member.gender === 'male' ? 'Nam' : 'Nữ'} · {member.age} tuổi · {member.heightCm}cm · SĐT: {member.phone} · PT: <span className="text-slate-200">{member.ptName}</span>
            </p>
          </div>
        </div>

        {savedToast && (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {savedToast}
          </div>
        )}
      </div>

      {/* Injury / Health Alert if any */}
      {member.injuries && member.injuries !== 'Không' && member.injuries !== 'Không có chấn thương' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 flex items-start gap-3 text-xs text-amber-200">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Lưu ý chấn thương / thể trạng: </span>
            {member.injuries}
          </div>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'metrics', label: 'Chỉ số & Tiến độ', icon: Activity },
          { id: 'workout', label: 'Phong cách & Giáo án tập', icon: Dumbbell },
          { id: 'nutrition', label: 'Chế độ dinh dưỡng', icon: Utensils },
          { id: 'history', label: 'Vân tay & Gia hạn', icon: History },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: METRICS & PROGRESS */}
      {subTab === 'metrics' && (
        <div className="space-y-6">
          {/* Dynamic Body Proportion Visual + Separate Male/Female Automatic BMI */}
          <BodyProportionVisual member={member} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Current vs Target Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400">Cân nặng</div>
                <div className="text-2xl font-bold text-white mt-1">{latest?.weightKg ?? '—'} kg</div>
                <div className="text-xs text-indigo-400 mt-1">Mục tiêu: {member.targetWeightKg} kg</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400">Tỷ lệ mỡ (Body Fat)</div>
                <div className="text-2xl font-bold text-rose-400 mt-1">{latest?.bodyFatPct ?? '—'}%</div>
                <div className="text-xs text-slate-400 mt-1">Mục tiêu: {member.targetBodyFatPct}%</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400">Khối lượng cơ</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{latest?.muscleMassKg ?? '—'} kg</div>
                <div className="text-xs text-slate-400 mt-1">Theo phiếu InBody</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400">Vòng eo</div>
                <div className="text-2xl font-bold text-sky-400 mt-1">{latest?.waistCm ?? '—'} cm</div>
                <div className="text-xs text-slate-400 mt-1">Tháng này: {member.totalSessionsThisMonth} buổi</div>
              </div>
            </div>

            {/* Progress Line Chart */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-base font-semibold text-white mb-4">Biểu đồ thay đổi chỉ số cơ thể</h3>
              {member.metrics.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={member.metrics}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #334155',
                          borderRadius: '12px',
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="weightKg" name="Cân nặng (kg)" stroke="#818cf8" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="bodyFatPct" name="% Mỡ" stroke="#fb7185" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="muscleMassKg" name="Cơ (kg)" stroke="#34d399" strokeWidth={2.5} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-slate-500 py-10 text-center">Chưa có dữ liệu đo chỉ số.</p>
              )}
            </div>
          </div>

          {/* Add New InBody Measurement */}
          <form onSubmit={handleAddMetric} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 h-fit">
            <h3 className="text-base font-semibold text-white">Cập nhật chỉ số định kỳ</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ngày đo</label>
                <input
                  type="date"
                  value={metricForm.date}
                  onChange={(e) => setMetricForm({ ...metricForm, date: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Cân nặng (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.weightKg}
                    onChange={(e) => setMetricForm({ ...metricForm, weightKg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Tỷ lệ mỡ (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.bodyFatPct}
                    onChange={(e) => setMetricForm({ ...metricForm, bodyFatPct: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Khối cơ (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.muscleMassKg}
                    onChange={(e) => setMetricForm({ ...metricForm, muscleMassKg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Vòng 1 / Ngực (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={metricForm.chestCm}
                    onChange={(e) => setMetricForm({ ...metricForm, chestCm: e.target.value })}
                    placeholder="VD: 92"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Vòng 2 — Eo (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={metricForm.waistCm}
                    onChange={(e) => setMetricForm({ ...metricForm, waistCm: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Vòng 2 — Bụng dưới (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={metricForm.lowerBellyCm}
                    onChange={(e) => setMetricForm({ ...metricForm, lowerBellyCm: e.target.value })}
                    placeholder="Ngang/dưới rốn"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Vòng 3 / Mông (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={metricForm.hipCm}
                    onChange={(e) => setMetricForm({ ...metricForm, hipCm: e.target.value })}
                    placeholder="VD: 95"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">Vòng vai (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={metricForm.shoulderCm}
                    onChange={(e) => setMetricForm({ ...metricForm, shoulderCm: e.target.value })}
                    placeholder="VD: 112"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>

                {/* Left / Right Limbs */}
                <div className="col-span-2 pt-1 border-t border-slate-800 text-[11px] font-semibold text-red-300">
                  Số đo Trái / Phải (cm)
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Bắp tay trái</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.armLeftCm}
                    onChange={(e) => setMetricForm({ ...metricForm, armLeftCm: e.target.value })}
                    placeholder="L (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Bắp tay phải</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.armRightCm}
                    onChange={(e) => setMetricForm({ ...metricForm, armRightCm: e.target.value })}
                    placeholder="R (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Đùi trái</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.thighLeftCm}
                    onChange={(e) => setMetricForm({ ...metricForm, thighLeftCm: e.target.value })}
                    placeholder="L (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Đùi phải</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.thighRightCm}
                    onChange={(e) => setMetricForm({ ...metricForm, thighRightCm: e.target.value })}
                    placeholder="R (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Bắp chân trái</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.calfLeftCm}
                    onChange={(e) => setMetricForm({ ...metricForm, calfLeftCm: e.target.value })}
                    placeholder="L (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Bắp chân phải</label>
                  <input
                    type="number"
                    step="0.1"
                    value={metricForm.calfRightCm}
                    onChange={(e) => setMetricForm({ ...metricForm, calfRightCm: e.target.value })}
                    placeholder="R (cm)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nhận xét của PT</label>
                <input
                  value={metricForm.note}
                  onChange={(e) => setMetricForm({ ...metricForm, note: e.target.value })}
                  placeholder="vd: Giảm mỡ tốt, giữ được cơ..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Lưu lần đo mới
            </button>
          </form>
          </div>
        </div>
      )}

      {/* SUBTAB 2: PERSONALIZED GOAL & WORKOUT PLAN */}
      {subTab === 'workout' && (
        <div className="space-y-6">
          {/* Goal Editor */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-white">Phong cách luyện tập &amp; Định hướng cá nhân</h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleApplyWorkoutTemplateClick}
                  className="bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Áp dụng giáo án mẫu ({goalForm.gender === 'female' ? 'Nữ' : 'Nam'} · {GOAL_LABELS[goalForm.goalType].label})
                </button>
                <button
                  onClick={handleSaveGoal}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Lưu mục tiêu
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Giới tính (Lọc bài tập)</label>
                <select
                  value={goalForm.gender}
                  onChange={(e) => {
                    const g = e.target.value as 'male' | 'female';
                    setGoalForm({ ...goalForm, gender: g });
                    setSelectedMuscleGroup(g === 'female' ? 'glutes' : 'chest');
                    setSelectedExTemplateId('');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                >
                  <option value="male">👨 Nam</option>
                  <option value="female">👩 Nữ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Phong cách theo đuổi</label>
                <select
                  value={goalForm.goalType}
                  onChange={(e) => setGoalForm({ ...goalForm, goalType: e.target.value as GoalType })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                >
                  {Object.entries(GOAL_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Cân nặng mục tiêu (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  value={goalForm.targetWeightKg}
                  onChange={(e) => setGoalForm({ ...goalForm, targetWeightKg: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">% Mỡ mục tiêu</label>
                <input
                  type="number"
                  step="0.5"
                  value={goalForm.targetBodyFatPct}
                  onChange={(e) => setGoalForm({ ...goalForm, targetBodyFatPct: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Mức độ vận động</label>
                <select
                  value={goalForm.activityLevel}
                  onChange={(e) => setGoalForm({ ...goalForm, activityLevel: e.target.value as ActivityLevel })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                >
                  {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Mô tả chi tiết mục tiêu</label>
                <input
                  value={goalForm.goalSummary}
                  onChange={(e) => setGoalForm({ ...goalForm, goalSummary: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Chấn thương / Hạn chế động tác</label>
                <input
                  value={goalForm.injuries}
                  onChange={(e) => setGoalForm({ ...goalForm, injuries: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>

            {/* Rich Training Style Guide Card (Explanation, Role Models, Sample Session, Methods) */}
            <div className="pt-2">
              <TrainingStyleGuideCard styleType={goalForm.goalType} />
            </div>
          </div>

          {/* Weekly Workout Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Day Selector */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
              <h3 className="text-sm font-semibold text-white">Lịch tập trong tuần</h3>
              <div className="space-y-2">
                {member.workoutPlan.map((d, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedDayIdx(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                      selectedDayIdx === idx
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{d.day}</div>
                      <div className="text-xs text-slate-400 mt-0.5 truncate">
                        {d.focus} · {d.exercises.length} bài tập
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteWorkoutDay(idx);
                      }}
                      title={`Xóa buổi ${d.day}`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {member.workoutPlan.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center">
                    Chưa có buổi tập nào. Hãy thêm buổi mới bên dưới hoặc bấm &quot;Áp dụng giáo án mẫu&quot;.
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="text-xs text-slate-400 font-medium">Thêm buổi tập mới</div>
                <div className="flex gap-2">
                  <input
                    value={newDayName}
                    onChange={(e) => setNewDayName(e.target.value)}
                    placeholder="Thứ 5"
                    className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                  <input
                    value={newDayFocus}
                    onChange={(e) => setNewDayFocus(e.target.value)}
                    placeholder="Nhóm cơ..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                </div>
                <button
                  onClick={handleAddWorkoutDay}
                  className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  + Thêm buổi tập
                </button>
              </div>
            </div>

            {/* Exercise List for Selected Day */}
            <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              {member.workoutPlan[selectedDayIdx] ? (
                <>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      {member.workoutPlan[selectedDayIdx].day} — {member.workoutPlan[selectedDayIdx].focus}
                    </h3>
                    <p className="text-xs text-slate-400">Tick vào ô tròn để đánh dấu hoàn thành bài tập trong buổi</p>
                  </div>

                  <div className="space-y-2">
                    {member.workoutPlan[selectedDayIdx].exercises.map((ex) => (
                      <div
                        key={ex.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                          ex.completed
                            ? 'bg-emerald-500/10 border-emerald-500/30'
                            : 'bg-slate-950/70 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleExercise(selectedDayIdx, ex.id)}
                            className="cursor-pointer text-slate-400 hover:text-emerald-400"
                          >
                            {ex.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </button>
                          <div>
                            <div className={`text-sm font-medium ${ex.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                              {ex.name}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {ex.sets} hiệp × {ex.reps} · Mức tạ: <span className="text-indigo-300">{ex.weight}</span> · Nghỉ {ex.restSec}s
                            </div>
                            {ex.note && (
                              <div className="text-[11px] text-amber-300/85 mt-1">
                                💡 {ex.note}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteExercise(selectedDayIdx, ex.id)}
                          className="text-slate-500 hover:text-rose-400 p-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Smart Add Exercise Picker (Muscle Group -> Exercise Dropdown -> Auto-fill) */}
                  <form onSubmit={handleAddExercise} className="pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Chọn nhanh bài tập từ thư viện theo nhóm cơ
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filterExByGoal}
                          onChange={(e) => {
                            setFilterExByGoal(e.target.checked);
                            setSelectedExTemplateId('');
                          }}
                          className="accent-indigo-500"
                        />
                        Lọc theo mục tiêu ({GOAL_LABELS[goalForm.goalType].label})
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">1. Đối tượng Nam / Nữ</label>
                        <select
                          value={exGenderFilter}
                          onChange={(e) => {
                            setExGenderFilter(e.target.value as 'member' | 'all' | 'female' | 'male');
                            setSelectedExTemplateId('');
                          }}
                          className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                        >
                          <option value="member">
                            Tự động ({goalForm.gender === 'female' ? '👩 Bài tốt nhất cho Nữ' : '👨 Bài tốt nhất cho Nam'})
                          </option>
                          <option value="female">👩 Chuyên cho Nữ</option>
                          <option value="male">👨 Chuyên cho Nam</option>
                          <option value="all">Tất cả Nam &amp; Nữ</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">2. Chọn nhóm cơ / chủ đề</label>
                        <select
                          value={selectedMuscleGroup}
                          onChange={(e) => {
                            setSelectedMuscleGroup(e.target.value as MuscleGroupId);
                            setSelectedExTemplateId('');
                          }}
                          className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                        >
                          {MUSCLE_GROUPS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.emoji} {g.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          3. Chọn bài tập gợi ý ({filteredExercises.length} bài)
                        </label>
                        <select
                          value={selectedExTemplateId}
                          onChange={(e) => handlePickExerciseTemplate(e.target.value)}
                          className="w-full bg-slate-950 border border-indigo-500/50 focus:border-indigo-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                        >
                          <option value="">— Xổ danh sách bài tập để chọn —</option>
                          {filteredExercises.map((ex) => {
                            const tag =
                              ex.genderFocus === 'female'
                                ? '[Nữ] '
                                : ex.genderFocus === 'male'
                                ? '[Nam] '
                                : '';
                            return (
                              <option key={ex.id} value={ex.id}>
                                {tag}
                                {ex.name} ({ex.defaultSets}×{ex.defaultReps})
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    {selectedExTemplateId && (() => {
                      const chosen = EXERCISE_LIBRARY.find((e) => e.id === selectedExTemplateId);
                      return chosen ? <ExerciseVisualPreview exercise={chosen} /> : null;
                    })()}

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      <input
                        required
                        value={newEx.name}
                        onChange={(e) => setNewEx({ ...newEx, name: e.target.value })}
                        placeholder="Tên bài tập (hoặc tự gõ)..."
                        className="col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                      <input
                        type="number"
                        value={newEx.sets}
                        onChange={(e) => setNewEx({ ...newEx, sets: Number(e.target.value) })}
                        placeholder="Hiệp"
                        className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                      <input
                        value={newEx.reps}
                        onChange={(e) => setNewEx({ ...newEx, reps: e.target.value })}
                        placeholder="Reps (10-12)"
                        className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                      <input
                        value={newEx.weight}
                        onChange={(e) => setNewEx({ ...newEx, weight: e.target.value })}
                        placeholder="Mức tạ"
                        className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl px-3 py-2 cursor-pointer"
                      >
                        + Thêm bài
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <p className="text-sm text-slate-400">Chưa có buổi tập nào.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: NUTRITION & TDEE/MACRO */}
      {subTab === 'nutrition' && (
        <div className="space-y-6">
          {/* Auto TDEE & Macro Banner */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base font-semibold text-white">Nhu cầu năng lượng &amp; Dinh dưỡng cá nhân hóa</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tính theo công thức Mifflin-St Jeor dựa trên cân nặng mới nhất ({latest?.weightKg ?? '—'} kg), chiều cao ({member.heightCm} cm) &amp; mục tiêu <span className="text-indigo-300">{GOAL_LABELS[goalForm.goalType].label}</span>
                </p>
              </div>
              <button
                onClick={handleRecalcNutrition}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer shrink-0 self-start"
              >
                <Calculator className="w-4 h-4" />
                Tính lại TDEE &amp; Macro tự động
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-400">BMR / TDEE</div>
                <div className="text-lg font-bold text-slate-200 mt-1">
                  {member.nutritionPlan.bmr} / {member.nutritionPlan.tdee}
                </div>
                <div className="text-[11px] text-slate-500">kcal nền</div>
              </div>
              <div className="bg-indigo-500/15 border border-indigo-500/30 rounded-xl p-3.5">
                <div className="text-[11px] text-indigo-300">Calo mục tiêu</div>
                <div className="text-xl font-bold text-white mt-1">{member.nutritionPlan.targetCalories}</div>
                <div className="text-[11px] text-indigo-300">kcal / ngày</div>
              </div>
              <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-3.5">
                <div className="text-[11px] text-rose-300">Đạm (Protein)</div>
                <div className="text-xl font-bold text-white mt-1">{member.nutritionPlan.proteinG}g</div>
                <div className="text-[11px] text-slate-400">{member.nutritionPlan.proteinG * 4} kcal</div>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3.5">
                <div className="text-[11px] text-amber-300">Tinh bột (Carb)</div>
                <div className="text-xl font-bold text-white mt-1">{member.nutritionPlan.carbsG}g</div>
                <div className="text-[11px] text-slate-400">{member.nutritionPlan.carbsG * 4} kcal</div>
              </div>
              <div className="bg-sky-500/10 border border-sky-500/25 rounded-xl p-3.5">
                <div className="text-[11px] text-sky-300">Chất béo (Fat)</div>
                <div className="text-xl font-bold text-white mt-1">{member.nutritionPlan.fatG}g</div>
                <div className="text-[11px] text-slate-400">{member.nutritionPlan.fatG * 9} kcal</div>
              </div>
              <div className="bg-cyan-500/10 border border-cyan-500/25 rounded-xl p-3.5">
                <div className="text-[11px] text-cyan-300">Nước uống</div>
                <div className="text-xl font-bold text-white mt-1">{member.nutritionPlan.waterLiters} L</div>
                <div className="text-[11px] text-slate-400">mỗi ngày</div>
              </div>
            </div>

            {member.nutritionPlan.notes && (
              <p className="mt-4 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
                <span className="text-indigo-400 font-medium">Ghi chú dinh dưỡng: </span>
                {member.nutritionPlan.notes}
              </p>
            )}
          </div>

          {/* Meal Plan List + Add Meal */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-white">Thực đơn gợi ý trong ngày</h3>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-400">
                  Tổng thực đơn: <strong className="text-white">{totalMealCal} kcal</strong> · Đạm <strong className="text-rose-300">{totalMealP}g</strong>
                </span>
                <button
                  onClick={handleApplyMealDayTemplate}
                  className="bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Gợi ý thực đơn cả ngày ({GOAL_LABELS[goalForm.goalType].label})
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {member.nutritionPlan.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                        {meal.slot}
                      </span>
                      <span className="text-xs text-slate-400">{meal.time}</span>
                    </div>
                    <p className="text-sm text-white mt-1.5">{meal.foods}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {meal.calories} kcal · P: {meal.proteinG}g · C: {meal.carbsG}g · F: {meal.fatG}g
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteMeal(meal.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 self-end sm:self-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {member.nutritionPlan.meals.length === 0 && (
                <p className="text-xs text-slate-500 py-4 text-center">Chưa có bữa ăn nào. Thêm bữa ăn bên dưới.</p>
              )}
            </div>

            {/* Smart Add Meal Picker (Category -> Dish Dropdown -> Auto-fill Kcal & Macros) */}
            <form onSubmit={handleAddMeal} className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Chọn nhanh món ăn Việt Nam chuẩn Calo / Macro
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterMealByGoal}
                    onChange={(e) => {
                      setFilterMealByGoal(e.target.checked);
                      setSelectedMealTemplateId('');
                    }}
                    className="accent-emerald-500"
                  />
                  Lọc theo mục tiêu ({GOAL_LABELS[goalForm.goalType].label})
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">1. Chọn chủ đề bữa ăn</label>
                  <select
                    value={selectedMealCat}
                    onChange={(e) => {
                      setSelectedMealCat(e.target.value as MealCategoryId);
                      setSelectedMealTemplateId('');
                    }}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    {MEAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.emoji} {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    2. Chọn món ăn gợi ý ({filteredMeals.length} món)
                  </label>
                  <select
                    value={selectedMealTemplateId}
                    onChange={(e) => handlePickMealTemplate(e.target.value)}
                    className="w-full bg-slate-950 border border-emerald-500/50 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="">— Xổ danh sách món ăn để chọn —</option>
                    {filteredMeals.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.foods} ({m.calories} kcal · P:{m.proteinG}g C:{m.carbsG}g F:{m.fatG}g)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-8 gap-2">
                <input
                  value={newMeal.slot}
                  onChange={(e) => setNewMeal({ ...newMeal, slot: e.target.value })}
                  placeholder="Bữa"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={newMeal.time}
                  onChange={(e) => setNewMeal({ ...newMeal, time: e.target.value })}
                  placeholder="Giờ"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  required
                  value={newMeal.foods}
                  onChange={(e) => setNewMeal({ ...newMeal, foods: e.target.value })}
                  placeholder="Món ăn chi tiết..."
                  className="col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="number"
                  value={newMeal.calories}
                  onChange={(e) => setNewMeal({ ...newMeal, calories: Number(e.target.value) })}
                  placeholder="Kcal"
                  title="Calories"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="number"
                  value={newMeal.proteinG}
                  onChange={(e) => setNewMeal({ ...newMeal, proteinG: Number(e.target.value) })}
                  placeholder="Đạm (g)"
                  title="Protein (g)"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="number"
                  value={newMeal.carbsG}
                  onChange={(e) => setNewMeal({ ...newMeal, carbsG: Number(e.target.value) })}
                  placeholder="Carb (g)"
                  title="Carbs (g)"
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl px-3 py-2 cursor-pointer"
                >
                  + Thêm bữa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUBTAB 4: ATTENDANCE HISTORY & RENEWAL */}
      {subTab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 h-fit">
            <h3 className="text-base font-semibold text-white">Thông tin gói tập</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Gói hiện tại:</span>
                <span className="text-white font-medium">{member.membershipPlan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ngày hết hạn:</span>
                <span className={expDays <= 7 ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-medium'}>
                  {member.expiryDate} ({expDays < 0 ? `Quá hạn ${Math.abs(expDays)} ngày` : `Còn ${expDays} ngày`})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Số buổi tháng này:</span>
                <span className="text-white font-medium">{member.totalSessionsThisMonth} buổi</span>
              </div>
            </div>

            {isAdmin && (
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <CalendarPlus className="w-3.5 h-3.5 text-indigo-400" />
                  Gia hạn nhanh tại quầy (Quyền Admin)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 3, 6].map((m) => (
                    <button
                      key={m}
                      onClick={() => handleExtendMembership(m)}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-xs font-medium text-white transition cursor-pointer"
                    >
                      +{m} tháng
                    </button>
                  ))}
                </div>
                {onDeleteMember && (
                  <button
                    onClick={async () => {
                      if (window.confirm(`Xóa học viên ${member.name} (#${member.deviceUserId}) khỏi hệ thống?`)) {
                        await onDeleteMember(member.id, member.name);
                        onBack();
                      }
                    }}
                    className="w-full mt-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-medium transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa học viên khỏi hệ thống
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-base font-semibold text-white mb-4">Lịch sử quẹt vân tay ra/vào</h3>
            {memberLogs.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có lượt quẹt vân tay nào được ghi nhận gần đây.</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {memberLogs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <span
                        className={`font-medium ${
                          log.status === 'expired_blocked'
                            ? 'text-rose-400'
                            : log.action === 'check_in'
                            ? 'text-emerald-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {log.action === 'check_in' ? 'Vào phòng tập' : 'Ra về'}
                      </span>
                      <p className="text-xs text-slate-400">{log.note}</p>
                    </div>
                    <span className="text-xs text-slate-400">{formatDateTimeVi(log.timestamp)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Confirm Merge vs Replace Workout Template Modal */}
      {showTemplateConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Áp dụng giáo án mẫu như thế nào?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Học viên hiện đang có <strong className="text-white">{member.workoutPlan.length} buổi tập</strong>. Bạn muốn{' '}
              <strong className="text-emerald-300">thêm nối tiếp</strong> giáo án mẫu (giữ nguyên các buổi đã tạo) hay{' '}
              <strong className="text-rose-300">thay thế toàn bộ</strong> lịch hiện tại?
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => applyWorkoutTemplate('append')}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                ➕ Thêm nối tiếp vào lịch hiện có (Giữ các buổi đã tạo)
              </button>
              <button
                onClick={() => applyWorkoutTemplate('replace')}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                🔄 Thay thế toàn bộ lịch hiện tại bằng giáo án mẫu
              </button>
              <button
                onClick={() => setShowTemplateConfirm(false)}
                className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
