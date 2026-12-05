import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkPlus,
  Camera,
  Check,
  Copy,
  ImagePlus,
  RotateCcw,
  ScanLine,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdaptiveRegenerateBar } from '../components/AdaptiveRegenerateBar';
import { GeminiAttribution } from '../components/BrandMark';
import { EvidencePanel } from '../components/EvidencePanel';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { useApp } from '../context/AppContext';
import { analyzeCivicImageApi } from '../services/aiClient';
import type { AiEnvelope, CivicLensResult } from '../types/civic';
import {
  DEMO_SCAN_SAMPLES,
  renderDemoSampleToFile,
  type DemoImageSample,
} from '../utils/demoSamples';
import {
  isSpeechSupported,
  resizeImageFile,
  speakText,
  stopSpeech,
  type EncodedImage,
} from '../utils/media';

interface SnapshotRecord {
  profileLabel: string;
  result: CivicLensResult;
}

export const ScanPage: React.FC = () => {
  const {
    institutionContext,
    setInstitutionContext,
    preferences,
    getGeminiContextPayload,
    saveAssistanceItem,
    t,
  } = useApp();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [image, setImage] = useState<EncodedImage | null>(null);
  const [isDemoImage, setIsDemoImage] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiEnvelope<CivicLensResult> | null>(null);
  const [resultProfileLabel, setResultProfileLabel] = useState<string>('');
  const [previousSnapshot, setPreviousSnapshot] = useState<SnapshotRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const activeInst = t.institutions[institutionContext];

  const currentProfileBadge = () =>
    `${t.personas[preferences.persona].label} · ${t.languages[preferences.language]}`;

  const handleFileSelected = async (file: File | undefined, demoMode = false) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setPreviousSnapshot(null);
    setIsDemoImage(demoMode);
    stopSpeech();
    setSpeaking(false);
    try {
      const encoded = await resizeImageFile(file);
      setImage(encoded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to prepare selected image.');
    }
  };

  const handleLoadDemo = async (sample: DemoImageSample) => {
    setError(null);
    try {
      setInstitutionContext(sample.institutionContext);
      const file = await renderDemoSampleToFile(sample);
      await handleFileSelected(file, true);
      setQuestion(sample.question);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to prepare demonstration sample.');
    }
  };

  const runAnalysis = async (retainPrevious = false) => {
    if (!image) return;
    setLoading(true);
    setError(null);
    stopSpeech();
    setSpeaking(false);

    if (retainPrevious && result) {
      setPreviousSnapshot({
        profileLabel: resultProfileLabel || currentProfileBadge(),
        result: result.data,
      });
    } else if (!retainPrevious) {
      setPreviousSnapshot(null);
    }

    try {
      const response = await analyzeCivicImageApi({
        imageBase64: image.base64,
        mimeType: image.mimeType,
        question: question.trim() || undefined,
        context: getGeminiContextPayload(),
      });
      setResult(response);
      setResultProfileLabel(currentProfileBadge());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze image.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    stopSpeech();
    setSpeaking(false);
    setImage(null);
    setIsDemoImage(false);
    setQuestion('');
    setResult(null);
    setPreviousSnapshot(null);
    setError(null);
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = [
      `[${t.institutions[institutionContext].label}]`,
      result.data.explanation,
      '',
      'Next steps:',
      ...result.data.nextSteps.map((s, i) => `${i + 1}. ${s}`),
      '',
      `Accessibility: ${result.data.accessibilityGuidance}`,
      result.data.evidence.unconfirmed.length
        ? `Unconfirmed: ${result.data.evidence.unconfirmed.join('; ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!result) return;
    saveAssistanceItem({
      kind: 'scan',
      title: result.data.observedText[0] || t.pages.scan.title,
      institution: institutionContext,
      language: preferences.language,
      summary: result.data.explanation,
      details: result.data.nextSteps,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  const handleSpeak = () => {
    if (!result) return;
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const narration = [
      result.data.explanation,
      ...result.data.nextSteps,
      result.data.accessibilityGuidance,
    ].join('. ');
    const started = speakText(narration, preferences.language, () => setSpeaking(false));
    setSpeaking(started);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <ScanLine className="h-3.5 w-3.5" />
            <span>{activeInst.label}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.scan.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.scan.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      {/* Try an Example Strip */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-[#ECECE4] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try an Example (Illustrative Demo Input)</span>
          </div>
          <span className="text-[11px] font-medium text-[#52645E]">
            Loads a sample sign for live Gemini analysis — not verified live station data
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO_SCAN_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadDemo(sample)}
              className="min-h-9 rounded-full border border-[#DCE0D7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#172522] transition-colors hover:border-[#123E35]"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>

      {/* Input & Preview Surface */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFileSelected(e.target.files?.[0], false)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFileSelected(e.target.files?.[0], false)}
        />

        {!image ? (
          <div className="rounded-2xl border-2 border-dashed border-[#DCE0D7] bg-[#F7F7F2] p-6 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123E35] text-[#C9F36B]">
              <Camera className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#172522] sm:text-lg">
              {activeInst.lensHint}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#52645E]">
              JPEG, PNG, or WebP. Images are automatically resized before upload and are not stored
              permanently.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#C9F36B] transition-opacity hover:opacity-90"
              >
                <Camera className="h-4 w-4" />
                <span>Take Photo</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#123E35] bg-white px-5 py-2.5 text-sm font-bold text-[#123E35] transition-colors hover:bg-[#ECECE4]"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Upload Image</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2]">
                <img
                  src={image.previewUrl}
                  alt="Captured public sign or notice preview"
                  className="max-h-80 w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52645E]">
                <span>
                  Prepared: {image.width} × {image.height}px
                  {isDemoImage ? ' · Demonstration sample' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 font-bold text-[#123E35] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Analyze another image</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              <div className="space-y-3">
                <label
                  htmlFor="scan-question"
                  className="block text-sm font-bold text-[#172522]"
                >
                  Optional citizen question
                </label>
                <textarea
                  id="scan-question"
                  rows={3}
                  maxLength={400}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`e.g., ${activeInst.assistantPrompt}`}
                  className="w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-3 text-sm text-[#172522] placeholder:text-[#52645E]/70"
                />
                <p className="text-xs text-[#52645E]">
                  Active profile: <strong>{t.personas[preferences.persona].label}</strong> ·{' '}
                  <strong>{t.languages[preferences.language]}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runAnalysis(false)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#123E35] px-6 py-3 text-sm font-extrabold text-[#C9F36B] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>{loading ? 'Analyzing with Gemini...' : 'Analyze Sign or Notice'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        )}
      </section>

      {/* Structured Result + Adaptive Comparison */}
      {result && (
        <section aria-live="polite" className="space-y-5">
          <AdaptiveRegenerateBar onRegenerate={() => runAnalysis(true)} loading={loading} />

          {previousSnapshot && (
            <div className="rounded-3xl border border-[#123E35]/25 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0D7] pb-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                  <ArrowLeftRight className="h-4 w-4" />
                  <span>Adaptive Guidance Comparison (Same Input)</span>
                </div>
                <span className="text-[11px] font-medium text-[#52645E]">
                  Comparing previous & updated citizen profiles
                </span>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#52645E]">
                    Previous: {previousSnapshot.profileLabel}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#172522]">
                    {previousSnapshot.result.explanation}
                  </p>
                  <p className="mt-2 text-xs text-[#52645E]">
                    <strong>Accessibility:</strong> {previousSnapshot.result.accessibilityGuidance}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#123E35] bg-[#123E35]/5 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#123E35]">
                    Updated: {resultProfileLabel}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#172522]">
                    {result.data.explanation}
                  </p>
                  <p className="mt-2 text-xs text-[#123E35]">
                    <strong>Accessibility:</strong> {result.data.accessibilityGuidance}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-5 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE0D7] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
                  {activeInst.label}
                </span>
                <span className="rounded-full bg-[#ECECE4] px-3 py-1 text-xs font-semibold text-[#172522]">
                  {resultProfileLabel || currentProfileBadge()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={handleSpeak}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1.5 text-xs font-bold text-[#172522] hover:border-[#123E35]"
                  >
                    {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{speaking ? 'Stop' : 'Read aloud'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1.5 text-xs font-bold text-[#172522] hover:border-[#123E35]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#123E35]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#123E35] bg-[#123E35]/5 px-3 py-1.5 text-xs font-bold text-[#123E35] hover:bg-[#123E35] hover:text-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>{savedToast ? 'Saved!' : 'Save locally'}</span>
                </button>
              </div>
            </div>

            {result.data.observedText.length > 0 && (
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
                  Observed Text in Image
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {result.data.observedText.map((txt, idx) => (
                    <span
                      key={idx}
                      className="rounded-xl border border-[#DCE0D7] bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold text-[#172522]"
                    >
                      {txt}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
                Simple Explanation
              </h2>
              <p className="mt-1.5 text-base leading-relaxed text-[#172522]">
                {result.data.explanation}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                  Recommended Next Steps
                </h3>
                <ol className="mt-2.5 space-y-2">
                  {result.data.nextSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#172522]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#123E35] text-[11px] font-bold text-[#C9F36B]">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-[#123E35]/20 bg-[#123E35]/5 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                  Accessibility-Specific Guidance
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#172522]">
                  {result.data.accessibilityGuidance}
                </p>
              </div>
            </div>

            <EvidencePanel
              evidence={result.data.evidence}
              caution={result.data.caution}
              staffRecommendation={result.data.staffCheckRecommendation}
            />
          </div>
        </section>
      )}

      <InstitutionSelector />
    </div>
  );
};
