/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { fetchAppState, type AppStateResponse } from './api.ts';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { AskPastorEsiView } from './components/AskPastorEsiView.tsx';
import { AttendeeHomeView } from './components/AttendeeHomeView.tsx';
import { AttendeeShell, type AppRoute } from './components/AttendeeShell.tsx';
import { RegistrationView } from './components/RegistrationView.tsx';
import { TransportView } from './components/TransportView.tsx';
import { WelcomeView } from './components/WelcomeView.tsx';
import type { Attendee, Question, TransportRequest } from './types.ts';

const STORAGE_ATTENDEE_KEY = 'kyc_2026_attendee_id';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('welcome');
  const [activeAttendeeId, setActiveAttendeeId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_ATTENDEE_KEY) || 'KYC-2026-0142';
    } catch {
      return 'KYC-2026-0142';
    }
  });
  const [appState, setAppState] = useState<AppStateResponse | null>(null);

  const loadState = useCallback(async (idOverride?: string | null) => {
    const idToUse = idOverride !== undefined ? idOverride : activeAttendeeId;
    try {
      const data = await fetchAppState(idToUse);
      setAppState(data);
    } catch (err) {
      console.error('Failed to load conference state:', err);
    }
  }, [activeAttendeeId]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleSelectAttendee = (attendee: Attendee) => {
    setActiveAttendeeId(attendee.id);
    try {
      localStorage.setItem(STORAGE_ATTENDEE_KEY, attendee.id);
    } catch {
      // ignore storage failure
    }
    loadState(attendee.id);
  };

  const handleNavigate = (nextRoute: AppRoute, hash?: string) => {
    setRoute(nextRoute);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleTransportSaved = (transport: TransportRequest) => {
    setAppState((prev) => (prev ? { ...prev, currentTransport: transport } : prev));
    loadState();
  };

  const handleQuestionSubmitted = (question: Question) => {
    setAppState((prev) =>
      prev
        ? { ...prev, myQuestions: [question, ...prev.myQuestions] }
        : prev,
    );
    loadState();
  };

  if (route === 'welcome') {
    return (
      <WelcomeView
        onNavigate={handleNavigate}
        currentAttendee={appState?.currentAttendee || null}
        onSelectAttendee={handleSelectAttendee}
      />
    );
  }

  if (route === 'admin') {
    return (
      <AdminDashboardView
        onExit={() => handleNavigate('welcome')}
        onDataUpdated={() => loadState()}
      />
    );
  }

  return (
    <AttendeeShell
      currentRoute={route}
      onNavigate={handleNavigate}
      unreadCount={appState?.announcements.length || 0}
    >
      {route === 'home' && (
        <AttendeeHomeView
          attendee={appState?.currentAttendee || null}
          transport={appState?.currentTransport || null}
          announcements={appState?.announcements || []}
          myQuestions={appState?.myQuestions || []}
          onNavigate={handleNavigate}
          onSelectAttendee={handleSelectAttendee}
        />
      )}

      {route === 'register' && (
        <RegistrationView
          onRegistered={handleSelectAttendee}
          onSelectExisting={handleSelectAttendee}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'transport' && (
        <TransportView
          attendee={appState?.currentAttendee || null}
          existingTransport={appState?.currentTransport || null}
          onSaved={handleTransportSaved}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'ask' && (
        <AskPastorEsiView
          attendee={appState?.currentAttendee || null}
          myQuestions={appState?.myQuestions || []}
          publicQuestions={appState?.publicQuestions || []}
          onQuestionSubmitted={handleQuestionSubmitted}
        />
      )}
    </AttendeeShell>
  );
}
