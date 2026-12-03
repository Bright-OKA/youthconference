import fs from 'fs';
import path from 'path';
import type {
  Announcement,
  AttendanceDay,
  Attendee,
  AttendeeWithTransport,
  ConferenceKPIs,
  Question,
  TransportRequest,
} from '../src/types.ts';

export interface ConferenceDatabase {
  nextSequence: number;
  attendees: Attendee[];
  transportRequests: TransportRequest[];
  questions: Question[];
  announcements: Announcement[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'conference-db.json');

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('233') && digits.length >= 12) {
    return '0' + digits.slice(3);
  }
  return digits;
}

export function formatPhoneDisplay(raw: string): string {
  const norm = normalizePhone(raw);
  if (norm.length === 10) {
    return `${norm.slice(0, 3)} ${norm.slice(3, 6)} ${norm.slice(6)}`;
  }
  return raw.trim();
}

function createInitialSeed(): ConferenceDatabase {
  const now = new Date();
  const todayIso = now.toISOString();
  const yesterdayIso = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const twoHoursAgoIso = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();

  const attendees: Attendee[] = [
    {
      id: 'KYC-2026-0142',
      fullName: 'Abena Osei',
      gender: 'Female',
      age: 21,
      phone: '055 304 1182',
      normalizedPhone: '0553041182',
      whatsapp: '055 304 1182',
      churchGroup: 'Kasoa Central Youth Choir',
      residentialArea: 'Galilea',
      attendanceDays: 'both',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0141',
      fullName: 'Kwame Boateng',
      gender: 'Male',
      age: 23,
      phone: '024 812 4901',
      normalizedPhone: '0248124901',
      whatsapp: '024 812 4901',
      churchGroup: 'Kasoa Central Youth Fellowship',
      residentialArea: 'Kasoa CP',
      attendanceDays: 'both',
      createdAt: todayIso,
    },
    {
      id: 'KYC-2026-0140',
      fullName: 'Akosua Mensah',
      gender: 'Female',
      age: 19,
      phone: '020 441 7820',
      normalizedPhone: '0204417820',
      whatsapp: '020 441 7820',
      churchGroup: 'New Market Youth Outreach',
      residentialArea: 'Kasoa New Market',
      attendanceDays: 'both',
      createdAt: todayIso,
    },
    {
      id: 'KYC-2026-0139',
      fullName: 'Kofi Adjei',
      gender: 'Male',
      age: 24,
      phone: '054 219 6340',
      normalizedPhone: '0542196340',
      whatsapp: '054 219 6340',
      churchGroup: 'Kasoa Central Media Team',
      residentialArea: 'Ofaakor',
      attendanceDays: 'day1',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0138',
      fullName: 'Efua Darko',
      gender: 'Female',
      age: 20,
      phone: '027 905 3311',
      normalizedPhone: '0279053311',
      whatsapp: '027 905 3311',
      churchGroup: 'Millennium City Teens',
      residentialArea: 'Millennium City',
      attendanceDays: 'both',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0137',
      fullName: 'Yaw Owusu',
      gender: 'Male',
      age: 22,
      phone: '050 618 2940',
      normalizedPhone: '0506182940',
      whatsapp: '050 618 2940',
      churchGroup: 'Kasoa Central Ushers',
      residentialArea: 'Brigade',
      attendanceDays: 'day2',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0136',
      fullName: 'Maame Serwaa Appiah',
      gender: 'Female',
      age: 18,
      phone: '024 331 5509',
      normalizedPhone: '0243315509',
      whatsapp: '024 331 5509',
      churchGroup: 'Amanfrom Youth Wing',
      residentialArea: 'Amanfrom',
      attendanceDays: 'both',
      createdAt: todayIso,
    },
    {
      id: 'KYC-2026-0135',
      fullName: 'Daniel Tetteh',
      gender: 'Male',
      age: 25,
      phone: '055 771 0294',
      normalizedPhone: '0557710294',
      whatsapp: '055 771 0294',
      churchGroup: 'Kasoa Central Prayer Band',
      residentialArea: 'Iron City',
      attendanceDays: 'both',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0134',
      fullName: 'Grace Asante',
      gender: 'Female',
      age: 22,
      phone: '020 882 1403',
      normalizedPhone: '0208821403',
      whatsapp: '020 882 1403',
      churchGroup: 'Nyanyano Road Youth',
      residentialArea: 'Nyanyano Kakraba',
      attendanceDays: 'day2',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0133',
      fullName: 'Samuel Nkrumah',
      gender: 'Male',
      age: 17,
      phone: '054 662 8190',
      normalizedPhone: '0546628190',
      whatsapp: '054 662 8190',
      churchGroup: 'Kasoa Central Youth Choir',
      residentialArea: 'Kasoa Old Market',
      attendanceDays: 'day1',
      createdAt: yesterdayIso,
    },
    {
      id: 'KYC-2026-0132',
      fullName: 'Priscilla Boadi',
      gender: 'Female',
      age: 23,
      phone: '024 910 4472',
      normalizedPhone: '0249104472',
      whatsapp: '024 910 4472',
      churchGroup: 'Walantu Youth Fellowship',
      residentialArea: 'Walantu',
      attendanceDays: 'both',
      createdAt: todayIso,
    },
    {
      id: 'KYC-2026-0131',
      fullName: 'Emmanuel Quartey',
      gender: 'Male',
      age: 20,
      phone: '059 124 7781',
      normalizedPhone: '0591247781',
      whatsapp: '059 124 7781',
      churchGroup: 'Kasoa Central Drama Ministry',
      residentialArea: 'Kasoa CP',
      attendanceDays: 'both',
      createdAt: yesterdayIso,
    },
  ];

  const transportRequests: TransportRequest[] = [
    {
      attendeeId: 'KYC-2026-0142',
      needsTransport: true,
      reasons: [
        'Transportation is more affordable',
        'I want to travel together with other youth members',
      ],
      otherReason: '',
      seatsType: 'one',
      seatCount: 1,
      transportDays: 'both',
      updatedAt: yesterdayIso,
    },
    {
      attendeeId: 'KYC-2026-0141',
      needsTransport: true,
      reasons: [
        'Transportation is more affordable',
        'It is more convenient and reliable',
      ],
      otherReason: '',
      seatsType: 'one',
      seatCount: 1,
      transportDays: 'both',
      updatedAt: todayIso,
    },
    {
      attendeeId: 'KYC-2026-0140',
      needsTransport: true,
      reasons: [
        'Transportation is more affordable',
        'I do not know the route to the conference venue',
        'Safety and security',
      ],
      otherReason: '',
      seatsType: 'more',
      seatCount: 2,
      transportDays: 'both',
      updatedAt: todayIso,
    },
    {
      attendeeId: 'KYC-2026-0139',
      needsTransport: false,
      reasons: [],
      otherReason: '',
      seatsType: 'one',
      seatCount: 0,
      transportDays: 'day1',
      updatedAt: yesterdayIso,
    },
    {
      attendeeId: 'KYC-2026-0138',
      needsTransport: true,
      reasons: [
        'I want to travel together with other youth members',
        'Safety and security',
      ],
      otherReason: '',
      seatsType: 'one',
      seatCount: 1,
      transportDays: 'both',
      updatedAt: yesterdayIso,
    },
    {
      attendeeId: 'KYC-2026-0136',
      needsTransport: true,
      reasons: [
        'Transportation is more affordable',
        'I do not have personal transportation',
      ],
      otherReason: '',
      seatsType: 'more',
      seatCount: 3,
      transportDays: 'both',
      updatedAt: todayIso,
    },
    {
      attendeeId: 'KYC-2026-0134',
      needsTransport: true,
      reasons: [
        'I do not know the route to the conference venue',
        'I want to travel together with other youth members',
      ],
      otherReason: '',
      seatsType: 'one',
      seatCount: 1,
      transportDays: 'day2',
      updatedAt: yesterdayIso,
    },
    {
      attendeeId: 'KYC-2026-0132',
      needsTransport: true,
      reasons: [
        'Transportation is more affordable',
        'It is more convenient and reliable',
      ],
      otherReason: '',
      seatsType: 'one',
      seatCount: 1,
      transportDays: 'both',
      updatedAt: todayIso,
    },
  ];

  const questions: Question[] = [
    {
      id: 'QA-101',
      attendeeId: 'KYC-2026-0142',
      authorName: 'Abena Osei',
      isAnonymous: false,
      category: 'Transportation',
      question: 'Will there be return buses after Day 1 evening session?',
      answer: 'Yes! Two buses will return to Kasoa Old Market immediately after closing prayer at 4:45 PM.',
      isPublished: true,
      status: 'answered',
      createdAt: yesterdayIso,
      answeredAt: twoHoursAgoIso,
    },
    {
      id: 'QA-102',
      attendeeId: 'KYC-2026-0142',
      authorName: 'Abena Osei',
      isAnonymous: false,
      category: 'Prayer and Counselling',
      question: 'Can I book a 10-minute prayer session during lunch break?',
      answer: null,
      isPublished: false,
      status: 'pending',
      createdAt: todayIso,
      answeredAt: null,
    },
    {
      id: 'QA-103',
      attendeeId: 'KYC-2026-0140',
      authorName: 'Akosua Mensah',
      isAnonymous: false,
      category: 'Conference Information',
      question: 'Is lunch provided for registered youth members?',
      answer: 'Light refreshments and water are provided both days. Please bring extra snacks if needed.',
      isPublished: true,
      status: 'answered',
      createdAt: yesterdayIso,
      answeredAt: yesterdayIso,
    },
    {
      id: 'QA-104',
      attendeeId: null,
      authorName: 'Anonymous',
      isAnonymous: true,
      category: 'Spiritual Growth',
      question: 'How can I stay consistent in prayer after the conference ends?',
      answer: null,
      isPublished: false,
      status: 'pending',
      createdAt: todayIso,
      answeredAt: null,
    },
    {
      id: 'QA-105',
      attendeeId: 'KYC-2026-0138',
      authorName: 'Efua Darko',
      isAnonymous: false,
      category: 'Conference Information',
      question: 'Can my younger brother join Day 2 if he registers at the gate?',
      answer: null,
      isPublished: false,
      status: 'pending',
      createdAt: todayIso,
      answeredAt: null,
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'ANN-01',
      title: 'Old Market Bus Departure',
      category: 'Transport',
      body: 'Buses will board at Kasoa Old Market (near the main junction) at 7:15 AM and depart at 7:30 AM sharp on both Day 1 and Day 2.',
      author: 'Pastor Esi',
      createdAt: twoHoursAgoIso,
    },
    {
      id: 'ANN-02',
      title: 'Day 1 Worship & Word Schedule',
      category: 'Schedule',
      body: 'Doors open at 8:00 AM at Kasoa Central Assembly Hall. Bring your Bible, a notebook, and your Registration ID.',
      author: 'Pastor Esi',
      createdAt: yesterdayIso,
    },
  ];

  return {
    nextSequence: 143,
    attendees,
    transportRequests,
    questions,
    announcements,
  };
}

