import type { ActivityLevel, WorkoutDay } from '../types';
import { ACTIVITY_MULTIPLIERS } from '../utils/nutrition';

export type BodyGoalKey =
  | 'skinny_gain'
  | 'overweight_loss'
  | 'weight_loss'
  | 'fat_loss'
  | 'clean_bulk';

export interface BodyGoalMeta {
  key: BodyGoalKey;
  label: string;
  shortLabel: string;
  calorieDelta: number; // + or - vs TDEE
  proteinPerKg: number;
  fatRatio: number;
  summary: string;
  strategy: string;
  colorCls: string;
}

export const BODY_GOAL_LIST: BodyGoalMeta[] = [
  {
    key: 'skinny_gain',
    label: 'Người gầy — Tăng cân & Xây cơ',
    shortLabel: 'Người gầy (Tăng cân)',
    calorieDelta: 400,
    proteinPerKg: 2.0,
    fatRatio: 0.26,
    summary: 'Dư +400 kcal/ngày, ưu tiên bài tập đa khớp (Compound) nặng vừa, chia 5 bữa dễ hấp thu.',
    strategy: 'Tập tạ 3–4 buổi/tuần (8–12 reps), hạn chế cardio nặng, bổ sung sinh tố yến mạch bơ đậu phộng.',
    colorCls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
  {
    key: 'overweight_loss',
    label: 'Người béo — Giảm cân an toàn khớp',
    shortLabel: 'Người béo (Giảm cân)',
    calorieDelta: -500,
    proteinPerKg: 1.9,
    fatRatio: 0.25,
    summary: 'Thâm hụt -500 kcal/ngày khoa học (giảm ~0.5kg/tuần), bảo vệ khớp gối & lưng dưới tối đa.',
    strategy: 'Ưu tiên máy tập cố định + đi bộ dốc nhẹ / đạp xe Zone 2, không nhảy mạnh gây hại khớp.',
    colorCls: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  },
  {
    key: 'weight_loss',
    label: 'Giảm cân nhanh gọn — Săn chắc',
    shortLabel: 'Giảm cân',
    calorieDelta: -450,
    proteinPerKg: 2.0,
    fatRatio: 0.24,
    summary: 'Thâm hụt -450 kcal/ngày, cắt tinh bột tinh chế & đồ ngọt, kết hợp tạ toàn thân + Cardio.',
    strategy: 'Tập Full Body 3 buổi + 25 phút Cardio đốt mỡ mỗi buổi, giữ đạm cao để không bị mệt hay rụng cơ.',
    colorCls: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
  },
  {
    key: 'fat_loss',
    label: 'Giảm mỡ — Giữ cơ (Cắt nét)',
    shortLabel: 'Giảm mỡ (Cắt nét)',
    calorieDelta: -300,
    proteinPerKg: 2.2,
    fatRatio: 0.23,
    summary: 'Thâm hụt nhẹ -300 kcal/ngày với lượng đạm rất cao (2.2g/kg) để đốt mỡ bụng mà vẫn giữ nguyên khối cơ.',
    strategy: 'Duy trì mức tạ ổn định, tăng cường đi bộ dốc 12-3-30 và ưu tiên thực phẩm Eat Clean.',
    colorCls: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  },
  {
    key: 'clean_bulk',
    label: 'Tăng cân sạch — Tăng cơ thẩm mỹ',
    shortLabel: 'Tăng cân sạch',
    calorieDelta: 250,
    proteinPerKg: 2.0,
    fatRatio: 0.25,
    summary: 'Dư nhẹ +250 kcal/ngày giúp tăng cơ nạc đều đặn mà hạn chế tích mỡ bụng tối đa.',
    strategy: 'Chia lịch Push / Pull / Legs (Nam) hoặc Glute / Upper / Full (Nữ), tăng dần mức tạ hàng tuần.',
    colorCls: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  },
];

export interface CalorieInOutResult {
  bmr: number;
  caloOut: number; // TDEE
  caloIn: number; // Target intake
  delta: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterLiters: number;
  weeklyChangeKg: string;
}

export function calculateCalorieInOut(params: {
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  bodyGoal: BodyGoalKey;
}): CalorieInOutResult {
  const { gender, age, heightCm, weightKg, activityLevel, bodyGoal } = params;
  const meta = BODY_GOAL_LIST.find((g) => g.key === bodyGoal) || BODY_GOAL_LIST[0];
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = Math.round(gender === 'male' ? base + 5 : base - 161);
  const caloOut = Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel]?.factor || 1.55));
  const minSafe = gender === 'female' ? 1200 : 1450;
  const caloIn = Math.max(minSafe, caloOut + meta.calorieDelta);
  const delta = caloIn - caloOut;

  const proteinG = Math.round(weightKg * meta.proteinPerKg);
  const fatG = Math.round((caloIn * meta.fatRatio) / 9);
  const carbsG = Math.max(60, Math.round((caloIn - proteinG * 4 - fatG * 9) / 4));
  const waterLiters = Math.round(weightKg * 0.038 * 10) / 10;

  const kgPerWeek = Math.round(((delta * 7) / 7700) * 100) / 100;
  const weeklyChangeKg =
    kgPerWeek > 0 ? `+${kgPerWeek} kg / tuần` : kgPerWeek < 0 ? `${kgPerWeek} kg / tuần` : 'Giữ nguyên cân nặng';

  return { bmr, caloOut, caloIn, delta, proteinG, carbsG, fatG, waterLiters, weeklyChangeKg };
}

