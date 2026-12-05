import React from 'react';
import { Accessibility, Languages, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';

export const PreferencesSummary: React.FC = () => {
  const { preferences, t } = useApp();
  const { navigate } = useRouter();

  const activeFlags = (
    [
      'avoidStairs',
      'preferStepFree',
      'minimizeWalking',
      'simplifiedInstructions',
      'largeText',
      'voiceAssistance',
    ] as const
  ).filter((key) => preferences[key]);

  return (
    <section
      aria-labelledby="preferences-summary-heading"
      className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="preferences-summary-heading"
              className="text-base font-extrabold tracking-tight text-[#172522]"
            >
              {t.home.preferencesSummaryTitle}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECECE4] px-2.5 py-0.5 text-xs font-semibold text-[#172522]">
              <Languages className="h-3.5 w-3.5 text-[#123E35]" />
              {t.languages[preferences.language]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#123E35]/8 px-2.5 py-0.5 text-xs font-semibold text-[#123E35]">
              <Accessibility className="h-3.5 w-3.5" />
              {t.personas[preferences.persona].label}
            </span>
          </div>

          {activeFlags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {activeFlags.map((flagKey) => (
                <span
                  key={flagKey}
                  className="rounded-lg border border-[#DCE0D7] bg-[#F7F7F2] px-2.5 py-1 text-xs font-medium text-[#172522]"
                >
                  {t.accessibilityFlags[flagKey].label}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#52645E]">{t.home.noAccessibilityFlags}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#123E35] px-4 py-2 text-sm font-bold text-[#123E35] transition-colors hover:bg-[#123E35] hover:text-[#F7F7F2]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{t.home.editPreferences}</span>
        </button>
      </div>
    </section>
  );
};
