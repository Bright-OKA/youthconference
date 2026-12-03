import React, { useCallback, useEffect, useState } from 'react';
import {
  Bus,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Search,
  Send,
  Users,
} from 'lucide-react';
import {
  createAnnouncement,
  fetchAdminDashboard,
  getExportDownloadUrl,
  replyToQuestion,
  type AdminDashboardResponse,
} from '../api.ts';
import type { Announcement, AttendanceDay } from '../types.ts';

interface AdminDashboardViewProps {
  onExit: () => void;
  onDataUpdated: () => void;
}

function formatDayBadge(day: AttendanceDay): string {
  if (day === 'day1') return 'Day 1';
  if (day === 'day2') return 'Day 2';
  return 'Both Days';
}

export function AdminDashboardView({ onExit, onDataUpdated }: AdminDashboardViewProps) {
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [exportToast, setExportToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState<'all' | AttendanceDay>('all');
  const [showAllMembers, setShowAllMembers] = useState(false);

  const [qaFilter, setQaFilter] = useState<'pending' | 'answered'>('pending');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [publishReply, setPublishReply] = useState(true);
  const [savingReply, setSavingReply] = useState(false);

  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('General');
  const [annBody, setAnnBody] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);
  const [annSuccess, setAnnSuccess] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetchAdminDashboard();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleExportExcel = () => {
    const link = document.createElement('a');
    link.href = getExportDownloadUrl();
    link.download = 'Kasoa_Youth_Conference_2026.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportToast(true);
  };

  const handleSendReply = async (questionId: string) => {
    if (!replyText.trim()) return;
    setSavingReply(true);
    try {
      await replyToQuestion(questionId, {
        answer: replyText,
        isPublished: publishReply,
      });
      setReplyingId(null);
      setReplyText('');
      await loadDashboard();
      onDataUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save reply.');
    } finally {
      setSavingReply(false);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    setPostingAnn(true);
    setAnnSuccess(false);
    try {
      await createAnnouncement({
        title: annTitle,
        category: annCategory,
        body: annBody,
      });
      setAnnTitle('');
      setAnnBody('');
      setAnnSuccess(true);
      await loadDashboard();
      onDataUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post announcement.');
    } finally {
      setPostingAnn(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const kpis = data?.kpis;
  const attendees = data?.attendees || [];
  const questions = data?.questions || [];

  const filteredAttendees = attendees.filter((a) => {
    if (dayFilter !== 'all' && a.attendanceDays !== dayFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.fullName.toLowerCase().includes(q) ||
      a.phone.toLowerCase().includes(q) ||
      a.residentialArea.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q)
    );
  });

  const displayedAttendees = showAllMembers
    ? filteredAttendees
    : filteredAttendees.slice(0, 4);

  const filteredQuestions = questions.filter((q) => q.status === qaFilter);

  return (
    <div className="min-h-screen bg-surface flex flex-col pb-20 lg:pb-10">
      {/* Admin Header */}
      <header className="px-4 lg:px-8 py-3 border-b border-outline-variant bg-primary text-on-primary">
        <div className="max-w-md lg:max-w-6xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-base font-bold">
              PE
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-base font-bold text-on-primary">
                Pastor Esi
              </span>
              <span className="font-label text-[11px] font-semibold text-on-primary/80">
                Conference Admin
              </span>
            </div>
          </div>

          {/* Desktop Quick Nav */}
          <nav
            aria-label="Admin sections"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold"
          >
            {[
              { id: 'export-excel', label: 'Overview' },
              { id: 'attendance-chart', label: 'Attendance' },
              { id: 'transport-summary', label: 'Transport' },
              { id: 'recent-registrations', label: 'Registrations' },
              { id: 'pending-qa', label: 'Q&A' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-on-primary/85 hover:text-on-primary whitespace-nowrap shrink-0 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold hover:bg-primary-container/80 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Mobile Horizontal Section Nav */}
      <nav
        aria-label="Admin mobile sections"
        className="lg:hidden px-4 py-2 border-b border-outline-variant bg-surface-container-low overflow-x-auto"
      >
        <div className="max-w-md mx-auto flex items-center gap-2">
          {[
            { id: 'export-excel', label: 'Dashboard', primary: true },
            { id: 'recent-registrations', label: 'Registrations', primary: false },
            { id: 'attendance-chart', label: 'Attendance', primary: false },
            { id: 'transport-summary', label: 'Transport', primary: false },
            { id: 'pending-qa', label: 'Q&A', primary: false },
            { id: 'post-announcement', label: 'Announce', primary: false },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => scrollToSection(tab.id)}
              className={`min-h-[36px] px-3 py-1 rounded-full font-label text-xs font-semibold shrink-0 transition-colors ${
                tab.primary
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md lg:max-w-6xl mx-auto px-4 lg:px-8 py-5 lg:py-8 flex flex-col gap-6">
        {loading && !data ? (
          <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-8 text-center text-sm text-on-surface-variant">
            Loading conference dashboard...
          </div>
        ) : error && !data ? (
          <div className="bg-error-container text-on-error-container border border-error/40 rounded-2xl p-6 text-sm font-medium">
            {error}
          </div>
        ) : (
          <>
            {/* Critical Excel Export CTA */}
            <section
              id="export-excel"
              className="rounded-2xl bg-surface-container-low border border-outline-variant p-4 lg:p-5 flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-0.5">
                <h1 className="font-headline text-base lg:text-lg font-bold text-on-surface">
                  Conference Overview
                </h1>
                <p className="font-body text-sm text-on-surface-variant">
                  4-sheet .xlsx report ready · Overview, Registrations, Transport, Q&amp;A
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-primary-container transition-colors shrink-0 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Excel</span>
              </button>
            </section>

            {exportToast && (
              <div className="rounded-2xl bg-success-container text-on-success-container p-4 flex items-center gap-2.5 border border-success">
                <FileSpreadsheet className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-body text-sm font-medium">
                  Generated Kasoa_Youth_Conference_2026.xlsx (4 sheets).
                </span>
              </div>
            )}

            {/* Primary KPI Grid */}
            {kpis && (
              <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                <article className="col-span-2 bg-primary text-on-primary rounded-2xl p-4 lg:p-5 flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[13px] font-semibold text-on-primary/80">
                      Total Registered Members
                    </span>
                    <span className="font-display text-3xl font-bold tabular-nums">
                      {kpis.totalRegistered}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold tabular-nums shrink-0">
                    +{kpis.todayRegistered} today
                  </span>
                </article>

                <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-variant">
                    Day 1 Attendance
                  </span>
                  <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                    {kpis.day1Total}
                  </span>
                  <span className="font-body text-xs text-primary font-medium tabular-nums">
                    {kpis.day1Only} Day 1 Only
                  </span>
                </article>

                <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-variant">
                    Day 2 Attendance
                  </span>
                  <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                    {kpis.day2Total}
                  </span>
                  <span className="font-body text-xs text-primary font-medium tabular-nums">
                    {kpis.day2Only} Day 2 Only
                  </span>
                </article>

                <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-variant">
                    Both Days
                  </span>
                  <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                    {kpis.bothDays}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant tabular-nums">
                    {kpis.bothDaysPct}% of total
                  </span>
                </article>

                <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-variant">
                    Unanswered Q&amp;A
                  </span>
                  <span className="font-headline text-2xl font-bold text-warning tabular-nums">
                    {kpis.unansweredQaCount}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant">
                    Needs Pastor Esi
                  </span>
                </article>
              </section>
            )}

            {/* Charts & Transport Grid */}
            {kpis && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Attendance Distribution Chart */}
                <section
                  id="attendance-chart"
                  className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-base font-bold text-on-surface">
                      Attendance Distribution
                    </h2>
                    <span className="font-label text-xs font-semibold text-on-surface-variant tabular-nums">
                      {kpis.totalRegistered} total
                    </span>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between font-label text-xs font-semibold">
                        <span className="text-on-surface">Both Days</span>
                        <span className="text-primary tabular-nums">
                          {kpis.bothDays} ({kpis.bothDaysPct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${kpis.bothDaysPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between font-label text-xs font-semibold">
                        <span className="text-on-surface">Day 2 Only</span>
                        <span className="text-secondary tabular-nums">
                          {kpis.day2Only} ({kpis.day2OnlyPct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-secondary-container rounded-full transition-all duration-300"
                          style={{ width: `${kpis.day2OnlyPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between font-label text-xs font-semibold">
                        <span className="text-on-surface">Day 1 Only</span>
                        <span className="text-on-surface-variant tabular-nums">
                          {kpis.day1Only} ({kpis.day1OnlyPct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-primary-container rounded-full transition-all duration-300"
                          style={{ width: `${kpis.day1OnlyPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Transportation Summary */}
                <section
                  id="transport-summary"
                  className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-base font-bold text-on-surface">
                      Kasoa Old Market Transport
                    </h2>
                    <Bus className="w-5 h-5 text-primary" aria-hidden="true" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3 flex flex-col gap-0.5">
                      <span className="font-label text-xs font-semibold text-on-surface-variant">
                        Requests
                      </span>
                      <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                        {kpis.transportRequestsCount}
                      </span>
                    </div>
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3 flex flex-col gap-0.5">
                      <span className="font-label text-xs font-semibold text-on-surface-variant">
                        Total Seats Needed
                      </span>
                      <span className="font-headline text-2xl font-bold text-primary tabular-nums">
                        {kpis.totalSeatsNeeded}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant">
                    {kpis.topReasons.length > 0 ? (
                      <>
                        Top reason:{' '}
                        <strong className="text-on-surface">
                          {kpis.topReasons[0].reason} ({kpis.topReasons[0].pct}%)
                        </strong>
                        {kpis.topReasons[1] && (
                          <>
                            {' '}
                            ·{' '}
                            <strong className="text-on-surface">
                              {kpis.topReasons[1].reason} ({kpis.topReasons[1].pct}%)
                            </strong>
                          </>
                        )}
                      </>
                    ) : (
                      'No Old Market bus requests yet.'
                    )}
                  </p>
                </section>
              </div>
            )}

            {/* Registrations + Q&A Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Recent Registrations with Search */}
              <section
                id="recent-registrations"
                className="lg:col-span-6 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-lg font-bold text-on-surface">
                    Recent Registrations
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAllMembers((prev) => !prev)}
                    className="font-label text-xs font-semibold text-primary hover:underline tabular-nums"
                  >
                    {showAllMembers
                      ? 'Show recent'
                      : `View all ${filteredAttendees.length}`}
                  </button>
                </div>

                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, phone, area, or ID..."
                    className="w-full min-h-[46px] pl-11 pr-4 rounded-full bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'both', label: 'Both Days' },
                      { id: 'day1', label: 'Day 1' },
                      { id: 'day2', label: 'Day 2' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDayFilter(f.id)}
                      className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                        dayFilter === f.id
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low border border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  {displayedAttendees.length === 0 ? (
                    <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 text-sm text-on-surface-variant text-center">
                      No matching attendees found.
                    </div>
                  ) : (
                    displayedAttendees.map((member) => {
                      const busLabel = member.transport
                        ? member.transport.needsTransport
                          ? `Bus (${member.transport.seatCount} seat${member.transport.seatCount === 1 ? '' : 's'})`
                          : 'Own transport'
                        : 'No transport form';
                      return (
                        <article
                          key={member.id}
                          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="font-label text-[15px] font-semibold text-on-surface truncate">
                              {member.fullName}
                            </span>
                            <span className="font-body text-xs text-on-surface-variant truncate tabular-nums">
                              {member.phone} · {member.residentialArea} · {busLabel}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                              member.attendanceDays === 'both'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-surface-container text-on-surface'
                            }`}
                          >
                            {formatDayBadge(member.attendanceDays)}
                          </span>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Pending Questions & Announcements */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                <section id="pending-qa" className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-lg font-bold text-on-surface tabular-nums">
                      Pastor Esi Q&amp;A ({kpis?.unansweredQaCount || 0} pending)
                    </h2>
                    <div className="flex items-center gap-1 p-0.5 bg-surface-container-low border border-outline-variant rounded-full">
                      <button
                        type="button"
                        onClick={() => setQaFilter('pending')}
                        className={`min-h-[32px] px-3 rounded-full text-xs font-semibold ${
                          qaFilter === 'pending'
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        Pending
                      </button>
                      <button
                        type="button"
                        onClick={() => setQaFilter('answered')}
                        className={`min-h-[32px] px-3 rounded-full text-xs font-semibold ${
                          qaFilter === 'answered'
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        Answered
                      </button>
                    </div>
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 text-sm text-on-surface-variant text-center">
                      No {qaFilter} questions right now.
                    </div>
                  ) : (
                    filteredQuestions.map((q) => {
                      const isReplying = replyingId === q.id;
                      return (
                        <article
                          key={q.id}
                          className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-2.5"
                        >
                          <header className="flex items-center justify-between gap-2">
                            <span className="font-label text-xs font-semibold text-primary">
                              {q.isAnonymous ? 'Anonymous' : q.authorName} · {q.category}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                                q.status === 'answered'
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-warning-container text-on-warning-container'
                              }`}
                            >
                              {q.status === 'answered' ? 'Answered' : 'Pending'}
                            </span>
                          </header>
                          <p className="font-body text-sm text-on-surface font-medium">
                            {q.question}
                          </p>

                          {q.answer && !isReplying && (
                            <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-xs text-on-surface-variant">
                              <strong className="text-primary">Reply:</strong> {q.answer}{' '}
                              {q.isPublished ? '(Published)' : '(Private)'}
                            </div>
                          )}

                          {isReplying ? (
                            <div className="flex flex-col gap-2.5 pt-1">
                              <textarea
                                rows={3}
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write Pastor Esi's reply..."
                                className="w-full p-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                              />
                              <label className="flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={publishReply}
                                  onChange={(e) => setPublishReply(e.target.checked)}
                                  className="w-4 h-4 rounded text-primary"
                                />
                                <span>Publish to Public Q&amp;A tab</span>
                              </label>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingId(null);
                                    setReplyText('');
                                  }}
                                  className="min-h-[40px] px-4 rounded-full bg-surface-container text-on-surface text-xs font-semibold"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={savingReply || !replyText.trim()}
                                  onClick={() => handleSendReply(q.id)}
                                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-primary text-on-primary text-xs font-semibold disabled:opacity-50"
                                >
                                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{savingReply ? 'Saving...' : 'Send Reply'}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingId(q.id);
                                  setReplyText(q.answer || '');
                                  setPublishReply(q.isPublished ?? true);
                                }}
                                className="min-h-[40px] px-4 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-primary-container transition-colors"
                              >
                                {q.status === 'answered' ? 'Edit Reply' : 'Reply & Publish'}
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </section>

                {/* Post Announcement */}
                <section
                  id="post-announcement"
                  className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-primary" aria-hidden="true" />
                    <h2 className="font-headline text-base font-bold text-on-surface">
                      Post Conference Announcement
                    </h2>
                  </div>
                  <form onSubmit={handlePostAnnouncement} className="flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="Announcement title"
                        className="sm:col-span-2 min-h-[42px] px-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm focus:border-primary outline-none"
                      />
                      <select
                        value={annCategory}
                        onChange={(e) =>
                          setAnnCategory(e.target.value as Announcement['category'])
                        }
                        className="min-h-[42px] px-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm focus:border-primary outline-none"
                      >
                        <option value="General">General</option>
                        <option value="Transport">Transport</option>
                        <option value="Schedule">Schedule</option>
                        <option value="Prayer">Prayer</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={annBody}
                      onChange={(e) => setAnnBody(e.target.value)}
                      placeholder="Message for all registered youth..."
                      className="w-full p-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm focus:border-primary outline-none"
                    />
                    {annSuccess && (
                      <p className="text-xs font-semibold text-success">
                        Announcement published to Attendee Home!
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={postingAnn}
                      className="self-end min-h-[42px] px-5 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container disabled:opacity-50"
                    >
                      {postingAnn ? 'Publishing...' : 'Publish Announcement'}
                    </button>
                  </form>
                </section>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Admin Bottom Navigation (Mobile) */}
      <nav
        aria-label="Admin bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-outline-variant"
      >
        <div className="max-w-md mx-auto grid grid-cols-5">
          {[
            { id: 'export-excel', label: 'Dashboard', icon: LayoutDashboard, active: true },
            { id: 'recent-registrations', label: 'Members', icon: Users, active: false },
            { id: 'transport-summary', label: 'Transport', icon: Bus, active: false },
            { id: 'pending-qa', label: 'Q&A', icon: MessageSquare, active: false },
            { id: 'export-excel', label: 'Reports', icon: FileSpreadsheet, active: false },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`flex flex-col items-center justify-center min-h-[56px] py-1.5 gap-0.5 ${
                  item.active ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="font-label text-[11px] font-semibold">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
