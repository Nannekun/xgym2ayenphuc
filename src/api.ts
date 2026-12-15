import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import type {
  AppState,
  AuthSession,
  GymSettings,
  Member,
  MemberActivityEvent,
  StaffAccount,
  TrialLead,
} from '../types';
import { createClientSeed } from './data/seed';
import { daysUntilDate, normalizeGoalType } from './utils/nutrition';
import { firestoreDb, isFirebaseConfigured } from './firebaseConfig';

const STORAGE_KEY = 'xgym_pro_fitness_state_v1';
const GYM_DOC_COLLECTION = 'gyms';
const GYM_DOC_ID = 'xgym2ayenphuc';

function normalizePhone(s: string) {
  return s.replace(/\s+/g, '').replace(/[^0-9]/g, '');
}

function ensureAuthDefaults(data: AppState): AppState {
  const seed = createClientSeed();
  const fixedGymName = data.settings?.gymName?.includes('2A Yên Phúc')
    ? data.settings.gymName.replace('2A Yên Phúc', '27A Yên Phúc')
    : data.settings?.gymName || seed.settings.gymName;
  // Default auto-checkout to 1 hour if previously set to legacy 2.5h default
  const autoCheckoutHours =
    !data.settings?.autoCheckoutHours || data.settings.autoCheckoutHours === 2.5
      ? 1
      : data.settings.autoCheckoutHours;
  const staffList = (data.staffAccounts && data.staffAccounts.length > 0 ? data.staffAccounts : seed.staffAccounts || []).map(
    (s) => (s.name.includes('2A Yên Phúc') ? { ...s, name: s.name.replace('2A Yên Phúc', '27A Yên Phúc') } : s)
  );
  const migratedMembers = (data.members || []).map((m) => ({
    ...m,
    goalType: normalizeGoalType(m.goalType, m.gender),
  }));
  const migratedLeads = (data.trialLeads || []).map((l) => ({
    ...l,
    goalType: normalizeGoalType(l.goalType, 'male'),
  }));
  return {
    ...data,
    settings: { ...data.settings, gymName: fixedGymName, autoCheckoutHours },
    members: migratedMembers,
    staffAccounts: staffList,
    trialLeads: migratedLeads,
    memberActivities: data.memberActivities || [],
  };
}

/**
 * Pure helper: checks if any currently inside member has exceeded autoCheckoutHours (default 1h).
 * Returns { state, checkedOutCount }.
 */
export function applyAutoCheckout(data: AppState): { state: AppState; checkedOutCount: number } {
  const hours = data.settings?.autoCheckoutHours || 1;
  const maxMs = hours * 60 * 60 * 1000;
  const now = Date.now();
  let checkedOutCount = 0;
  const newLogs = [...(data.attendanceLogs || [])];

  const updatedMembers = (data.members || []).map((m) => {
    if (!m.isInsideGym || !m.lastCheckIn) return m;
    const checkInMs = new Date(m.lastCheckIn).getTime();
    if (Number.isNaN(checkInMs)) return m;
    if (now - checkInMs >= maxMs) {
      checkedOutCount++;
      const autoOutIso = new Date(checkInMs + maxMs).toISOString();
      newLogs.unshift({
        id: `log-auto-${m.id}-${checkInMs}`,
        memberId: m.id,
        memberName: m.name,
        deviceUserId: m.deviceUserId,
        action: 'check_out',
        timestamp: autoOutIso,
        source: 'manual',
        status: 'ok',
        note: `Tự động check-out sau ${hours} giờ`,
      });
      return {
        ...m,
        isInsideGym: false,
        lastCheckOut: autoOutIso,
      };
    }
    return m;
  });

  if (checkedOutCount === 0) {
    return { state: data, checkedOutCount: 0 };
  }

  return {
    state: {
      ...data,
      members: updatedMembers,
      attendanceLogs: newLogs.slice(0, 100),
    },
    checkedOutCount,
  };
}

function sanitizeForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

function readLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch {
    // ignore corrupted storage
  }
  const initial = createClientSeed();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function writeLocalState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

