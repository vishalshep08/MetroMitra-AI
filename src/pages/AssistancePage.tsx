import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  HandHeart,
  Maximize2,
  Minimize2,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GeminiAttribution } from '../components/BrandMark';
import { useApp } from '../context/AppContext';
import { generateAssistanceCardApi } from '../services/aiClient';
import type { AssistanceCardResult, LanguageCode } from '../types/civic';
import { isSpeechSupported, speakText, stopSpeech } from '../utils/media';
import { shareOrCopyText } from '../utils/share';

interface PresetCard {
  id: string;
  translations: Record<LanguageCode, string>;
}

const PRESET_REQUESTS: PresetCard[] = [
  {
    id: 'step-free',
    translations: {
      en: 'Excuse me, I need step-free access (lift or ramp). Could you please guide me?',
      mr: 'माफ करा, मला पायऱ्यांशिवाय (लिफ्ट किंवा रॅम्प) मार्ग हवा आहे. कृपया मार्गदर्शन कराल का?',
      hi: 'माफ़ कीजिए, मुझे सीढ़ी-रहित रास्ता (लिफ्ट या रैंप) चाहिए। कृपया मार्गदर्शन करें।',
    },
  },
  {
    id: 'reg-counter',
    translations: {
      en: 'Please guide me to the registration or help counter.',
      mr: 'कृपया मला नोंदणी किंवा मदत काऊंटरकडे जाण्याचा मार्ग दाखवा.',
      hi: 'कृपया मुझे पंजीकरण या सहायता काउंटर का रास्ता बताएँ।',
    },
  },
  {
    id: 'announcement',
    translations: {
      en: 'I could not understand the announcement. Could you please write or tell me what was announced?',
      mr: 'मला घोषणा नीट समजली नाही. कृपया काय सांगितले ते लिहून किंवा सोप्या शब्दांत सांगाल का?',
      hi: 'मुझे घोषणा समझ नहीं आई। कृपया लिखकर या सरल शब्दों में बता दें कि क्या कहा गया?',
    },
  },
  {
    id: 'platform',
    translations: {
      en: 'Please help me locate the correct platform or boarding bay.',
      mr: 'कृपया मला योग्य प्लॅटफॉर्म किंवा फलाट शोधण्यात मदत करा.',
      hi: 'कृपया मुझे सही प्लेटफ़ॉर्म या बे खोजने में मदद करें।',
    },
  },
  {
    id: 'marathi-comm',
    translations: {
      en: 'I prefer communicating in Marathi. Thank you for speaking slowly and clearly.',
      mr: 'मला मराठीत संवाद साधायला सोपे जाते. कृपया हळू आणि स्पष्ट बोलल्याबद्दल धन्यवाद.',
      hi: 'मुझे मराठी में संवाद करने में सुविधा होती है। कृपया धीरे और स्पष्ट बोलने के लिए धन्यवाद।',
    },
  },
];