// ================= RICH VIETNAMESE DISH POOL FOR DYNAMIC CALORIE-MATCHED MENUS =================
export interface RichDish {
  id: string;
  slot: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  name: string;
  baseKcal: number;
  baseP: number;
  baseC: number;
  baseF: number;
  portionUnit: string; // e.g., "1 suất chuẩn"
  tags: ('cut' | 'bulk' | 'balanced')[];
}

export const RICH_VIETNAMESE_DISHES: RichDish[] = [
  // SÁNG (10 món phong phú)
  { id: 'd-bf-1', slot: 'breakfast', name: '3 trứng luộc + bánh mì nguyên cám + cà phê đen không đường', baseKcal: 420, baseP: 28, baseC: 36, baseF: 18, portionUnit: 'suất', tags: ['cut', 'balanced'] },
  { id: 'd-bf-2', slot: 'breakfast', name: 'Yến mạch nấu sữa tươi không đường + chuối + bơ đậu phộng', baseKcal: 510, baseP: 22, baseC: 68, baseF: 16, portionUnit: 'tô', tags: ['bulk', 'balanced'] },
  { id: 'd-bf-3', slot: 'breakfast', name: 'Phở bò tái (ít bánh, nhiều thịt nạc, bỏ nước béo)', baseKcal: 480, baseP: 32, baseC: 54, baseF: 14, portionUnit: 'tô', tags: ['balanced', 'bulk'] },
  { id: 'd-bf-4', slot: 'breakfast', name: 'Khoai lang luộc + 2 trứng ốp la ít dầu + sữa hạt không đường', baseKcal: 360, baseP: 20, baseC: 42, baseF: 12, portionUnit: 'suất', tags: ['cut'] },
  { id: 'd-bf-5', slot: 'breakfast', name: 'Bún gạo lứt ức gà xé + rau sống + nước dùng thanh', baseKcal: 430, baseP: 40, baseC: 48, baseF: 7, portionUnit: 'tô', tags: ['cut', 'balanced'] },
  { id: 'd-bf-6', slot: 'breakfast', name: 'Bánh mì ốp la 3 trứng + thịt nạc nguội + sữa tươi không đường', baseKcal: 590, baseP: 34, baseC: 60, baseF: 22, portionUnit: 'suất', tags: ['bulk'] },
  { id: 'd-bf-7', slot: 'breakfast', name: 'Cháo yến mạch thịt bò bằm + hành ngò + 1 trứng chần', baseKcal: 450, baseP: 34, baseC: 46, baseF: 13, portionUnit: 'tô', tags: ['cut', 'balanced'] },
  { id: 'd-bf-8', slot: 'breakfast', name: 'Sữa chua Hy Lạp + Granola ít đường + 1 muỗng Whey + dâu/chuối', baseKcal: 440, baseP: 36, baseC: 44, baseF: 12, portionUnit: 'tô', tags: ['cut', 'balanced', 'bulk'] },

  // TRƯA (10 món phong phú)
  { id: 'd-ln-1', slot: 'lunch', name: 'Ức gà áp chảo mật ong tỏi + cơm gạo lứt + bông cải xanh luộc', baseKcal: 580, baseP: 52, baseC: 58, baseF: 12, portionUnit: 'suất', tags: ['cut', 'balanced'] },
  { id: 'd-ln-2', slot: 'lunch', name: 'Thịt bò xào nấm & ớt chuông + cơm trắng + canh rau cải', baseKcal: 740, baseP: 48, baseC: 88, baseF: 20, portionUnit: 'suất', tags: ['bulk', 'balanced'] },
  { id: 'd-ln-3', slot: 'lunch', name: 'Cá hồi nướng chanh dây + cơm gạo lứt + salad dầu ô liu', baseKcal: 670, baseP: 46, baseC: 56, baseF: 26, portionUnit: 'suất', tags: ['balanced', 'bulk'] },
  { id: 'd-ln-4', slot: 'lunch', name: 'Tôm sú hấp sả + cơm gạo lứt + bí xanh luộc & canh rong biển', baseKcal: 490, baseP: 46, baseC: 52, baseF: 8, portionUnit: 'suất', tags: ['cut'] },
  { id: 'd-ln-5', slot: 'lunch', name: 'Cơm văn phòng sạch: Cá thu sốt cà + cơm trắng + rau muống luộc', baseKcal: 640, baseP: 42, baseC: 72, baseF: 18, portionUnit: 'suất', tags: ['balanced'] },
  { id: 'd-ln-6', slot: 'lunch', name: 'Mì Ý sốt bò bằm nạc + phô mai ít béo + salad rau mầm', baseKcal: 760, baseP: 48, baseC: 94, baseF: 18, portionUnit: 'đĩa', tags: ['bulk'] },
  { id: 'd-ln-7', slot: 'lunch', name: 'Thịt nạc thăn heo áp chảo tiêu đen + khoai lang + đậu cove luộc', baseKcal: 560, baseP: 46, baseC: 54, baseF: 15, portionUnit: 'suất', tags: ['cut', 'balanced'] },
  { id: 'd-ln-8', slot: 'lunch', name: 'Cá basa phi lê nướng giấy bạc + bún gạo lứt + rau sống', baseKcal: 540, baseP: 42, baseC: 56, baseF: 14, portionUnit: 'suất', tags: ['cut', 'balanced'] },

  // BỮA PHỤ / TRƯỚC-SAU TẬP (8 món phong phú)
  { id: 'd-sn-1', slot: 'snack', name: '1 quả chuối chín + 1 muỗng Whey Protein Isolate', baseKcal: 230, baseP: 25, baseC: 28, baseF: 2, portionUnit: 'phần', tags: ['cut', 'balanced', 'bulk'] },
  { id: 'd-sn-2', slot: 'snack', name: 'Sinh tố tăng cơ: Yến mạch + chuối + Whey + bơ đậu phộng', baseKcal: 560, baseP: 36, baseC: 70, baseF: 16, portionUnit: 'ly', tags: ['bulk'] },
  { id: 'd-sn-3', slot: 'snack', name: 'Hạnh nhân / hạt điều rang mộc + 1 quả táo xanh', baseKcal: 210, baseP: 6, baseC: 22, baseF: 12, portionUnit: 'phần', tags: ['cut', 'balanced'] },
  { id: 'd-sn-4', slot: 'snack', name: 'Sữa chua Hy Lạp không đường + hạt chia + việt quất/ổi', baseKcal: 190, baseP: 16, baseC: 18, baseF: 6, portionUnit: 'hũ', tags: ['cut', 'balanced'] },
  { id: 'd-sn-5', slot: 'snack', name: 'Khoai lang nướng + 100g ức gà xé ăn liền', baseKcal: 290, baseP: 30, baseC: 34, baseF: 3, portionUnit: 'phần', tags: ['cut', 'balanced'] },
  { id: 'd-sn-6', slot: 'snack', name: 'Bánh mì bơ đậu phộng + 1 ly sữa tươi không đường', baseKcal: 360, baseP: 16, baseC: 40, baseF: 15, portionUnit: 'phần', tags: ['bulk'] },

  // TỐI (8 món phong phú)
  { id: 'd-dn-1', slot: 'dinner', name: 'Ức gà nướng nồi chiên không dầu + súp lơ luộc + 1/2 quả bơ', baseKcal: 480, baseP: 50, baseC: 22, baseF: 20, portionUnit: 'suất', tags: ['cut'] },
  { id: 'd-dn-2', slot: 'dinner', name: 'Cá hồi áp chảo + khoai lang nghiền + măng tây xào tỏi', baseKcal: 620, baseP: 44, baseC: 48, baseF: 26, portionUnit: 'suất', tags: ['balanced', 'bulk'] },
  { id: 'd-dn-3', slot: 'dinner', name: 'Thịt bò lúc lắc ít dầu + cơm trắng + canh bí đỏ thịt bằm', baseKcal: 760, baseP: 50, baseC: 90, baseF: 20, portionUnit: 'suất', tags: ['bulk'] },
  { id: 'd-dn-4', slot: 'dinner', name: 'Tôm hấp + đậu hũ non hấp xì dầu + salad rau củ sốt mè rang', baseKcal: 430, baseP: 40, baseC: 28, baseF: 15, portionUnit: 'suất', tags: ['cut'] },
  { id: 'd-dn-5', slot: 'dinner', name: 'Thịt nạc vai luộc cuốn bánh tráng rau sống + 1 quả táo', baseKcal: 550, baseP: 40, baseC: 56, baseF: 17, portionUnit: 'suất', tags: ['balanced'] },
  { id: 'd-dn-6', slot: 'dinner', name: 'Đùi gà bỏ da nướng mật ong + cơm gạo lứt + dưa leo cà chua', baseKcal: 610, baseP: 46, baseC: 62, baseF: 18, portionUnit: 'suất', tags: ['balanced', 'bulk'] },
  { id: 'd-dn-7', slot: 'dinner', name: 'Cá diêu hồng hấp gừng hành + miến gạo lứt + rau cải luộc', baseKcal: 490, baseP: 42, baseC: 50, baseF: 11, portionUnit: 'suất', tags: ['cut', 'balanced'] },
];

