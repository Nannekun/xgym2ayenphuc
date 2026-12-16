import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ClipboardList,
  Dumbbell,
  RefreshCw,
  Search,
  Flame,
  Droplets,
  Scale,
  Info,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { ActivityLevel } from '../types';
import { ACTIVITY_MULTIPLIERS, evaluateBmiByGender } from '../utils/nutrition';
import {
  BODY_GOAL_LIST,
  calculateCalorieInOut,
  generateDailyMenuForCalories,
  getBodyTypeWorkoutPlan,
  type BodyGoalKey,
} from '../data/bodyTypePlans';
import {
  EXERCISE_LIBRARY,
  MUSCLE_GROUPS,
  findExerciseByName,
  type MuscleGroupId,
} from '../data/exerciseLibrary';
import { ExerciseVisualPreview } from './ExerciseVisualPreview';

interface Props {
  onBackHome: () => void;
}

export const LibraryPortalPage: React.FC<Props> = ({ onBackHome }) => {
  const [tab, setTab] = useState<'calories' | 'plans' | 'exercises'>('calories');

  // === TAB 1: CALORIE IN/OUT & DYNAMIC MENU CALCULATOR ===
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState(26);
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(72);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [bodyGoal, setBodyGoal] = useState<BodyGoalKey>('fat_loss');
  const [menuVariant, setMenuVariant] = useState(0);
  const [mealOverrides, setMealOverrides] = useState<
    Partial<Record<'breakfast' | 'lunch' | 'snack' | 'dinner', number>>
  >({});

  const calc = useMemo(
    () => calculateCalorieInOut({ gender, age, heightCm, weightKg, activityLevel, bodyGoal }),
    [gender, age, heightCm, weightKg, activityLevel, bodyGoal]
  );

  const bmiEval = useMemo(
    () => evaluateBmiByGender({ weightKg, heightCm, gender }),
    [weightKg, heightCm, gender]
  );

  const dailyMenu = useMemo(
    () => generateDailyMenuForCalories(calc.caloIn, bodyGoal, menuVariant, mealOverrides),
    [calc.caloIn, bodyGoal, menuVariant, mealOverrides]
  );

  const menuTotals = useMemo(
    () =>
      dailyMenu.reduce(
        (acc, m) => ({
          kcal: acc.kcal + m.calories,
          p: acc.p + m.proteinG,
          c: acc.c + m.carbsG,
          f: acc.f + m.fatG,
        }),
        { kcal: 0, p: 0, c: 0, f: 0 }
      ),
    [dailyMenu]
  );

  // === TAB 2: BODY TYPE WORKOUT PLANS ===
  const [planGender, setPlanGender] = useState<'male' | 'female'>('male');
  const [planGoal, setPlanGoal] = useState<BodyGoalKey>('fat_loss');
  const [expandedPlanExId, setExpandedPlanExId] = useState<string | null>(null);
  const planDays = useMemo(() => getBodyTypeWorkoutPlan(planGoal, planGender), [planGoal, planGender]);
  const planMeta = BODY_GOAL_LIST.find((b) => b.key === planGoal) || BODY_GOAL_LIST[0];

  // === TAB 3: 88 EXERCISE LIBRARY ===
  const [exSearch, setExSearch] = useState('');
  const [exGroup, setExGroup] = useState<MuscleGroupId | 'all'>('all');
  const [exGender, setExGender] = useState<'all' | 'male' | 'female'>('all');
  const [selectedExId, setSelectedExId] = useState<string>(EXERCISE_LIBRARY[0].id);

  const filteredExList = useMemo(() => {
    const q = exSearch.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((ex) => {
      if (exGroup !== 'all' && ex.muscleGroup !== exGroup) return false;
      if (exGender !== 'all' && ex.genderFocus !== 'both' && ex.genderFocus !== exGender) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.primaryMuscle.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exSearch, exGroup, exGender]);

  const activeEx =
    EXERCISE_LIBRARY.find((e) => e.id === selectedExId) || filteredExList[0] || EXERCISE_LIBRARY[0];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Minimalist Black & Red Library Header */}
      <header className="sticky top-0 z-30 bg-[#09090b]/95 backdrop-blur-md border-b border-red-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden ring-1 ring-red-600/60 shrink-0 bg-[#5c0b0e]">
              <img src="./xgym-logo.jpg" alt="XGYM FITNESS" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-extrabold tracking-wide text-white text-sm sm:text-base flex items-center gap-2">
                XGYM LIBRARY
                <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-red-600/20 text-red-300 border border-red-600/40 font-semibold">
                  27A YÊN PHÚC · TP. VINH
                </span>
              </div>
              <div className="text-[11px] text-zinc-400">
                Thư viện Bài tập · Giáo án Thể trạng · Tính Calo In/Out &amp; Thực đơn
              </div>
            </div>
          </div>

          <button
            onClick={onBackHome}
            className="text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-red-400" />
            <span>Trang chính XGYM</span>
          </button>
        </div>

        {/* Clean 3-Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'calories', label: 'Tính Calo In/Out & Chia Thực Đơn', icon: Calculator },
            { id: 'plans', label: 'Giáo Án Theo Thể Trạng (Gầy / Béo / Giảm mỡ)', icon: ClipboardList },
            { id: 'exercises', label: `Thư Viện ${EXERCISE_LIBRARY.length} Bài Tập`, icon: Dumbbell },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-red-600 text-white border-red-500'
                    : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ================= TAB 1: CALORIE IN/OUT & DYNAMIC MENU ================= */}
        {tab === 'calories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Input Calculator */}
            <div className="lg:col-span-5 bg-[#121215] border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-red-600/15 text-red-400">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Nhập thông số cơ thể</h2>
                  <p className="text-xs text-zinc-400">Tự động tính Calo Out, Calo In &amp; chia thực đơn cả ngày</p>
                </div>
              </div>

              {/* Gender toggle */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'male', label: '👨 Nam' },
                  { id: 'female', label: '👩 Nữ' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGender(g.id as 'male' | 'female')}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      gender === g.id
                        ? 'bg-red-600 text-white border-red-500'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Tuổi</label>
                  <input
                    type="number"
                    min={14}
                    max={80}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value) || 20)}
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Chiều cao (cm)</label>
                  <input
                    type="number"
                    min={130}
                    max={220}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value) || 165)}
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Cân nặng (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={35}
                    max={180}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 60)}
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Mức độ tập luyện hàng tuần</label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                >
                  {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Thể trạng &amp; Mục tiêu hiện tại</label>
                <div className="space-y-1.5">
                  {BODY_GOAL_LIST.map((g) => (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => {
                        setBodyGoal(g.key);
                        setMealOverrides({});
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                        bodyGoal === g.key
                          ? 'bg-red-950/40 border-red-500 text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{g.label}</span>
                        <span className="text-[11px] font-mono text-red-300">
                          {g.calorieDelta > 0 ? `+${g.calorieDelta}` : g.calorieDelta} kcal
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick BMI Summary Box */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-red-400" />
                    BMI tự động ({gender === 'female' ? 'Nữ' : 'Nam'})
                  </div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {bmiEval.bmi} · <span className={`text-xs ${bmiEval.color}`}>{bmiEval.label}</span>
                  </div>
                </div>
                <div className="text-right text-[11px] text-zinc-400">
                  Cân chuẩn:<br />
                  <strong className="text-emerald-400">
                    {bmiEval.idealWeightMin}–{bmiEval.idealWeightMax} kg
                  </strong>
                </div>
              </div>
            </div>

            {/* Right Results: Calo In/Out + Rich Auto-Split Full Day Menu */}
            <div className="lg:col-span-7 space-y-5">
              {/* Calo In vs Calo Out KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Calo Out (Tiêu thụ / TDEE)</div>
                  <div className="text-2xl font-extrabold text-white mt-1">{calc.caloOut} kcal</div>
                  <div className="text-[11px] text-zinc-500 mt-1">BMR nền: {calc.bmr} kcal</div>
                </div>

                <div className="bg-red-950/35 border border-red-600/50 rounded-2xl p-4">
                  <div className="text-xs text-red-200 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-red-400" />
                    Calo In (Mục tiêu nạp)
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1">{calc.caloIn} kcal</div>
                  <div className="text-[11px] text-red-300 mt-1">
                    Chênh lệch: {calc.delta > 0 ? `+${calc.delta}` : calc.delta} kcal/ngày
                  </div>
                </div>

                <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Dự kiến tiến độ</div>
                  <div className="text-xl font-extrabold text-emerald-400 mt-1">{calc.weeklyChangeKg}</div>
                  <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-sky-400" />
                    Uống đủ {calc.waterLiters} Lít nước/ngày
                  </div>
                </div>
              </div>

              {/* Macro Breakdown Bar */}
              <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-4 grid grid-cols-3 gap-3 text-center">
                <div className="bg-zinc-950 rounded-xl p-3 border border-zinc-800">
                  <div className="text-[11px] text-rose-300">Đạm (Protein)</div>
                  <div className="text-xl font-bold text-white mt-0.5">{calc.proteinG}g</div>
                  <div className="text-[10px] text-zinc-500">{calc.proteinG * 4} kcal</div>
                </div>
                <div className="bg-zinc-950 rounded-xl p-3 border border-zinc-800">
                  <div className="text-[11px] text-amber-300">Tinh bột (Carb)</div>
                  <div className="text-xl font-bold text-white mt-0.5">{calc.carbsG}g</div>
                  <div className="text-[10px] text-zinc-500">{calc.carbsG * 4} kcal</div>
                </div>
                <div className="bg-zinc-950 rounded-xl p-3 border border-zinc-800">
                  <div className="text-[11px] text-sky-300">Chất béo (Fat)</div>
                  <div className="text-xl font-bold text-white mt-0.5">{calc.fatG}g</div>
                  <div className="text-[10px] text-zinc-500">{calc.fatG * 9} kcal</div>
                </div>
              </div>

              {/* Auto-Split Rich Full-Day Menu */}
              <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Utensils className="w-4 h-4 text-red-400" />
                      Thực đơn cả ngày tự chia theo {calc.caloIn} kcal
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Tổng thực đơn hiện tại: <strong className="text-white">{menuTotals.kcal} kcal</strong> · P:{' '}
                      <strong className="text-rose-300">{menuTotals.p}g</strong> · C:{' '}
                      <strong className="text-amber-300">{menuTotals.c}g</strong> · F:{' '}
                      <strong className="text-sky-300">{menuTotals.f}g</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuVariant((v) => v + 1);
                      setMealOverrides({});
                    }}
                    className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer shrink-0 self-start"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Đổi bộ thực đơn khác
                  </button>
                </div>

                <div className="space-y-2.5">
                  {dailyMenu.map((meal) => (
                    <div
                      key={meal.slotKey}
                      className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-300 border border-red-600/35">
                            {meal.slotLabel}
                          </span>
                          <span className="text-xs text-zinc-500">{meal.time}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-800">
                            Khẩu phần: ×{meal.portionScale}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-white">{meal.name}</div>
                        <div className="text-xs text-zinc-400">
                          <strong className="text-zinc-200">{meal.calories} kcal</strong> · Đạm {meal.proteinG}g · Carb{' '}
                          {meal.carbsG}g · Fat {meal.fatG}g
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setMealOverrides((prev) => ({
                            ...prev,
                            [meal.slotKey]: (prev[meal.slotKey] || 0) + 1,
                          }))
                        }
                        className="text-xs px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center gap-1.5 shrink-0 self-end sm:self-center cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3 text-red-400" />
                        Đổi món này
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: WORKOUT PLANS BY BODY TYPE ================= */}
        {tab === 'plans' && (
          <div className="space-y-5">
            <div className="bg-[#121215] border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">Giáo Án Tập Theo Thể Trạng</h2>
                  <p className="text-xs text-zinc-400">
                    Chọn giới tính &amp; thể trạng để xem lịch tập chuẩn 3 buổi/tuần kèm minh họa nhóm cơ
                  </p>
                </div>

                <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl p-1 text-xs self-start">
                  {[
                    { id: 'male', label: '👨 Giáo án Nam' },
                    { id: 'female', label: '👩 Giáo án Nữ' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setPlanGender(g.id as 'male' | 'female')}
                      className={`px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                        planGender === g.id ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {BODY_GOAL_LIST.map((b) => (
                  <button
                    key={b.key}
                    onClick={() => {
                      setPlanGoal(b.key);
                      setExpandedPlanExId(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      planGoal === b.key
                        ? 'bg-red-600 text-white border-red-500'
                        : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {b.shortLabel}
                  </button>
                ))}
              </div>

              <div className="bg-red-950/25 border border-red-800/35 rounded-xl p-4 text-xs text-zinc-200 space-y-1">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-red-400" />
                  {planMeta.label}
                </div>
                <p>{planMeta.summary}</p>
                <p className="text-zinc-400">{planMeta.strategy}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {planDays.map((day, dIdx) => (
                <div
                  key={dIdx}
                  className="bg-[#121215] border border-zinc-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="pb-3 border-b border-zinc-800">
                    <div className="text-xs font-bold text-red-400 uppercase tracking-wider">{day.day}</div>
                    <div className="text-sm font-bold text-white mt-0.5">{day.focus}</div>
                  </div>

                  <div className="space-y-2.5">
                    {day.exercises.map((ex) => {
                      const matched = findExerciseByName(ex.name);
                      const isExp = expandedPlanExId === ex.id;
                      return (
                        <div key={ex.id} className="space-y-2">
                          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/90 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white leading-snug">{ex.name}</div>
                              <div className="text-[11px] text-zinc-400 mt-1">
                                {ex.sets} hiệp × {ex.reps} · <span className="text-red-300">{ex.weight}</span> · Nghỉ{' '}
                                {ex.restSec}s
                              </div>
                            </div>
                            {matched && (
                              <button
                                onClick={() => setExpandedPlanExId(isExp ? null : ex.id)}
                                className={`text-[10px] px-2 py-1 rounded-lg border shrink-0 flex items-center gap-1 cursor-pointer ${
                                  isExp
                                    ? 'bg-red-600 text-white border-red-500'
                                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-red-500/50'
                                }`}
                              >
                                <Info className="w-3 h-3" />
                                Minh họa
                              </button>
                            )}
                          </div>
                          {isExp && matched && <ExerciseVisualPreview exercise={matched} />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: FULL 88-EXERCISE LIBRARY ================= */}
        {tab === 'exercises' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Filter + Scrollable List */}
            <div className="lg:col-span-5 bg-[#121215] border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={exSearch}
                  onChange={(e) => setExSearch(e.target.value)}
                  placeholder="Tìm tên bài tập, nhóm cơ, dụng cụ..."
                  className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={exGroup}
                  onChange={(e) => setExGroup(e.target.value as MuscleGroupId | 'all')}
                  className="bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="all">Tất cả 9 nhóm cơ ({EXERCISE_LIBRARY.length})</option>
                  {MUSCLE_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.emoji} {g.label}
                    </option>
                  ))}
                </select>
                <select
                  value={exGender}
                  onChange={(e) => setExGender(e.target.value as 'all' | 'male' | 'female')}
                  className="bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="all">Nam &amp; Nữ</option>
                  <option value="female">👩 Tốt nhất cho Nữ</option>
                  <option value="male">👨 Tốt nhất cho Nam</option>
                </select>
              </div>

              <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
                {filteredExList.map((ex) => {
                  const selected = activeEx.id === ex.id;
                  return (
                    <button
                      key={ex.id}
                      onClick={() => setSelectedExId(ex.id)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        selected
                          ? 'bg-red-950/40 border-red-500 text-white'
                          : 'bg-zinc-950 border-zinc-800/80 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold leading-snug">{ex.name}</span>
                        {ex.genderFocus !== 'both' && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                              ex.genderFocus === 'female'
                                ? 'bg-pink-500/15 text-pink-300'
                                : 'bg-sky-500/15 text-sky-300'
                            }`}
                          >
                            {ex.genderFocus === 'female' ? 'Nữ' : 'Nam'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-1">
                        {ex.primaryMuscle} · {ex.equipment}
                      </div>
                    </button>
                  );
                })}
                {filteredExList.length === 0 && (
                  <p className="text-xs text-zinc-500 text-center py-8">Không tìm thấy bài tập phù hợp.</p>
                )}
              </div>
            </div>

            {/* Right Detailed Visual Preview */}
            <div className="lg:col-span-7 sticky top-36 space-y-4">
              <ExerciseVisualPreview exercise={activeEx} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
