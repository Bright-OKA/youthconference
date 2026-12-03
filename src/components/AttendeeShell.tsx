import React from 'react';
import { Bell, Bus, Church, Home, MessageSquare, User, UserCheck } from 'lucide-react';

export type AppRoute = 'welcome' | 'home' | 'register' | 'transport' | 'ask' | 'admin';

interface AttendeeShellProps {
  currentRoute: Exclude<AppRoute, 'welcome' | 'admin'>;
  onNavigate: (route: AppRoute, hash?: string) => void;
  unreadCount: number;
  children: React.ReactNode;
}

export function AttendeeShell({
  currentRoute,
  onNavigate,
  unreadCount,
  children,
}: AttendeeShellProps) {
  const navItems: {
    id: Exclude<AppRoute, 'welcome' | 'admin'> | 'welcome';
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
    { id: 'register', label: 'Register', mobileLabel: 'Register', icon: UserCheck },
    { id: 'transport', label: 'Transport', mobileLabel: 'Transport', icon: Bus },
    { id: 'ask', label: 'Ask Pastor Esi', mobileLabel: 'Ask Esi', icon: MessageSquare },
    { id: 'welcome', label: 'Conference Info', mobileLabel: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col pb-20 lg:pb-10">
      {/* Shared Attendee Header — 3-Zone Top Bar Contract */}
      <header className="px-4 lg:px-8 py-3 border-b border-outline-variant bg-surface">
        <div className="max-w-md lg:max-w-6xl mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Brand Mark */}
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-lg"
          >
            <span className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Church className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-base font-bold leading-tight text-on-surface">
                Kasoa Youth
              </span>
              <span className="font-label text-[11px] font-semibold leading-tight text-on-surface-variant">
                Aug 14–15 · 2026
              </span>
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Nav Links */}
          <nav
            aria-label="Primary conference navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                    active
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface hover:border-outline-variant'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Contextual Action (Announcements Bell) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home', 'announcements')}
              aria-label={`View announcements from Pastor Esi (${unreadCount})`}
              className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="ml-1.5 font-label text-xs font-semibold tabular-nums text-primary">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md lg:max-w-6xl mx-auto px-4 lg:px-8 py-5 lg:py-8">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar (< lg) */}
      <nav
        aria-label="Attendee navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-outline-variant"
      >
        <div className="max-w-md mx-auto grid grid-cols-5">
          {navItems.map((item) => {
            const active = currentRoute === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[56px] py-1.5 gap-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary ${
                  active
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`}
                  aria-hidden="true"
                />
                <span className="font-label text-[11px] font-semibold whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
