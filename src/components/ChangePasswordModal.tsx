import React, { useState } from 'react';
import { X, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Props {
  onClose: () => void;
  onChangePassword: (oldPwd: string, newPwd: string) => Promise<void>;
}

export const ChangePasswordModal: React.FC<Props> = ({ onClose, onChangePassword }) => {
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setError('Mật khẩu mới nhập lại không khớp.');
      return;
    }
    setError(null);
    try {
      await onChangePassword(oldPwd, newPwd);
      setDone(true);
      setTimeout(onClose, 1200);
    } catch (err: any) {
      setError(err.message || 'Không thể đổi mật khẩu');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-indigo-400" />
            Đổi mật khẩu
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          {done && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Đã đổi mật khẩu thành công!
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Mật khẩu hiện tại</label>
            <input
              required
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Mật khẩu mới</label>
            <input
              required
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Nhập lại mật khẩu mới</label>
            <input
              required
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 rounded-xl cursor-pointer"
          >
            Lưu mật khẩu mới
          </button>
        </form>
      </div>
    </div>
  );
};
