import type { AppState, GymSettings, Member } from '../types';
import { createClientSeed } from './data/seed';
import { daysUntilDate } from './utils/nutrition';

const STORAGE_KEY = 'xgym_pro_fitness_state_v1';

// Use local Express API only when running on localhost dev server;
// on GitHub Pages / static hosting, operate seamlessly with localStorage.
function isLocalhost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function tryLocalApi<T>(url: string, options?: RequestInit): Promise<T | null> {
  if (!isLocalhost()) return null;
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Lỗi máy chủ');
    }
    return (await res.json()) as T;
  } catch (err: any) {
    // If server returned a domain error (like 404 fingerprint ID not found), rethrow it
    if (err instanceof Error && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    return null;
  }
}

export const api = {
  async getState(): Promise<AppState> {
    const remote = await tryLocalApi<AppState>('/api/state');
    if (remote) return remote;
    return readLocalState();
  },

  async createMember(payload: Record<string, unknown>): Promise<Member> {
    const remote = await tryLocalApi<Member>('/api/members', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (remote) return remote;

    const db = readLocalState();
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
    writeLocalState(db);
    return member;
  },

  async updateMember(id: string, payload: Partial<Member>): Promise<Member> {
    const remote = await tryLocalApi<Member>(`/api/members/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (remote) return remote;

    const db = readLocalState();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Không tìm thấy học viên');
    db.members[idx] = { ...db.members[idx], ...payload, id };
    writeLocalState(db);
    return db.members[idx];
  },

  async addMetric(
    id: string,
    payload: { date: string; weightKg: number; bodyFatPct: number; muscleMassKg: number; waistCm: number; note?: string }
  ): Promise<Member> {
    const remote = await tryLocalApi<Member>(`/api/members/${id}/metrics`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (remote) return remote;

    const db = readLocalState();
    const member = db.members.find((m) => m.id === id);
    if (!member) throw new Error('Không tìm thấy học viên');
    member.metrics.push({ id: 'm-' + Date.now(), ...payload });
    member.metrics.sort((a, b) => a.date.localeCompare(b.date));
    writeLocalState(db);
    return member;
  },

  async scanAttendance(deviceUserId: string, source: 'fingerprint' | 'manual' = 'fingerprint') {
    const remote = await tryLocalApi<{ blocked: boolean; log: any; member: Member }>('/api/attendance/scan', {
      method: 'POST',
      body: JSON.stringify({ deviceUserId, source }),
    });
    if (remote) return remote;

    const db = readLocalState();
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
      writeLocalState(db);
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
    writeLocalState(db);
    return { blocked: false, log, member };
  },

  async importCsv(csvText: string): Promise<{ imported: number; skipped: number }> {
    const remote = await tryLocalApi<{ imported: number; skipped: number }>('/api/attendance/import-csv', {
      method: 'POST',
      body: JSON.stringify({ csvText }),
    });
    if (remote) return remote;

    const db = readLocalState();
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
    writeLocalState(db);
    return { imported, skipped };
  },

  async updateSettings(payload: Partial<GymSettings>): Promise<GymSettings> {
    const remote = await tryLocalApi<GymSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (remote) return remote;

    const db = readLocalState();
    db.settings = { ...db.settings, ...payload };
    writeLocalState(db);
    return db.settings;
  },

  async resetDemo(): Promise<AppState> {
    const remote = await tryLocalApi<AppState>('/api/reset', { method: 'POST' });
    if (remote) return remote;

    const initial = createClientSeed();
    writeLocalState(initial);
    return initial;
  },
};
