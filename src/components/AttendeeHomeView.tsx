import React, { useState } from 'react';
import { Bus, CheckCircle2, MessageSquare, Search, UserCheck } from 'lucide-react';
import type { AppRoute } from './AttendeeShell.tsx';
import { lookupAttendee } from '../api.ts';
import type { Announcement, Attendee, Question, TransportRequest } from '../types.ts';

interface AttendeeHomeViewProps {
  attendee: Attendee | null;
  transport: TransportRequest | null;
  announcements: Announcement[];
  myQuestions: Question[];
  onNavigate: (route: AppRoute) => void;
  onSelectAttendee: (attendee: Attendee) => void;
}

function formatDayShort(day: Attendee['attendanceDays']): string {
  if (day === 'day1') return 'Day 1';
  if (day === 'day2') return 'Day 2';
  return 'Both Days';
}

function formatDayDetail(day: Attendee['attendanceDays']): string {
  if (day === 'day1') return 'Day 1 (Aug 14)';
  if (day === 'day2') return 'Day 2 (Aug 15)';
  return 'Day 1 & Day 2';
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export function AttendeeHomeView({
  attendee,
  transport,
  announcements,
  myQuestions,
  onNavigate,
  onSelectAttendee,
}: AttendeeHomeViewProps) {
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const firstName = attendee ? attendee.fullName.split(' ')[0] : 'Friend';
  const answeredCount = myQuestions.filter((q) => q.status === 'answered').length;

  const busSummary = transport
    ? transport.needsTransport
      ? `Old Market · ${transport.seatCount} Seat${transport.seatCount === 1 ? '' : 's'}`
      : 'Own transport'
    : 'Not requested yet';

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await lookupAttendee(query);
      onSelectAttendee(result.attendee);
      setShowSwitcher(false);
      setQuery('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      {/* Left Column: Pass Card & Quick Actions */}
      <div className="lg:col-span-6 flex flex-col gap-6">
        {/* Greeting & Registration Pass Card */}
        <section className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-headline text-2xl font-bold text-on-surface">
                Welcome, {firstName}
              </h1>
              <p className="font-body text-sm text-on-surface-variant">
                {attendee
                  ? 'Your conference pass is ready'
                  : 'Register or find your pass to view your conference ID'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {attendee && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold">
                  {formatDayShort(attendee.attendanceDays)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowSwitcher((prev) => !prev)}
                className="min-h-[36px] px-3 rounded-full bg-surface-container-low border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
              >
                {attendee ? 'Switch ID' : 'Find Pass'}
              </button>
            </div>
          </div>

          {showSwitcher && (
            <form
              onSubmit={handleLookup}
              className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
            >
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Enter Phone Number or Registration ID
                </span>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. 055 304 1182 or KYC-2026-0142"
                    className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </label>
              {error && <p className="text-xs font-medium text-error">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="flex-1 min-h-[42px] px-4 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Load Pass'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSwitcher(false)}
                  className="min-h-[42px] px-4 rounded-full bg-surface-container text-on-surface text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {attendee ? (
            <article className="bg-primary text-on-primary rounded-2xl p-5 flex flex-col gap-4">
              <header className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] font-semibold tracking-wider text-on-primary/80">
                    REGISTRATION ID
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums">
                    {attendee.id}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Confirmed</span>
                </span>
              </header>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-on-primary/20">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] font-semibold text-on-primary/80">
                    Attendance
                  </span>
                  <span className="font-label text-[13px] font-semibold">
                    {formatDayDetail(attendee.attendanceDays)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] font-semibold text-on-primary/80">
                    Bus Pickup
                  </span>
                  <span className="font-label text-[13px] font-semibold">
                    {busSummary}
                  </span>
                </div>
              </div>
            </article>
          ) : (
            <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <UserCheck className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    No Conference Pass Loaded
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant">
                    Register in under 1 minute or find your pass using your phone number.
                  </p>
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="flex-1 min-h-[44px] px-4 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container"
                >
                  Register Now
                </button>
                <button
                  type="button"
                  onClick={() => setShowSwitcher(true)}
                  className="min-h-[44px] px-4 rounded-full bg-surface-container text-primary text-sm font-semibold hover:bg-surface-container-high"
                >
                  Find Pass
                </button>
              </div>
            </article>
          )}
        </section>

        {/* Quick Actions */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-lg font-bold text-on-surface">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="text-left bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-2 hover:bg-surface-container transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Bus className="w-5 h-5 text-primary" aria-hidden="true" />
              <span className="font-headline text-base font-bold text-on-surface">
                Transport
              </span>
              <span className="font-body text-sm text-on-surface-variant">
                {transport?.needsTransport
                  ? `${transport.seatCount} seat${transport.seatCount === 1 ? '' : 's'} reserved`
                  : 'Old Market bus'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ask')}
              className="text-left bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-2 hover:bg-surface-container transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <MessageSquare className="w-5 h-5 text-secondary" aria-hidden="true" />
              <span className="font-headline text-base font-bold text-on-surface">
                Ask Pastor Esi
              </span>
              <span className="font-body text-sm text-on-surface-variant">
                {answeredCount > 0
                  ? `${answeredCount} new answer${answeredCount === 1 ? '' : 's'}`
                  : 'Send a question'}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Right Column: Pastor Esi Announcements */}
      <section id="announcements" className="lg:col-span-6 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-bold text-on-surface">
            Pastor Esi&apos;s Announcements
          </h2>
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold tabular-nums">
            {announcements.length}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {announcements.map((ann) => (
            <article
              key={ann.id}
              className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-2"
            >
              <header className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-headline text-base font-bold text-on-surface">
                    {ann.title}
                  </h3>
                  <p className="font-label text-xs font-medium text-on-surface-variant">
                    {ann.author} · {formatRelativeTime(ann.createdAt)} · {ann.category}
                  </p>
                </div>
              </header>
              <p className="font-body text-sm leading-relaxed text-on-surface-variant text-pretty">
                {ann.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
