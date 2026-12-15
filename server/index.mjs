import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialSeed } from './seed.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function saveDb(state) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
}

function daysUntil(dateStr) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Get full application state
app.get('/api/state', (_req, res) => {
  const db = ensureDb();
  res.json(db);
});

// Create new member
app.post('/api/members', (req, res) => {
  const db = ensureDb();
  const payload = req.body;
  const newId = 'mem-' + Date.now();
  const deviceUserId =
    payload.deviceUserId?.trim() ||
    String(
      Math.max(100, ...db.members.map((m) => Number.parseInt(m.deviceUserId, 10) || 100)) + 1
    );

  const member = {
    id: newId,
    deviceUserId,
    name: payload.name || 'Học viên mới',
    phone: payload.phone || '',
    gender: payload.gender || 'male',
    age: Number(payload.age) || 25,
    heightCm: Number(payload.heightCm) || 170,
    activityLevel: payload.activityLevel || 'moderate',
    membershipPlan: payload.membershipPlan || 'Gói 3 tháng',
    expiryDate: payload.expiryDate || new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    ptName: payload.ptName || 'Tự tập',
    goalType: payload.goalType || 'fat_loss',
    goalSummary: payload.goalSummary || 'Cải thiện vóc dáng và sức khỏe tổng thể',
    targetWeightKg: Number(payload.targetWeightKg) || 65,
    targetBodyFatPct: Number(payload.targetBodyFatPct) || 18,
    injuries: payload.injuries || 'Không',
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
    workoutPlan: payload.workoutPlan || [
      {
        day: 'Thứ 2',
        focus: 'Toàn thân cơ bản',
        exercises: [
          { id: 'ex-' + Date.now(), name: 'Goblet Squat', sets: 3, reps: '12', weight: '10kg', restSec: 60 },
        ],
      },
    ],
    nutritionPlan: payload.nutritionPlan || {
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
  saveDb(db);
  res.status(201).json(member);
});

// Update member profile / goal / plan / nutrition
app.put('/api/members/:id', (req, res) => {
  const db = ensureDb();
  const idx = db.members.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy học viên' });

  db.members[idx] = { ...db.members[idx], ...req.body, id: db.members[idx].id };
  saveDb(db);
  res.json(db.members[idx]);
});

// Delete member
app.delete('/api/members/:id', (req, res) => {
  const db = ensureDb();
  db.members = db.members.filter((m) => m.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Add body metric entry (InBody / periodic check)
app.post('/api/members/:id/metrics', (req, res) => {
  const db = ensureDb();
  const member = db.members.find((m) => m.id === req.params.id);
  if (!member) return res.status(404).json({ error: 'Không tìm thấy học viên' });

  const entry = {
    id: 'm-' + Date.now(),
    date: req.body.date || new Date().toISOString().slice(0, 10),
    weightKg: Number(req.body.weightKg),
    bodyFatPct: Number(req.body.bodyFatPct),
    muscleMassKg: Number(req.body.muscleMassKg),
    waistCm: Number(req.body.waistCm),
    note: req.body.note || '',
  };

  member.metrics.push(entry);
  member.metrics.sort((a, b) => a.date.localeCompare(b.date));
  saveDb(db);
  res.status(201).json(member);
});

// Fingerprint scanner webhook & manual check-in/out
// Accepts: { deviceUserId: "101", source?: "fingerprint" | "manual", timestamp?: ISO }
app.post('/api/attendance/scan', (req, res) => {
  const db = ensureDb();
  const { deviceUserId, source = 'fingerprint', timestamp } = req.body;
  const member = db.members.find(
    (m) => String(m.deviceUserId).trim() === String(deviceUserId).trim() || m.id === deviceUserId
  );

  if (!member) {
    return res.status(404).json({
      error: `Không tìm thấy mã vân tay "${deviceUserId}" trong hệ thống`,
    });
  }

  const nowIso = timestamp || new Date().toISOString();
  const remainingDays = daysUntil(member.expiryDate);

  // If currently outside and membership expired -> warn/block check-in
  if (!member.isInsideGym && remainingDays < 0) {
    const blockedLog = {
      id: 'log-' + Date.now(),
      memberId: member.id,
      memberName: member.name,
      deviceUserId: member.deviceUserId,
      action: 'check_in',
      timestamp: nowIso,
      source,
      status: 'expired_blocked',
      note: `Gói tập đã hết hạn ${Math.abs(remainingDays)} ngày — Cần gia hạn tại quầy`,
    };
    db.attendanceLogs.unshift(blockedLog);
    db.attendanceLogs = db.attendanceLogs.slice(0, 100);
    saveDb(db);
    return res.status(200).json({ blocked: true, log: blockedLog, member });
  }

  const action = member.isInsideGym ? 'check_out' : 'check_in';
  member.isInsideGym = action === 'check_in';

  if (action === 'check_in') {
    member.lastCheckIn = nowIso;
    member.totalSessionsThisMonth = (member.totalSessionsThisMonth || 0) + 1;
  } else {
    member.lastCheckOut = nowIso;
  }

  const status = remainingDays <= 7 ? 'warning_expiring' : 'ok';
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
  saveDb(db);

  res.json({ blocked: false, log, member });
});

// Import CSV logs exported from fingerprint machines (format: deviceUserId,timestamp per line)
app.post('/api/attendance/import-csv', (req, res) => {
  const db = ensureDb();
  const { csvText } = req.body;
  if (!csvText || typeof csvText !== 'string') {
    return res.status(400).json({ error: 'Thiếu nội dung CSV' });
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let imported = 0;
  let skipped = 0;

  for (const line of lines) {
    // Skip header row if present
    if (/user|id|ma/i.test(line) && !/^\d+/.test(line)) continue;
    const parts = line.split(/[,\t;]+/).map((p) => p.trim());
    const deviceUserId = parts[0];
    const ts = parts[1] ? new Date(parts[1]) : new Date();
    const member = db.members.find((m) => String(m.deviceUserId) === String(deviceUserId));
    if (!member) {
      skipped++;
      continue;
    }

    const action = member.isInsideGym ? 'check_out' : 'check_in';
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
  saveDb(db);
  res.json({ imported, skipped });
});

// Update gym & fingerprint device settings
app.put('/api/settings', (req, res) => {
  const db = ensureDb();
  db.settings = { ...db.settings, ...req.body };
  saveDb(db);
  res.json(db.settings);
});

// Reset demo data
app.post('/api/reset', (_req, res) => {
  const initial = createInitialSeed();
  saveDb(initial);
  res.json(initial);
});

const PORT = 3001;
app.listen(PORT, () => {
  ensureDb();
  console.log(`FitTrack Pro API running on http://localhost:${PORT}`);
});