export function readDb(): ConferenceDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as ConferenceDatabase;
}

export function writeDb(db: ConferenceDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function computeKpis(db: ConferenceDatabase): ConferenceKPIs {
  const totalRegistered = db.attendees.length;
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayRegistered = db.attendees.filter((a) => a.createdAt.slice(0, 10) === todayPrefix).length;

  let day1Only = 0;
  let day2Only = 0;
  let bothDays = 0;

  for (const attendee of db.attendees) {
    if (attendee.attendanceDays === 'day1') day1Only++;
    else if (attendee.attendanceDays === 'day2') day2Only++;
    else bothDays++;
  }

  const day1Total = day1Only + bothDays;
  const day2Total = day2Only + bothDays;

  const pct = (n: number) => (totalRegistered > 0 ? Math.round((n / totalRegistered) * 100) : 0);

  const activeTransport = db.transportRequests.filter((t) => t.needsTransport);
  const transportRequestsCount = activeTransport.length;
  const totalSeatsNeeded = activeTransport.reduce((sum, t) => sum + (t.seatCount || 0), 0);

  const reasonCounts = new Map<string, number>();
  for (const req of activeTransport) {
    for (const reason of req.reasons) {
      reasonCounts.set(reason, (reasonCounts.get(reason) || 0) + 1);
    }
  }
  const topReasons = Array.from(reasonCounts.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      pct: transportRequestsCount > 0 ? Math.round((count / transportRequestsCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const unansweredQaCount = db.questions.filter((q) => q.status === 'pending').length;

  return {
    totalRegistered,
    todayRegistered,
    day1Total,
    day1Only,
    day2Total,
    day2Only,
    bothDays,
    bothDaysPct: pct(bothDays),
    day1OnlyPct: pct(day1Only),
    day2OnlyPct: pct(day2Only),
    transportRequestsCount,
    totalSeatsNeeded,
    unansweredQaCount,
    topReasons,
  };
}

export function joinAttendeesWithTransport(db: ConferenceDatabase): AttendeeWithTransport[] {
  const transportMap = new Map(db.transportRequests.map((t) => [t.attendeeId, t]));
  return [...db.attendees]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((attendee) => ({
      ...attendee,
      transport: transportMap.get(attendee.id) || null,
    }));
}

export function formatAttendanceLabel(day: AttendanceDay): string {
  if (day === 'day1') return 'Day 1 (Aug 14)';
  if (day === 'day2') return 'Day 2 (Aug 15)';
  return 'Both Days (Aug 14–15)';
}
