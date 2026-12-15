import React, { useState } from 'react';
import {
  Fingerprint,
  Save,
  Upload,
  CheckCircle2,
  Terminal,
  Copy,
  RefreshCw,
} from 'lucide-react';
import type { GymSettings } from '../types';

interface Props {
  settings: GymSettings;
  onSaveSettings: (s: Partial<GymSettings>) => Promise<void>;
  onImportCsv: (csvText: string) => Promise<{ imported: number; skipped: number }>;
  onResetDemo: () => Promise<void>;
}

export const FingerprintSyncTab: React.FC<Props> = ({
  settings,
  onSaveSettings,
  onImportCsv,
  onResetDemo,
}) => {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [csvText, setCsvText] = useState('105,2026-12-15T08:05:00\n106,2026-12-15T08:12:00');
  const [importResult, setImportResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const webhookSnippet = `Invoke-RestMethod -Uri "http://localhost:3001/api/attendance/scan" -Method Post -ContentType "application/json" -Body '{"deviceUserId":"101","source":"fingerprint"}'`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleCsvImport = async () => {
    const res = await onImportCsv(csvText);
    setImportResult(`Đã đồng bộ ${res.imported} lượt quẹt vân tay (bỏ qua ${res.skipped} mã chưa gán học viên).`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(webhookSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Device & Gym Capacity Settings */}
      <form onSubmit={handleSave} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400">
            <Fingerprint className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Cấu hình phòng tập &amp; Máy vân tay</h3>
            <p className="text-xs text-slate-400">Tùy chỉnh sức chứa và thông số máy chấm công tại cửa</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Tên phòng tập</label>
            <input
              value={form.gymName}
              onChange={(e) => setForm({ ...form, gymName: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Sức chứa tối đa cùng lúc (người)</label>
            <input
              type="number"
              value={form.maxCapacity}
              onChange={(e) => setForm({ ...form, maxCapacity: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cảnh báo đông khi đạt (%)</label>
            <input
              type="number"
              value={form.warningThresholdPct}
              onChange={(e) => setForm({ ...form, warningThresholdPct: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Dòng máy vân tay ở cửa</label>
            <input
              value={form.deviceBrand}
              onChange={(e) => setForm({ ...form, deviceBrand: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Địa chỉ IP nội bộ máy vân tay</label>
            <input
              value={form.deviceIp}
              onChange={(e) => setForm({ ...form, deviceIp: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Tự động check-out sau (giờ)</label>
            <input
              type="number"
              step="0.5"
              value={form.autoCheckoutHours}
              onChange={(e) => setForm({ ...form, autoCheckoutHours: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cảnh báo nghỉ tập sau (ngày)</label>
            <input
              type="number"
              value={form.inactiveAlertDays}
              onChange={(e) => setForm({ ...form, inactiveAlertDays: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onResetDemo}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Khôi phục dữ liệu mẫu
          </button>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            {saved ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            {saved ? 'Đã lưu cấu hình' : 'Lưu cấu hình'}
          </button>
        </div>
      </form>

      {/* Real Fingerprint Integration Options */}
      <div className="space-y-6">
        {/* Option 1: Real-time Webhook API */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Terminal className="w-4 h-4 text-emerald-400" />
            Cách 1: Kết nối thời gian thực (API Webhook)
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Hầu hết máy chấm công vân tay (ZKTeco, Ronald Jack, Hikvision) đều có thể chạy 1 script nhỏ trên máy tính lễ tân (cùng mạng LAN với máy vân tay IP <code className="text-indigo-300">{form.deviceIp}:{form.devicePort}</code>) để đẩy sự kiện quẹt vân tay về endpoint này ngay lập tức:
          </p>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-emerald-300 break-all">
            POST http://localhost:3001/api/attendance/scan
          </div>
          <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] font-mono text-slate-300 overflow-x-auto">
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              title="Sao chép lệnh test"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <div className="pr-8">{webhookSnippet}</div>
          </div>
          {copied && <span className="text-xs text-emerald-400">Đã sao chép lệnh PowerShell test!</span>}
        </div>

        {/* Option 2: CSV/Log Batch Import */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Upload className="w-4 h-4 text-sky-400" />
            Cách 2: Nhập file log xuất từ máy vân tay (CSV / TXT)
          </div>
          <p className="text-xs text-slate-400">
            Dán dữ liệu xuất từ phần mềm máy chấm công (mỗi dòng: <code className="text-sky-300">ID_Vân_Tay, Thời_Gian</code>) để cập nhật hàng loạt ngay lập tức:
          </p>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-200 outline-none focus:border-sky-500"
          />
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleCsvImport}
              className="bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Đồng bộ dữ liệu log
            </button>
            {importResult && <span className="text-xs text-emerald-400">{importResult}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};
