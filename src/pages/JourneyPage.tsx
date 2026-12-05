import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Compass,
  Info,
  TrainFront,
} from 'lucide-react';
import { GeminiAttribution } from '../components/BrandMark';
import { useApp } from '../context/AppContext';
import { getMetroStationsApi, planMetroJourneyApi } from '../services/aiClient';
import type { MetroJourneyPlan, MetroStation } from '../types/civic';

export const JourneyPage: React.FC<{ recoveryMode?: boolean }> = ({
  recoveryMode = false,
}) => {
  const { preferences, getGeminiContextPayload, t } = useApp();

  const [stations, setStations] = useState<MetroStation[]>([]);
  const [sourceMeta, setSourceMeta] = useState<{ sourceUrl: string; verifiedDate: string } | null>(
    null,
  );
  const [fromId, setFromId] = useState('vanaz');
  const [toId, setToId] = useState('pune-railway-station');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<MetroJourneyPlan | null>(null);
  const [guidance, setGuidance] = useState<{
    summary: string;
    accessibilityNotes: string[];
  } | null>(null);

  useEffect(() => {
    getMetroStationsApi()
      .then((res) => {
        setStations(res.stations);
        setSourceMeta({ sourceUrl: res.sourceUrl, verifiedDate: res.verifiedDate });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load station list.');
      });
  }, []);

  const handlePlan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await planMetroJourneyApi({
        fromStation: fromId,
        toStation: toId,
        recoveryMode,
        context: getGeminiContextPayload(),
      });
      setPlan(res.plan);
      setGuidance(res.guidance);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate metro route.');
    } finally {
      setLoading(false);
    }
  };

  const activeAccessibility = (
    [
      'avoidStairs',
      'preferStepFree',
      'minimizeWalking',
      'simplifiedInstructions',
    ] as const
  )
    .filter((k) => preferences[k])
    .map((k) => t.accessibilityFlags[k].label);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <TrainFront className="h-3.5 w-3.5" />
            <span>Pune Metro · Purple & Aqua Lines</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {recoveryMode ? t.pages.recover.title : t.pages.journey.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
            {recoveryMode ? t.pages.recover.subtitle : t.pages.journey.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      <form
        onSubmit={handlePlan}
        className="space-y-4 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-11 sm:items-end">
          <div className="sm:col-span-5">
            <label htmlFor="from-station" className="block text-sm font-bold text-[#172522]">
              {recoveryMode ? 'Current Station' : 'Origin Station'}
            </label>
            <select
              id="from-station"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-3.5 text-sm font-semibold text-[#172522]"
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.lines.join(' / ')})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center sm:col-span-1">
            <button
              type="button"
              aria-label="Swap stations"
              onClick={() => {
                setFromId(toId);
                setToId(fromId);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DCE0D7] bg-[#F7F7F2] text-[#123E35] hover:border-[#123E35]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="to-station" className="block text-sm font-bold text-[#172522]">
              Destination Station
            </label>
            <select
              id="to-station"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-3.5 text-sm font-semibold text-[#172522]"
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.lines.join(' / ')})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#52645E]">
            Preferences: <strong>{t.personas[preferences.persona].label}</strong>
            {activeAccessibility.length > 0 ? ` · ${activeAccessibility.join(', ')}` : ''}
          </div>
          <button
            type="submit"
            disabled={loading || stations.length === 0}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#123E35] px-6 py-3 text-sm font-extrabold text-[#C9F36B] disabled:opacity-60"
          >
            <Compass className="h-4 w-4" />
            <span>{loading ? 'Calculating Route...' : 'Calculate Route'}</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        )}
      </form>

      {plan && (
        <section className="space-y-5 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0D7] pb-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
                Deterministic Route
              </div>
              <h2 className="text-xl font-extrabold text-[#172522]">
                {plan.fromStation} → {plan.toStation}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[#123E35] px-3.5 py-1 text-xs font-bold text-[#C9F36B]">
                {plan.stopsCount} {plan.stopsCount === 1 ? 'stop' : 'stops'}
              </span>
              {plan.interchanges.length > 0 && (
                <span className="rounded-full bg-[#ECECE4] px-3.5 py-1 text-xs font-bold text-[#172522]">
                  Interchange: {plan.interchanges.map((i) => i.stationName).join(', ')}
                </span>
              )}
            </div>
          </div>

          {guidance && (
            <div className="rounded-2xl border border-[#123E35]/20 bg-[#123E35]/5 p-4 space-y-2">
              <p className="text-sm leading-relaxed text-[#172522]">{guidance.summary}</p>
              {guidance.accessibilityNotes.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-xs text-[#52645E]">
                  {guidance.accessibilityNotes.map((n, idx) => (
                    <li key={idx}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Station Timeline */}
          <ol className="space-y-2">
            {plan.stations.map((leg, idx) => {
              const isEndpoint = idx === 0 || idx === plan.stations.length - 1;
              return (
                <li
                  key={`${leg.stationId}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-4 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        isEndpoint
                          ? 'bg-[#123E35] text-[#C9F36B]'
                          : leg.isInterchange
                            ? 'bg-[#4285F4] text-white'
                            : 'bg-white text-[#172522] border border-[#DCE0D7]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-[#172522]">{leg.stationName}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#52645E]">{leg.line}</span>
                </li>
              );
            })}
          </ol>

          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              <span>Unconfirmed Real-Time Details</span>
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {plan.unknownAccessibility.map((u, idx) => (
                <li key={idx}>{u}</li>
              ))}
            </ul>
          </div>

          {sourceMeta && (
            <div className="flex items-center gap-2 text-xs text-[#52645E]">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>
                Verified station & interchange data: {sourceMeta.sourceUrl} (checked{' '}
                {sourceMeta.verifiedDate})
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
