import React from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Compass,
  Flag,
  HandHeart,
  LifeBuoy,
  MessageSquare,
  ScanLine,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';
import { GeminiAttribution } from '../components/BrandMark';
import { CivicLensGraphic } from '../components/CivicLensGraphic';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { PreferencesSummary } from '../components/PreferencesSummary';

export const HomePage: React.FC = () => {
  const { institutionContext, t } = useApp();
  const { navigate } = useRouter();
  const activeInstitution = t.institutions[institutionContext];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* B. Compact Editorial Hero */}
      <section aria-labelledby="hero-headline" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE0D7] bg-white px-3 py-1 text-xs font-semibold text-[#172522]">
            <span className="h-2 w-2 rounded-full bg-[#123E35]" aria-hidden="true" />
            <span>{t.home.activeSpaceLabel}:</span>
            <span className="font-bold text-[#123E35]">{activeInstitution.label}</span>
          </div>
          <GeminiAttribution label={t.brand.poweredByGemini} />
        </div>

        <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
          <h1
            id="hero-headline"
            className="text-3xl font-extrabold tracking-tight text-[#172522] sm:text-4xl lg:col-span-7 lg:text-[2.75rem] lg:leading-[1.1]"
          >
            {t.home.heroHeadline}
          </h1>
          <p className="text-base leading-relaxed text-[#52645E] sm:text-lg lg:col-span-5">
            {t.home.heroSupport}
          </p>
        </div>
      </section>

      {/* C. Primary Civic Lens Feature (Distinctive Dark Forest Green) */}
      <section
        aria-labelledby="civic-lens-heading"
        className="overflow-hidden rounded-3xl bg-[#123E35] p-6 text-[#F7F7F2] shadow-sm sm:p-8 lg:p-10"
      >
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0C2B24] px-3 py-1 text-xs font-semibold text-[#C9F36B]">
              <ScanLine className="h-3.5 w-3.5" />
              <span>{activeInstitution.shortLabel}</span>
            </div>

            <div className="space-y-2">
              <h2
                id="civic-lens-heading"
                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                {t.home.lensTitle}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#F7F7F2]/85 sm:text-base">
                {t.home.lensSupport}
              </p>
            </div>

            <p className="rounded-2xl border border-[#235B4E] bg-[#0C2B24]/80 px-4 py-2.5 text-xs leading-relaxed text-[#F7F7F2]/80 sm:text-sm">
              {activeInstitution.lensHint}
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('/scan')}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#C9F36B] px-6 py-3 text-sm font-extrabold text-[#123E35] transition-transform hover:scale-[1.01] active:scale-[0.99] sm:text-base"
              >
                <ScanLine className="h-5 w-5" />
                <span>{t.home.lensCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <CivicLensGraphic className="w-full max-w-[270px] sm:max-w-[300px]" />
          </div>
        </div>
      </section>

      {/* D. Institution Context Selector */}
      <InstitutionSelector />

      {/* E. Primary Secondary Actions (Asymmetric, Distinct Feature Treatments) */}
      <section aria-labelledby="secondary-actions-heading" className="space-y-3">
        <h2
          id="secondary-actions-heading"
          className="text-lg font-extrabold tracking-tight text-[#172522] sm:text-xl"
        >
          {t.home.secondarySectionTitle}
        </h2>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Listen & Understand — Tactile Warm Sand Audio Surface */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#ECECE4] p-6 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123E35] text-[#C9F36B]">
                  <Volume2 className="h-5 w-5" />
                </span>
                {/* Subtle static waveform illustration */}
                <svg
                  viewBox="0 0 84 28"
                  className="h-7 w-20 text-[#123E35]/40"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="2" y="10" width="4" height="8" rx="2" />
                  <rect x="11" y="5" width="4" height="18" rx="2" />
                  <rect x="20" y="2" width="4" height="24" rx="2" />
                  <rect x="29" y="8" width="4" height="12" rx="2" />
                  <rect x="38" y="4" width="4" height="20" rx="2" />
                  <rect x="47" y="9" width="4" height="10" rx="2" />
                  <rect x="56" y="3" width="4" height="22" rx="2" />
                  <rect x="65" y="7" width="4" height="14" rx="2" />
                  <rect x="74" y="11" width="4" height="6" rx="2" />
                </svg>
              </div>

              <h3 className="text-xl font-extrabold tracking-tight text-[#172522]">
                {t.home.listenTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#52645E]">
                {activeInstitution.listenHint}
              </p>
            </div>

            <div className="pt-5">
              <button
                type="button"
                onClick={() => navigate('/listen')}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#F7F7F2] transition-opacity hover:opacity-90 sm:w-auto"
              >
                <span>{t.home.listenCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Ask MetroMitra — Editorial Conversational Starter Card with Gemini Accent */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DCE0D7] bg-white p-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4285F4]">
                  <MessageSquare className="h-4 w-4" />
                  <span>{activeInstitution.shortLabel}</span>
                </span>
                <GeminiAttribution label={t.brand.poweredByGemini} />
              </div>

              <h3 className="text-xl font-extrabold tracking-tight text-[#172522]">
                {t.home.assistantTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#52645E]">
                {t.home.assistantSupport}
              </p>

              <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-4 py-3 text-sm font-medium text-[#172522]">
                “{activeInstitution.assistantPrompt}”
              </div>
            </div>

            <div className="pt-5">
              <button
                type="button"
                onClick={() => navigate('/assistant')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#123E35] bg-white px-5 py-2.5 text-sm font-bold text-[#123E35] transition-colors hover:bg-[#123E35] hover:text-[#F7F7F2]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>{t.home.assistantCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* F. Additional Actions (Varied Editorial Rows + Featured Journey Tile) */}
      <section aria-labelledby="more-actions-heading" className="space-y-3">
        <h2
          id="more-actions-heading"
          className="text-lg font-extrabold tracking-tight text-[#172522] sm:text-xl"
        >
          {t.home.moreActionsTitle}
        </h2>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Featured Metro Journey Tile */}
          <button
            type="button"
            onClick={() => navigate('/journey')}
            className="group flex flex-col justify-between rounded-3xl border border-[#123E35]/25 bg-white p-6 text-left transition-colors hover:border-[#123E35] lg:col-span-5"
          >
            <div className="space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C9F36B] text-[#123E35]">
                <Compass className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-extrabold tracking-tight text-[#172522]">
                {t.home.actions.journey.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#52645E]">
                {t.home.actions.journey.desc}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#123E35] group-hover:underline">
              <span>{t.nav.journey}</span>
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>

          {/* Grouped Action List */}
          <div className="divide-y divide-[#DCE0D7] overflow-hidden rounded-3xl border border-[#DCE0D7] bg-white lg:col-span-7">
            {[
              {
                route: '/assistance' as const,
                icon: HandHeart,
                title: t.home.actions.assistance.title,
                desc: t.home.actions.assistance.desc,
              },
              {
                route: '/report' as const,
                icon: Flag,
                title: t.home.actions.report.title,
                desc: t.home.actions.report.desc,
              },
              {
                route: '/saved' as const,
                icon: Bookmark,
                title: t.home.actions.saved.title,
                desc: t.home.actions.saved.desc,
              },
              {
                route: '/recover' as const,
                icon: LifeBuoy,
                title: t.home.actions.recover.title,
                desc: t.home.actions.recover.desc,
              },
              {
                route: '/about' as const,
                icon: ShieldCheck,
                title: t.home.actions.about.title,
                desc: t.home.actions.about.desc,
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.route}
                  type="button"
                  onClick={() => navigate(action.route)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#F7F7F2]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECECE4] text-[#123E35]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#172522]">
                        {action.title}
                      </div>
                      <div className="truncate text-xs text-[#52645E]">{action.desc}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#52645E]" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. Citizen Preferences Compact Summary */}
      <PreferencesSummary />
    </div>
  );
};
