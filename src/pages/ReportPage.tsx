import React, { useRef, useState } from 'react';
import {
  BookmarkPlus,
  Camera,
  Check,
  Copy,
  Download,
  Flag,
  ImagePlus,
  Info,
  Share2,
  Sparkles,
} from 'lucide-react';
import { GeminiAttribution } from '../components/BrandMark';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { useApp } from '../context/AppContext';
import { generateCivicReportApi } from '../services/aiClient';
import type { CivicReportResult } from '../types/civic';
import { DEMO_REPORT_SAMPLE, renderDemoSampleToFile } from '../utils/demoSamples';
import { resizeImageFile, type EncodedImage } from '../utils/media';
import { shareOrCopyText } from '../utils/share';

export const ReportPage: React.FC = () => {
  const {
    institutionContext,
    setInstitutionContext,
    preferences,
    getGeminiContextPayload,
    saveAssistanceItem,
    t,
  } = useApp();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [image, setImage] = useState<EncodedImage | null>(null);
  const [locationNote, setLocationNote] = useState('');
  const [userDescription, setUserDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<CivicReportResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const encoded = await resizeImageFile(file);
      setImage(encoded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to prepare image.');
    }
  };

  const handleLoadDemoIssue = async () => {
    setError(null);
    try {
      setInstitutionContext('METRO_RAIL');
      const file = await renderDemoSampleToFile(DEMO_REPORT_SAMPLE);
      await handleImage(file);
      setLocationNote('Gate B Elevator Lobby (Demo)');
      setUserDescription('Lift door barricaded and out of service.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load demo issue.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image && !userDescription.trim()) {
      setError('Please upload a photo or describe the issue.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await generateCivicReportApi({
        imageBase64: image?.base64,
        mimeType: image?.mimeType,
        locationNote: locationNote.trim() || undefined,
        userDescription: userDescription.trim() || undefined,
        context: getGeminiContextPayload(),
      });
      setDraft(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to draft civic report.');
    } finally {
      setLoading(false);
    }
  };

  const formatReportText = () => {
    if (!draft) return '';
    return [
      `Title: ${draft.title}`,
      `Category: ${draft.category}`,
      `Institution Context: ${t.institutions[institutionContext].label}`,
      `Location Note: ${locationNote || 'Not specified'}`,
      `Suggested Department: ${draft.suggestedDepartmentCategory}`,
      '',
      `Description: ${draft.evidenceBasedDescription}`,
      `Accessibility Impact: ${draft.accessibilityImpact}`,
      '',
      'Recommended Follow-Up:',
      ...draft.recommendedFollowUp.map((f) => `- ${f}`),
      '',
      'Note: Draft generated locally for citizen use; NOT submitted to any official authority.',
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!draft) return;
    await navigator.clipboard.writeText(formatReportText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!draft) return;
    const outcome = await shareOrCopyText({
      title: draft.title,
      text: formatReportText(),
    });
    if (outcome === 'copied') {
      setSharedMsg(true);
      window.setTimeout(() => setSharedMsg(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!draft) return;
    const blob = new Blob([formatReportText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civicmitra-civic-draft-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    if (!draft) return;
    saveAssistanceItem({
      kind: 'civic_report',
      title: draft.title,
      institution: institutionContext,
      language: preferences.language,
      summary: draft.evidenceBasedDescription,
      details: draft.recommendedFollowUp,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <Flag className="h-3.5 w-3.5" />
            <span>{t.institutions[institutionContext].label}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.report.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.report.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE0D7] bg-[#ECECE4] p-4 text-xs leading-relaxed text-[#172522]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#123E35]" />
        <span>
          This tool prepares an editable civic issue <strong>draft</strong> for you to copy, share,
          download, or save locally. It has <strong>not</strong> been submitted to any official
          authority or portal.
        </span>
      </div>

      {/* Try an Example */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-[#ECECE4] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try an Example (Illustrative Issue)</span>
          </div>
          <button
            type="button"
            onClick={handleLoadDemoIssue}
            className="min-h-9 rounded-full border border-[#DCE0D7] bg-white px-4 py-1.5 text-xs font-bold text-[#172522] hover:border-[#123E35]"
          >
            Load Gate B Lift Issue Sample
          </button>
        </div>
      </section>

      <form
        onSubmit={handleGenerate}
        className="space-y-4 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleImage(e.target.files?.[0])}
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#123E35] bg-[#F7F7F2] px-4 py-2 text-sm font-bold text-[#123E35]"
          >
            {image ? <Camera className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
            <span>{image ? 'Change Photo' : 'Attach Issue Photo (Optional)'}</span>
          </button>
          {image && (
            <button
              type="button"
              onClick={() => setImage(null)}
              className="text-xs font-bold text-[#52645E] hover:underline"
            >
              Remove photo
            </button>
          )}
        </div>

        {image && (
          <img
            src={image.previewUrl}
            alt="Civic issue preview"
            className="max-h-64 rounded-2xl border border-[#DCE0D7] object-contain"
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="issue-location" className="block text-sm font-bold text-[#172522]">
              Location note (optional)
            </label>
            <input
              id="issue-location"
              type="text"
              maxLength={240}
              value={locationNote}
              onChange={(e) => setLocationNote(e.target.value)}
              placeholder="e.g., Gate B lift lobby, concourse level"
              className="mt-1.5 min-h-11 w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-3.5 text-sm text-[#172522]"
            />
          </div>
          <div>
            <label htmlFor="issue-desc" className="block text-sm font-bold text-[#172522]">
              What did you observe?
            </label>
            <input
              id="issue-desc"
              type="text"
              maxLength={600}
              value={userDescription}
              onChange={(e) => setUserDescription(e.target.value)}
              placeholder="e.g., Tactile path blocked by temporary barriers"
              className="mt-1.5 min-h-11 w-full rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-3.5 text-sm text-[#172522]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#123E35] px-6 py-3 text-sm font-extrabold text-[#C9F36B] disabled:opacity-60"
        >
          <Flag className="h-4 w-4" />
          <span>{loading ? 'Drafting Report...' : 'Generate Structured Draft'}</span>
        </button>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        )}
      </form>

      {draft && (
        <section className="space-y-4 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0D7] pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
                {draft.category}
              </span>
              <span className="rounded-full bg-[#ECECE4] px-3 py-1 text-xs font-bold text-[#172522]">
                Draft Only (Not Submitted)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1 text-xs font-bold"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#123E35]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1 text-xs font-bold"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{sharedMsg ? 'Copied' : 'Share'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1 text-xs font-bold"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .txt</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#123E35] px-3 py-1 text-xs font-bold text-[#123E35]"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>{savedToast ? 'Saved!' : 'Save locally'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#52645E]">
                Editable Report Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-[#DCE0D7] bg-[#F7F7F2] px-3 text-sm font-bold text-[#172522]"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#52645E]">
                Editable Evidence-Based Description
              </label>
              <textarea
                rows={3}
                value={draft.evidenceBasedDescription}
                onChange={(e) =>
                  setDraft({ ...draft, evidenceBasedDescription: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#DCE0D7] bg-[#F7F7F2] p-3 text-sm text-[#172522]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-3.5">
                <div className="text-xs font-bold uppercase text-[#52645E]">
                  Accessibility Impact
                </div>
                <p className="mt-1 text-sm text-[#172522]">{draft.accessibilityImpact}</p>
              </div>
              <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-3.5">
                <div className="text-xs font-bold uppercase text-[#52645E]">
                  Editable Department Category
                </div>
                <input
                  type="text"
                  value={draft.suggestedDepartmentCategory}
                  onChange={(e) =>
                    setDraft({ ...draft, suggestedDepartmentCategory: e.target.value })
                  }
                  className="mt-1 min-h-9 w-full rounded-lg border border-[#DCE0D7] bg-white px-2.5 text-sm font-bold text-[#123E35]"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      <InstitutionSelector />
    </div>
  );
};
