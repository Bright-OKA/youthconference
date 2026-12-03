import React, { useState } from 'react';
import { CheckCircle2, MessageSquare } from 'lucide-react';
import { submitQuestion } from '../api.ts';
import { QA_CATEGORIES, type Attendee, type Question } from '../types.ts';

interface AskPastorEsiViewProps {
  attendee: Attendee | null;
  myQuestions: Question[];
  publicQuestions: Question[];
  onQuestionSubmitted: (question: Question) => void;
}

type QaTab = 'ask' | 'mine' | 'public';

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Today';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function AskPastorEsiView({
  attendee,
  myQuestions,
  publicQuestions,
  onQuestionSubmitted,
}: AskPastorEsiViewProps) {
  const [activeTab, setActiveTab] = useState<QaTab>('ask');
  const [category, setCategory] = useState<string>(QA_CATEGORIES[0]);
  const [questionText, setQuestionText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sentBanner, setSentBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publicFilter, setPublicFilter] = useState<string>('All');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentBanner(false);
    setSubmitting(true);

    try {
      const { question } = await submitQuestion({
        attendeeId: attendee ? attendee.id : null,
        category,
        question: questionText,
        isAnonymous,
      });
      onQuestionSubmitted(question);
      setQuestionText('');
      setSentBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send question.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPublic =
    publicFilter === 'All'
      ? publicQuestions
      : publicQuestions.filter((q) => q.category === publicFilter);

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Dedicated Header */}
      <section className="rounded-2xl bg-primary text-on-primary p-5 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold tracking-wider text-secondary-container">
            DIRECT Q&amp;A
          </span>
          <h1 className="font-headline text-2xl font-bold text-on-primary">
            Ask Pastor Esi
          </h1>
          <p className="font-body text-sm text-on-primary/90">
            Ask anything about the conference, faith, or prayer.
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
          <MessageSquare className="w-6 h-6" aria-hidden="true" />
        </div>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Q&A sections"
        className="grid grid-cols-3 gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant"
      >
        {(
          [
            { id: 'ask', label: 'Ask' },
            { id: 'mine', label: `My Questions (${myQuestions.length})` },
            { id: 'public', label: `Public Q&A (${publicQuestions.length})` },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] px-2 rounded-full font-label text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                selected
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Ask Form */}
      {activeTab === 'ask' && (
        <section className="flex flex-col gap-5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Question Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[48px] px-3 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              >
                {QA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Your Question
              </span>
              <textarea
                rows={4}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Write your question for Pastor Esi..."
                className="w-full p-4 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant cursor-pointer">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Submit anonymously
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  Hide your name from Pastor Esi &amp; public Q&amp;A
                </span>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 rounded text-primary focus:ring-primary shrink-0"
              />
            </label>

            {error && (
              <div className="rounded-2xl bg-error-container text-on-error-container p-4 border border-error/40 text-sm font-medium">
                {error}
              </div>
            )}

            {sentBanner && (
              <div className="rounded-2xl bg-success-container text-on-success-container p-4 flex items-center justify-between gap-3 border border-success">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-body text-sm font-medium">
                    Question sent to Pastor Esi! You&apos;ll be notified when she replies.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('mine')}
                  className="text-xs font-semibold underline shrink-0"
                >
                  View
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center min-h-[48px] w-full px-6 py-3 rounded-full bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-container disabled:opacity-60 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>{submitting ? 'Sending...' : 'Send Question'}</span>
            </button>
          </form>
        </section>
      )}

      {/* Tab 2: My Questions */}
      {activeTab === 'mine' && (
        <section className="flex flex-col gap-3">
          {myQuestions.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-6 text-center flex flex-col gap-2">
              <p className="font-headline text-base font-bold text-on-surface">
                No questions sent yet
              </p>
              <p className="font-body text-sm text-on-surface-variant">
                {attendee
                  ? 'Use the Ask tab to send a question directly to Pastor Esi.'
                  : 'Send a question from the Ask tab or load your Conference Pass on Home.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('ask')}
                className="mt-2 self-center min-h-[42px] px-5 rounded-full bg-primary text-on-primary text-sm font-semibold"
              >
                Ask a Question
              </button>
            </div>
          ) : (
            myQuestions.map((q) => (
              <article
                key={q.id}
                className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
              >
                <header className="flex items-center justify-between gap-2">
                  <span className="font-label text-xs font-semibold text-primary">
                    {q.category} · {formatShortDate(q.createdAt)}
                    {q.isAnonymous ? ' · Anonymous' : ''}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                      q.status === 'answered'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {q.status === 'answered' ? 'Answered' : 'Pending'}
                  </span>
                </header>
                <h3 className="font-headline text-base font-bold text-on-surface">
                  {q.question}
                </h3>
                {q.answer && (
                  <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant">
                    <p className="font-label text-xs font-semibold text-primary mb-1">
                      Pastor Esi replied:
                    </p>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {q.answer}
                    </p>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}

      {/* Tab 3: Public Q&A */}
      {activeTab === 'public' && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', ...QA_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPublicFilter(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  publicFilter === cat
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredPublic.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-6 text-center">
              <p className="font-body text-sm text-on-surface-variant">
                No published questions in this category yet.
              </p>
            </div>
          ) : (
            filteredPublic.map((q) => (
              <article
                key={q.id}
                className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-2.5"
              >
                <header className="flex items-center justify-between gap-2">
                  <span className="font-label text-xs font-semibold text-primary">
                    {q.category} · {formatShortDate(q.answeredAt || q.createdAt)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                    Published
                  </span>
                </header>
                <h3 className="font-headline text-base font-bold text-on-surface">
                  {q.question}
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  <strong className="text-on-surface">Pastor Esi:</strong> {q.answer}
                </p>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}
