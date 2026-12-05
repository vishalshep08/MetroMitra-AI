import React, { useState } from 'react';
import { Check, RotateCcw, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CitizenPersona, CitizenPreferences, LanguageCode } from '../types/civic';

const PERSONAS: CitizenPersona[] = [
  'regular',
  'senior',
  'student',
  'tourist',
  'wheelchair',
  'custom',
];

const ACCESSIBILITY_KEYS: Array<
  keyof Pick<
    CitizenPreferences,
    | 'avoidStairs'
    | 'preferStepFree'
    | 'minimizeWalking'
    | 'simplifiedInstructions'
    | 'largeText'
    | 'voiceAssistance'
  >
> = [
  'avoidStairs',
  'preferStepFree',
  'minimizeWalking',
  'simplifiedInstructions',
  'largeText',
  'voiceAssistance',
];

const LANGUAGES: LanguageCode[] = ['en', 'mr', 'hi'];

export const ProfilePage: React.FC = () => {
  const { preferences, updatePreferences, setLanguage, resetPreferences, t } = useApp();
  const [resetNotice, setResetNotice] = useState(false);

  const handleReset = () => {
    resetPreferences();
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 3000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.profile.title}
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECECE4] px-3 py-1 text-xs font-semibold text-[#123E35]">
            <Check className="h-3.5 w-3.5" />
            {t.profile.savedAutomatically}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[#52645E] sm:text-base">{t.profile.subtitle}</p>
      </header>

      {/* Preferred Language */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#172522]">{t.profile.languageSection}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {LANGUAGES.map((code) => {
            const selected = preferences.language === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                aria-pressed={selected}
                className={`min-h-12 rounded-2xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                  selected
                    ? 'border-[#123E35] bg-[#123E35] text-[#C9F36B]'
                    : 'border-[#DCE0D7] bg-[#F7F7F2] text-[#172522] hover:border-[#123E35]'
                }`}
              >
                {t.languages[code]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Citizen Persona */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#172522]">{t.profile.personaSection}</h2>
        <div role="radiogroup" aria-label={t.profile.personaSection} className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {PERSONAS.map((persona) => {
            const selected = preferences.persona === persona;
            return (
              <button
                key={persona}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => updatePreferences({ persona })}
                className={`flex min-h-14 flex-col justify-center rounded-2xl border p-3.5 text-left transition-colors ${
                  selected
                    ? 'border-[#123E35] bg-[#123E35] text-[#F7F7F2]'
                    : 'border-[#DCE0D7] bg-[#F7F7F2] text-[#172522] hover:border-[#123E35]'
                }`}
              >
                <span className="text-sm font-bold">{t.personas[persona].label}</span>
                <span
                  className={`mt-0.5 text-xs ${
                    selected ? 'text-[#F7F7F2]/80' : 'text-[#52645E]'
                  }`}
                >
                  {t.personas[persona].desc}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label
            htmlFor="custom-requirements"
            className="block text-sm font-bold text-[#172522]"
          >
            {t.profile.customRequirementsLabel}
          </label>
          <textarea
            id="custom-requirements"
            rows={3}
            maxLength={400}
            value={preferences.customRequirements}
            onChange={(e) => updatePreferences({ customRequirements: e.target.value })}
            placeholder={t.profile.customRequirementsPlaceholder}
            className="mt-2 w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-3 text-sm text-[#172522] placeholder:text-[#52645E]/70"
          />
        </div>
      </section>

      {/* Independent Accessibility Flags */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-[#172522]">
            {t.profile.accessibilitySection}
          </h2>
          <p className="text-xs leading-relaxed text-[#52645E]">
            {t.profile.accessibilityNote}
          </p>
        </div>

        <div className="mt-4 divide-y divide-[#DCE0D7] rounded-2xl border border-[#DCE0D7]">
          {ACCESSIBILITY_KEYS.map((key) => {
            const enabled = preferences[key];
            const copy = t.accessibilityFlags[key];
            return (
              <label
                key={key}
                className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 hover:bg-[#F7F7F2]"
              >
                <div>
                  <div className="text-sm font-bold text-[#172522]">{copy.label}</div>
                  <div className="text-xs text-[#52645E]">{copy.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => updatePreferences({ [key]: e.target.checked })}
                  className="h-5 w-5 shrink-0 accent-[#123E35]"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* Guardrail + Reset */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#DCE0D7] bg-[#ECECE4] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#52645E]">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#123E35]" />
          <span>{t.profile.privacyGuardrail}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {resetNotice && (
            <span className="text-xs font-bold text-[#123E35]">{t.profile.resetDone}</span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#123E35] bg-white px-4 py-2 text-sm font-bold text-[#123E35] transition-colors hover:bg-[#123E35] hover:text-[#F7F7F2]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.profile.resetButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
