import type { ActivityLevel, GoalType, Member } from '../types';

export interface StyleMeta {
  label: string;
  vnTranslation: string;
  color: string;
  bg: string;
  desc: string;
  explanation: string;
  visualLook: string;
  roleModels: string[];
  sampleSession: string;
  ptFocus: string;
  trainingMethod: string;
  nutritionMethod: string;
}

export const GOAL_LABELS: Record<GoalType, StyleMeta> = {
  fitness_toning: {
    label: 'Fitness & Toning',
    vnTranslation: 'Thể hình cân đối & Săn chắc tự nhiên',
    color: 'text-sky-400',
    bg: 'bg-sky-500/15 border-sky-500/30 text-sky-300',
    desc: 'Dáng cân đối – Săn chắc, khỏe đẹp tự nhiên cho người đi làm & người mới',
    explanation:
      'Phong cách tập luyện cân bằng nhất dành cho số đông: không cần quá to cơ hay nâng tạ cực nặng, mà hướng tới cơ thể gọn gàng, tỷ lệ mỡ hợp lý, sức khỏe tim mạch tốt và duy trì bền vững quanh năm.',
    visualLook: 'Vóc dáng thanh thoát, cơ săn chắc tự nhiên, bụng gọn, mặc đồ công sở hay đồ thể thao đều đẹp.',
    roleModels: ['Zac Efron', 'Pamela Reif', 'Chloe Ting', 'Chi Pu (dáng săn gọn)'],
    sampleSession: '30–40 phút tạ máy & tạ đơn toàn thân (3×12–15 reps) + 20 phút đi bộ dốc/đạp xe Zone 2.',
    ptFocus: 'Độ đều đặn 3 buổi/tuần, giảm dần vòng eo & giữ thể lực khỏe khoắn.',
    trainingMethod: '10–15 reps · Nghỉ 60s · Kết hợp tạ vừa + Cardio giữ tim mạch',
    nutritionMethod: 'Cân bằng / giảm nhẹ ~200 kcal · Đạm 1.8g/kg · Dễ áp dụng hàng ngày',
  },
  bodybuilding: {
    label: 'Bodybuilding',
    vnTranslation: 'Thể hình chuyên nghiệp — Xây cơ & Cắt nét thẩm mỹ',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    desc: 'Thể hình – Xây cơ thẩm mỹ tối đa độ dày & cắt nét từng nhóm cơ',
    explanation:
      'Tập trung tối đa vào phì đại cơ bắp (Hypertrophy) và sự cân đối thẩm mỹ giữa các nhóm cơ: ngực dày, lưng xô rộng chữ V, vai 3D, tay to và đùi cắt nét. Luôn có 2 giai đoạn rõ ràng: Bulk (xây cơ) và Cut (xiết mỡ lộ cơ).',
    visualLook: 'Khung vai rộng, lưng chữ V, cơ bắp căng tròn, tách múi rõ ràng và tỷ lệ mỡ thấp (10–14% nam).',
    roleModels: ['Chris Bumstead (CBum — 6× Mr. Olympia)', 'Arnold Schwarzenegger', 'Phạm Văn Mách'],
    sampleSession: 'Chia Push / Pull / Legs: 4–5 bài/buổi, 3–4 hiệp × 8–12 reps, kiểm soát nhịp hạ chậm & siết cơ.',
    ptFocus: 'Khối lượng cơ nạc trên InBody, tăng dần mức tạ/số reps (Progressive Overload) từng tuần.',
    trainingMethod: 'Hypertrophy 8–12 reps · Nghỉ 60–90s · Chia nhóm cơ Push / Pull / Legs',
    nutritionMethod: 'Dư sạch +300 kcal · Đạm cao 2.1g/kg · Chia 4–5 bữa đều đặn',
  },
  powerlifting: {
    label: 'Powerlifting',
    vnTranslation: 'Cử tạ sức mạnh tối đa (Squat – Bench – Deadlift)',
    color: 'text-orange-400',
    bg: 'bg-orange-500/15 border-orange-500/30 text-orange-300',
    desc: 'Sức mạnh tối đa – Chinh phục kỷ lục Big 3 (Squat, Bench, Deadlift)',
    explanation:
      'Môn thể thao sức mạnh thuần túy xoay quanh 3 bài nâng tạ kinh điển: Squat (gánh đùi), Bench Press (đẩy ngực) và Deadlift (kéo tạ nền). Mục tiêu hàng đầu là nâng mức tạ nặng nhất có thể (1RM) với kỹ thuật chuẩn xác và an toàn.',
    visualLook: 'Thân hình dày dặn, cơ lõi (Core) và chuỗi sau cực khỏe, phong thái mạnh mẽ uy lực.',
    roleModels: ['John Haack', 'Russell Orhii', 'Stefi Cohen', 'Jessica Buettner'],
    sampleSession: '5 hiệp Squat/Bench/Deadlift nặng 2–5 reps (80–90% 1RM, nghỉ 3–4 phút) + 2–3 bài bổ trợ khớp.',
    ptFocus: 'Kỹ thuật gồng bụng (Bracing), quỹ đạo thanh đòn, chỉ số RPE và tổng mức tạ Big 3.',
    trainingMethod: '1–5 reps nặng (80–95% 1RM) · Nghỉ 150–240s · Tối ưu kỹ thuật & thần kinh',
    nutritionMethod: 'Dư nhẹ +250 kcal · Tinh bột cao nạp glycogen · Đạm 1.9g/kg',
  },
  powerbuilding: {
    label: 'Powerbuilding',
    vnTranslation: 'Kết hợp Sức mạnh nặng (Power) + Cơ bắp thẩm mỹ (Building)',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300',
    desc: 'Vừa khỏe nặng như Powerlifter – Vừa dày đẹp như Bodybuilder',
    explanation:
      'Trường phái cực thịnh hành hiện nay kết hợp ưu điểm của cả 2 thế giới: đầu buổi tập nặng bài chính (Squat/Bench/Deadlift/Pull-up) để tăng sức mạnh thực thụ, cuối buổi tập cô lập bơm cơ để hình thể sắc nét thẩm mỹ.',
    visualLook: 'Body dày, vai lưng đồ sộ, cơ bắp cứng cáp đi kèm mức tạ nâng thực tế cực ấn tượng.',
    roleModels: ['Jeff Nippard', 'Larry Wheels', 'David Laid'],
    sampleSession: 'Đầu buổi: 4 hiệp Bench Press nặng 4–6 reps (nghỉ 2.5 phút) → Sau buổi: 3–4 bài phụ 10–15 reps.',
    ptFocus: 'Cân bằng giữa tiến độ mức tạ bài chính (Compound) và độ phát triển các nhóm cơ phụ.',
    trainingMethod: 'Bài chính 3–5 reps nặng + Bài phụ 10–15 reps bơm cơ thẩm mỹ',
    nutritionMethod: 'Dư +300 kcal · Carb cao quanh buổi tập · Đạm 2.0g/kg',
  },
  bikini_glute: {
    label: 'Bikini / Glute Sculpt',
    vnTranslation: 'Điêu khắc dáng nữ — Nâng vòng 3 & Eo đồng hồ cát',
    color: 'text-pink-400',
    bg: 'bg-pink-500/15 border-pink-500/30 text-pink-300',
    desc: 'Nữ: Vòng 3 căng tròn – Eo đồng hồ cát – Lưng vai mảnh mai',
    explanation:
      'Phong cách được yêu thích nhất của hội viên nữ hiện đại: ưu tiên 2–3 buổi/tuần điêu khắc cơ mông (mông trên, mông giữa, lấp hõm hông) kết hợp lưng thon, vai gọn và hóp bụng sâu (Vacuum) mà không làm thô đùi trước hay to eo.',
    visualLook: 'Đường cong chữ S đồng hồ cát, vòng 3 cao căng, eo thắt gọn, lưng & bắp tay sau mảnh mai săn chắc.',
    roleModels: ['Lauralie Chapados (Ms. Bikini Olympia)', 'Hanna Öberg', 'Sommer Ray'],
    sampleSession: 'Hip Thrust 4×10–12 + RDL 4×12 + Step-Up bục cao + Mở đùi ngả trước + Cardio dốc 12-3-30.',
    ptFocus: 'Số đo vòng 3 / vòng eo (tỷ lệ WHR), cảm nhận cơ mông (Mind-Muscle) và mức tạ Hip Thrust.',
    trainingMethod: 'Ưu tiên Hip Thrust, RDL, Step-up, Vacuum · 10–15 reps + Cardio 12-3-30',
    nutritionMethod: 'Eat Clean sạch quanh TDEE · Đạm 1.9g/kg · Tinh bột chậm & chất béo tốt',
  },
  functional_conditioning: {
    label: 'Functional & Conditioning',
    vnTranslation: 'Thể lực chức năng thực chiến & Sức bền thể thao',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    desc: 'Thể lực thực chiến – Sức bền chạy bộ, thể thao & Calisthenics linh hoạt',
    explanation:
      'Hướng tới cơ thể khỏe thực chiến, nhanh nhẹn, sức bền tim mạch cao và kiểm soát tốt trọng lượng cơ thể. Rất phù hợp với người chạy Marathon, chơi đá bóng/cầu lông/pickleball hoặc yêu thích xà đơn – xà kép (Calisthenics).',
    visualLook: 'Thân hình săn chắc, ít mỡ thừa, cơ bắp gọn sắc nét chuẩn vận động viên điền kinh/bóng đá.',
    roleModels: ['Cristiano Ronaldo', 'Chris Heria (Calisthenics)', 'Mat Fraser (CrossFit)'],
    sampleSession: 'Squat 1 chân + Kettlebell Swing 4×20 + Xà đơn/Xà kép + 25–30 phút chạy Tempo / Đạp xe HIIT.',
    ptFocus: 'Sức bền tim mạch, độ ổn định chân đơn, tốc độ hồi nhịp tim và phòng tránh chấn thương thể thao.',
    trainingMethod: 'Đa khớp, Kettlebell, xà đơn/kép, HIIT & Tempo Run · Nghỉ ngắn 45–60s',
    nutritionMethod: 'Tinh bột phức cao nạp sức bền · Đạm 1.7g/kg · Bù nước & điện giải',
  },
  fat_loss_rehab: {
    label: 'Fat Loss & Rehab',
    vnTranslation: 'Giảm mỡ chuyên sâu & Phục hồi chấn thương',
    color: 'text-rose-400',
    bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
    desc: 'Giảm mỡ chuyên sâu, sau sinh & Phục hồi chấn thương khớp/cột sống',
    explanation:
      'Thiết kế riêng cho người thừa cân nhiều, mẹ sau sinh bị tách cơ bụng hoặc người có tiền sử đau lưng dưới/khớp gối/cổ vai gáy. Ưu tiên tuyệt đối sự an toàn của khớp, phục hồi cơ lõi sâu và giảm mỡ bền vững không gây mệt mỏi.',
    visualLook: 'Giảm rõ mỡ bụng & mỡ nội tạng, hết đau mỏi lưng/gối, cơ thể nhẹ nhàng và tràn đầy năng lượng.',
    roleModels: ['Phương pháp Squat University (Dr. Aaron Horschig)', 'Y học Thể thao Phục hồi'],
    sampleSession: 'Ổn định khớp gối/cột sống (Band, Dead Bug, Bird-Dog) + Máy tập cố định + 25 phút đi bộ dốc nhẹ.',
    ptFocus: 'Giảm % mỡ & vòng eo an toàn (0.5–0.8kg/tuần), biên độ khớp không đau và chất lượng giấc ngủ.',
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

export interface BmiEvaluation {
  bmi: number;
  label: string;
  color: string;
  badgeCls: string;
  idealRangeLabel: string;
  idealWeightMin: number;
  idealWeightMax: number;
  progressPct: number; // 0-100 position on visual bar (BMI 15 -> 35)
  bodyFatLabel: string;
  whtr: number | null;
  whtrLabel: string;
  advice: string;
}

/**
 * Separate BMI & body-composition evaluation for Female vs. Male (Asian fitness standards)
 */
export function evaluateBmiByGender(params: {
  weightKg: number;
  heightCm: number;
  gender: 'male' | 'female';
  bodyFatPct?: number;
  waistCm?: number;
}): BmiEvaluation {
  const { weightKg, heightCm, gender, bodyFatPct, waistCm } = params;
  const hM = Math.max(1.2, heightCm / 100);
  const bmi = Math.round((weightKg / (hM * hM)) * 10) / 10;

  let label = '';
  let color = 'text-emerald-400';
  let badgeCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  let advice = '';

  const isFemale = gender === 'female';
  const idealMinBmi = isFemale ? 18.5 : 19.5;
  const idealMaxBmi = isFemale ? 22.0 : 23.4;
  const idealWeightMin = Math.round(idealMinBmi * hM * hM * 10) / 10;
  const idealWeightMax = Math.round(idealMaxBmi * hM * hM * 10) / 10;
  const idealRangeLabel = isFemale ? 'Chuẩn Nữ: 18.0 – 22.4' : 'Chuẩn Nam: 18.5 – 23.4';

  if (isFemale) {
    if (bmi < 18.0) {
      label = 'Thiếu cân (Nữ)';
      color = 'text-sky-400';
      badgeCls = 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      advice = 'Cần tăng cân sạch + xây cơ vòng 3 & lưng với mức calo dư nhẹ (+250 kcal).';
    } else if (bmi <= 22.4) {
      label = 'Cân đối lý tưởng (Nữ)';
      color = 'text-emerald-400';
      badgeCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      advice = 'Chỉ số BMI lý tưởng cho nữ! Tập trung điêu khắc đường cong & giữ % mỡ 18–24%.';
    } else if (bmi <= 24.9) {
      label = 'Hơi đầy đặn (Nữ)';
      color = 'text-amber-300';
      badgeCls = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      advice =
        bodyFatPct && bodyFatPct <= 23
          ? 'Tỷ lệ mỡ tốt, cơ phát triển đẹp — duy trì tập luyện & ăn sạch.'
          : 'Nên giảm nhẹ 2–4kg mỡ thừa, kết hợp tạ + đi bộ dốc 12-3-30.';
    } else if (bmi <= 29.9) {
      label = 'Thừa cân (Nữ)';
      color = 'text-orange-400';
      badgeCls = 'bg-orange-500/15 text-orange-300 border-orange-500/30';
      advice = 'Ưu tiên thâm hụt ~400 kcal/ngày, ăn đủ đạm 1.8g/kg và tập đều 3–4 buổi/tuần.';
    } else {
      label = 'Béo phì (Nữ)';
      color = 'text-rose-400';
      badgeCls = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      advice = 'Cần lộ trình Fat Loss & Rehab bảo vệ khớp gối, giảm mỡ bền vững theo tuần.';
    }
  } else {
    if (bmi < 18.5) {
      label = 'Thiếu cân (Nam)';
      color = 'text-sky-400';
      badgeCls = 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      advice = 'Cần tăng cơ (Bodybuilding / Powerbuilding) với calo dư +300–400 kcal và đạm cao.';
    } else if (bmi <= 23.4) {
      label = 'Cân đối lý tưởng (Nam)';
      color = 'text-emerald-400';
      badgeCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      advice = 'BMI chuẩn thể thao cho nam! Có thể tập trung tăng cơ nạc và tăng sức mạnh Big 3.';
    } else if (bmi <= 25.9) {
      if (bodyFatPct && bodyFatPct <= 18) {
        label = 'Đô cơ / Thể hình (Nam)';
        color = 'text-emerald-400';
        badgeCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
        advice = 'BMI cao do khối lượng cơ bắp tốt (% mỡ ≤ 18%) — thể trạng rất khỏe mạnh!';
      } else {
        label = 'Tiền thừa cân (Nam)';
        color = 'text-amber-300';
        badgeCls = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
        advice = 'Nên xiết nhẹ mỡ bụng (thâm hụt ~300 kcal), giữ mức tạ để bảo vệ cơ.';
      }
    } else if (bmi <= 29.9) {
      label = 'Thừa cân (Nam)';
      color = 'text-orange-400';
      badgeCls = 'bg-orange-500/15 text-orange-300 border-orange-500/30';
      advice = 'Tập trung giảm mỡ nội tạng, cắt đồ uống có đường/bia và duy trì đạm 2.0g/kg.';
    } else {
      label = 'Béo phì (Nam)';
      color = 'text-rose-400';
      badgeCls = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      advice = 'Áp dụng lộ trình Fat Loss & Rehab giảm áp lực khớp, kiểm soát calo chặt theo tuần.';
    }
  }

  let bodyFatLabel = 'Chưa đo';
  if (bodyFatPct !== undefined) {
    if (isFemale) {
      bodyFatLabel =
        bodyFatPct < 18
          ? 'Rất khô (VĐV Nữ)'
          : bodyFatPct <= 24
          ? 'Săn chắc lý tưởng (Nữ)'
          : bodyFatPct <= 29
          ? 'Trung bình (Nữ)'
          : 'Mỡ cao — Cần giảm (Nữ)';
    } else {
      bodyFatLabel =
        bodyFatPct < 12
          ? 'Rất khô (VĐV Nam)'
          : bodyFatPct <= 18
          ? 'Săn chắc lý tưởng (Nam)'
          : bodyFatPct <= 23
          ? 'Trung bình (Nam)'
          : 'Mỡ cao — Cần giảm (Nam)';
    }
  }

  const whtr = waistCm && heightCm ? Math.round((waistCm / heightCm) * 100) / 100 : null;
  let whtrLabel = 'Chưa có';
  if (whtr !== null) {
    const threshold = isFemale ? 0.48 : 0.5;
    whtrLabel =
      whtr < 0.42
        ? 'Eo rất thon'
        : whtr <= threshold
        ? 'Tỷ lệ eo/cao chuẩn'
        : whtr <= threshold + 0.06
        ? 'Hơi tích mỡ bụng'
        : 'Mỡ nội tạng cao';
  }

  const progressPct = Math.max(2, Math.min(98, Math.round(((bmi - 15) / 20) * 100)));

  return {
    bmi,
    label,
    color,
    badgeCls,
    idealRangeLabel,
    idealWeightMin,
    idealWeightMax,
    progressPct,
    bodyFatLabel,
    whtr,
    whtrLabel,
    advice,
  };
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