export const AssistancePage: React.FC = () => {
  const { institutionContext, preferences, getGeminiContextPayload, saveAssistanceItem, t } =
    useApp();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRESET_REQUESTS[0].id);
  const [customRequest, setCustomRequest] = useState('');
  const [customResult, setCustomResult] = useState<AssistanceCardResult | null>(null);
  const [largePresentation, setLargePresentation] = useState(true);
  const [fullScreenModal, setFullScreenModal] = useState(false);
  const [bilingual, setBilingual] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const activePreset = useMemo(
    () => PRESET_REQUESTS.find((p) => p.id === selectedPresetId) || PRESET_REQUESTS[0],
    [selectedPresetId],
  );

  const displayedPrimary = customResult
    ? customResult.primaryMessage
    : activePreset.translations[preferences.language];

  const displayedEnglish = customResult
    ? customResult.englishSupportText
    : activePreset.translations.en;

  const handleGenerateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRequest.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await generateAssistanceCardApi({
        customRequest: customRequest.trim(),
        context: getGeminiContextPayload(),
      });
      setCustomResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate custom card.');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const ok = speakText(displayedPrimary, preferences.language, () => setSpeaking(false));
    setSpeaking(ok);
  };

  const cardTextForShare =
    bilingual && preferences.language !== 'en'
      ? `${displayedPrimary}\n\n(English: ${displayedEnglish})`
      : displayedPrimary;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cardTextForShare);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const outcome = await shareOrCopyText({
      title: 'CivicMitra Assistance Card',
      text: cardTextForShare,
    });
    if (outcome === 'copied') {
      setSharedMsg(true);
      window.setTimeout(() => setSharedMsg(false), 2000);
    }
  };

  const handleSave = () => {
    saveAssistanceItem({
      kind: 'assistance_card',
      title: displayedPrimary.slice(0, 64),
      institution: institutionContext,
      language: preferences.language,
      summary: displayedPrimary,
      details: preferences.language !== 'en' ? [displayedEnglish] : undefined,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <HandHeart className="h-3.5 w-3.5" />
            <span>{t.institutions[institutionContext].label}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.assistance.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.assistance.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      {/* Fullscreen Staff Display Modal */}
      {fullScreenModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen assistance card"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#123E35] p-6 text-white sm:p-10"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#0C2B24] px-4 py-1.5 text-xs font-bold text-[#C9F36B]">
              {t.institutions[institutionContext].label} · {t.languages[preferences.language]}
            </span>
            <button
              type="button"
              onClick={() => setFullScreenModal(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#123E35]"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <p className="text-3xl font-extrabold leading-tight sm:text-5xl">
              {displayedPrimary}
            </p>
            {bilingual && preferences.language !== 'en' && (
              <p className="border-t border-[#235B4E] pt-5 text-xl text-[#F7F7F2]/85 sm:text-2xl">
                {displayedEnglish}
              </p>
            )}
          </div>
          <div className="text-center text-xs text-[#F7F7F2]/70">CivicMitra AI</div>
        </div>
      )}

      {/* Staff-Facing Presentation Card */}
      <section
        aria-label="Staff-facing assistance card"
        className="rounded-3xl bg-[#123E35] p-6 text-[#F7F7F2] shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#0C2B24] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            Show to Staff · {t.languages[preferences.language]}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {preferences.language !== 'en' && (
              <button
                type="button"
                onClick={() => setBilingual((v) => !v)}
                className="min-h-8 rounded-full border border-[#235B4E] bg-[#0C2B24] px-3 py-1 text-xs font-semibold text-[#F7F7F2]"
              >
                {bilingual ? 'Bilingual: On' : 'Bilingual: Off'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLargePresentation((v) => !v)}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#235B4E] bg-[#0C2B24] px-3 py-1 text-xs font-semibold text-[#F7F7F2]"
            >
              {largePresentation ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span>{largePresentation ? 'Standard' : 'Large text'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFullScreenModal(true)}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#C9F36B]/50 bg-[#0C2B24] px-3 py-1 text-xs font-bold text-[#C9F36B]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full screen</span>
            </button>
          </div>
        </div>

        <p
          className={`mt-5 font-extrabold leading-snug text-white ${
            largePresentation ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {displayedPrimary}
        </p>

        {bilingual && preferences.language !== 'en' && (
          <p className="mt-4 border-t border-[#235B4E] pt-3 text-sm leading-relaxed text-[#F7F7F2]/85 sm:text-base">
            {displayedEnglish}
          </p>
        )}

        {customResult && (
          <div className="mt-4 rounded-2xl bg-[#0C2B24] px-4 py-3 text-xs text-[#C9F36B]">
            <strong>Staff summary:</strong> {customResult.staffActionSummary} ·{' '}
            {customResult.accessibilityNote}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={handleSpeak}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#C9F36B] px-5 py-2 text-sm font-extrabold text-[#123E35]"
            >
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{speaking ? 'Stop audio' : 'Read aloud'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#235B4E] bg-[#0C2B24] px-4 py-2 text-sm font-bold text-[#F7F7F2]"
          >
            {copied ? <Check className="h-4 w-4 text-[#C9F36B]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#235B4E] bg-[#0C2B24] px-4 py-2 text-sm font-bold text-[#F7F7F2]"
          >
            <Share2 className="h-4 w-4" />
            <span>{sharedMsg ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#235B4E] bg-[#0C2B24] px-4 py-2 text-sm font-bold text-[#F7F7F2]"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>{savedToast ? 'Saved!' : 'Save offline'}</span>
          </button>
        </div>
      </section>

      {/* Predefined Offline-Ready Requests */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#172522]">
          Instant Offline Requests (No Internet Needed)
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {PRESET_REQUESTS.map((preset) => {
            const active = !customResult && selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCustomResult(null);
                  setSelectedPresetId(preset.id);
                }}
                className={`rounded-2xl border p-3.5 text-left text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#123E35] bg-[#123E35] text-white'
                    : 'border-[#DCE0D7] bg-[#F7F7F2] text-[#172522] hover:border-[#123E35]'
                }`}
              >
                {preset.translations[preferences.language]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Gemini Request */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#172522]">
          Custom Request (Gemini Bilingual Card)
        </h2>
        <p className="mt-1 text-xs text-[#52645E]">
          Describe what you need without entering personal IDs or medical details.
        </p>

        <form onSubmit={handleGenerateCustom} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={400}
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            placeholder="e.g., Please show me the nearest quiet seating area near the lift."
            className="min-h-12 flex-1 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-4 text-sm text-[#172522]"
          />
          <button
            type="submit"
            disabled={loading || !customRequest.trim()}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#C9F36B] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{loading ? 'Preparing...' : 'Create Card'}</span>
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        )}
      </section>
    </div>
  );
};
