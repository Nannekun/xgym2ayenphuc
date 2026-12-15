import type { ActivityLevel, GoalType, Member } from '../types';

export interface StyleMeta {
  label: string;
  color: string;
  bg: string;
  desc: string;
  trainingMethod: string;
  nutritionMethod: string;
}

export const GOAL_LABELS: Record<GoalType, StyleMeta> = {
  fitness_toning: {
    label: 'Fitness & Toning',
    color: 'text-sky-400',
    bg: 'bg-sky-500/15 border-sky-500/30 text-sky-300',
    desc: 'Dáng cân đối – Săn chắc, khỏe đẹp tự nhiên cho người đi làm & người mới',
    trainingMethod: '10–15 reps · Nghỉ 60s · Kết hợp tạ vừa + Cardio giữ tim mạch',
    nutritionMethod: 'Cân bằng / giảm nhẹ ~200 kcal · Đạm 1.8g/kg · Dễ áp dụng hàng ngày',
  },
  bodybuilding: {
    label: 'Bodybuilding',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    desc: 'Thể hình – Xây cơ thẩm mỹ tối đa độ dày & cắt nét từng nhóm cơ',
    trainingMethod: 'Hypertrophy 8–12 reps · Nghỉ 60–90s · Chia nhóm cơ Push / Pull / Legs',
    nutritionMethod: 'Dư sạch +300 kcal · Đạm cao 2.1g/kg · Chia 4–5 bữa đều đặn',
  },
  powerlifting: {
    label: 'Powerlifting',
    color: 'text-orange-400',
    bg: 'bg-orange-500/15 border-orange-500/30 text-orange-300',
    desc: 'Sức mạnh tối đa – Chinh phục kỷ lục Big 3 (Squat, Bench, Deadlift)',
    trainingMethod: '1–5 reps nặng (80–95% 1RM) · Nghỉ 150–240s · Tối ưu kỹ thuật & thần kinh',
    nutritionMethod: 'Dư nhẹ +250 kcal · Tinh bột cao nạp glycogen · Đạm 1.9g/kg',
  },
  powerbuilding: {
    label: 'Powerbuilding',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
    desc: 'Vừa khỏe nặng như Powerlifter – Vừa dày đẹp như Bodybuilder',
    trainingMethod: 'Bài chính 3–5 reps nặng + Bài phụ 10–15 reps bơm cơ thẩm mỹ',
    nutritionMethod: 'Dư +300 kcal · Carb cao quanh buổi tập · Đạm 2.0g/kg',
  },
  bikini_glute: {
    label: 'Bikini / Glute Sculpt',
    color: 'text-pink-400',
    bg: 'bg-pink-500/15 border-pink-500/30 text-pink-300',
    desc: 'Nữ: Vòng 3 căng tròn – Eo đồng hồ cát – Lưng vai mảnh mai',
    trainingMethod: 'Ưu tiên Hip Thrust, RDL, Step-up, Vacuum · 10–15 reps + Cardio 12-3-30',
    nutritionMethod: 'Eat Clean sạch quanh TDEE · Đạm 1.9g/kg · Tinh bột chậm & chất béo tốt',
  },
  functional_conditioning: {
    label: 'Functional & Conditioning',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    desc: 'Thể lực thực chiến – Sức bền chạy bộ, thể thao & Calisthenics linh hoạt',
    trainingMethod: 'Đa khớp, Kettlebell, xà đơn/kép, HIIT & Tempo Run · Nghỉ ngắn 45–60s',
    nutritionMethod: 'Tinh bột phức cao nạp sức bền · Đạm 1.7g/kg · Bù nước & điện giải',
  },
  fat_loss_rehab: {
    label: 'Fat Loss & Rehab',
    color: 'text-rose-400',
    bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
    desc: 'Giảm mỡ chuyên sâu, sau sinh & Phục hồi chấn thương khớp/cột sống',
    trainingMethod: 'An toàn khớp, ổn định cơ lõi Core + Cardio Zone 2 / Đi bộ dốc',
    nutritionMethod: 'Thâm hụt ~450 kcal khoa học · Đạm cao 2.0g/kg giữ cơ · Giàu Omega-3',
  },
};

export function normalizeGoalType(raw: string | undefined, gender: 'male' | 'female' = 'male'): GoalType {
  if (raw && raw in GOAL_LABELS) return raw as GoalType;
  switch (raw) {
    case 'fat_loss':
    case 'rehab':
      return 'fat_loss_rehab';
    case 'muscle_gain':
      return gender === 'female' ? 'bikini_glute' : 'bodybuilding';
    case 'endurance':
      return 'functional_conditioning';
    case 'maintenance':
    default:
      return 'fitness_toning';
  }
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { label: string; factor: number }> = {
  sedentary: { label: 'Ít vận động (văn phòng)', factor: 1.2 },
  light: { label: 'Nhẹ (tập 1-3 buổi/tuần)', factor: 1.375 },
  moderate: { label: 'Vừa (tập 3-5 buổi/tuần)', factor: 1.55 },
  active: { label: 'Năng động (tập 6-7 buổi/tuần)', factor: 1.725 },
  very_active: { label: 'Rất cao (vận động viên)', factor: 1.9 },
};

/**
 * Calculate BMR (Mifflin-St Jeor), TDEE, Target Calories, and Macros per Training Style
 */
export function calculateNutritionTargets(params: {
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
}) {
  const { gender, age, heightCm, weightKg, activityLevel, goalType } = params;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = Math.round(gender === 'male' ? base + 5 : base - 161);
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel]?.factor || 1.55));

  let targetCalories = tdee;
  let proteinPerKg = 1.8;
  let fatRatio = 0.25;

  switch (goalType) {
    case 'fitness_toning':
      targetCalories = Math.max(1300, tdee - 200);
      proteinPerKg = 1.8;
      fatRatio = 0.25;
      break;
    case 'bodybuilding':
      targetCalories = tdee + 300;
      proteinPerKg = 2.1;
      fatRatio = 0.24;
      break;
    case 'powerlifting':
      targetCalories = tdee + 250;
      proteinPerKg = 1.9;
      fatRatio = 0.25;
      break;
    case 'powerbuilding':
      targetCalories = tdee + 300;
      proteinPerKg = 2.0;
      fatRatio = 0.24;
      break;
    case 'bikini_glute':
      targetCalories = tdee + 50;
      proteinPerKg = 1.9;
      fatRatio = 0.26;
      break;
    case 'functional_conditioning':
      targetCalories = tdee + 150;
      proteinPerKg = 1.7;
      fatRatio = 0.22;
      break;
    case 'fat_loss_rehab':
      targetCalories = Math.max(1250, tdee - 450);
      proteinPerKg = 2.0;
      fatRatio = 0.27;
      break;
  }

  const proteinG = Math.round(weightKg * proteinPerKg);
  const fatG = Math.round((targetCalories * fatRatio) / 9);
  const carbsG = Math.max(60, Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4));
  const waterLiters = Math.round(weightKg * 0.038 * 10) / 10;

  return { bmr, tdee, targetCalories, proteinG, carbsG, fatG, waterLiters };
}

export function getLatestMetric(member: Member) {
  if (!member.metrics || member.metrics.length === 0) return null;
  return member.metrics[member.metrics.length - 1];
}

export function daysUntilDate(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function daysSinceIso(iso: string | null): number | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function formatTimeShort(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTimeVi(iso: string | null): string {
  if (!iso) return 'Chưa có';
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
