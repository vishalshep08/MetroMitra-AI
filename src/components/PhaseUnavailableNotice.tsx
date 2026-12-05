import React from 'react';
import { ArrowLeft, Info, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';
import { GeminiAttribution } from './BrandMark';

interface PhaseUnavailableNoticeProps {
  actionLabel: string;
  capabilityNote: string;
}

export const PhaseUnavailableNotice: React.FC<PhaseUnavailableNoticeProps> = ({
  actionLabel,
  capabilityNote,
}) => {
  const { institutionContext, preferences, t } = useApp();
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
  )
    .filter((k) => preferences[k])
    .map((k) => t.accessibilityFlags[k].label);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#123E35]/20 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <Info className="h-3.5 w-3.5" />
            {t.phaseBanner.badge}
          </span>
          <GeminiAttribution label={t.brand.poweredByGemini} />
        </div>

        <h2 className="mt-4 text-lg font-extrabold tracking-tight text-[#172522] sm:text-xl">
          {t.phaseBanner.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#52645E]">{t.phaseBanner.body}</p>

        <div className="mt-5 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#52645E]">
            {actionLabel}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#172522]">{capabilityNote}</p>
        </div>

        <div className="mt-5 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#52645E]">
            {t.phaseBanner.contextLabel}
          </p>
          <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-xl bg-white p-2.5 border border-[#DCE0D7]">
              <dt className="font-semibold text-[#52645E]">{t.home.activeSpaceLabel}</dt>
              <dd className="mt-0.5 font-bold text-[#172522]">
                {t.institutions[institutionContext].label}
              </dd>
            </div>
            <div className="rounded-xl bg-white p-2.5 border border-[#DCE0D7]">
              <dt className="font-semibold text-[#52645E]">{t.profile.languageSection}</dt>
              <dd className="mt-0.5 font-bold text-[#172522]">
                {t.languages[preferences.language]}
              </dd>
            </div>
            <div className="rounded-xl bg-white p-2.5 border border-[#DCE0D7]">
              <dt className="font-semibold text-[#52645E]">{t.profile.personaSection}</dt>
              <dd className="mt-0.5 font-bold text-[#172522]">
                {t.personas[preferences.persona].label}
              </dd>
            </div>
          </dl>
          {activeFlags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {activeFlags.map((label) => (
                <span
                  key={label}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-[#123E35] border border-[#DCE0D7]"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#F7F7F2] transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.phaseBanner.backHome}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DCE0D7] bg-white px-5 py-2.5 text-sm font-bold text-[#172522] transition-colors hover:border-[#123E35]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t.phaseBanner.configurePreferences}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
