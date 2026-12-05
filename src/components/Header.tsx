import React from 'react';
import { UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';
import type { AppRoute, LanguageCode } from '../types/civic';
import { BrandMark } from './BrandMark';

const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'mr', short: 'मराठी', label: 'मराठी' },
  { code: 'hi', short: 'हिन्दी', label: 'हिन्दी' },
];

export const Header: React.FC = () => {
  const { preferences, setLanguage, t } = useApp();
  const { path, navigate } = useRouter();

  const desktopNav: Array<{ route: AppRoute; label: string }> = [
    { route: '/', label: t.nav.home },
    { route: '/scan', label: t.nav.scan },
    { route: '/listen', label: t.nav.listen },
    { route: '/journey', label: t.nav.journey },
    { route: '/assistant', label: t.nav.assistant },
    { route: '/about', label: t.nav.about },
  ];

  const activeFlagsCount = [
    preferences.avoidStairs,
    preferences.preferStepFree,
    preferences.minimizeWalking,
    preferences.simplifiedInstructions,
    preferences.largeText,
    preferences.voiceAssistance,
  ].filter(Boolean).length;

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE0D7] bg-[#F7F7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2 text-left transition-opacity hover:opacity-85"
          aria-label={t.brand.name}
        >
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-extrabold tracking-tight text-[#172522] sm:text-lg">
                {t.brand.name}
              </span>
            </div>
            <p className="hidden truncate text-[11px] font-medium text-[#52645E] sm:block">
              {t.brand.tagline}
            </p>
          </div>
        </button>

        {/* Desktop Compact Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {desktopNav.map((item) => {
            const isActive = path === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`min-h-10 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#123E35] text-[#F7F7F2]'
                    : 'text-[#52645E] hover:bg-[#ECECE4] hover:text-[#172522]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher + Citizen Profile */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label={t.profile.languageSection}
            className="flex items-center rounded-full border border-[#DCE0D7] bg-white p-0.5"
          >
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = preferences.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  aria-pressed={active}
                  aria-label={lang.label}
                  className={`min-h-9 rounded-full px-2.5 py-1 text-xs font-bold transition-colors sm:px-3 ${
                    active
                      ? 'bg-[#123E35] text-[#C9F36B]'
                      : 'text-[#52645E] hover:text-[#172522]'
                  }`}
                >
                  {lang.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => navigate('/profile')}
            aria-label={t.nav.profile}
            className={`hidden min-h-10 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
              path === '/profile'
                ? 'border-[#123E35] bg-[#123E35] text-[#F7F7F2]'
                : 'border-[#DCE0D7] bg-white text-[#172522] hover:border-[#123E35]'
            }`}
          >
            <UserCheck className="h-4 w-4 shrink-0" />
            <span className="max-w-28 truncate">{t.personas[preferences.persona].label}</span>
            {activeFlagsCount > 0 && (
              <span className="rounded-full bg-[#C9F36B] px-1.5 py-0.5 text-[10px] font-extrabold text-[#123E35]">
                {activeFlagsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
