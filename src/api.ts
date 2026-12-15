import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import type { AppState, GymSettings, Member } from '../types';
import { createClientSeed } from './data/seed';
import { daysUntilDate } from './utils/nutrition';
import { firestoreDb, isFirebaseConfigured } from './firebaseConfig';

const STORAGE_KEY = 'xgym_pro_fitness_state_v1';
const GYM_DOC_COLLECTION = 'gyms';
const GYM_DOC_ID = 'xgym2ayenphuc';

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
      const data = snap.data() as AppState;
      writeLocalState(data);
      return data;
    }
    const seed = sanitizeForFirestore(createClientSeed());
    await setDoc(ref, seed);
    writeLocalState(seed);
    return seed;
  }
  return readLocalState();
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
          const data = snap.data() as AppState;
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
      goalType: (payload.goalType as Member['goalType']) || 'fat_loss',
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

  async addMetric(
    id: string,
    payload: { date: string; weightKg: number; bodyFatPct: number; muscleMassKg: number; waistCm: number; note?: string }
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
};
