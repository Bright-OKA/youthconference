import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Church,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { AppRoute } from './AttendeeShell.tsx';
import { lookupAttendee } from '../api.ts';
import type { Attendee } from '../types.ts';

interface WelcomeViewProps {
  onNavigate: (route: AppRoute) => void;
  currentAttendee: Attendee | null;
  onSelectAttendee: (attendee: Attendee) => void;
}

const STITCH_HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBzTf5UHgaR8fahvxdsTgB2bu1t7Teq_rZFItQepVxxzXPZbaRxhBiF2MySZi5ApRpfBy8bNKCI-PDXeyfy24KlaUiBNcu77z-4g-zibbfQet60ld74Z7t1mPl1ryB3koTPexzjZXFfavNU2JCkzt1R6xh_17Ts4UV3rS0BSa8AG1alo8114M3LAS4L4omtZf55VOMQuPsA5kWj248G12jOwHNOZV8PoqjNSO2yIUjSR4G8F2asXiVqMwFX';
const FALLBACK_HERO_IMAGE = '/src/assets/images/kasoa_youth_worship_1796318892504.jpg';

export function WelcomeView({
  onNavigate,
  currentAttendee,
  onSelectAttendee,
}: WelcomeViewProps) {
  const [heroSrc, setHeroSrc] = useState(STITCH_HERO_IMAGE);
  const [heroBroken, setHeroBroken] = useState(false);
  const [showLookup, setShowLookup] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const handleOpenHome = () => {
    if (currentAttendee) {
      onNavigate('home');
    } else {
      setShowLookup(true);
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookingUp(true);
    try {
      const { attendee } = await lookupAttendee(lookupQuery);
      onSelectAttendee(attendee);
      onNavigate('home');
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to find registration.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleUseDemoAttendee = async () => {
    setLookupError(null);
    setLookingUp(true);
    try {
      const { attendee } = await lookupAttendee('KYC-2026-0142');
      onSelectAttendee(attendee);
      onNavigate('home');
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to load pass.');
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between">
      {/* Top Bar */}
      <header className="px-4 lg:px-8 py-3 border-b border-outline-variant bg-surface">
        <div className="max-w-md lg:max-w-6xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Church className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-base font-bold leading-tight text-on-surface">
                Kasoa Youth
              </span>
              <span className="font-label text-[11px] font-semibold leading-tight text-on-surface-variant">
                2026 Conference
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-xs font-semibold hover:bg-surface-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Pastor Esi</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md lg:max-w-6xl mx-auto px-4 lg:px-8 py-5 lg:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Hero Image with Scrim */}
          <section className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-outline-variant bg-primary min-h-[240px] lg:min-h-[460px] flex flex-col justify-end">
            {!heroBroken ? (
              <img
                src={heroSrc}
                alt="Youth members worshiping together at Kasoa Youth Conference"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (heroSrc !== FALLBACK_HERO_IMAGE) {
                    setHeroSrc(FALLBACK_HERO_IMAGE);
                  } else {
                    setHeroBroken(true);
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-container to-on-surface flex items-center justify-center">
                <Church className="w-20 h-20 text-secondary-container/40" aria-hidden="true" />
              </div>
            )}
            <div className="relative z-10 bg-gradient-to-t from-primary via-primary/70 to-transparent p-5 lg:p-8 pt-20 flex flex-col gap-2">
              <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold">
                Two-Day Youth Gathering
              </span>
              <h1 className="font-display text-[28px] leading-[34px] lg:text-4xl lg:leading-[44px] font-bold tracking-tight text-on-primary text-balance">
                Kasoa Youth Conference 2026
              </h1>
              <p className="hidden lg:block font-body text-base text-on-primary/90 max-w-xl">
                Join youth across Kasoa for two days of worship, practical teaching, organized Old Market transport, and direct Q&amp;A with Pastor Esi.
              </p>
            </div>
          </section>

          {/* Details & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <article className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    Friday &amp; Saturday · Aug 14–15
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant">
                    Attend Day 1, Day 2, or Both Days · 8:30 AM – 4:30 PM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-outline-variant">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    Kasoa Central Assembly Hall
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant">
                    Free organized bus pickup from Kasoa Old Market at 7:30 AM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-outline-variant">
                <MessageSquare className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    Ask Pastor Esi Directly
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant">
                    Submit questions privately or anonymously before the conference.
                  </p>
                </div>
              </div>
            </article>

            {/* Primary Actions */}
            <section className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full px-6 py-3 rounded-full bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-container transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Register for Conference</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleOpenHome}
                className="inline-flex items-center justify-center min-h-[48px] w-full px-6 py-3 rounded-full bg-surface-container-low text-primary border border-outline-variant font-label text-[15px] font-semibold hover:bg-surface-container transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>
                  {currentAttendee
                    ? `Open Home (${currentAttendee.fullName.split(' ')[0]})`
                    : 'Already Registered? Open Home'}
                </span>
              </button>

              {showLookup && !currentAttendee && (
                <form
                  onSubmit={handleLookupSubmit}
                  className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-sm font-bold text-on-surface">
                      Find Your Conference Pass
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowLookup(false)}
                      className="text-xs font-semibold text-on-surface-variant hover:text-on-surface px-2 py-1"
                    >
                      Close
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <Search
                      className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      placeholder="Phone (055 304 1182) or KYC-2026-0142"
                      className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  {lookupError && (
                    <p className="text-xs font-medium text-error">{lookupError}</p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="submit"
                      disabled={lookingUp || !lookupQuery.trim()}
                      className="flex-1 min-h-[42px] px-4 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container disabled:opacity-50 transition-colors"
                    >
                      {lookingUp ? 'Finding...' : 'Open My Pass'}
                    </button>
                    <button
                      type="button"
                      disabled={lookingUp}
                      onClick={handleUseDemoAttendee}
                      className="min-h-[42px] px-4 rounded-full bg-surface-container text-primary text-xs font-semibold hover:bg-surface-container-high transition-colors"
                    >
                      Demo: Abena Osei
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Lightweight Footer */}
      <footer className="px-4 lg:px-8 py-3 border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-md lg:max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-on-surface-variant">
            <Zap className="w-4 h-4 text-success" aria-hidden="true" />
            <span className="font-label text-xs font-semibold">
              Low-data PWA · Works on 3G
            </span>
          </div>
          <span className="font-label text-xs font-semibold text-on-surface-variant">
            Kasoa Youth Ministry
          </span>
        </div>
      </footer>
    </div>
  );
}
