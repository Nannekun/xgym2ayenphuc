import React, { useEffect, useState, useCallback } from 'react';
import {
  Activity,
  Users,
  Fingerprint,
  Smartphone,
  Dumbbell,
  CheckCircle2,
  AlertTriangle,
  Cloud,
} from 'lucide-react';
import type { AppState, GymSettings, Member, RoleMode } from './types';
import { api } from './api';
import { OverviewTab } from './components/OverviewTab';
import { MembersTab } from './components/MembersTab';
import { MemberDetailView } from './components/MemberDetailView';
import { FingerprintSyncTab } from './components/FingerprintSyncTab';
import { MemberPortalView } from './components/MemberPortalView';

type TabId = 'overview' | 'members' | 'fingerprint' | 'portal';

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [role, setRole] = useState<RoleMode>('admin');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const showToast = (type: 'ok' | 'warn', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadState = useCallback(async () => {
    try {
      const data = await api.getState();
      setState(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Không thể tải dữ liệu từ máy chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
    const unsub = api.subscribeState(
      (liveData) => {
        setState(liveData);
        setLoading(false);
        setError(null);
      },
      () => {
        // Fallback already handled by loadState
      }
    );
    return () => unsub();
  }, [loadState]);

  const handleScan = async (deviceUserId: string, source: 'fingerprint' | 'manual' = 'fingerprint') => {
    try {
      const res = await api.scanAttendance(deviceUserId, source);
      await loadState();
      if (res.blocked) {
        showToast('warn', `CHẶN VÀO CỬA: ${res.member.name} — ${res.log.note}`);
      } else {
        const actionLabel = res.log.action === 'check_in' ? 'ĐÃ VÀO PHÒNG' : 'ĐÃ RA VỀ';
        showToast(
          res.log.status === 'warning_expiring' ? 'warn' : 'ok',
          `${res.member.name} (#${res.member.deviceUserId}) — ${actionLabel}. ${res.log.note}`
        );
      }
    } catch (err: any) {
      showToast('warn', err.message || 'Lỗi quẹt vân tay');
    }
  };

  const handleCreateMember = async (payload: Record<string, unknown>) => {
    const created = await api.createMember(payload);
    await loadState();
    showToast('ok', `Đã thêm học viên ${created.name} (ID vân tay #${created.deviceUserId})`);
  };

  const handleUpdateMember = async (id: string, payload: Partial<Member>) => {
    await api.updateMember(id, payload);
    await loadState();
  };

  const handleAddMetric = async (
    id: string,
    payload: { date: string; weightKg: number; bodyFatPct: number; muscleMassKg: number; waistCm: number; note?: string }
  ) => {
    await api.addMetric(id, payload);
    await loadState();
  };

  const handleSaveSettings = async (payload: Partial<GymSettings>) => {
    await api.updateSettings(payload);
    await loadState();
  };

  const handleImportCsv = async (csvText: string) => {
    const res = await api.importCsv(csvText);
    await loadState();
    showToast('ok', `Đã đồng bộ ${res.imported} lượt từ file máy vân tay`);
    return res;
  };

  const handleResetDemo = async () => {
    await api.resetDemo();
    setSelectedMemberId(null);
    await loadState();
    showToast('ok', 'Đã khôi phục dữ liệu mẫu ban đầu');
  };

  const handleRoleSwitch = (nextRole: RoleMode) => {
    setRole(nextRole);
    setSelectedMemberId(null);
    if (nextRole === 'member') {
      setActiveTab('portal');
    } else if (nextRole === 'pt') {
      setActiveTab('members');
    } else {
      setActiveTab('overview');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Đang khởi động hệ thống FitTrack Pro...
      </div>
    );
  }

  if (error || !state) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-300 p-6">
        <AlertTriangle className="w-8 h-8 text-rose-400" />
        <p>{error || 'Không có dữ liệu'}</p>
        <button
          onClick={loadState}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const selectedMember = selectedMemberId
    ? state.members.find((m) => m.id === selectedMemberId) || null
    : null;
  const insideCount = state.members.filter((m) => m.isInsideGym).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight flex items-center gap-2">
                {state.settings.gymName}
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {insideCount}/{state.settings.maxCapacity} đang tập
                </span>
                {api.isCloudEnabled && (
                  <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    <Cloud className="w-3 h-3" />
                    Firebase Cloud
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">Quản lý lưu lượng &amp; Cá nhân hóa học viên</div>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            {[
              { id: 'admin', label: 'Admin / Lễ tân' },
              { id: 'pt', label: 'Huấn luyện viên' },
              { id: 'member', label: 'Góc nhìn Học viên' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => handleRoleSwitch(r.id as RoleMode)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  role === r.id
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Tabs (hidden when viewing Member Portal directly) */}
        {role !== 'member' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto pb-2">
            {[
              { id: 'overview', label: 'Tổng quan & Lưu lượng', icon: Activity },
              { id: 'members', label: `Học viên (${state.members.length})`, icon: Users },
              { id: 'fingerprint', label: 'Kết nối máy vân tay', icon: Fingerprint },
              { id: 'portal', label: 'Xem thử App Học viên', icon: Smartphone },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && !selectedMember;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedMemberId(null);
                    setActiveTab(tab.id as TabId);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in">
          <div
            className={`px-4 py-3 rounded-2xl border shadow-2xl flex items-center gap-3 text-sm ${
              toast.type === 'ok'
                ? 'bg-slate-900 border-emerald-500/40 text-emerald-200'
                : 'bg-slate-900 border-amber-500/40 text-amber-200'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {selectedMember ? (
          <MemberDetailView
            member={selectedMember}
            logs={state.attendanceLogs}
            onBack={() => setSelectedMemberId(null)}
            onUpdateMember={handleUpdateMember}
            onAddMetric={handleAddMetric}
          />
        ) : activeTab === 'overview' ? (
          <OverviewTab
            state={state}
            onScan={handleScan}
            onSelectMember={(m) => setSelectedMemberId(m.id)}
          />
        ) : activeTab === 'members' ? (
          <MembersTab
            members={state.members}
            inactiveAlertDays={state.settings.inactiveAlertDays}
            onSelectMember={(m) => setSelectedMemberId(m.id)}
            onScan={handleScan}
            onCreateMember={handleCreateMember}
          />
        ) : activeTab === 'fingerprint' ? (
          <FingerprintSyncTab
            settings={state.settings}
            onSaveSettings={handleSaveSettings}
            onImportCsv={handleImportCsv}
            onResetDemo={handleResetDemo}
          />
        ) : (
          <MemberPortalView
            members={state.members}
            onUpdateMember={handleUpdateMember}
          />
        )}
      </main>
    </div>
  );
}
