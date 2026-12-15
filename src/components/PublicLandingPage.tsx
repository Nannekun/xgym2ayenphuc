import React, { useState } from 'react';
import {
  MapPin,
  Fingerprint,
  Activity,
  Utensils,
  Target,
  LogIn,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRight,
  Users,
  Snowflake,
} from 'lucide-react';
import type { GoalType, GymSettings } from '../types';
import { GOAL_LABELS } from '../utils/nutrition';
import { ChristmasLightsBar, ChristmasTreeSvg, SnowfallOverlay } from './ChristmasDecor';
import { TrainingStyleGuideCard } from './TrainingStyleGuideCard';

interface Props {
  settings: GymSettings;
  insideCount: number;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  onOpenLogin: () => void;
  onSubmitLead: (payload: {
    name: string;
    phone: string;
    goalType: GoalType;
    preferredTime: string;
    note?: string;
  }) => Promise<void>;
}

export const PublicLandingPage: React.FC<Props> = ({
  settings,
  insideCount,
  snowEnabled,
  onToggleSnow,
  onOpenLogin,
  onSubmitLead,
}) => {
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    goalType: 'fitness_toning' as GoalType,
    preferredTime: 'Chiều (17:00 – 20:00)',
    note: '',
  });
  const [selectedStylePreview, setSelectedStylePreview] = useState<GoalType>('fitness_toning');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const maxCap = settings.maxCapacity || 45;
  const pct = Math.min(100, Math.round((insideCount / maxCap) * 100));
  const crowdStatus =
    pct >= settings.warningThresholdPct
      ? { label: 'Giờ cao điểm', color: 'text-rose-400', bar: 'bg-rose-500', desc: 'Đang khá đông, nên đặt trước ca PT' }
      : pct >= 55
      ? { label: 'Nhộn nhịp vừa phải', color: 'text-amber-300', bar: 'bg-amber-400', desc: 'Không khí tập sung, vẫn đủ máy tập' }
      : { label: 'Đang rất thoáng', color: 'text-emerald-400', bar: 'bg-emerald-400', desc: 'Đến tập ngay không cần chờ máy!' };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.name.trim() || !leadForm.phone.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitLead(leadForm);
      setSubmitted(true);
      setLeadForm({
        name: '',
        phone: '',
        goalType: 'fitness_toning',
        preferredTime: 'Chiều (17:00 – 20:00)',
        note: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative">
      <SnowfallOverlay enabled={snowEnabled} />

      {/* Top Brand Header + Twinkling Christmas Lights */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-lg border-b border-red-900/40">
        <ChristmasLightsBar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden ring-2 ring-amber-400/60 shadow-lg shadow-red-900/40 shrink-0 bg-[#5c0b0e]">
              <img
                src="./xgym-logo.jpg"
                alt="XGYM FITNESS Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="font-extrabold tracking-tight text-white text-sm sm:text-base flex items-center gap-1.5">
                XGYM FITNESS
                <span className="text-sm" aria-hidden="true">🎄</span>
              </div>
              <div className="text-[11px] text-amber-200/80 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-400" />
                27A Yên Phúc · TP. Vinh
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300">
                Hiện tại: <strong className="text-white">{insideCount}/{maxCap}</strong> ·{' '}
                <span className={crowdStatus.color}>{crowdStatus.label}</span>
              </span>
            </div>

            <button
              onClick={onToggleSnow}
              title={snowEnabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi'}
              className={`p-2 rounded-xl border text-xs transition cursor-pointer ${
                snowEnabled
                  ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              <Snowflake className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenLogin}
              className="bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 shadow-lg shadow-red-900/35"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập
            </button>
          </div>
        </div>
      </header>

      {/* Festive Christmas Hero Section */}
      <section className="relative overflow-hidden border-b border-red-900/30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/60 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-18 relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* Christmas Greeting Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/70 border border-amber-500/40 text-amber-200 text-xs font-medium shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              🎅 Merry Christmas 2026 · Smart Gym 27A Yên Phúc, TP. Vinh
            </div>

            {/* Brand Showcase Row */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden ring-2 ring-amber-400/70 shadow-[0_0_30px_rgba(220,38,38,0.4)] shrink-0 bg-[#5c0b0e]">
                <img
                  src="./xgym-logo.jpg"
                  alt="XGYM FITNESS 27A Yên Phúc TP. Vinh"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-[1.15]">
                  Tập Luyện Chuẩn Khoa Học.{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-red-400 to-emerald-400">
                    Đón Giáng Sinh Rực Rỡ.
                  </span>
                </h1>
              </div>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Tại <strong className="text-amber-200">XGYM FITNESS — 27A Yên Phúc, TP. Vinh</strong>, mỗi hội viên đều có hồ sơ chỉ số InBody riêng, giáo án luyện tập thiết kế theo mục tiêu cá nhân và thực đơn TDEE/Macro chuẩn xác — theo dõi trực tiếp trên điện thoại mỗi ngày.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#dang-ky-tap-thu"
                className="bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-red-900/40 transition inline-flex items-center gap-2"
              >
                🎁 Nhận tập thử &amp; đo InBody miễn phí
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={onOpenLogin}
                className="bg-slate-900/90 hover:bg-slate-800 border border-amber-500/35 text-amber-100 font-medium text-sm px-5 py-3 rounded-xl transition cursor-pointer"
              >
                Tôi là Hội viên / PT
              </button>
            </div>
          </div>

          {/* Live Crowd Meter Card with Christmas Tree Decor */}
          <div className="lg:col-span-5 relative">
            <ChristmasTreeSvg className="w-24 h-28 absolute -top-10 -right-4 opacity-90 pointer-events-none hidden sm:block float-slow" />
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 shadow-2xl space-y-5 relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-medium">Mật độ phòng tập trực tiếp</div>
                    <div className="text-sm font-semibold text-white">Cập nhật từ cổng vân tay</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="bg-slate-950/85 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-4xl font-extrabold text-white">{insideCount}</span>
                    <span className="text-sm text-slate-400 ml-1.5">/ {maxCap} người đang tập</span>
                  </div>
                  <span className={`text-sm font-bold ${crowdStatus.color}`}>{pct}%</span>
                </div>
                <div className="mt-3 w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${crowdStatus.bar}`}
                    style={{ width: `${Math.max(6, pct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-300 mt-3">
                  <strong className={crowdStatus.color}>{crowdStatus.label}:</strong> {crowdStatus.desc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-slate-400">Giờ mở cửa</div>
                    <div className="text-white font-semibold">05:30 – 21:30</div>
                  </div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-slate-400">Kiểm soát ra/vào</div>
                    <div className="text-white font-semibold">Vân tay thông minh</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pro Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            ✨ Vì Sao XGYM FITNESS Khác Biệt?
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Kết hợp trang thiết bị hiện đại cùng hệ thống công nghệ theo dõi riêng biệt cho từng học viên.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Fingerprint,
              color: 'text-amber-300 bg-amber-500/15',
              title: 'Kiểm soát mật độ thông minh',
              desc: 'Xem trước số người đang tập ngay trên điện thoại để chủ động chọn khung giờ thoải mái nhất.',
            },
            {
              icon: Target,
              color: 'text-rose-400 bg-rose-500/15',
              title: 'Giáo án riêng theo mục tiêu',
              desc: 'Giảm mỡ, tăng cơ, giữ dáng hay phục hồi chấn thương — mỗi người một lộ trình rõ ràng từng buổi.',
            },
            {
              icon: Utensils,
              color: 'text-emerald-400 bg-emerald-500/15',
              title: 'Thực đơn TDEE & Macro chuẩn',
              desc: 'Tính toán chính xác Calo, Đạm, Tinh bột, Chất béo và gợi ý món ăn Việt Nam dễ áp dụng hàng ngày.',
            },
            {
              icon: Activity,
              color: 'text-sky-400 bg-sky-500/15',
              title: 'Biểu đồ chỉ số InBody trực quan',
              desc: 'Lưu vết cân nặng, % mỡ, khối cơ, vòng eo qua từng tuần — nhìn thấy rõ sự thay đổi của cơ thể.',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-slate-900/75 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-5 transition"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 Training Styles Interactive Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 w-full">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            🏆 7 Phong Cách Luyện Tập Chuẩn Quốc Tế
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Chọn phong cách bạn muốn theo đuổi để xem hình mẫu VĐV tiêu biểu, phương pháp tập và chiến lược dinh dưỡng tại XGYM FITNESS.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {(Object.entries(GOAL_LABELS) as [GoalType, (typeof GOAL_LABELS)[GoalType]][]).map(([key, meta]) => (
            <button
              key={key}
              onClick={() => setSelectedStylePreview(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                selectedStylePreview === key
                  ? 'bg-gradient-to-r from-red-700 to-amber-600 text-white border-amber-400/60 shadow-lg shadow-red-900/30'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {meta.label}
            </button>
          ))}
        </div>

        <TrainingStyleGuideCard styleType={selectedStylePreview} />
      </section>

      {/* Christmas Free Trial Lead Capture Section */}
      <section id="dang-ky-tap-thu" className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 w-full">
        <div className="relative overflow-hidden bg-gradient-to-br from-red-950/75 via-slate-900 to-emerald-950/50 border border-amber-500/35 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <ChristmasTreeSvg className="w-24 h-28 absolute -left-3 -bottom-2 opacity-25 pointer-events-none" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative">
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                🎄 Quà tặng Giáng Sinh tại 27A Yên Phúc, TP. Vinh
              </span>
              <h2 className="text-2xl font-bold text-white">
                Đăng ký tập thử &amp; đo InBody miễn phí
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Để lại thông tin để HLV tại <strong className="text-amber-200">XGYM FITNESS</strong> đo chỉ số cơ thể, tư vấn mục tiêu và thiết kế sẵn 1 buổi tập trải nghiệm miễn phí cho bạn trong mùa Noel này.
              </p>
            </div>

            {submitted ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="text-base font-bold text-white">Đăng ký thành công! 🎄</div>
                <p className="text-xs text-emerald-200">
                  Đội ngũ XGYM FITNESS (27A Yên Phúc, TP. Vinh) đã nhận được thông tin và sẽ liên hệ xác nhận lịch đo InBody sớm nhất.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs text-amber-300 underline cursor-pointer"
                >
                  Đăng ký thêm người khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  required
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  placeholder="Họ và tên của bạn *"
                  className="w-full bg-slate-950/90 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <input
                  required
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="Số điện thoại / Zalo *"
                  className="w-full bg-slate-950/90 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={leadForm.goalType}
                    onChange={(e) => setLeadForm({ ...leadForm, goalType: e.target.value as GoalType })}
                    className="bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                  >
                    {Object.entries(GOAL_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        Phong cách: {v.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={leadForm.preferredTime}
                    onChange={(e) => setLeadForm({ ...leadForm, preferredTime: e.target.value })}
                    className="bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                  >
                    <option value="Sáng (06:00 – 09:00)">Sáng (06:00 – 09:00)</option>
                    <option value="Trưa (11:30 – 14:00)">Trưa (11:30 – 14:00)</option>
                    <option value="Chiều (17:00 – 20:00)">Chiều (17:00 – 20:00)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 disabled:opacity-50 text-white font-semibold text-sm py-3 rounded-xl transition cursor-pointer shadow-lg shadow-red-900/40"
                >
                  {submitting ? 'Đang gửi...' : '🎁 Gửi đăng ký tập thử miễn phí'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-red-900/30 py-6 text-center text-xs text-slate-400 bg-slate-950/80">
        🎄 Chúc Quý Hội Viên Giáng Sinh An Lành &amp; Khỏe Mạnh · <strong className="text-amber-200">XGYM FITNESS</strong> · 27A Yên Phúc, TP. Vinh
      </footer>
    </div>
  );
};
