import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Phone, UserCheck } from 'lucide-react';
import type { AppRoute } from './AttendeeShell.tsx';
import { registerAttendee } from '../api.ts';
import type { AttendanceDay, Attendee, GenderOption } from '../types.ts';

interface RegistrationViewProps {
  onRegistered: (attendee: Attendee) => void;
  onSelectExisting: (attendee: Attendee) => void;
  onNavigate: (route: AppRoute) => void;
}

export function RegistrationView({
  onRegistered,
  onSelectExisting,
  onNavigate,
}: RegistrationViewProps) {
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<GenderOption>('Male');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [churchGroup, setChurchGroup] = useState('');
  const [residentialArea, setResidentialArea] = useState('');
  const [attendanceDays, setAttendanceDays] = useState<AttendanceDay>('both');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateAttendee, setDuplicateAttendee] = useState<Attendee | null>(null);
  const [registeredAttendee, setRegisteredAttendee] = useState<Attendee | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDuplicateAttendee(null);
    setSubmitting(true);

    try {
      const { attendee } = await registerAttendee({
        fullName,
        gender,
        age: Number(age),
        phone,
        whatsapp,
        churchGroup,
        residentialArea,
        attendanceDays,
      });
      setRegisteredAttendee(attendee);
      onRegistered(attendee);
    } catch (err) {
      const typed = err as Error & { existingAttendee?: Attendee };
      setError(typed.message || 'Unable to complete registration.');
      if (typed.existingAttendee) {
        setDuplicateAttendee(typed.existingAttendee);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Royal Blue + Gold Conference Banner */}
      <section className="rounded-2xl bg-primary text-on-primary p-5 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-2xl font-bold text-on-primary">
            Conference Registration
          </h1>
          <p className="font-body text-sm text-on-primary/90">
            Get your unique ID in under 1 minute.
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
          <UserCheck className="w-6 h-6" aria-hidden="true" />
        </div>
      </section>

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Full Name */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-[13px] font-semibold text-on-surface">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Kwame Mensah"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </label>

        {/* Gender & Age Row */}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-[13px] font-semibold text-on-surface">
              Gender *
            </span>
            <select
              required
              value={gender}
              onChange={(e) => setGender(e.target.value as GenderOption)}
              className="w-full min-h-[48px] px-3 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-[13px] font-semibold text-on-surface">
              Age *
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={10}
              max={60}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 21"
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </label>
        </div>

        {/* Phone Number (Duplicate Prevention) */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-[13px] font-semibold text-on-surface">
            Phone Number *
          </span>
          <div className="relative flex items-center">
            <Phone
              className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="tel"
              inputMode="numeric"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="024 000 0000"
              className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
          <span className="font-body text-xs text-on-surface-variant">
            Used to prevent duplicate registrations
          </span>
        </label>

        {/* WhatsApp Number */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-[13px] font-semibold text-on-surface">
            WhatsApp Number (Optional)
          </span>
          <input
            type="tel"
            inputMode="numeric"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="Same as phone or enter WhatsApp"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </label>

        {/* Church / Youth Ministry Group */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-[13px] font-semibold text-on-surface">
            Church / Youth Ministry Group
          </span>
          <input
            type="text"
            value={churchGroup}
            onChange={(e) => setChurchGroup(e.target.value)}
            placeholder="e.g. Kasoa Central Youth Choir"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </label>

        {/* Residential Area */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-[13px] font-semibold text-on-surface">
            Residential Area *
          </span>
          <input
            type="text"
            required
            value={residentialArea}
            onChange={(e) => setResidentialArea(e.target.value)}
            placeholder="e.g. Kasoa New Market / CP / Galilea"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline font-body text-base focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </label>

        {/* Preferred Conference Attendance Day(s) */}
        <fieldset className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3">
          <legend className="font-headline text-base font-bold text-on-surface px-1">
            Which day(s) will you attend? *
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'day1', label: 'Day 1', date: 'Aug 14' },
                { value: 'day2', label: 'Day 2', date: 'Aug 15' },
                { value: 'both', label: 'Both Days', date: 'Aug 14–15' },
              ] as const
            ).map((opt) => {
              const selected = attendanceDays === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAttendanceDays(opt.value)}
                  className={`min-h-[52px] rounded-xl border px-2 py-2 flex flex-col items-center justify-center text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    selected
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  <span className="font-label text-[13px] font-semibold">
                    {opt.label}
                  </span>
                  <span className="font-label text-[11px] opacity-85">
                    {opt.date}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Error / Duplicate Phone Banner */}
        {error && (
          <div className="rounded-2xl bg-error-container text-on-error-container p-4 flex flex-col gap-2 border border-error/40">
            <p className="font-body text-sm font-medium">{error}</p>
            {duplicateAttendee && (
              <button
                type="button"
                onClick={() => {
                  onSelectExisting(duplicateAttendee);
                  onNavigate('home');
                }}
                className="self-start inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-error text-on-error text-xs font-semibold"
              >
                <span>Open Pass ({duplicateAttendee.id})</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Registration Success Banner */}
        {registeredAttendee && (
          <div className="rounded-2xl bg-success-container text-on-success-container p-4 flex flex-col gap-3 border border-success">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <span className="font-headline text-base font-bold">
                  Registration Successful!
                </span>
                <span className="font-body text-sm">
                  Your Registration ID is{' '}
                  <strong className="font-mono tabular-nums">
                    {registeredAttendee.id}
                  </strong>
                  . Next, let us know if you need transport from Kasoa Old Market.
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('transport')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-full bg-success text-on-success text-sm font-semibold"
              >
                <span>Request Old Market Bus</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="min-h-[44px] px-4 rounded-full bg-surface text-on-success-container border border-success/40 text-sm font-semibold"
              >
                Open Home Pass
              </button>
            </div>
          </div>
        )}

        {/* Privacy Notice */}
        <p className="font-body text-xs text-on-surface-variant text-pretty">
          Privacy notice: Your details are used only by Pastor Esi and the Kasoa Youth Conference team for attendance, transport planning, and conference updates.
        </p>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center min-h-[48px] w-full px-6 py-3 rounded-full bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-container disabled:opacity-60 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{submitting ? 'Registering...' : 'Complete Registration'}</span>
        </button>
      </form>
    </div>
  );
}
