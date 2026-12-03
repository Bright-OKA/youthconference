import React, { useEffect, useState } from 'react';
import { Bus, CheckCircle2 } from 'lucide-react';
import type { AppRoute } from './AttendeeShell.tsx';
import { saveTransportRequest } from '../api.ts';
import {
  TRANSPORT_REASONS,
  type AttendanceDay,
  type Attendee,
  type TransportRequest,
} from '../types.ts';

interface TransportViewProps {
  attendee: Attendee | null;
  existingTransport: TransportRequest | null;
  onSaved: (transport: TransportRequest) => void;
  onNavigate: (route: AppRoute) => void;
}

export function TransportView({
  attendee,
  existingTransport,
  onSaved,
  onNavigate,
}: TransportViewProps) {
  const [needsTransport, setNeedsTransport] = useState<boolean>(
    existingTransport ? existingTransport.needsTransport : true,
  );
  const [reasons, setReasons] = useState<string[]>(
    existingTransport
      ? existingTransport.reasons
      : [
          'Transportation is more affordable',
          'I want to travel together with other youth members',
        ],
  );
  const [otherReason, setOtherReason] = useState<string>(
    existingTransport?.otherReason || '',
  );
  const [seatsType, setSeatsType] = useState<'one' | 'more'>(
    existingTransport?.seatsType || 'one',
  );
  const [seatCount, setSeatCount] = useState<number>(
    existingTransport && existingTransport.seatCount > 0
      ? existingTransport.seatCount
      : 1,
  );
  const [transportDays, setTransportDays] = useState<AttendanceDay>(
    existingTransport?.transportDays || attendee?.attendanceDays || 'both',
  );

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingTransport) {
      setNeedsTransport(existingTransport.needsTransport);
      setReasons(existingTransport.reasons);
      setOtherReason(existingTransport.otherReason);
      setSeatsType(existingTransport.seatsType);
      setSeatCount(existingTransport.seatCount > 0 ? existingTransport.seatCount : 1);
      setTransportDays(existingTransport.transportDays);
    }
  }, [existingTransport]);

  const toggleReason = (reason: string) => {
    setReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedBanner(false);

    if (!attendee) {
      setError('Please register or load your conference pass first before saving transport.');
      return;
    }

    setSaving(true);
    try {
      const { transport } = await saveTransportRequest({
        attendeeId: attendee.id,
        needsTransport,
        reasons,
        otherReason,
        seatsType,
        seatCount: seatsType === 'one' ? 1 : Math.max(2, seatCount),
        transportDays,
      });
      onSaved(transport);
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save transport request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Page Title */}
      <section className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Bus className="w-6 h-6 text-primary" aria-hidden="true" />
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Organized Transport
          </h1>
        </div>
        <p className="font-body text-sm text-on-surface-variant text-pretty">
          Pickup from <strong className="text-on-surface">Kasoa Old Market</strong> directly to Kasoa Central Assembly Hall.
        </p>
      </section>

      {!attendee && (
        <div className="rounded-2xl bg-warning-container text-on-warning-container p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-warning/40">
          <p className="font-body text-sm font-medium">
            Register or load your Conference ID first so we can link your bus seat.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="min-h-[40px] px-4 rounded-full bg-primary text-on-primary text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Register First
          </button>
        </div>
      )}

      {attendee && (
        <div className="rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 flex items-center justify-between gap-2 text-sm">
          <span className="text-on-surface-variant">
            Booking for <strong className="text-on-surface">{attendee.fullName}</strong>
          </span>
          <span className="font-mono text-xs font-semibold text-primary tabular-nums">
            {attendee.id}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Core URD Question */}
        <fieldset className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3">
          <legend className="font-headline text-base font-bold text-on-surface text-pretty px-1">
            Will you need organized transportation from Kasoa Old Market to the conference venue?
          </legend>
          <div className="flex flex-col gap-2">
            <label
              className={`flex items-center gap-3 min-h-[48px] p-3 rounded-xl bg-surface-container-lowest border cursor-pointer transition-colors ${
                needsTransport ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
              }`}
            >
              <input
                type="radio"
                name="need_transport"
                checked={needsTransport}
                onChange={() => setNeedsTransport(true)}
                className="w-5 h-5 text-primary focus:ring-primary"
              />
              <span className="font-label text-[15px] font-semibold text-on-surface">
                Yes, I need transportation.
              </span>
            </label>

            <label
              className={`flex items-center gap-3 min-h-[48px] p-3 rounded-xl bg-surface-container-lowest border cursor-pointer transition-colors ${
                !needsTransport ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
              }`}
            >
              <input
                type="radio"
                name="need_transport"
                checked={!needsTransport}
                onChange={() => setNeedsTransport(false)}
                className="w-5 h-5 text-primary focus:ring-primary"
              />
              <span className="font-label text-[15px] font-semibold text-on-surface">
                No, I will arrange my own transportation.
              </span>
            </label>
          </div>
        </fieldset>

        {/* Conditional Follow-up Questions */}
        {needsTransport && (
          <div className="flex flex-col gap-5">
            {/* Reasons Multi-Select */}
            <fieldset className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3">
              <legend className="font-headline text-base font-bold text-on-surface text-pretty px-1">
                Why would you prefer to use the organized transportation from Kasoa Old Market?
              </legend>
              <p className="font-body text-xs text-on-surface-variant">
                Select all that apply
              </p>
              <div className="flex flex-col gap-2">
                {TRANSPORT_REASONS.map((reason) => {
                  const checked = reasons.includes(reason);
                  return (
                    <label
                      key={reason}
                      className={`flex items-center gap-3 min-h-[48px] px-3 py-2 rounded-xl bg-surface-container-lowest border cursor-pointer transition-colors ${
                        checked ? 'border-primary/60' : 'border-outline-variant'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleReason(reason)}
                        className="w-5 h-5 rounded text-primary focus:ring-primary shrink-0"
                      />
                      <span className="font-body text-sm text-on-surface">
                        {reason}
                      </span>
                    </label>
                  );
                })}
                <label className="flex flex-col gap-1.5 p-3 rounded-xl bg-surface-container-lowest border border-outline-variant">
                  <span className="font-label text-[13px] font-semibold text-on-surface">
                    Other reason (optional)
                  </span>
                  <input
                    type="text"
                    value={otherReason}
                    onChange={(e) => setOtherReason(e.target.value)}
                    placeholder="Type another reason..."
                    className="w-full min-h-[42px] px-3 rounded-lg border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </label>
              </div>
            </fieldset>

            {/* Seats Needed */}
            <fieldset className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3">
              <legend className="font-headline text-base font-bold text-on-surface px-1">
                How many seats will you need?
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSeatsType('one');
                    setSeatCount(1);
                  }}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 flex items-center justify-center text-center font-label text-[13px] font-semibold transition-colors ${
                    seatsType === 'one'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  One seat (myself)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSeatsType('more');
                    if (seatCount < 2) setSeatCount(2);
                  }}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 flex items-center justify-center text-center font-label text-[13px] font-semibold transition-colors ${
                    seatsType === 'more'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  More than one
                </button>
              </div>

              <label className="flex items-center justify-between gap-3 bg-surface-container-lowest border border-outline-variant rounded-xl px-3 py-2">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  Seat quantity
                </span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={seatCount}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                    setSeatCount(val);
                    setSeatsType(val > 1 ? 'more' : 'one');
                  }}
                  className="w-20 min-h-[42px] text-center font-mono text-base font-semibold rounded-lg border border-outline-variant tabular-nums focus:border-primary outline-none"
                />
              </label>
            </fieldset>

            {/* Transport Days */}
            <fieldset className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3">
              <legend className="font-headline text-base font-bold text-on-surface px-1">
                Which day(s) will you need transport?
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'day1', label: 'Day 1' },
                    { value: 'day2', label: 'Day 2' },
                    { value: 'both', label: 'Both days' },
                  ] as const
                ).map((d) => {
                  const active = transportDays === d.value;
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setTransportDays(d.value)}
                      className={`min-h-[48px] rounded-xl border px-2 py-2 flex items-center justify-center font-label text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-error-container text-on-error-container p-4 border border-error/40 text-sm font-medium">
            {error}
          </div>
        )}

        {savedBanner && (
          <div className="rounded-2xl bg-success-container text-on-success-container p-4 flex items-center justify-between gap-3 border border-success">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="font-body text-sm font-medium">
                Your Kasoa Old Market transport request has been saved.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-xs font-semibold underline shrink-0"
            >
              View Pass
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center min-h-[48px] w-full px-6 py-3 rounded-full bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-container disabled:opacity-60 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{saving ? 'Saving...' : 'Save Transport Request'}</span>
        </button>
      </form>
    </div>
  );
}
