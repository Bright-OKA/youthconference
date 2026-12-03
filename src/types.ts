export type AttendanceDay = 'day1' | 'day2' | 'both';

export type GenderOption = 'Male' | 'Female' | 'Prefer not to say';

export interface Attendee {
  id: string;
  fullName: string;
  gender: GenderOption;
  age: number;
  phone: string;
  normalizedPhone: string;
  whatsapp: string;
  churchGroup: string;
  residentialArea: string;
  attendanceDays: AttendanceDay;
  createdAt: string;
}

export interface TransportRequest {
  attendeeId: string;
  needsTransport: boolean;
  reasons: string[];
  otherReason: string;
  seatsType: 'one' | 'more';
  seatCount: number;
  transportDays: AttendanceDay;
  updatedAt: string;
}

export interface Question {
  id: string;
  attendeeId: string | null;
  authorName: string;
  isAnonymous: boolean;
  category: string;
  question: string;
  answer: string | null;
  isPublished: boolean;
  status: 'pending' | 'answered';
  createdAt: string;
  answeredAt: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'Transport' | 'Schedule' | 'General' | 'Prayer';
  body: string;
  author: string;
  createdAt: string;
}

export interface ConferenceKPIs {
  totalRegistered: number;
  todayRegistered: number;
  day1Total: number;
  day1Only: number;
  day2Total: number;
  day2Only: number;
  bothDays: number;
  bothDaysPct: number;
  day1OnlyPct: number;
  day2OnlyPct: number;
  transportRequestsCount: number;
  totalSeatsNeeded: number;
  unansweredQaCount: number;
  topReasons: { reason: string; count: number; pct: number }[];
}

export interface AttendeeWithTransport extends Attendee {
  transport: TransportRequest | null;
}

export const TRANSPORT_REASONS = [
  'Transportation is more affordable',
  'I do not know the route to the conference venue',
  'I want to travel together with other youth members',
  'I do not have personal transportation',
  'It is more convenient and reliable',
  'Safety and security',
] as const;

export const QA_CATEGORIES = [
  'Conference Information',
  'Transportation',
  'Accommodation',
  'Spiritual Growth',
  'Prayer and Counselling',
  'General Questions',
  'Other',
] as const;
