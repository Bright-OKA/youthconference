import type {
  Announcement,
  AttendanceDay,
  Attendee,
  AttendeeWithTransport,
  ConferenceKPIs,
  GenderOption,
  Question,
  TransportRequest,
} from './types.ts';

export interface AppStateResponse {
  currentAttendee: Attendee | null;
  currentTransport: TransportRequest | null;
  myQuestions: Question[];
  publicQuestions: Question[];
  announcements: Announcement[];
  kpis: ConferenceKPIs;
}

export interface AdminDashboardResponse {
  kpis: ConferenceKPIs;
  attendees: AttendeeWithTransport[];
  questions: Question[];
  announcements: Announcement[];
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed') as Error & {
      status?: number;
      existingAttendee?: Attendee;
    };
    err.status = res.status;
    if (data.existingAttendee) {
      err.existingAttendee = data.existingAttendee;
    }
    throw err;
  }
  return data as T;
}

export async function fetchAppState(attendeeId?: string | null): Promise<AppStateResponse> {
  const qs = attendeeId ? `?attendeeId=${encodeURIComponent(attendeeId)}` : '';
  const res = await fetch(`/api/state${qs}`);
  return handleResponse<AppStateResponse>(res);
}

export async function lookupAttendee(query: string): Promise<{
  attendee: Attendee;
  transport: TransportRequest | null;
}> {
  const res = await fetch('/api/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  return handleResponse(res);
}

export async function registerAttendee(payload: {
  fullName: string;
  gender: GenderOption;
  age: number;
  phone: string;
  whatsapp: string;
  churchGroup: string;
  residentialArea: string;
  attendanceDays: AttendanceDay;
}): Promise<{ attendee: Attendee }> {
  const res = await fetch('/api/registrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function saveTransportRequest(payload: {
  attendeeId: string;
  needsTransport: boolean;
  reasons: string[];
  otherReason: string;
  seatsType: 'one' | 'more';
  seatCount: number;
  transportDays: AttendanceDay;
}): Promise<{ transport: TransportRequest }> {
  const res = await fetch('/api/transport', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function submitQuestion(payload: {
  attendeeId: string | null;
  category: string;
  question: string;
  isAnonymous: boolean;
}): Promise<{ question: Question }> {
  const res = await fetch('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function fetchAdminDashboard(): Promise<AdminDashboardResponse> {
  const res = await fetch('/api/admin/dashboard');
  return handleResponse<AdminDashboardResponse>(res);
}

export async function replyToQuestion(
  id: string,
  payload: { answer: string; isPublished: boolean },
): Promise<{ question: Question }> {
  const res = await fetch(`/api/admin/questions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function createAnnouncement(payload: {
  title: string;
  category: Announcement['category'];
  body: string;
}): Promise<{ announcement: Announcement }> {
  const res = await fetch('/api/admin/announcements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export function getExportDownloadUrl(): string {
  return '/api/admin/export';
}