export interface GeneratedDayMeal {
  slotKey: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  slotLabel: string;
  time: string;
  dishId: string;
  name: string;
  portionScale: number; // e.g., 1.0x, 1.2x, 0.85x
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export function generateDailyMenuForCalories(
  targetCalories: number,
  bodyGoal: BodyGoalKey,
  variantIndex: number,
  overrides?: Partial<Record<'breakfast' | 'lunch' | 'snack' | 'dinner', number>>
): GeneratedDayMeal[] {
  const modeTag: 'cut' | 'bulk' | 'balanced' =
    bodyGoal === 'skinny_gain' || bodyGoal === 'clean_bulk'
      ? 'bulk'
      : bodyGoal === 'overweight_loss' || bodyGoal === 'weight_loss' || bodyGoal === 'fat_loss'
      ? 'cut'
      : 'balanced';

  const slotConfigs: {
    key: 'breakfast' | 'lunch' | 'snack' | 'dinner';
    label: string;
    time: string;
    ratio: number;
  }[] = [
    { key: 'breakfast', label: 'Bữa Sáng', time: '07:30', ratio: 0.25 },
    { key: 'lunch', label: 'Bữa Trưa', time: '12:00', ratio: 0.34 },
    { key: 'snack', label: 'Trước / Sau tập', time: '16:30', ratio: 0.14 },
    { key: 'dinner', label: 'Bữa Tối', time: '19:30', ratio: 0.27 },
  ];

  return slotConfigs.map((cfg, slotIdx) => {
    const allForSlot = RICH_VIETNAMESE_DISHES.filter((d) => d.slot === cfg.key);
    const tagged = allForSlot.filter((d) => d.tags.includes(modeTag));
    const pool = tagged.length > 0 ? tagged : allForSlot;
    const pickIdx = (variantIndex + slotIdx + (overrides?.[cfg.key] || 0)) % pool.length;
    const dish = pool[pickIdx];

    const slotTargetKcal = targetCalories * cfg.ratio;
    const rawScale = slotTargetKcal / dish.baseKcal;
    const portionScale = Math.round(Math.max(0.7, Math.min(1.6, rawScale)) * 10) / 10;

    return {
      slotKey: cfg.key,
      slotLabel: cfg.label,
      time: cfg.time,
      dishId: dish.id,
      name: dish.name,
      portionScale,
      calories: Math.round(dish.baseKcal * portionScale),
      proteinG: Math.round(dish.baseP * portionScale),
      carbsG: Math.round(dish.baseC * portionScale),
      fatG: Math.round(dish.baseF * portionScale),
    };
  });
}

export function getBodyTypeWorkoutPlan(bodyGoal: BodyGoalKey, gender: 'male' | 'female'): WorkoutDay[] {
  const isFemale = gender === 'female';

  if (bodyGoal === 'skinny_gain' || bodyGoal === 'clean_bulk') {
    if (isFemale) {
      return [
        {
          day: 'Buổi 1 (Thứ 2)',
          focus: 'Mông – Đùi sau (Xây đường cong vòng 3)',
          exercises: [
            { id: 'bt-1', name: 'Barbell Hip Thrust (Đẩy hông tạ đòn — Vua tập mông)', sets: 4, reps: '10-12', weight: '35-50kg', restSec: 90 },
            { id: 'bt-2', name: 'Romanian Deadlift - RDL (Kéo tạ đùi sau & mông dưới)', sets: 4, reps: '10-12', weight: '25-35kg', restSec: 75 },
            { id: 'bt-3', name: 'High Box Step-Up (Bước bục cao cô lập mông trên)', sets: 3, reps: '10/chân', weight: '6kg/tay', restSec: 60 },
            { id: 'bt-4', name: 'Hip Abduction Machine (Mở đùi ngả trước lấp hõm hông)', sets: 4, reps: '15', weight: '35kg', restSec: 45 },
          ],
        },
        {
          day: 'Buổi 2 (Thứ 4)',
          focus: 'Lưng thon – Vai vuông – Tay sau săn chắc',
          exercises: [
            { id: 'bt-5', name: 'Lat Pulldown (Kéo xô rộng tay giúp lưng chữ Y thon gọn)', sets: 4, reps: '10-12', weight: '25kg', restSec: 60 },
            { id: 'bt-6', name: 'Seated Cable Row (Ngồi kéo cáp giảm mỡ lưng & chống gù)', sets: 3, reps: '12', weight: '25kg', restSec: 60 },
            { id: 'bt-7', name: 'Seated Dumbbell Shoulder Press (Đẩy vai ngồi tạ đơn)', sets: 3, reps: '12', weight: '5kg/tay', restSec: 60 },
            { id: 'bt-8', name: 'Tricep Rope Pushdown (Kéo dây thừng săn chắc bắp tay sau)', sets: 3, reps: '15', weight: '10kg', restSec: 45 },
          ],
        },
        {
          day: 'Buổi 3 (Thứ 6)',
          focus: 'Mông trên – Đùi trong – Eo đồng hồ cát',
          exercises: [
            { id: 'bt-9', name: 'Kas Glute Bridge (Đẩy hông biên độ trên cô lập mông)', sets: 4, reps: '12', weight: '40kg', restSec: 75 },
            { id: 'bt-10', name: 'Sumo Dumbbell Squat (Squat chân rộng săn đùi trong & mông)', sets: 4, reps: '12-15', weight: '14kg', restSec: 60 },
            { id: 'bt-11', name: 'Cable Glute Kickback (Đá mông dây cáp)', sets: 3, reps: '15/chân', weight: '10kg', restSec: 45 },
            { id: 'bt-12', name: 'Stomach Vacuum (Hóp bụng sâu thu nhỏ vòng eo tự nhiên)', sets: 4, reps: '25 giây', weight: 'Bodyweight', restSec: 30 },
          ],
        },
      ];
    }
    return [
      {
        day: 'Buổi 1 (Thứ 2)',
        focus: 'Push — Ngực dày, Vai 3D & Tay sau',
        exercises: [
          { id: 'btm-1', name: 'Barbell Bench Press (Đẩy ngực ngang thanh đòn — Big 3)', sets: 4, reps: '8-10', weight: '50-65kg', restSec: 120 },
          { id: 'btm-2', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn — Top 1 thẩm mỹ)', sets: 4, reps: '10-12', weight: '18-24kg/tay', restSec: 90 },
          { id: 'btm-3', name: 'Behind-the-Back Cable Lateral Raise (Dang vai cáp sau lưng — Top 1 vai 3D)', sets: 4, reps: '15/bên', weight: '7.5kg', restSec: 45 },
          { id: 'btm-4', name: 'Overhead Cable Tricep Extension (Duỗi cáp tay sau qua đầu — Top 1 tay sau)', sets: 3, reps: '12', weight: '20kg', restSec: 60 },
        ],
      },
      {
        day: 'Buổi 2 (Thứ 4)',
        focus: 'Pull — Lưng Xô chữ V & Tay trước',
        exercises: [
          { id: 'btm-5', name: 'Weighted Pull-up / Pull-up (Xà đơn xây lưng chữ V rộng)', sets: 4, reps: '8-10', weight: 'Bodyweight', restSec: 90 },
          { id: 'btm-6', name: 'Chest-Supported T-Bar Row (Chèo lưng tựa ngực dày lưng giữa)', sets: 4, reps: '10', weight: '45kg', restSec: 90 },
          { id: 'btm-7', name: 'Incline Dumbbell Curl (Cuốn tay trước ghế dốc — Kéo giãn tối đa)', sets: 3, reps: '10-12', weight: '10-12kg/tay', restSec: 60 },
          { id: 'btm-8', name: 'Hammer Curl (Cuốn tay trước kiểu búa dày cánh tay & cẳng tay)', sets: 3, reps: '12', weight: '12kg/tay', restSec: 60 },
        ],
      },
      {
        day: 'Buổi 3 (Thứ 6)',
        focus: 'Legs — Đùi khỏe & Bụng 6 múi',
        exercises: [
          { id: 'btm-9', name: 'Barbell Back Squat (Gánh tạ thanh đòn — Vua sức mạnh thân dưới)', sets: 4, reps: '8-10', weight: '60-80kg', restSec: 120 },
          { id: 'btm-10', name: 'Seated Leg Curl (Móc đùi sau ngồi — Top khoa học cho đùi sau)', sets: 4, reps: '12', weight: '35kg', restSec: 60 },
          { id: 'btm-11', name: 'Standing / Seated Calf Raise (Nhón bắp chân)', sets: 4, reps: '15-20', weight: '40kg', restSec: 45 },
          { id: 'btm-12', name: 'Cable Crunch (Gập bụng dây cáp cắt múi bụng dày)', sets: 4, reps: '15', weight: '30kg', restSec: 45 },
        ],
      },
    ];
  }

  if (bodyGoal === 'overweight_loss') {
    return [
      {
        day: 'Buổi 1 (Thứ 2)',
        focus: 'Thân trên máy cố định + Đi bộ dốc an toàn gối',
        exercises: [
          { id: 'ov-1', name: 'Chest Press Machine (Đẩy ngực máy ngồi an toàn)', sets: 3, reps: '12-15', weight: isFemale ? '15-25kg' : '30-45kg', restSec: 60 },
          { id: 'ov-2', name: 'Seated Cable Row (Ngồi kéo cáp giảm mỡ lưng & chống gù)', sets: 3, reps: '12-15', weight: isFemale ? '15-25kg' : '30-45kg', restSec: 60 },
          { id: 'ov-3', name: 'Machine Shoulder Press (Đẩy vai trên máy cố định)', sets: 3, reps: '12', weight: isFemale ? '12kg' : '25kg', restSec: 60 },
          { id: 'ov-4', name: '12-3-30 Incline Walk (Đi bộ dốc 12%, tốc 4.8km/h, 30 phút)', sets: 1, reps: '25 phút', weight: 'Dốc 6-8% · 4.2km/h', restSec: 0 },
        ],
      },
      {
        day: 'Buổi 2 (Thứ 4)',
        focus: 'Thân dưới nhẹ khớp + Core bảo vệ thắt lưng',
        exercises: [
          { id: 'ov-5', name: 'Leg Press 45° (Đạp đùi trên máy)', sets: 3, reps: '12-15', weight: isFemale ? '50kg' : '80kg', restSec: 75 },
          { id: 'ov-6', name: 'Seated Leg Curl (Móc đùi sau ngồi — Top khoa học cho đùi sau)', sets: 3, reps: '12-15', weight: '25kg', restSec: 60 },
          { id: 'ov-7', name: 'Dead Bug (Siết cơ lõi sâu & Phục hồi tách cơ bụng sau sinh)', sets: 3, reps: '10/bên', weight: 'Bodyweight', restSec: 45 },
          { id: 'ov-8', name: 'Đạp xe kháng lực (Stationary Bike Zone 2)', sets: 1, reps: '25 phút', weight: 'Level 5-6', restSec: 0 },
        ],
      },
      {
        day: 'Buổi 3 (Thứ 6)',
        focus: 'Full Body đốt calo + Giãn cơ phục hồi',
        exercises: [
          { id: 'ov-9', name: 'Lat Pulldown (Kéo xô rộng tay giúp lưng chữ Y thon gọn)', sets: 3, reps: '12-15', weight: isFemale ? '20kg' : '35kg', restSec: 60 },
          { id: 'ov-10', name: 'Glute Bridge với Mini Band (Kích hoạt mông & phục hồi sau sinh)', sets: 4, reps: '15', weight: 'Mini Band', restSec: 45 },
          { id: 'ov-11', name: 'Rowing Machine (Chèo thuyền đốt calo toàn thân)', sets: 1, reps: '15 phút', weight: 'Level 4-5', restSec: 0 },
          { id: 'ov-12', name: 'Giãn cơ toàn thân & Lăn ống Foam Roller', sets: 1, reps: '10 phút', weight: 'Foam Roller', restSec: 0 },
        ],
      },
    ];
  }

  // weight_loss & fat_loss (Giảm cân & Giảm mỡ giữ cơ)
  return [
    {
      day: 'Buổi 1 (Thứ 2)',
      focus: 'Thân trên Đẩy/Kéo + Cardio đốt mỡ',
      exercises: [
        { id: 'fl-1', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn — Top 1 thẩm mỹ)', sets: 4, reps: '12', weight: isFemale ? '6-8kg/tay' : '18-22kg/tay', restSec: 75 },
        { id: 'fl-2', name: 'Lat Pulldown (Kéo xô rộng tay giúp lưng chữ Y thon gọn)', sets: 4, reps: '12', weight: isFemale ? '25kg' : '45kg', restSec: 75 },
        { id: 'fl-3', name: 'Dumbbell Lateral Raise (Dang vai ngang tạo vai móc áo)', sets: 4, reps: '15', weight: isFemale ? '3kg/tay' : '7kg/tay', restSec: 45 },
        { id: 'fl-4', name: '12-3-30 Incline Walk (Đi bộ dốc 12%, tốc 4.8km/h, 30 phút)', sets: 1, reps: '30 phút', weight: 'Dốc 10-12%', restSec: 0 },
      ],
    },
    {
      day: 'Buổi 2 (Thứ 4)',
      focus: 'Chân – Mông đốt calo mạnh + Siết Eo',
      exercises: [
        { id: 'fl-5', name: isFemale ? 'Barbell Hip Thrust (Đẩy hông tạ đòn — Vua tập mông)' : 'Leg Press 45° (Đạp đùi trên máy)', sets: 4, reps: '12', weight: isFemale ? '40kg' : '110kg', restSec: 90 },
        { id: 'fl-6', name: 'Romanian Deadlift - RDL (Kéo tạ đùi sau & mông dưới)', sets: 4, reps: '12', weight: isFemale ? '25kg' : '45kg', restSec: 75 },
        { id: 'fl-7', name: 'Bulgarian Split Squat (Squat 1 chân kê ghế sau)', sets: 3, reps: '10/chân', weight: isFemale ? '6kg/tay' : '10kg/tay', restSec: 60 },
        { id: 'fl-8', name: isFemale ? 'Stomach Vacuum (Hóp bụng sâu thu nhỏ vòng eo tự nhiên)' : 'Cable Crunch (Gập bụng dây cáp cắt múi bụng dày)', sets: 4, reps: isFemale ? '25 giây' : '15', weight: isFemale ? 'Bodyweight' : '30kg', restSec: 45 },
      ],
    },
    {
      day: 'Buổi 3 (Thứ 6)',
      focus: 'Toàn thân Circuit + HIIT đốt mỡ',
      exercises: [
        { id: 'fl-9', name: 'Goblet Squat (Squat ôm tạ đơn trước ngực)', sets: 4, reps: '15', weight: isFemale ? '10kg' : '16kg', restSec: 60 },
        { id: 'fl-10', name: 'Seated Cable Row (Ngồi kéo cáp giảm mỡ lưng & chống gù)', sets: 3, reps: '12-15', weight: isFemale ? '25kg' : '45kg', restSec: 60 },
        { id: 'fl-11', name: 'Kettlebell Swing (Vung tạ ấm HIIT đốt mỡ toàn thân)', sets: 4, reps: '20', weight: isFemale ? '8-12kg' : '16kg', restSec: 45 },
        { id: 'fl-12', name: 'Plank (Chống khuỷu tay siết toàn bộ bụng)', sets: 3, reps: '60 giây', weight: 'Bodyweight', restSec: 45 },
      ],
    },
  ];
}
