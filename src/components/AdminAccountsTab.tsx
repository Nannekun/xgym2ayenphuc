import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  PhoneCall,
  Sparkles,
  KeyRound,
  Copy,
  Check,
  Lock,
  Unlock,
} from 'lucide-react';
import type { StaffAccount, TrialLead } from '../types';
import { GOAL_LABELS, formatDateTimeVi } from '../utils/nutrition';

interface Props {
  staffAccounts: StaffAccount[];
  trialLeads: TrialLead[];
  onCreateStaff: (payload: Omit<StaffAccount, 'id'>) => Promise<void>;
  onUpdateStaff: (id: string, payload: Partial<StaffAccount>) => Promise<void>;
  onDeleteStaff: (id: string, name: string) => Promise<void>;
  onUpdateLeadStatus: (leadId: string, status: TrialLead['status']) => Promise<void>;
}

export const AdminAccountsTab: React.FC<Props> = ({
  staffAccounts,
  trialLeads,
  onCreateStaff,
  onUpdateStaff,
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
  const [deleteTarget, setDeleteTarget] = useState<StaffAccount | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffAccount | null>(null);
  const [resetPwd, setResetPwd] = useState('123456');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
            <h3 className="text-base font-semibold text-white">Quản lý tài khoản Admin &amp; PT</h3>
            <p className="text-xs text-slate-400">
              Quyền cao nhất thuộc về Admin: cấp mới, đổi mật khẩu, khóa hoặc xóa PT khi nghỉ việc.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-800">
          {staffAccounts.map((s) => (
            <div key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm font-medium ${s.active ? 'text-white' : 'text-slate-500 line-through'}`}>
                    {s.name}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full border ${
                      s.role === 'admin'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {s.role === 'admin' ? 'Admin' : 'PT'}
                  </span>
                  {!s.active && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300">
                      Đã khóa
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  TK: <code className="text-indigo-300">{s.username}</code> · MK:{' '}
                  <code className="text-amber-300">{s.password}</code>
                  {s.phone ? ` · ${s.phone}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center">
                <button
                  onClick={() => {
                    const msg = `Tài khoản XGYM PRO FITNESS (https://xgym27ayenphuc.web.app)\nTên: ${s.name}\nTài khoản: ${s.username}\nMật khẩu: ${s.password}`;
                    navigator.clipboard.writeText(msg);
                    setCopiedId(s.id);
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title="Copy tài khoản gửi Zalo"
                >
                  {copiedId === s.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => {
                    setResetTarget(s);
                    setResetPwd(s.password);
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-600/30 text-amber-300 cursor-pointer"
                  title="Đổi mật khẩu"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                {s.username !== 'admin' && (
                  <>
                    <button
                      onClick={() => onUpdateStaff(s.id, { active: !s.active })}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      title={s.active ? 'Khóa tạm thời' : 'Mở khóa tài khoản'}
                    >
                      {s.active ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                    <button
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-rose-400 cursor-pointer"
                      title="Xóa PT / Nhân sự khi nghỉ việc"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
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

      {/* Reset Staff Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Đổi mật khẩu cho {resetTarget.name}</h3>
            <input
              value={resetPwd}
              onChange={(e) => setResetPwd(e.target.value)}
              placeholder="Nhập mật khẩu mới..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  if (resetPwd.trim().length < 4) return;
                  await onUpdateStaff(resetTarget.id, { password: resetPwd.trim() });
                  setResetTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Lưu mật khẩu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete PT / Staff Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/30 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Xác nhận xóa tài khoản PT / Nhân sự?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Bạn chắc chắn muốn xóa <strong className="text-white">{deleteTarget.name}</strong> (tài khoản{' '}
              <code className="text-rose-300">{deleteTarget.username}</code>)? Quyền đăng nhập sẽ bị thu hồi ngay lập tức và các học viên đang gắn với PT này sẽ chuyển về trạng thái{' '}
              <em>Tự tập (Chưa gán PT)</em>.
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
                  await onDeleteStaff(deleteTarget.id, deleteTarget.name);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
