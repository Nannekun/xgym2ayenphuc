import React, { useState } from 'react';
import {
  Users,
  Fingerprint,
  AlertTriangle,
  Clock,
  LogIn,
  LogOut,
  TrendingUp,
  UserCheck,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { AppState, Member } from '../types';
import {
  GOAL_LABELS,
  daysSinceIso,
  daysUntilDate,
  formatTimeShort,
} from '../utils/nutrition';

interface Props {
  state: AppState;
  onScan: (deviceUserId: string, source?: 'fingerprint' | 'manual') => Promise<void>;
  onSelectMember: (member: Member) => void;
  onCheckoutAll?: () => Promise<void>;
}

export const OverviewTab: React.FC<Props> = ({ state, onScan, onSelectMember, onCheckoutAll }) => {
  const [scanInput, setScanInput] = useState('');
  const [scanning, setScanning] = useState(false);

  const insideMembers = state.members.filter((m) => m.isInsideGym);
  const occupancyCount = insideMembers.length;
  const maxCap = state.settings.maxCapacity || 45;
  const occupancyPct = Math.min(100, Math.round((occupancyCount / maxCap) * 100));

  const expiringMembers = state.members.filter((m) => daysUntilDate(m.expiryDate) <= 7);
  const inactiveMembers = state.members.filter((m) => {
    const d = daysSinceIso(m.lastCheckIn);
    return !m.isInsideGym && d !== null && d >= state.settings.inactiveAlertDays;
  });

  const handleQuickScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    setScanning(true);
    try {
      await onScan(scanInput.trim(), 'fingerprint');
      setScanInput('');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm font-medium">Đang tập trong phòng</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{occupancyCount}</span>
            <span className="text-sm text-slate-400">/ {maxCap} người ({occupancyPct}%)</span>
          </div>
          <div className="mt-3 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                occupancyPct >= state.settings.warningThresholdPct
                  ? 'bg-rose-500'
                  : occupancyPct >= 60
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${Math.max(4, occupancyPct)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {occupancyPct >= state.settings.warningThresholdPct
              ? 'Sắp đạt giới hạn sức chứa!'
              : 'Mật độ thoải mái, còn nhiều máy trống'}
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm font-medium">Tổng học viên quản lý</span>
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{state.members.length}</div>
          <p className="mt-2 text-xs text-slate-400">
            Đồng bộ ID vân tay: <span className="text-sky-400 font-medium">100%</span>
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm font-medium">Nghỉ tập &ge; {state.settings.inactiveAlertDays} ngày</span>
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-amber-400">{inactiveMembers.length}</div>
          <p className="mt-2 text-xs text-slate-400">Cần PT / Lễ tân gọi hỏi thăm</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-sm font-medium">Gói tập sắp / đã hết hạn</span>
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-rose-400">{expiringMembers.length}</div>
          <p className="mt-2 text-xs text-slate-400">Trong vòng 7 ngày tới hoặc quá hạn</p>
        </div>
      </div>

      {/* Fingerprint Live Gate Bar */}
      <div className="bg-gradient-to-r from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Fingerprint className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-white">Cổng kiểm soát vân tay trực tiếp</h2>
                <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Sẵn sàng nhận tín hiệu
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Nhập mã ID vân tay (vd: <code className="text-indigo-300">101</code> – <code className="text-indigo-300">108</code>) để mô phỏng học viên quẹt vân tay vào/ra cửa, hoặc xem thẻ <span className="text-indigo-300 font-medium">Kết nối máy vân tay</span> để nối máy thật.
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickScan} className="flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Nhập ID vân tay (vd: 105)..."
              className="bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-white w-52 outline-none"
            />
            <button
              type="submit"
              disabled={scanning || !scanInput.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2"
            >
              <Fingerprint className="w-4 h-4" />
              Quẹt vân tay
            </button>
          </form>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Currently inside + Hourly chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active members in gym */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Học viên đang có mặt ({insideMembers.length})</h3>
                <p className="text-xs text-slate-400">
                  Tự động check-out sau <strong className="text-red-300">{state.settings.autoCheckoutHours || 1} tiếng</strong> kể từ lúc check-in để hiển thị chính xác lượng người đang tập
                </p>
              </div>
              {onCheckoutAll && insideMembers.length > 0 && (
                <button
                  onClick={onCheckoutAll}
                  className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/25 hover:text-rose-300 border border-slate-700 text-slate-300 transition cursor-pointer shrink-0"
                >
                  Chốt ca (Ra hết)
                </button>
              )}
            </div>

            {insideMembers.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                Hiện chưa có học viên nào trong phòng tập.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {insideMembers.map((m) => {
                  const goal = GOAL_LABELS[m.goalType];
                  const expDays = daysUntilDate(m.expiryDate);
                  return (
                    <div
                      key={m.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 px-2 rounded-xl transition"
                    >
                      <div
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => onSelectMember(m)}
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-indigo-300 shrink-0">
                          #{m.deviceUserId}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-white text-sm">{m.name}</span>
                            <span className={`text-[11px] px-2 py-0.5 rounded-full border ${goal.bg}`}>
                              {goal.label}
                            </span>
                            {expDays <= 7 && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                Còn {expDays} ngày
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-3 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Vào lúc {formatTimeShort(m.lastCheckIn)}
                            </span>
                            {m.lastCheckIn && (() => {
                              const minsLeft = Math.max(
                                0,
                                Math.round(
                                  ((state.settings.autoCheckoutHours || 1) * 3600000 -
                                    (Date.now() - new Date(m.lastCheckIn).getTime())) /
                                    60000
                                )
                              );
                              return (
                                <span className="text-[11px] text-amber-300/90">
                                  · Tự ra sau {minsLeft} phút
                                </span>
                              );
                            })()}
                            <span>PT: {m.ptName}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => onSelectMember(m)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
                        >
                          Hồ sơ
                        </button>
                        <button
                          onClick={() => onScan(m.deviceUserId, 'manual')}
                          className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition cursor-pointer flex items-center gap-1"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Ra về
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hourly Occupancy Chart */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  Lưu lượng người tập theo khung giờ
                </h3>
                <p className="text-xs text-slate-400">Giúp nhận diện giờ cao điểm (17h – 19h) để điều phối PT &amp; thiết bị</p>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={state.hourlyOccupancy}>
                  <defs>
                    <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="hour" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Số người"
                    stroke="#818cf8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#occGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right col: Alerts + Live Feed */}
        <div className="space-y-6">
          {/* Actionable Alerts */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Cần chăm sóc ngay
            </h3>
            <div className="space-y-2.5">
              {inactiveMembers.map((m) => (
                <div
                  key={`inact-${m.id}`}
                  onClick={() => onSelectMember(m)}
                  className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 hover:border-amber-500/50 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-200">{m.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <p className="text-xs text-amber-300/80 mt-0.5">
                    Đã nghỉ {daysSinceIso(m.lastCheckIn)} ngày — {m.ptName}
                  </p>
                </div>
              ))}
              {expiringMembers.map((m) => {
                const d = daysUntilDate(m.expiryDate);
                return (
                  <div
                    key={`exp-${m.id}`}
                    onClick={() => onSelectMember(m)}
                    className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 hover:border-rose-500/50 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-rose-200">{m.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
                    </div>
                    <p className="text-xs text-rose-300/80 mt-0.5">
                      {d < 0 ? `Đã hết hạn ${Math.abs(d)} ngày` : `Còn ${d} ngày hết hạn gói tập`}
                    </p>
                  </div>
                );
              })}
              {inactiveMembers.length === 0 && expiringMembers.length === 0 && (
                <p className="text-xs text-slate-400">Không có cảnh báo nào hôm nay.</p>
              )}
            </div>
          </div>

          {/* Live Fingerprint Logs */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-base font-semibold text-white mb-3">Nhật ký ra/vào gần nhất</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {state.attendanceLogs.slice(0, 12).map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs">
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      log.status === 'expired_blocked'
                        ? 'bg-rose-500/20 text-rose-400'
                        : log.action === 'check_in'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {log.action === 'check_in' ? (
                      <LogIn className="w-3.5 h-3.5" />
                    ) : (
                      <LogOut className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-200 truncate">{log.memberName}</span>
                      <span className="text-slate-500 shrink-0">{formatTimeShort(log.timestamp)}</span>
                    </div>
                    <p
                      className={`mt-0.5 ${
                        log.status === 'expired_blocked'
                          ? 'text-rose-400 font-medium'
                          : log.status === 'warning_expiring'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      ID #{log.deviceUserId} · {log.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
