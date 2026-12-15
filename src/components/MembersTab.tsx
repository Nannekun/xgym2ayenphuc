import React, { useState } from 'react';
import {
  Search,
  Plus,
  LogIn,
  LogOut,
  ChevronRight,
  X,
  Fingerprint,
  Trash2,
  KeyRound,
  Copy,
  Check,
} from 'lucide-react';
import type { ActivityLevel, GoalType, Member } from '../types';
import {
  ACTIVITY_MULTIPLIERS,
  GOAL_LABELS,
  calculateNutritionTargets,
  daysSinceIso,
  daysUntilDate,
  getLatestMetric,
} from '../utils/nutrition';

interface Props {
  members: Member[];
  isAdmin: boolean;
  ptNames: string[];
  inactiveAlertDays: number;
  onSelectMember: (member: Member) => void;
  onScan: (deviceUserId: string, source?: 'fingerprint' | 'manual') => Promise<void>;
  onCreateMember: (payload: Record<string, unknown>) => Promise<void>;
  onDeleteMember?: (id: string, name: string) => Promise<void>;
  onResetMemberPassword?: (id: string, newPwd: string) => Promise<void>;
}

export const MembersTab: React.FC<Props> = ({
  members,
  isAdmin,
  ptNames,
  inactiveAlertDays,
  onSelectMember,
  onScan,
  onCreateMember,
  onDeleteMember,
  onResetMemberPassword,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'inside' | 'expiring' | 'inactive'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [goalFilter, setGoalFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [pwdTarget, setPwdTarget] = useState<Member | null>(null);
  const [newMemberPwd, setNewMemberPwd] = useState('123456');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add member form state
  const [form, setForm] = useState({
    name: '',
    phone: '',
    deviceUserId: '',
    password: '123456',
    gender: 'male' as 'male' | 'female',
    age: 26,
    heightCm: 170,
    initialWeightKg: 70,
    initialBodyFatPct: 22,
    initialMuscleMassKg: 32,
    initialWaistCm: 84,
    activityLevel: 'moderate' as ActivityLevel,
    membershipPlan: 'Gói 6 tháng + PT',
    ptName: ptNames[0] || 'Tự tập',
    goalType: 'fitness_toning' as GoalType,
    goalSummary: '',
    targetWeightKg: 65,
    targetBodyFatPct: 18,
    injuries: 'Không',
  });

  const filtered = members.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.deviceUserId.includes(q) ||
      m.ptName.toLowerCase().includes(q);

    if (!matchSearch) return false;
    if (genderFilter !== 'all' && m.gender !== genderFilter) return false;
    if (goalFilter !== 'all' && m.goalType !== goalFilter) return false;
    if (filter === 'inside') return m.isInsideGym;
    if (filter === 'expiring') return daysUntilDate(m.expiryDate) <= 7;
    if (filter === 'inactive') {
      const d = daysSinceIso(m.lastCheckIn);
      return !m.isInsideGym && d !== null && d >= inactiveAlertDays;
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const calc = calculateNutritionTargets({
      gender: form.gender,
      age: Number(form.age),
      heightCm: Number(form.heightCm),
      weightKg: Number(form.initialWeightKg),
      activityLevel: form.activityLevel,
      goalType: form.goalType,
    });

    await onCreateMember({
      ...form,
      goalSummary: form.goalSummary || GOAL_LABELS[form.goalType].desc,
      nutritionPlan: {
        ...calc,
        notes: 'Tự động tính theo chỉ số đầu vào. PT có thể điều chỉnh chi tiết.',
        meals: [],
      },
    });
    setShowAddModal(false);
    setForm((prev) => ({ ...prev, name: '', phone: '', deviceUserId: '', goalSummary: '' }));
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, SĐT, ID vân tay, PT..."
              className="bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-9 pr-3.5 py-2 text-sm text-white w-64 outline-none"
            />
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            {[
              { id: 'all', label: `Tất cả (${members.length})` },
              { id: 'inside', label: 'Đang tập' },
              { id: 'inactive', label: 'Nghỉ lâu' },
              { id: 'expiring', label: 'Sắp hết hạn' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id as any)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  filter === item.id
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as 'all' | 'male' | 'female')}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
          >
            <option value="all">Nam &amp; Nữ</option>
            <option value="male">👨 Nam</option>
            <option value="female">👩 Nữ</option>
          </select>

          <select
            value={goalFilter}
            onChange={(e) => setGoalFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
          >
            <option value="all">Mọi phong cách</option>
            {Object.entries(GOAL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Thêm học viên &amp; Cấp TK
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400 bg-slate-900">
                <th className="py-3.5 px-4">ID Vân tay &amp; Học viên</th>
                <th className="py-3.5 px-4">Phong cách theo đuổi</th>
                <th className="py-3.5 px-4">Chỉ số hiện tại / Mục tiêu</th>
                <th className="py-3.5 px-4">Calo &amp; Đạm/ngày</th>
                <th className="py-3.5 px-4">Gói tập &amp; Trạng thái</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {filtered.map((m) => {
                const latest = getLatestMetric(m);
                const goal = GOAL_LABELS[m.goalType];
                const expDays = daysUntilDate(m.expiryDate);
                const inactiveDays = daysSinceIso(m.lastCheckIn);
                const totalEx = m.workoutPlan.reduce((s, d) => s + d.exercises.length, 0);
                const doneEx = m.workoutPlan.reduce((s, d) => s + d.exercises.filter((e) => e.completed).length, 0);
                const totalMeals = m.nutritionPlan.meals.length;
                const doneMeals = m.nutritionPlan.meals.filter((ml) => ml.completed).length;

                return (
                  <tr key={m.id} className="hover:bg-slate-800/35 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-indigo-300">
                            #{m.deviceUserId}
                          </div>
                          {m.isInsideGym && (
                            <span
                              title="Đang trong phòng"
                              className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900 absolute -bottom-0.5 -right-0.5"
                            />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onSelectMember(m)}
                              className="font-medium text-white hover:text-indigo-400 transition cursor-pointer text-left"
                            >
                              {m.name}
                            </button>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-md border ${
                                m.gender === 'female'
                                  ? 'bg-pink-500/15 text-pink-300 border-pink-500/30'
                                  : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                              }`}
                            >
                              {m.gender === 'female' ? 'Nữ' : 'Nam'}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            {m.phone} · {m.ptName}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <span className={`inline-block text-[11px] px-2 py-0.5 rounded-full border ${goal.bg}`}>
                        {goal.label}
                      </span>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {totalEx > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${doneEx > 0 ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-slate-800/80 text-slate-400 border-slate-700'}`}>
                            🏋️ {doneEx}/{totalEx} bài
                          </span>
                        )}
                        {totalMeals > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${doneMeals > 0 ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-slate-800/80 text-slate-400 border-slate-700'}`}>
                            🍽️ {doneMeals}/{totalMeals} bữa
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {latest ? (
                        <div>
                          <div className="text-white font-medium">
                            {latest.weightKg} kg{' '}
                            <span className="text-slate-400 font-normal text-xs">
                              → {m.targetWeightKg} kg
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            Mỡ {latest.bodyFatPct}% · Cơ {latest.muscleMassKg}kg
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Chưa đo</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-white font-medium">
                        {m.nutritionPlan.targetCalories} kcal
                      </div>
                      <div className="text-xs text-slate-400">
                        P {m.nutritionPlan.proteinG}g · C {m.nutritionPlan.carbsG}g · F {m.nutritionPlan.fatG}g
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-xs text-slate-200">{m.membershipPlan}</div>
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        {expDays < 0 ? (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Hết hạn {Math.abs(expDays)} ngày
                          </span>
                        ) : expDays <= 7 ? (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Còn {expDays} ngày
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Còn {expDays} ngày</span>
                        )}
                        {!m.isInsideGym && inactiveDays !== null && inactiveDays >= inactiveAlertDays && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                            Nghỉ {inactiveDays} ngày
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isAdmin && (
                          <button
                            onClick={() => onScan(m.deviceUserId, 'manual')}
                            title={m.isInsideGym ? 'Check-out' : 'Check-in'}
                            className={`text-xs px-2.5 py-1.5 rounded-lg border transition cursor-pointer flex items-center gap-1 ${
                              m.isInsideGym
                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                            }`}
                          >
                            {m.isInsideGym ? <LogOut className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
                            {m.isInsideGym ? 'Ra' : 'Vào'}
                          </button>
                        )}
                        {isAdmin && onResetMemberPassword && (
                          <button
                            onClick={() => {
                              setPwdTarget(m);
                              setNewMemberPwd(m.password || '123456');
                            }}
                            title="Cấp / Đổi mật khẩu học viên"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-600/30 text-amber-300 transition cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {isAdmin && onDeleteMember && (
                          <button
                            onClick={() => setDeleteTarget(m)}
                            title="Xóa học viên"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-400 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onSelectMember(m)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white transition cursor-pointer inline-flex items-center gap-1"
                        >
                          Chi tiết
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                    Không tìm thấy học viên nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h3 className="text-lg font-semibold text-white">Thêm học viên &amp; Thiết lập mục tiêu</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Họ và tên *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Fingerprint className="w-3.5 h-3.5 text-indigo-400" />
                    ID trên máy vân tay (để trống tự cấp)
                  </label>
                  <input
                    value={form.deviceUserId}
                    onChange={(e) => setForm({ ...form, deviceUserId: e.target.value })}
                    placeholder="vd: 109"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Số điện thoại</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="09xx xxx xxx"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">PT phụ trách</label>
                  <select
                    value={form.ptName}
                    onChange={(e) => setForm({ ...form, ptName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="Tự tập">Tự tập (Không có PT)</option>
                    {ptNames.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">
                    Mật khẩu đăng nhập cấp cho học viên (mặc định: 123456)
                  </label>
                  <input
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="123456"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Giới tính</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value as 'male' | 'female' })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Tuổi</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Chiều cao (cm)</label>
                  <input
                    type="number"
                    value={form.heightCm}
                    onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Cân nặng (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.initialWeightKg}
                    onChange={(e) => setForm({ ...form, initialWeightKg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Phong cách luyện tập</label>
                  <select
                    value={form.goalType}
                    onChange={(e) => setForm({ ...form, goalType: e.target.value as GoalType })}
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
                  <label className="block text-xs text-slate-400 mb-1">Mức độ vận động</label>
                  <select
                    value={form.activityLevel}
                    onChange={(e) => setForm({ ...form, activityLevel: e.target.value as ActivityLevel })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  >
                    {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Mô tả mục tiêu cụ thể</label>
                <input
                  value={form.goalSummary}
                  onChange={(e) => setForm({ ...form, goalSummary: e.target.value })}
                  placeholder="vd: Giảm 5kg trong 2 tháng, hết đau mỏi vai gáy..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Tiền sử chấn thương / Lưu ý sức khỏe</label>
                <input
                  value={form.injuries}
                  onChange={(e) => setForm({ ...form, injuries: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium cursor-pointer"
                >
                  Lưu &amp; Tính TDEE tự động
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Member Account & Password Modal (Admin only) */}
      {pwdTarget && onResetMemberPassword && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-400" />
                Tài khoản đăng nhập học viên
              </h3>
              <button onClick={() => setPwdTarget(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Học viên:</span>
                <span className="text-white font-semibold">{pwdTarget.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tên đăng nhập (ID vân tay):</span>
                <code className="text-indigo-300 font-bold">{pwdTarget.deviceUserId}</code>
              </div>
              {pwdTarget.phone && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Hoặc đăng nhập bằng SĐT:</span>
                  <code className="text-indigo-300">{pwdTarget.phone}</code>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Mật khẩu hiện tại:</span>
                <code className="text-amber-300 font-bold">{pwdTarget.password || '123456'}</code>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-slate-400">Đặt lại mật khẩu mới</label>
              <input
                value={newMemberPwd}
                onChange={(e) => setNewMemberPwd(e.target.value)}
                placeholder="Nhập mật khẩu mới..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const text = `Thông tin đăng nhập XGYM PRO FITNESS (https://xgym27ayenphuc.web.app)\nHọc viên: ${pwdTarget.name}\nTài khoản: ${pwdTarget.deviceUserId}\nMật khẩu: ${newMemberPwd}`;
                  navigator.clipboard.writeText(text);
                  setCopiedId(pwdTarget.id);
                  setTimeout(() => setCopiedId(null), 2000);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId === pwdTarget.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === pwdTarget.id ? 'Đã copy gửi Zalo' : 'Copy gửi Zalo'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await onResetMemberPassword(pwdTarget.id, newMemberPwd);
                  setPwdTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Lưu mật khẩu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Member Confirmation Modal (Admin only) */}
      {deleteTarget && onDeleteMember && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/30 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Xác nhận xóa học viên?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Bạn chắc chắn muốn xóa học viên <strong className="text-white">{deleteTarget.name}</strong> (ID vân tay{' '}
              <code className="text-rose-300">#{deleteTarget.deviceUserId}</code>)? Tài khoản đăng nhập của học viên này sẽ bị thu hồi ngay lập tức và không thể truy cập hệ thống nữa.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  await onDeleteMember(deleteTarget.id, deleteTarget.name);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                Xóa học viên vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
