import type { ActivityLevel, GoalType, Member } from '../types';

export const GOAL_LABELS: Record<GoalType, { label: string; color: string; bg: string; desc: string }> = {
  fat_loss: {
    label: 'Giảm mỡ',
    color: 'text-rose-400',
    bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
    desc: 'Thâm hụt ~450 kcal/ngày, giữ đạm cao để bảo vệ cơ',
  },
  muscle_gain: {
    label: 'Tăng cơ',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    desc: 'Dư nhẹ ~300 kcal/ngày, ưu tiên tinh bột quanh buổi tập',
  },
  maintenance: {
    label: 'Giữ dáng & Khỏe',
    color: 'text-sky-400',
    bg: 'bg-sky-500/15 border-sky-500/30 text-sky-300',
    desc: 'Cân bằng calo quanh mức TDEE, duy trì thể lực',
  },
  endurance: {
    label: 'Tăng sức bền',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    desc: 'Tỷ lệ tinh bột cao hỗ trợ chạy bộ/cardio cường độ dài',
  },
  rehab: {
    label: 'Phục hồi & Trị liệu',
    color: 'text-violet-400',
    bg: 'bg-violet-500/15 border-violet-500/30 text-violet-300',
    desc: 'Ổn định khớp, chống viêm, dinh dưỡng giàu đạm và Omega-3',
  },
};

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { label: string; factor: number }> = {
  sedentary: { label: 'Ít vận động (văn phòng)', factor: 1.2 },
  light: { label: 'Nhẹ (tập 1-3 buổi/tuần)', factor: 1.375 },
  moderate: { label: 'Vừa (tập 3-5 buổi/tuần)', factor: 1.55 },
  active: { label: 'Năng động (tập 6-7 buổi/tuần)', factor: 1.725 },
  very_active: { label: 'Rất cao (vận động viên)', factor: 1.9 },
};

/**
 * Calculate BMR (Mifflin-St Jeor), TDEE, Target Calories, and Macros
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

  if (goalType === 'fat_loss') {
    targetCalories = Math.max(1200, tdee - 450);
    proteinPerKg = 2.1;
    fatRatio = 0.25;
  } else if (goalType === 'muscle_gain') {
    targetCalories = tdee + 300;
    proteinPerKg = 2.0;
    fatRatio = 0.25;
  } else if (goalType === 'endurance') {
    targetCalories = tdee + 100;
    proteinPerKg = 1.6;
    fatRatio = 0.22;
  } else if (goalType === 'rehab') {
    targetCalories = Math.max(1300, tdee - 200);
    proteinPerKg = 1.9;
    fatRatio = 0.28;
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
