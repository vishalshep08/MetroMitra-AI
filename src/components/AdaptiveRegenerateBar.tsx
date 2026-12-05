import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CitizenPersona, LanguageCode } from '../types/civic';

interface AdaptiveRegenerateBarProps {
  onRegenerate: () => void;
  loading: boolean;
}

const QUICK_LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिन्दी' },
];

const QUICK_PERSONAS: CitizenPersona[] = ['regular', 'senior', 'wheelchair', 'tourist'];

export const AdaptiveRegenerateBar: React.FC<AdaptiveRegenerateBarProps> = ({
  onRegenerate,
  loading,
}) => {
  const { preferences, setLanguage, updatePreferences, t } = useApp();

  return (
    <div className="rounded-2xl border border-[#123E35]/20 bg-[#ECECE4] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
            Adaptive Citizen Guidance
          </div>
          <p className="text-xs text-[#52645E]">
            Switch language, profile, or mobility flags and regenerate from the same input.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRegenerate}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#123E35] px-4 py-2 text-xs font-bold text-[#C9F36B] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Regenerating...' : 'Regenerate Guidance'}</span>
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {QUICK_LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            className={`min-h-8 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
              preferences.language === lang.code
                ? 'border-[#123E35] bg-[#123E35] text-[#C9F36B]'
                : 'border-[#DCE0D7] bg-white text-[#172522]'
            }`}
          >
            {lang.label}
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-[#DCE0D7]" aria-hidden="true" />

        {QUICK_PERSONAS.map((persona) => (
          <button
            key={persona}
            type="button"
            onClick={() => updatePreferences({ persona })}
            className={`min-h-8 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              preferences.persona === persona
                ? 'border-[#123E35] bg-[#123E35] text-white'
                : 'border-[#DCE0D7] bg-white text-[#172522]'
            }`}
          >
            {t.personas[persona].label}
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-[#DCE0D7]" aria-hidden="true" />

        {(
          [
            ['avoidStairs', t.accessibilityFlags.avoidStairs.label],
            ['preferStepFree', t.accessibilityFlags.preferStepFree.label],
            ['simplifiedInstructions', t.accessibilityFlags.simplifiedInstructions.label],
          ] as const
        ).map(([key, label]) => {
          const active = preferences[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => updatePreferences({ [key]: !active })}
              className={`min-h-8 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#123E35] bg-[#C9F36B] text-[#123E35]'
                  : 'border-[#DCE0D7] bg-white text-[#52645E]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