async function readState(): Promise<AppState> {
  if (firestoreDb) {
    const ref = doc(firestoreDb, GYM_DOC_COLLECTION, GYM_DOC_ID);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = ensureAuthDefaults(snap.data() as AppState);
      writeLocalState(data);
      return data;
    }
    const seed = sanitizeForFirestore(createClientSeed());
    await setDoc(ref, seed);
    writeLocalState(seed);
    return seed;
  }
  return ensureAuthDefaults(readLocalState());
}

async function persistState(state: AppState): Promise<void> {
  const clean = sanitizeForFirestore(state);
  writeLocalState(clean);
  if (firestoreDb) {
    const ref = doc(firestoreDb, GYM_DOC_COLLECTION, GYM_DOC_ID);
    await setDoc(ref, clean);
  }
}

export const api = {
  isCloudEnabled: isFirebaseConfigured,

  async getState(): Promise<AppState> {
    return readState();
  },

  subscribeState(onChange: (state: AppState) => void, onError?: (err: Error) => void): () => void {
    if (!firestoreDb) return () => {};
    const ref = doc(firestoreDb, GYM_DOC_COLLECTION, GYM_DOC_ID);
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = ensureAuthDefaults(snap.data() as AppState);
          writeLocalState(data);
          onChange(data);
        }
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  async createMember(payload: Record<string, unknown>): Promise<Member> {
    const db = await readState();
    const deviceUserId =
      String(payload.deviceUserId || '').trim() ||
      String(Math.max(100, ...db.members.map((m) => Number.parseInt(m.deviceUserId, 10) || 100)) + 1);

    const member: Member = {
      id: 'mem-' + Date.now(),
      deviceUserId,
      password: String(payload.password || '123456').trim() || '123456',
      name: String(payload.name || 'Học viên mới'),
      phone: String(payload.phone || ''),
      gender: (payload.gender as 'male' | 'female') || 'male',
      age: Number(payload.age) || 25,
      heightCm: Number(payload.heightCm) || 170,
      activityLevel: (payload.activityLevel as Member['activityLevel']) || 'moderate',
      membershipPlan: String(payload.membershipPlan || 'Gói 3 tháng'),
      expiryDate:
        String(payload.expiryDate || '') ||
        new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
      ptName: String(payload.ptName || 'Tự tập'),
      goalType: normalizeGoalType(payload.goalType as string, (payload.gender as 'male' | 'female') || 'male'),
      goalSummary: String(payload.goalSummary || 'Cải thiện vóc dáng và sức khỏe tổng thể'),
      targetWeightKg: Number(payload.targetWeightKg) || 65,
      targetBodyFatPct: Number(payload.targetBodyFatPct) || 18,
      injuries: String(payload.injuries || 'Không'),
      isInsideGym: false,
      lastCheckIn: null,
      lastCheckOut: null,
      totalSessionsThisMonth: 0,
      metrics: payload.initialWeightKg
        ? [
            {
              id: 'm-' + Date.now(),
              date: new Date().toISOString().slice(0, 10),
              weightKg: Number(payload.initialWeightKg),
              bodyFatPct: Number(payload.initialBodyFatPct) || 22,
              muscleMassKg: Number(payload.initialMuscleMassKg) || 30,
              waistCm: Number(payload.initialWaistCm) || 82,
              note: 'Chỉ số đầu vào',
            },
          ]
        : [],
      workoutPlan: (payload.workoutPlan as Member['workoutPlan']) || [
        {
          day: 'Thứ 2',
          focus: 'Toàn thân cơ bản',
          exercises: [
            { id: 'ex-' + Date.now(), name: 'Goblet Squat', sets: 3, reps: '12', weight: '10kg', restSec: 60 },
          ],
        },
      ],
      nutritionPlan: (payload.nutritionPlan as Member['nutritionPlan']) || {
        bmr: 1600,
        tdee: 2200,
        targetCalories: 1900,
        proteinG: 140,
        carbsG: 190,
        fatG: 62,
        waterLiters: 2.5,
        notes: 'Ăn đủ đạm, uống đủ nước mỗi ngày.',
        meals: [],
      },
    };

    db.members.unshift(member);
    await persistState(db);
    return member;
  },

  async updateMember(id: string, payload: Partial<Member>): Promise<Member> {
    const db = await readState();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Không tìm thấy học viên');
    db.members[idx] = { ...db.members[idx], ...payload, id };
    await persistState(db);
    return db.members[idx];
  },

  async deleteMember(id: string): Promise<void> {
    const db = await readState();
    db.members = db.members.filter((m) => m.id !== id);
    await persistState(db);
  },

  async resetMemberPassword(id: string, newPassword: string): Promise<void> {
    if (newPassword.trim().length < 4) {
      throw new Error('Mật khẩu cần ít nhất 4 ký tự.');
    }
    const db = await readState();
    const member = db.members.find((m) => m.id === id);
    if (!member) throw new Error('Không tìm thấy học viên');
    member.password = newPassword.trim();
    await persistState(db);
  },

  async checkoutAll(): Promise<number> {
    const db = await readState();
    const nowIso = new Date().toISOString();
    let count = 0;
    for (const m of db.members) {
      if (m.isInsideGym) {
        m.isInsideGym = false;
        m.lastCheckOut = nowIso;
        db.attendanceLogs.unshift({
          id: 'log-' + Date.now() + '-' + count,
          memberId: m.id,
          memberName: m.name,
          deviceUserId: m.deviceUserId,
          action: 'check_out',
          timestamp: nowIso,
          source: 'manual',
          status: 'ok',
          note: 'Admin chốt ca cuối ngày',
        });
        count++;
      }
    }
    db.attendanceLogs = db.attendanceLogs.slice(0, 100);
    await persistState(db);
    return count;
  },

  async addMetric(
    id: string,
    payload: Omit<import('../types').BodyMetric, 'id'>
  ): Promise<Member> {
    const db = await readState();
    const member = db.members.find((m) => m.id === id);
    if (!member) throw new Error('Không tìm thấy học viên');
    member.metrics.push({ id: 'm-' + Date.now(), ...payload });
    member.metrics.sort((a, b) => a.date.localeCompare(b.date));
    await persistState(db);
    return member;
  },

  async scanAttendance(deviceUserId: string, source: 'fingerprint' | 'manual' = 'fingerprint') {
    const db = await readState();
    const member = db.members.find(
      (m) => String(m.deviceUserId).trim() === String(deviceUserId).trim() || m.id === deviceUserId
    );
    if (!member) {
      throw new Error(`Không tìm thấy mã vân tay "${deviceUserId}" trong hệ thống`);
    }

    const nowIso = new Date().toISOString();
    const remainingDays = daysUntilDate(member.expiryDate);

    if (!member.isInsideGym && remainingDays < 0) {
      const blockedLog = {
        id: 'log-' + Date.now(),
        memberId: member.id,
        memberName: member.name,
        deviceUserId: member.deviceUserId,
        action: 'check_in' as const,
        timestamp: nowIso,
        source,
        status: 'expired_blocked' as const,
        note: `Gói tập đã hết hạn ${Math.abs(remainingDays)} ngày — Cần gia hạn tại quầy`,
      };
      db.attendanceLogs.unshift(blockedLog);
      db.attendanceLogs = db.attendanceLogs.slice(0, 100);
      await persistState(db);
      return { blocked: true, log: blockedLog, member };
    }

    const action: 'check_in' | 'check_out' = member.isInsideGym ? 'check_out' : 'check_in';
    member.isInsideGym = action === 'check_in';
    if (action === 'check_in') {
      member.lastCheckIn = nowIso;
      member.totalSessionsThisMonth = (member.totalSessionsThisMonth || 0) + 1;
    } else {
      member.lastCheckOut = nowIso;
    }

    const status: 'ok' | 'warning_expiring' = remainingDays <= 7 ? 'warning_expiring' : 'ok';
    const note =
      action === 'check_out'
        ? source === 'fingerprint'
          ? 'Quẹt vân tay ra về'
          : 'Lễ tân xác nhận ra về'
        : remainingDays <= 7
        ? `Còn ${remainingDays} ngày hết hạn gói tập`
        : source === 'fingerprint'
        ? 'Quẹt vân tay cửa chính'
        : 'Lễ tân check-in thủ công';

    const log = {
      id: 'log-' + Date.now(),
      memberId: member.id,
      memberName: member.name,
      deviceUserId: member.deviceUserId,
      action,
      timestamp: nowIso,
      source,
      status,
      note,
    };

    db.attendanceLogs.unshift(log);
    db.attendanceLogs = db.attendanceLogs.slice(0, 100);
    await persistState(db);
    return { blocked: false, log, member };
  },

  async importCsv(csvText: string): Promise<{ imported: number; skipped: number }> {
    const db = await readState();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let imported = 0;
    let skipped = 0;
    for (const line of lines) {
      if (/user|id|ma/i.test(line) && !/^\d+/.test(line)) continue;
      const parts = line.split(/[,\t;]+/).map((p) => p.trim());
      const deviceUserId = parts[0];
      const ts = parts[1] ? new Date(parts[1]) : new Date();
      const member = db.members.find((m) => String(m.deviceUserId) === String(deviceUserId));
      if (!member) {
        skipped++;
        continue;
      }
      const action: 'check_in' | 'check_out' = member.isInsideGym ? 'check_out' : 'check_in';
      member.isInsideGym = action === 'check_in';
      const iso = Number.isNaN(ts.getTime()) ? new Date().toISOString() : ts.toISOString();
      if (action === 'check_in') {
        member.lastCheckIn = iso;
        member.totalSessionsThisMonth = (member.totalSessionsThisMonth || 0) + 1;
      } else {
        member.lastCheckOut = iso;
      }
      db.attendanceLogs.unshift({
        id: 'log-' + Date.now() + '-' + imported,
        memberId: member.id,
        memberName: member.name,
        deviceUserId: member.deviceUserId,
        action,
        timestamp: iso,
        source: 'csv_import',
        status: 'ok',
        note: 'Đồng bộ từ file máy vân tay',
      });
      imported++;
    }
    db.attendanceLogs = db.attendanceLogs.slice(0, 100);
    await persistState(db);
    return { imported, skipped };
  },

  async updateSettings(payload: Partial<GymSettings>): Promise<GymSettings> {
    const db = await readState();
    db.settings = { ...db.settings, ...payload };
    await persistState(db);
    return db.settings;
  },

  async resetDemo(): Promise<AppState> {
    const initial = createClientSeed();
    await persistState(initial);
    return initial;
  },

  async login(identifier: string, password: string): Promise<AuthSession> {
    const db = await readState();
    const idTrim = identifier.trim();
    const idLower = idTrim.toLowerCase();
    const idPhone = normalizePhone(idTrim);

    // 1. Check Admin & PT staff accounts
    const staff = (db.staffAccounts || []).find(
      (s) => s.username.toLowerCase() === idLower && s.active
    );
    if (staff) {
      if (staff.password !== password) {
        throw new Error('Mật khẩu không đúng. Vui lòng thử lại.');
      }
      return {
        role: staff.role,
        id: staff.id,
        name: staff.name,
        username: staff.username,
      };
    }

    // 2. Check Member accounts (by deviceUserId or phone)
    const member = db.members.find(
      (m) =>
        m.deviceUserId.trim().toLowerCase() === idLower ||
        (idPhone.length >= 8 && normalizePhone(m.phone) === idPhone)
    );
    if (member) {
      const memberPwd = member.password || '123456';
      if (memberPwd !== password) {
        throw new Error('Mật khẩu học viên không đúng (mặc định là 123456).');
      }
      return {
        role: 'member',
        id: member.id,
        name: member.name,
        username: member.deviceUserId,
      };
    }

    throw new Error('Không tìm thấy tài khoản (nhập tên đăng nhập, ID vân tay hoặc SĐT).');
  },

  async changePassword(session: AuthSession, oldPassword: string, newPassword: string): Promise<void> {
    if (newPassword.trim().length < 4) {
      throw new Error('Mật khẩu mới cần ít nhất 4 ký tự.');
    }
    const db = await readState();
    if (session.role === 'member') {
      const m = db.members.find((x) => x.id === session.id);
      if (!m) throw new Error('Không tìm thấy học viên.');
      if ((m.password || '123456') !== oldPassword) {
        throw new Error('Mật khẩu hiện tại không đúng.');
      }
      m.password = newPassword.trim();
    } else {
      const s = (db.staffAccounts || []).find((x) => x.id === session.id);
      if (!s) throw new Error('Không tìm thấy tài khoản.');
      if (s.password !== oldPassword) {
        throw new Error('Mật khẩu hiện tại không đúng.');
      }
      s.password = newPassword.trim();
    }
    await persistState(db);
  },

  async createStaffAccount(payload: Omit<StaffAccount, 'id'>): Promise<StaffAccount> {
    const db = await readState();
    const list = db.staffAccounts || [];
    if (list.some((s) => s.username.toLowerCase() === payload.username.trim().toLowerCase())) {
      throw new Error('Tên đăng nhập này đã tồn tại.');
    }
    const created: StaffAccount = {
      ...payload,
      id: 'staff-' + Date.now(),
      username: payload.username.trim().toLowerCase(),
    };
    db.staffAccounts = [...list, created];
    await persistState(db);
    return created;
  },

  async updateStaffAccount(id: string, payload: Partial<StaffAccount>): Promise<void> {
    const db = await readState();
    db.staffAccounts = (db.staffAccounts || []).map((s) => (s.id === id ? { ...s, ...payload, id } : s));
    await persistState(db);
  },

  async deleteStaffAccount(id: string): Promise<void> {
    const db = await readState();
    const target = (db.staffAccounts || []).find((s) => s.id === id);
    if (target?.username === 'admin') {
      throw new Error('Không thể xóa tài khoản Admin gốc.');
    }
    db.staffAccounts = (db.staffAccounts || []).filter((s) => s.id !== id);
    // Reassign any members who were assigned to the deleted PT
    if (target && target.role === 'pt') {
      db.members = db.members.map((m) =>
        m.ptName.toLowerCase() === target.name.toLowerCase()
          ? { ...m, ptName: 'Tự tập (Chưa gán PT)' }
          : m
      );
    }
    await persistState(db);
  },

  async submitTrialLead(payload: Omit<TrialLead, 'id' | 'createdAt' | 'status'>): Promise<TrialLead> {
    const db = await readState();
    const lead: TrialLead = {
      ...payload,
      id: 'lead-' + Date.now(),
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    db.trialLeads = [lead, ...(db.trialLeads || [])];
    await persistState(db);
    return lead;
  },

  async updateLeadStatus(leadId: string, status: TrialLead['status']): Promise<void> {
    const db = await readState();
    db.trialLeads = (db.trialLeads || []).map((l) => (l.id === leadId ? { ...l, status } : l));
    await persistState(db);
  },

  async logMemberActivity(
    memberId: string,
    payload: Partial<Member>,
    activity?: Omit<MemberActivityEvent, 'id' | 'timestamp' | 'readByPt'>
  ): Promise<void> {
    const db = await readState();
    const idx = db.members.findIndex((m) => m.id === memberId);
    if (idx === -1) throw new Error('Không tìm thấy học viên');
    db.members[idx] = { ...db.members[idx], ...payload, id: memberId };

    if (activity) {
      const ev: MemberActivityEvent = {
        ...activity,
        id: 'act-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        timestamp: new Date().toISOString(),
        readByPt: false,
      };
      db.memberActivities = [ev, ...(db.memberActivities || [])].slice(0, 100);
    }

    await persistState(db);
  },

  async markActivitiesRead(activityIds: string[]): Promise<void> {
    if (activityIds.length === 0) return;
    const idSet = new Set(activityIds);
    const db = await readState();
    db.memberActivities = (db.memberActivities || []).map((a) =>
      idSet.has(a.id) ? { ...a, readByPt: true } : a
    );
    await persistState(db);
  },

  async sweepAutoCheckout(): Promise<number> {
    const db = await readState();
    const { state: next, checkedOutCount } = applyAutoCheckout(db);
    if (checkedOutCount > 0) {
      await persistState(next);
    }
    return checkedOutCount;
  },
};
