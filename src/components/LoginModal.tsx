import React, { useState } from 'react';
import { X, Lock, User, AlertCircle, Sparkles } from 'lucide-react';
import type { AuthSession } from '../types';
import { ChristmasTreeSvg } from './ChristmasDecor';

interface Props {
  onClose: () => void;
  onLogin: (identifier: string, password: string) => Promise<AuthSession>;
}

export const LoginModal: React.FC<Props> = ({ onClose, onLogin }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;
    setLoading(true);
    setError(null);
    try {
      await onLogin(identifier.trim(), password);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative bg-slate-900 border border-amber-500/35 rounded-3xl w-full max-w-md overflow-hidden shadow-[0_0_60px_rgba(185,28,28,0.35)]">
        {/* Festive Christmas + Brand Logo Hero Banner */}
        <div className="relative bg-gradient-to-b from-[#6b0f12] via-[#4a0a0d] to-slate-900 pt-6 pb-5 px-6 text-center border-b border-amber-500/20 overflow-hidden">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-slate-200 hover:text-white transition cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Flanking Christmas Trees */}
          <ChristmasTreeSvg className="w-16 h-20 absolute -left-2 bottom-0 opacity-80 pointer-events-none" />
          <ChristmasTreeSvg className="w-16 h-20 absolute -right-2 bottom-0 opacity-80 pointer-events-none" />

          {/* Brand Logo */}
          <div className="relative inline-block">
            <div className="w-24 h-24 rounded-2xl overflow-hidden ring-2 ring-amber-400/70 shadow-[0_0_25px_rgba(250,204,21,0.35)] mx-auto bg-[#5c0b0e]">
              <img
                src="./xgym-logo.jpg"
                alt="XGYM FITNESS — 27A Yên Phúc, TP. Vinh"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute -top-2.5 -right-2.5 text-lg select-none float-slow" aria-hidden="true">
              🎄
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-white tracking-wide mt-3">
            XGYM FITNESS
          </h3>
          <p className="text-[11px] text-amber-200/90 font-medium tracking-wider uppercase">
            27A Yên Phúc · TP. Vinh
          </p>

          <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/35 text-[11px] text-emerald-300 font-medium">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Merry Christmas · Đăng nhập Hội viên / PT / Admin
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Tên đăng nhập / ID vân tay / Số điện thoại
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-amber-400/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                autoFocus
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="VD: 101, 0903412889, hoangnam, admin..."
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Mật khẩu</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-amber-400/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-xl transition cursor-pointer shadow-lg shadow-red-900/40"
          >
            {loading ? 'Đang kiểm tra...' : 'Đăng nhập hệ thống'}
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed pt-1">
            Hội viên mới đăng nhập bằng <strong className="text-slate-200">ID vân tay</strong> hoặc{' '}
            <strong className="text-slate-200">SĐT</strong> (mật khẩu mặc định <code className="text-amber-300">123456</code>).
          </p>
        </form>
      </div>
    </div>
  );
};
