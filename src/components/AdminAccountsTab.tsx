import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Trash2, PhoneCall, Sparkles } from 'lucide-react';
import type { StaffAccount, TrialLead } from '../types';
import { GOAL_LABELS, formatDateTimeVi } from '../utils/nutrition';

interface Props {
  staffAccounts: StaffAccount[];
  trialLeads: TrialLead[];
  onCreateStaff: (payload: Omit<StaffAccount, 'id'>) => Promise<void>;
  onDeleteStaff: (id: string) => Promise<void>;
  onUpdateLeadStatus: (leadId: string, status: TrialLead['status']) => Promise<void>;
}

export const AdminAccountsTab: React.FC<Props> = ({
  staffAccounts,
  trialLeads,
  onCreateStaff,
  onDeleteStaff,
  onUpdateLeadStatus,
}) => {
  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    role: 'pt' as 'admin' | 'pt',
    phone: '',
  });
  const [err, setErr] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await onCreateStaff({ ...form, active: true });
      setForm({ name: '', username: '', password: '', role: 'pt', phone: '' });
    } catch (e: any) {
      setErr(e.message || 'Không thể tạo tài khoản');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Staff Accounts (Admin & PT) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Tài khoản Quản trị &amp; Huấn luyện viên</h3>
            <p className="text-xs text-slate-400">
              Tên HLV cần khớp với mục &quot;PT phụ trách&quot; trong hồ sơ học viên để PT tự thấy đúng danh sách học viên của mình.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-800">
          {staffAccounts.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{s.name}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full border ${
                      s.role === 'admin'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {s.role === 'admin' ? 'Admin' : 'PT'}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Tài khoản: <code className="text-indigo-300">{s.username}</code>
                  {s.phone ? ` · ${s.phone}` : ''}
                </div>
              </div>
              {s.username !== 'admin' && (
                <button
                  onClick={() => onDeleteStaff(s.id)}
                  className="text-slate-500 hover:text-rose-400 p-1.5 cursor-pointer"
                  title="Xóa tài khoản"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleCreate} className="pt-4 border-t border-slate-800 space-y-3">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5 text-indigo-400" />
            Cấp tài khoản PT / Lễ tân mới
          </div>
          {err && <div className="text-xs text-rose-400">{err}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Tên hiển thị (VD: HLV Đức Anh)"
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'pt' })}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="pt">Huấn luyện viên (PT)</option>
              <option value="admin">Admin / Lễ tân</option>
            </select>
            <input
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Tên đăng nhập (không dấu)"
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <input
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Mật khẩu cấp ban đầu"
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-xl cursor-pointer"
          >
            + Tạo tài khoản
          </button>
        </form>
      </div>

      {/* Trial Leads from Public Brand Page */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Khách đăng ký tập thử từ Trang chủ ({trialLeads.length})
            </h3>
            <p className="text-xs text-slate-400">
              Danh sách khách mới để lại SĐT đăng ký đo InBody &amp; tập thử miễn phí
            </p>
          </div>
        </div>

        {trialLeads.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            Chưa có khách đăng ký mới. Khi khách điền form ngoài trang chủ, thông tin sẽ hiện ngay tại đây!
          </div>
        ) : (
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {trialLeads.map((lead) => {
              const g = GOAL_LABELS[lead.goalType];
              return (
                <div
                  key={lead.id}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white text-sm">{lead.name}</div>
                      <div className="text-xs text-indigo-300 flex items-center gap-1 mt-0.5">
                        <PhoneCall className="w-3 h-3" />
                        {lead.phone}
                      </div>
                    </div>
                    <select
                      value={lead.status}
                      onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as TrialLead['status'])}
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border outline-none cursor-pointer ${
                        lead.status === 'new'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : lead.status === 'contacted'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      <option value="new">Mới đăng ký</option>
                      <option value="contacted">Đã gọi hẹn</option>
                      <option value="converted">Đã chốt gói</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${g.bg}`}>{g.label}</span>
                    <span>Khung giờ: {lead.preferredTime}</span>
                    <span>· {formatDateTimeVi(lead.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
