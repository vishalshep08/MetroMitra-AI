import React from 'react';
import { AlertCircle, Cpu, Layers, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark, GeminiAttribution } from '../components/BrandMark';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandMark className="h-11 w-11 shrink-0" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
              {t.pages.about.title}
            </h1>
            <p className="text-xs font-semibold text-[#52645E] sm:text-sm">
              {t.brand.name} — {t.brand.tagline}
            </p>
          </div>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      {/* Problem & Solution */}
      <section className="rounded-3xl bg-[#123E35] p-6 text-[#F7F7F2] sm:p-8 space-y-3">
        <h2 className="text-xl font-extrabold tracking-tight text-[#C9F36B]">
          Why CivicMitra AI Exists
        </h2>
        <p className="text-sm leading-relaxed text-[#F7F7F2]/90 sm:text-base">
          Public infrastructure — metro stations, hospitals, government offices, campuses, and bus
          terminals — often relies on dense signage, single-language announcements, and unclear
          accessibility paths. CivicMitra AI turns user-shared signs, audio announcements, and
          questions into clear, respectful guidance tailored to each citizen’s language and mobility
          needs.
        </p>
      </section>

      {/* Core Innovations */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-[#DCE0D7] bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#123E35]">
            <Layers className="h-5 w-5" />
            <h2 className="text-base font-extrabold text-[#172522]">
              Adaptive Citizen Assistance Intelligence
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52645E]">
            The same public sign or question adapts dynamically across 6 institution contexts
            (Metro/Rail, Hospital, Government Office, Education, Bus Terminal, Other Public Space),
            3 languages (English, Marathi, Hindi), citizen profiles, and independent accessibility
            preferences (step-free, avoid stairs, minimize walking, simplified instructions, large
            text, voice readout).
          </p>
        </section>

        <section className="rounded-3xl border border-[#DCE0D7] bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#123E35]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-base font-extrabold text-[#172522]">
              Evidence-First Intelligence
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52645E]">
            Every AI output separates <strong>Observed</strong> (visible/audible in submitted input),{' '}
            <strong>Verified</strong> (populated strictly from deterministic data like the Pune
            Metro station graph — never self-claimed by Gemini), and <strong>Unconfirmed</strong>{' '}
            (unknowns such as live lift operational status), recommending staff confirmation when
            uncertain.
          </p>
        </section>

        <section className="rounded-3xl border border-[#DCE0D7] bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#4285F4]">
            <Cpu className="h-5 w-5" />
            <h2 className="text-base font-extrabold text-[#172522]">
              Google Gemini & Cloud Architecture
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52645E]">
            Built with React, TypeScript, Tailwind CSS, Node.js/Express, and the official{' '}
            <code>@google/genai</code> SDK via Vertex AI (<code>gemini-3-flash-preview</code>) on
            Google Cloud Run (<code>asia-south1</code>). Supports image understanding, audio
            announcement interpretation, structured JSON schemas, and native Gemini function calling
            (<code>get_citizen_context</code>, <code>generate_assistance_card</code>,{' '}
            <code>plan_metro_journey</code>, <code>prepare_civic_issue_draft</code>).
          </p>
        </section>

        <section className="rounded-3xl border border-[#DCE0D7] bg-white p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#123E35]">
            <Lock className="h-5 w-5" />
            <h2 className="text-base font-extrabold text-[#172522]">
              Privacy & Responsible AI
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#52645E]">
            All Gemini credentials remain strictly server-side. Uploaded photos and audio are
            processed transiently in memory and never stored permanently. Citizen preferences and
            saved assistance cards stay in local browser storage, and disabilities are never inferred
            from appearance.
          </p>
        </section>
      </div>

      {/* Explicit Current Limitations */}
      <section className="rounded-3xl border border-amber-300 bg-amber-50 p-6 space-y-2">
        <div className="flex items-center gap-2 text-amber-950">
          <AlertCircle className="h-5 w-5 text-amber-700" />
          <h2 className="text-base font-extrabold">Current Limitations & Independence Notice</h2>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-amber-950">
          <li>
            Live train schedules, ticket fares, crowd levels, real-time lift/escalator operational
            status, and verified indoor building maps are not currently supported.
          </li>
          <li>
            Civic issue drafts are saved or exported locally only; no official municipal or transit
            reporting integration is connected.
          </li>
          <li>
            CivicMitra AI is an independent hackathon prototype (originally registered as MetroMitra AI) and does not claim official
            partnerships with Google, MahaMetro / Pune Metro, or government institutions.
          </li>
        </ul>
      </section>
    </div>
  );
};
