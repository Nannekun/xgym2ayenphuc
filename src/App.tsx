import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Activity,
  Users,
  Fingerprint,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Cloud,
  LogOut,
  KeyRound,
  ShieldCheck,
  Snowflake,
  Bell,
  Utensils,
  Dumbbell,
  CheckCheck,
  BookOpen,
} from 'lucide-react';
import { formatDateTimeVi } from './utils/nutrition';
import { LibraryPortalPage } from './components/LibraryPortalPage';
import { SnowfallOverlay } from './components/ChristmasDecor';
import type { AppState, AuthSession, GymSettings, Member, StaffAccount, TrialLead } from './types';
import { api, applyAutoCheckout } from './api';
import { OverviewTab } from './components/OverviewTab';
import { MembersTab } from './components/MembersTab';
import { MemberDetailView } from './components/MemberDetailView';
import { FingerprintSyncTab } from './components/FingerprintSyncTab';
import { MemberPortalView } from './components/MemberPortalView';
import { PublicLandingPage } from './components/PublicLandingPage';
import { LoginModal } from './components/LoginModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { AdminAccountsTab } from './components/AdminAccountsTab';

type TabId = 'overview' | 'members' | 'accounts' | 'fingerprint' | 'portal';

const SESSION_KEY = 'xgym_pro_auth_session_v1';

function readSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(() => readSavedSession());
  const [isLibraryRoute, setIsLibraryRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.location.pathname.startsWith('/thu-vien') : false
  );
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const seenActivityIdsRef = useRef<Set<string> | null>(null);
  const sessionRef = useRef<AuthSession | null>(session);
  sessionRef.current = session;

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

  const navigateTo = useCallback((path: '/' | '/thu-vien') => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setIsLibraryRoute(path === '/thu-vien');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsLibraryRoute(window.location.pathname.startsWith('/thu-vien'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    loadState();
    // Run immediate sweep on mount + every 30s to auto-checkout anyone past 1 hour (autoCheckoutHours)
    api.sweepAutoCheckout().catch(() => {});
    const sweepTimer = setInterval(() => {
      api.sweepAutoCheckout().catch(() => {});
    }, 30000);

    const unsub = api.subscribeState(
      (liveData) => {
        const { state: cleaned } = applyAutoCheckout(liveData);
        setState(cleaned);
        setLoading(false);
        setError(null);

        // Real-time notification popup for PT & Admin when a member finishes an exercise or meal
        const acts = cleaned.memberActivities || [];
        if (seenActivityIdsRef.current === null) {
          seenActivityIdsRef.current = new Set(acts.map((a) => a.id));
        } else {
          const curSession = sessionRef.current;
          const newlyArrived = acts.filter((a) => !seenActivityIdsRef.current!.has(a.id));
          for (const ev of newlyArrived) {
            seenActivityIdsRef.current.add(ev.id);
          }
          if (curSession && (curSession.role === 'admin' || curSession.role === 'pt') && newlyArrived.length > 0) {
            const relevant = newlyArrived.find((ev) =>
              curSession.role === 'admin'
                ? true
                : ev.ptName.toLowerCase().includes(curSession.name.toLowerCase()) ||
                  curSession.name.toLowerCase().includes(ev.ptName.toLowerCase())
            );
            if (relevant) {
              const prefix = relevant.type === 'exercise_done' ? '🏋️' : '🍽️';
              showToast('ok', `${prefix} ${relevant.memberName}: ${relevant.title} — ${relevant.detail}`);
            }
          }
        }
      },
      () => {}
    );
    return () => {
      clearInterval(sweepTimer);
      unsub();
    };
  }, [loadState]);

  const handleLogin = async (identifier: string, password: string) => {
    const logged = await api.login(identifier, password);
    setSession(logged);
    localStorage.setItem(SESSION_KEY, JSON.stringify(logged));
    setSelectedMemberId(null);
    if (logged.role === 'pt') {
      setActiveTab('members');
    } else if (logged.role === 'admin') {
      setActiveTab('overview');
    }
    showToast('ok', `Xin chào ${logged.name}!`);
    return logged;
  };

  const handleLogout = () => {
    setSession(null);
    setSelectedMemberId(null);
    localStorage.removeItem(SESSION_KEY);
    showToast('ok', 'Đã đăng xuất khỏi hệ thống');
  };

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
    payload: Omit<import('./types').BodyMetric, 'id'>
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

  // 0. DEDICATED LIBRARY PORTAL ROUTE (/thu-vien) — strictly restricted to Admin & PT
  if (isLibraryRoute) {
    const canAccessLibrary = session && (session.role === 'admin' || session.role === 'pt');
    if (canAccessLibrary) {
      return <LibraryPortalPage onBackHome={() => navigateTo('/')} />;
    }
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-6">
        <div className="bg-[#121215] border border-red-800/40 rounded-3xl max-w-md w-full p-7 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl overflow-hidden ring-1 ring-red-600/60 mx-auto bg-[#5c0b0e]">
            <img src="./xgym-logo.jpg" alt="XGYM FITNESS" className="w-full h-full object-cover" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-white">Thư Viện Nội Bộ XGYM FITNESS</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Khu vực Thư viện Bài tập, Giáo án &amp; Tính Calo hiện chỉ cấp quyền truy cập cho tài khoản{' '}
              <strong className="text-red-300">Admin</strong> và <strong className="text-red-300">Huấn luyện viên (PT)</strong>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            {!session && (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                Đăng nhập Admin / PT
              </button>
            )}
            <button
              onClick={() => navigateTo('/')}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-medium cursor-pointer"
            >
              ← Quay lại trang chính
            </button>
          </div>
        </div>
        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onLogin={handleLogin}
          />
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Đang tải hệ thống XGYM PRO FITNESS...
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

  const insideCount = state.members.filter((m) => m.isInsideGym).length;

  // 1. PUBLIC VISITOR (NOT LOGGED IN) -> Brand Landing Page only!
  if (!session) {
    return (
      <>
        <PublicLandingPage
          settings={state.settings}
          insideCount={insideCount}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((v) => !v)}
          onOpenLogin={() => setShowLoginModal(true)}
          onSubmitLead={async (payload) => {
            await api.submitTrialLead(payload);
            await loadState();
          }}
        />
        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onLogin={handleLogin}
          />
        )}
      </>
    );
  }

  // Filter members by role: PT only sees assigned trainees, Admin sees all
  const visibleMembers =
    session.role === 'pt'
      ? state.members.filter(
          (m) =>
            m.ptName.toLowerCase().includes(session.name.toLowerCase()) ||
            session.name.toLowerCase().includes(m.ptName.toLowerCase())
        )
      : state.members;

  const ptNames = (state.staffAccounts || [])
    .filter((s) => s.role === 'pt' && s.active)
    .map((s) => s.name);

  const handleDeleteMember = async (id: string, name: string) => {
    await api.deleteMember(id);
    if (selectedMemberId === id) setSelectedMemberId(null);
    await loadState();
    showToast('ok', `Đã xóa học viên ${name} khỏi hệ thống`);
  };

  const handleResetMemberPassword = async (id: string, newPwd: string) => {
    await api.resetMemberPassword(id, newPwd);
    await loadState();
    showToast('ok', 'Đã cập nhật mật khẩu học viên');
  };

  const handleCheckoutAll = async () => {
    const count = await api.checkoutAll();
    await loadState();
    showToast('ok', `Đã chốt ca cuối ngày cho ${count} học viên`);
  };

  const selectedMember = selectedMemberId
    ? visibleMembers.find((m) => m.id === selectedMemberId) || null
    : null;

  const newLeadsCount = (state.trialLeads || []).filter((l) => l.status === 'new').length;

  // Real-time activities visible to current PT or Admin
  const visibleActivities = (state.memberActivities || []).filter((ev) => {
    if (session.role === 'admin') return true;
    if (session.role === 'pt') {
      return (
        ev.ptName.toLowerCase().includes(session.name.toLowerCase()) ||
        session.name.toLowerCase().includes(ev.ptName.toLowerCase())
      );
    }
    return false;
  });
  const unreadActivities = visibleActivities.filter((ev) => !ev.readByPt);

  const roleBadge =
    session.role === 'admin'
      ? { label: 'Admin', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
      : session.role === 'pt'
      ? { label: 'Huấn luyện viên', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' }
      : { label: 'Hội viên', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative">
      <SnowfallOverlay enabled={snowEnabled} />
      {/* Authenticated Navbar — Minimalist Black & Red */}
      <header className="sticky top-0 z-30 bg-[#09090b]/95 backdrop-blur-md border-b border-red-900/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden ring-1 ring-red-600/60 shrink-0 bg-[#5c0b0e]">
              <img src="./xgym-logo.jpg" alt="XGYM FITNESS" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight flex items-center gap-2">
                <span className="truncate max-w-[180px] sm:max-w-none">{state.settings.gymName}</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {insideCount}/{state.settings.maxCapacity} đang tập
                </span>
                {api.isCloudEnabled && (
                  <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    <Cloud className="w-3 h-3" />
                    Firebase Cloud
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className={`px-1.5 py-0.2 rounded border text-[10px] font-semibold ${roleBadge.cls}`}>
                  {roleBadge.label}
                </span>
                <span className="text-slate-300 font-medium">{session.name}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            {(session.role === 'pt' || session.role === 'admin') && (
              <button
                onClick={() => navigateTo('/thu-vien')}
                title="Mở trang Thư viện Bài tập, Giáo án & Tính Calo (/thu-vien)"
                className="text-xs px-3 py-1.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 border border-red-600/40 text-red-200 flex items-center gap-1.5 transition cursor-pointer font-medium"
              >
                <BookOpen className="w-3.5 h-3.5 text-red-400" />
                <span className="hidden sm:inline">Thư viện &amp; Calo</span>
              </button>
            )}
            {(session.role === 'pt' || session.role === 'admin') && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifPanel((v) => !v)}
                  title="Thông báo học viên hoàn thành bài tập & bữa ăn (Real-time)"
                  className={`relative p-1.5 rounded-xl border transition cursor-pointer ${
                    unreadActivities.length > 0
                      ? 'bg-red-600/20 border-red-500/60 text-red-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {unreadActivities.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                      {unreadActivities.length > 9 ? '9+' : unreadActivities.length}
                    </span>
                  )}
                </button>

                {showNotifPanel && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-3.5 border-b border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          Hoạt động học viên Real-time
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {unreadActivities.length > 0
                            ? `${unreadActivities.length} thông báo mới chưa xem`
                            : 'Đã xem tất cả thông báo'}
                        </div>
                      </div>
                      {unreadActivities.length > 0 && (
                        <button
                          onClick={async () => {
                            await api.markActivitiesRead(unreadActivities.map((a) => a.id));
                            await loadState();
                          }}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Đã xem hết
                        </button>
                      )}
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/80">
                      {visibleActivities.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          Chưa có thông báo nào. Khi học viên tick hoàn thành bài tập hoặc bữa ăn trên điện thoại, thông báo sẽ nhảy lên ngay tại đây!
                        </div>
                      ) : (
                        visibleActivities.slice(0, 25).map((ev) => (
                          <div
                            key={ev.id}
                            onClick={async () => {
                              if (!ev.readByPt) {
                                await api.markActivitiesRead([ev.id]);
                                await loadState();
                              }
                              setSelectedMemberId(ev.memberId);
                              setShowNotifPanel(false);
                            }}
                            className={`p-3.5 flex items-start gap-3 cursor-pointer transition hover:bg-slate-800/50 ${
                              !ev.readByPt ? 'bg-red-950/20' : ''
                            }`}
                          >
                            <div
                              className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                                ev.type === 'exercise_done'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {ev.type === 'exercise_done' ? (
                                <Dumbbell className="w-4 h-4" />
                              ) : (
                                <Utensils className="w-4 h-4" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-white truncate">
                                  {ev.memberName}
                                </span>
                                <span className="text-[10px] text-slate-500 shrink-0">
                                  {formatDateTimeVi(ev.timestamp)}
                                </span>
                              </div>
                              <div className="text-xs text-slate-200 mt-0.5">{ev.title}</div>
                              <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                                {ev.detail}
                              </div>
                            </div>
                            {!ev.readByPt && (
                              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5" />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setSnowEnabled((v) => !v)}
              title={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
              className={`p-1.5 rounded-xl border transition cursor-pointer ${
                snowEnabled
                  ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setShowPwdModal(true)}
              className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center gap-1.5 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Đổi MK</span>
            </button>
            <button
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* Role-specific Navigation Tabs */}
        {session.role === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto pb-2">
            {[
              { id: 'overview', label: 'Tổng quan & Lưu lượng', icon: Activity },
              { id: 'members', label: `Học viên (${state.members.length})`, icon: Users },
              {
                id: 'accounts',
                label: newLeadsCount > 0 ? `Tài khoản & Khách mới (${newLeadsCount})` : 'Tài khoản & Khách mới',
                icon: ShieldCheck,
              },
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

        {session.role === 'pt' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto pb-2">
            <button
              onClick={() => {
                setSelectedMemberId(null);
                setActiveTab('members');
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 bg-slate-800 text-white border border-slate-700 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              Học viên của tôi ({visibleMembers.length})
            </button>
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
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

      {/* Main Content — strictly scoped by role */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {session.role === 'member' ? (
          <MemberPortalView
            members={state.members}
            lockedMemberId={session.id}
            onUpdateMember={handleUpdateMember}
            onLogMemberActivity={async (memberId, payload, activity) => {
              await api.logMemberActivity(memberId, payload, activity);
              await loadState();
            }}
          />
        ) : selectedMember ? (
          <MemberDetailView
            member={selectedMember}
            isAdmin={session.role === 'admin'}
            logs={state.attendanceLogs}
            onBack={() => setSelectedMemberId(null)}
            onUpdateMember={handleUpdateMember}
            onAddMetric={handleAddMetric}
            onDeleteMember={session.role === 'admin' ? handleDeleteMember : undefined}
          />
        ) : session.role === 'pt' ? (
          <MembersTab
            members={visibleMembers}
            isAdmin={false}
            ptNames={ptNames}
            inactiveAlertDays={state.settings.inactiveAlertDays}
            onSelectMember={(m) => setSelectedMemberId(m.id)}
            onScan={handleScan}
            onCreateMember={handleCreateMember}
          />
        ) : activeTab === 'overview' ? (
          <OverviewTab
            state={state}
            onScan={handleScan}
            onSelectMember={(m) => setSelectedMemberId(m.id)}
            onCheckoutAll={handleCheckoutAll}
          />
        ) : activeTab === 'members' ? (
          <MembersTab
            members={state.members}
            isAdmin={true}
            ptNames={ptNames}
            inactiveAlertDays={state.settings.inactiveAlertDays}
            onSelectMember={(m) => setSelectedMemberId(m.id)}
            onScan={handleScan}
            onCreateMember={handleCreateMember}
            onDeleteMember={handleDeleteMember}
            onResetMemberPassword={handleResetMemberPassword}
          />
        ) : activeTab === 'accounts' ? (
          <AdminAccountsTab
            staffAccounts={state.staffAccounts || []}
            trialLeads={state.trialLeads || []}
            onCreateStaff={async (payload: Omit<StaffAccount, 'id'>) => {
              await api.createStaffAccount(payload);
              await loadState();
              showToast('ok', `Đã cấp tài khoản cho ${payload.name}`);
            }}
            onUpdateStaff={async (id: string, payload: Partial<StaffAccount>) => {
              await api.updateStaffAccount(id, payload);
              await loadState();
              showToast('ok', 'Đã cập nhật tài khoản nhân sự');
            }}
            onDeleteStaff={async (id: string, name: string) => {
              await api.deleteStaffAccount(id);
              await loadState();
              showToast('ok', `Đã xóa tài khoản ${name} và chuyển học viên về chưa gán PT`);
            }}
            onUpdateLeadStatus={async (leadId: string, status: TrialLead['status']) => {
              await api.updateLeadStatus(leadId, status);
              await loadState();
            }}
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
            onLogMemberActivity={async (memberId, payload, activity) => {
              await api.logMemberActivity(memberId, payload, activity);
              await loadState();
            }}
          />
        )}
      </main>

      {showPwdModal && (
        <ChangePasswordModal
          onClose={() => setShowPwdModal(false)}
          onChangePassword={async (oldPwd, newPwd) => {
            await api.changePassword(session, oldPwd, newPwd);
            showToast('ok', 'Đã đổi mật khẩu thành công!');
          }}
        />
      )}
    </div>
  );
}
