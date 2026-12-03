import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import * as XLSX from 'xlsx';
import {
  computeKpis,
  formatAttendanceLabel,
  formatPhoneDisplay,
  joinAttendeesWithTransport,
  normalizePhone,
  readDb,
  writeDb,
} from './server/store.ts';
import type { AttendanceDay, GenderOption } from './src/types.ts';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Attendee & public state
  app.get('/api/state', (req, res) => {
    const db = readDb();
    const attendeeId = typeof req.query.attendeeId === 'string' ? req.query.attendeeId.trim() : '';

    const currentAttendee = attendeeId
      ? db.attendees.find((a) => a.id.toLowerCase() === attendeeId.toLowerCase()) || null
      : null;

    const currentTransport = currentAttendee
      ? db.transportRequests.find((t) => t.attendeeId === currentAttendee.id) || null
      : null;

    const myQuestions = currentAttendee
      ? db.questions.filter((q) => q.attendeeId === currentAttendee.id)
      : [];

    const publicQuestions = db.questions
      .filter((q) => q.isPublished && q.status === 'answered' && q.answer)
      .sort((a, b) => (b.answeredAt || b.createdAt).localeCompare(a.answeredAt || a.createdAt));

    const announcements = [...db.announcements].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );

    res.json({
      currentAttendee,
      currentTransport,
      myQuestions,
      publicQuestions,
      announcements,
      kpis: computeKpis(db),
    });
  });

  // Lookup existing attendee by Registration ID or Phone Number
  app.post('/api/lookup', (req, res) => {
    const queryRaw = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!queryRaw) {
      res.status(400).json({ error: 'Please enter your Registration ID or phone number.' });
      return;
    }

    const db = readDb();
    const normQueryPhone = normalizePhone(queryRaw);
    const match = db.attendees.find(
      (a) =>
        a.id.toLowerCase() === queryRaw.toLowerCase() ||
        (normQueryPhone.length >= 7 && a.normalizedPhone === normQueryPhone),
    );

    if (!match) {
      res.status(404).json({
        error: 'No registration found with that ID or phone number. Please register below.',
      });
      return;
    }

    const transport = db.transportRequests.find((t) => t.attendeeId === match.id) || null;
    res.json({ attendee: match, transport });
  });

  // Register new attendee with duplicate phone prevention
  app.post('/api/registrations', (req, res) => {
    const {
      fullName,
      gender,
      age,
      phone,
      whatsapp,
      churchGroup,
      residentialArea,
      attendanceDays,
    } = req.body || {};

    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 10 || parsedAge > 60) {
      res.status(400).json({ error: 'Please enter a valid age between 10 and 60.' });
      return;
    }
    if (!phone || typeof phone !== 'string' || normalizePhone(phone).length < 9) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!residentialArea || typeof residentialArea !== 'string' || !residentialArea.trim()) {
      res.status(400).json({ error: 'Residential area is required.' });
      return;
    }

    const validDays: AttendanceDay[] = ['day1', 'day2', 'both'];
    const selectedDay: AttendanceDay = validDays.includes(attendanceDays) ? attendanceDays : 'both';
    const validGenders: GenderOption[] = ['Male', 'Female', 'Prefer not to say'];
    const selectedGender: GenderOption = validGenders.includes(gender) ? gender : 'Prefer not to say';

    const db = readDb();
    const normPhone = normalizePhone(phone);
    const existing = db.attendees.find((a) => a.normalizedPhone === normPhone);

    if (existing) {
      res.status(409).json({
        error: `This phone number is already registered (${existing.fullName} · ${existing.id}).`,
        existingAttendee: existing,
      });
      return;
    }

    const seq = String(db.nextSequence).padStart(4, '0');
    db.nextSequence += 1;
    const newAttendee = {
      id: `KYC-2026-${seq}`,
      fullName: fullName.trim(),
      gender: selectedGender,
      age: Math.round(parsedAge),
      phone: formatPhoneDisplay(phone),
      normalizedPhone: normPhone,
      whatsapp: whatsapp && typeof whatsapp === 'string' && whatsapp.trim()
        ? formatPhoneDisplay(whatsapp)
        : formatPhoneDisplay(phone),
      churchGroup: typeof churchGroup === 'string' ? churchGroup.trim() : '',
      residentialArea: residentialArea.trim(),
      attendanceDays: selectedDay,
      createdAt: new Date().toISOString(),
    };

    db.attendees.unshift(newAttendee);
    writeDb(db);

    res.status(201).json({ attendee: newAttendee });
  });

  // Save or update transport request
  app.put('/api/transport', (req, res) => {
    const {
      attendeeId,
      needsTransport,
      reasons,
      otherReason,
      seatsType,
      seatCount,
      transportDays,
    } = req.body || {};

    if (!attendeeId || typeof attendeeId !== 'string') {
      res.status(400).json({ error: 'Please register or select your pass first.' });
      return;
    }

    const db = readDb();
    const attendee = db.attendees.find((a) => a.id === attendeeId);
    if (!attendee) {
      res.status(404).json({ error: 'Registration ID not found.' });
      return;
    }

    const wantsBus = Boolean(needsTransport);
    const parsedSeats = wantsBus
      ? Math.max(1, Math.min(10, Number(seatCount) || 1))
      : 0;

    const validDays: AttendanceDay[] = ['day1', 'day2', 'both'];
    const selectedDays: AttendanceDay = validDays.includes(transportDays) ? transportDays : 'both';

    const entry = {
      attendeeId: attendee.id,
      needsTransport: wantsBus,
      reasons: wantsBus && Array.isArray(reasons) ? reasons.filter((r) => typeof r === 'string') : [],
      otherReason: wantsBus && typeof otherReason === 'string' ? otherReason.trim() : '',
      seatsType: (seatsType === 'more' || parsedSeats > 1 ? 'more' : 'one') as 'one' | 'more',
      seatCount: parsedSeats,
      transportDays: selectedDays,
      updatedAt: new Date().toISOString(),
    };

    const idx = db.transportRequests.findIndex((t) => t.attendeeId === attendee.id);
    if (idx >= 0) {
      db.transportRequests[idx] = entry;
    } else {
      db.transportRequests.push(entry);
    }

    writeDb(db);
    res.json({ transport: entry });
  });

  // Submit question to Pastor Esi
  app.post('/api/questions', (req, res) => {
    const { attendeeId, category, question, isAnonymous } = req.body || {};

    if (!question || typeof question !== 'string' || question.trim().length < 5) {
      res.status(400).json({ error: 'Please write a question (at least 5 characters).' });
      return;
    }

    const db = readDb();
    const attendee = attendeeId
      ? db.attendees.find((a) => a.id === attendeeId) || null
      : null;

    const anon = Boolean(isAnonymous);
    const newQuestion = {
      id: `QA-${Date.now().toString().slice(-5)}`,
      attendeeId: attendee ? attendee.id : null,
      authorName: anon || !attendee ? 'Anonymous' : attendee.fullName,
      isAnonymous: anon,
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General Questions',
      question: question.trim(),
      answer: null,
      isPublished: false,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      answeredAt: null,
    };

    db.questions.unshift(newQuestion);
    writeDb(db);
    res.status(201).json({ question: newQuestion });
  });

  // Admin Dashboard Data
  app.get('/api/admin/dashboard', (_req, res) => {
    const db = readDb();
    const attendees = joinAttendeesWithTransport(db);
    const kpis = computeKpis(db);
    const questions = [...db.questions].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
    const announcements = [...db.announcements].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );

    res.json({
      kpis,
      attendees,
      questions,
      announcements,
    });
  });

  // Admin: Reply & optionally publish Q&A
  app.patch('/api/admin/questions/:id', (req, res) => {
    const { id } = req.params;
    const { answer, isPublished } = req.body || {};

    if (!answer || typeof answer !== 'string' || !answer.trim()) {
      res.status(400).json({ error: 'Please enter Pastor Esi’s reply.' });
      return;
    }

    const db = readDb();
    const q = db.questions.find((item) => item.id === id);
    if (!q) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }

    q.answer = answer.trim();
    q.isPublished = typeof isPublished === 'boolean' ? isPublished : true;
    q.status = 'answered';
    q.answeredAt = new Date().toISOString();

    writeDb(db);
    res.json({ question: q });
  });

  // Admin: Post Announcement
  app.post('/api/admin/announcements', (req, res) => {
    const { title, category, body } = req.body || {};
    if (!title || typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: 'Announcement title is required.' });
      return;
    }
    if (!body || typeof body !== 'string' || !body.trim()) {
      res.status(400).json({ error: 'Announcement message is required.' });
      return;
    }

    const validCats = ['Transport', 'Schedule', 'General', 'Prayer'] as const;
    const selectedCat = validCats.includes(category) ? category : 'General';

    const db = readDb();
    const announcement = {
      id: `ANN-${Date.now().toString().slice(-5)}`,
      title: title.trim(),
      category: selectedCat,
      body: body.trim(),
      author: 'Pastor Esi',
      createdAt: new Date().toISOString(),
    };

    db.announcements.unshift(announcement);
    writeDb(db);
    res.status(201).json({ announcement });
  });

  // Admin: Real 4-sheet Excel export (.xlsx)
  app.get('/api/admin/export', (_req, res) => {
    const db = readDb();
    const kpis = computeKpis(db);
    const joined = joinAttendeesWithTransport(db);

    const wb = XLSX.utils.book_new();

    // Sheet 1: Overview
    const overviewRows = [
      { Metric: 'Conference Name', Value: 'Kasoa Youth Conference 2026' },
      { Metric: 'Dates', Value: 'Friday & Saturday, Aug 14–15, 2026' },
      { Metric: 'Venue', Value: 'Kasoa Central Assembly Hall' },
      { Metric: 'Bus Pickup Point', Value: 'Kasoa Old Market (7:30 AM)' },
      { Metric: 'Total Registered Members', Value: kpis.totalRegistered },
      { Metric: 'Registered Today', Value: kpis.todayRegistered },
      { Metric: 'Day 1 Total Attendance', Value: kpis.day1Total },
      { Metric: 'Day 1 Only', Value: kpis.day1Only },
      { Metric: 'Day 2 Total Attendance', Value: kpis.day2Total },
      { Metric: 'Day 2 Only', Value: kpis.day2Only },
      { Metric: 'Attending Both Days', Value: kpis.bothDays },
      { Metric: 'Kasoa Old Market Transport Requests', Value: kpis.transportRequestsCount },
      { Metric: 'Total Bus Seats Needed', Value: kpis.totalSeatsNeeded },
      { Metric: 'Unanswered Questions for Pastor Esi', Value: kpis.unansweredQaCount },
    ];
    const wsOverview = XLSX.utils.json_to_sheet(overviewRows);
    XLSX.utils.book_append_sheet(wb, wsOverview, 'Overview');

    // Sheet 2: Registrations
    const regRows = joined.map((a) => ({
      'Registration ID': a.id,
      'Full Name': a.fullName,
      Gender: a.gender,
      Age: a.age,
      'Phone Number': a.phone,
      'WhatsApp Number': a.whatsapp,
      'Church / Youth Ministry': a.churchGroup || '—',
      'Residential Area': a.residentialArea,
      'Attendance Days': formatAttendanceLabel(a.attendanceDays),
      'Transport Status': a.transport
        ? a.transport.needsTransport
          ? `Old Market Bus (${a.transport.seatCount} seat${a.transport.seatCount === 1 ? '' : 's'})`
          : 'Own transport'
        : 'Not submitted',
      'Registered At': new Date(a.createdAt).toLocaleString(),
    }));
    const wsReg = XLSX.utils.json_to_sheet(regRows);
    XLSX.utils.book_append_sheet(wb, wsReg, 'Registrations');

    // Sheet 3: Transportation
    const transportRows = joined
      .filter((a) => a.transport !== null)
      .map((a) => ({
        'Registration ID': a.id,
        'Full Name': a.fullName,
        'Phone Number': a.phone,
        'Residential Area': a.residentialArea,
        'Needs Old Market Bus': a.transport!.needsTransport ? 'Yes' : 'No',
        'Seats Needed': a.transport!.seatCount,
        'Transport Days': formatAttendanceLabel(a.transport!.transportDays),
        'Preferred Reasons': a.transport!.reasons.join('; ') || '—',
        'Other Reason': a.transport!.otherReason || '—',
        'Updated At': new Date(a.transport!.updatedAt).toLocaleString(),
      }));
    const wsTransport = XLSX.utils.json_to_sheet(
      transportRows.length > 0 ? transportRows : [{ Notice: 'No transport requests yet' }],
    );
    XLSX.utils.book_append_sheet(wb, wsTransport, 'Transportation');

    // Sheet 4: Q&A
    const qaRows = db.questions.map((q) => ({
      'Question ID': q.id,
      'Submitted By': q.isAnonymous ? 'Anonymous' : q.authorName,
      Category: q.category,
      Question: q.question,
      Status: q.status === 'answered' ? 'Answered' : 'Pending',
      'Pastor Esi Reply': q.answer || 'Pending reply',
      'Published to Public Q&A': q.isPublished ? 'Yes' : 'No',
      'Submitted At': new Date(q.createdAt).toLocaleString(),
    }));
    const wsQa = XLSX.utils.json_to_sheet(qaRows);
    XLSX.utils.book_append_sheet(wb, wsQa, 'Questions & Answers');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Kasoa_Youth_Conference_2026.xlsx"',
    );
    res.send(buffer);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kasoa Youth Conference server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
