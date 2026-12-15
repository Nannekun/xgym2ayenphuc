export type GoalType =
  | 'fitness_toning'
  | 'bodybuilding'
  | 'powerlifting'
  | 'powerbuilding'
  | 'bikini_glute'
  | 'functional_conditioning'
  | 'fat_loss_rehab';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type RoleMode = 'admin' | 'pt' | 'member';

export interface BodyMetric {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct: number;
  muscleMassKg: number;
  waistCm: number; // Vòng 2 - Eo (vùng nhỏ nhất)
  lowerBellyCm?: number; // Vòng 2 - Bụng dưới (ngang/dưới rốn)
  chestCm?: number; // Vòng 1 (Ngực)
  hipCm?: number; // Vòng 3 (Mông)
  shoulderCm?: number; // Vòng vai
  armLeftCm?: number; // Bắp tay trái
  armRightCm?: number; // Bắp tay phải
  thighLeftCm?: number; // Đùi trái
  thighRightCm?: number; // Đùi phải
  calfLeftCm?: number; // Bắp chân trái
  calfRightCm?: number; // Bắp chân phải
  // Legacy fallback fields
  armCm?: number;
  thighCm?: number;
  calfCm?: number;
  note?: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight: string;
  restSec: number;
  completed?: boolean;
  note?: string;
}

export interface WorkoutDay {
  day: string; // 'Thứ 2', 'Thứ 3', ...
  focus: string; // 'Ngực + Tay sau', 'Nghỉ / Cardio nhẹ'
  isRestDay?: boolean;
  exercises: ExerciseItem[];
}

export interface MealItem {
  id: string;
  slot: string; // 'Sáng', 'Trưa', 'Trước tập', 'Tối', 'Phụ'
  time: string;
  foods: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  completed?: boolean;
}

export interface NutritionPlan {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterLiters: number;
  notes: string;
  meals: MealItem[];
}

export interface StaffAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'pt';
  phone?: string;
  active: boolean;
}

export interface TrialLead {
  id: string;
  name: string;
  phone: string;
  goalType: GoalType;
  preferredTime: string;
  note?: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'converted';
}

export interface AuthSession {
  role: RoleMode;
  id: string;
  name: string;
  username: string;
}

export interface Member {
  id: string;
  deviceUserId: string; // Mã ID trên máy chấm vân tay (vd: 101, 102...)
  password?: string; // Mật khẩu đăng nhập học viên (mặc định 123456)
  name: string;
  phone: string;
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  membershipPlan: string; // 'Gói 6 tháng', 'Gói 1 năm + PT', ...
  expiryDate: string; // YYYY-MM-DD
  ptName: string;
  goalType: GoalType;
  goalSummary: string;
  targetWeightKg: number;
  targetBodyFatPct: number;
  injuries: string;
  isInsideGym: boolean;
  lastCheckIn: string | null; // ISO timestamp
  lastCheckOut: string | null; // ISO timestamp
  totalSessionsThisMonth: number;
  metrics: BodyMetric[];
  workoutPlan: WorkoutDay[];
  nutritionPlan: NutritionPlan;
}

export interface AttendanceLog {
  id: string;
  memberId: string;
  memberName: string;
  deviceUserId: string;
  action: 'check_in' | 'check_out';
  timestamp: string;
  source: 'fingerprint' | 'manual' | 'csv_import';
  status: 'ok' | 'warning_expiring' | 'expired_blocked';
  note?: string;
}

export interface GymSettings {
  gymName: string;
  maxCapacity: number;
  warningThresholdPct: number;
  deviceBrand: string;
  deviceIp: string;
  devicePort: number;
  autoCheckoutHours: number;
  inactiveAlertDays: number;
}

export interface HourlyOccupancy {
  hour: string;
  count: number;
}

export interface MemberActivityEvent {
  id: string;
  memberId: string;
  memberName: string;
  deviceUserId: string;
  ptName: string;
  type: 'exercise_done' | 'meal_done';
  title: string;
  detail: string;
  timestamp: string;
  readByPt?: boolean;
}

export interface AppState {
  settings: GymSettings;
  members: Member[];
  attendanceLogs: AttendanceLog[];
  hourlyOccupancy: HourlyOccupancy[];
  staffAccounts?: StaffAccount[];
  trialLeads?: TrialLead[];
  memberActivities?: MemberActivityEvent[];
}
