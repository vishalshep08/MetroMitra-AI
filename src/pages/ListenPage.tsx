import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Mic,
  Share2,
  Sparkles,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GeminiAttribution } from '../components/BrandMark';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { useApp } from '../context/AppContext';
import { analyzeCivicAudioApi } from '../services/aiClient';
import type { AudioInterpreterResult } from '../types/civic';
import { fetchDemoAnnouncementAudio } from '../utils/demoSamples';
import { encodeAudioBlob, isSpeechSupported, speakText, stopSpeech } from '../utils/media';
import { shareOrCopyText } from '../utils/share';

export const ListenPage: React.FC = () => {
  const {
    institutionContext,
    setInstitutionContext,
    preferences,
    getGeminiContextPayload,
    saveAssistanceItem,
    t,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);

  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isDemoAudio, setIsDemoAudio] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AudioInterpreterResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const activeInst = t.institutions[institutionContext];

  const startRecording = async () => {
    setError(null);
    setResult(null);
    setIsDemoAudio(false);
    cancelledRef.current = false;

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser. Please upload an audio file instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (cancelledRef.current) {
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioBlob(blob);
        setAudioPreviewUrl(URL.createObjectURL(blob));
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError(
        'Microphone access was denied or unavailable. You can upload an announcement audio file or try the demonstration clip below.',
      );
    }
  };

  const stopRecording = () => {
    cancelledRef.current = false;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const cancelRecording = () => {
    cancelledRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setRecording(false);
  };

  const handleFileUpload = (file: File | undefined, demoMode = false) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setIsDemoAudio(demoMode);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioBlob(file);
    setAudioPreviewUrl(URL.createObjectURL(file));
  };

  const handleLoadDemoAudio = async () => {
    setError(null);
    try {
      setInstitutionContext('METRO_RAIL');
      const demoFile = await fetchDemoAnnouncementAudio();
      handleFileUpload(demoFile, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load sample audio.');
    }
  };

  const handleInterpret = async () => {
    if (!audioBlob) return;
    setLoading(true);
    setError(null);
    stopSpeech();
    setSpeaking(false);
    try {
      const { base64, mimeType } = await encodeAudioBlob(audioBlob);
      const res = await analyzeCivicAudioApi({
        audioBase64: base64,
        mimeType,
        context: getGeminiContextPayload(),
      });
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to interpret announcement.');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = () => {
    if (!result) return;
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const text = [result.translation, ...result.actionSteps].join('. ');
    setSpeaking(speakText(text, preferences.language, () => setSpeaking(false)));
  };

  const formatOutputText = () => {
    if (!result) return '';
    return [
      result.translation,
      '',
      `Heard: ${result.heardSummary}`,
      '',
      'Key info:',
      ...result.keyInformation.map((k) => `- ${k}`),
      '',
      'Steps:',
      ...result.actionSteps.map((s, i) => `${i + 1}. ${s}`),
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(formatOutputText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!result) return;
    const outcome = await shareOrCopyText({
      title: 'CivicMitra Announcement Summary',
      text: formatOutputText(),
    });
    if (outcome === 'copied') {
      setSharedMsg(true);
      window.setTimeout(() => setSharedMsg(false), 2000);
    }
  };

  const handleSave = () => {
    if (!result) return;
    saveAssistanceItem({
      kind: 'audio',
      title: result.keyInformation[0] || t.pages.listen.title,
      institution: institutionContext,
      language: preferences.language,
      summary: result.translation,
      details: result.actionSteps,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <Volume2 className="h-3.5 w-3.5" />
            <span>{activeInst.label}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.listen.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.listen.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      {/* Try an Example Strip */}
      <section className="rounded-3xl border border-[#DCE0D7] bg-[#ECECE4] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Try an Example (Synthetic Demo Audio)</span>
          </div>
          <span className="text-[11px] font-medium text-[#52645E]">
            Sample spoken metro announcement for live Gemini testing
          </span>
        </div>
        <div className="mt-3">
          <button
            type="button"
            disabled={recording}
            onClick={handleLoadDemoAudio}
            className="min-h-9 rounded-full border border-[#DCE0D7] bg-white px-4 py-1.5 text-xs font-bold text-[#172522] transition-colors hover:border-[#123E35] disabled:opacity-50"
          >
            Load Metro Announcement Clip (Demo WAV)
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => handleFileUpload(e.target.files?.[0], false)}
        />

        <div className="flex flex-wrap items-center gap-3">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#123E35] px-6 py-3 text-sm font-extrabold text-[#C9F36B]"
            >
              <Mic className="h-4 w-4" />
              <span>Record Announcement</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-red-700 px-6 py-3 text-sm font-extrabold text-white"
              >
                <Square className="h-4 w-4" />
                <span>Stop Recording</span>
              </button>
              <button
                type="button"
                onClick={cancelRecording}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#DCE0D7] bg-[#F7F7F2] px-4 py-3 text-sm font-bold text-[#172522]"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>
            </>
          )}

          <button
            type="button"
            disabled={recording}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#123E35] bg-white px-5 py-3 text-sm font-bold text-[#123E35] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Audio File</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-[#52645E]">{activeInst.listenHint}</p>

        {audioPreviewUrl && (
          <div className="mt-5 space-y-4 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
            {isDemoAudio && (
              <div className="text-xs font-semibold text-[#123E35]">
                Loaded demonstration clip (not a live station feed)
              </div>
            )}
            <audio controls src={audioPreviewUrl} className="w-full" />
            <button
              type="button"
              disabled={loading}
              onClick={handleInterpret}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#C9F36B] disabled:opacity-60"
            >
              <Volume2 className="h-4 w-4" />
              <span>
                {loading
                  ? 'Interpreting audio...'
                  : `Interpret in ${t.languages[preferences.language]}`}
              </span>
            </button>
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

      {result && (
        <section className="space-y-4 rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0D7] pb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
              Audio Interpretation ({t.languages[preferences.language]})
            </span>
            <div className="flex flex-wrap gap-2">
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] px-3 py-1 text-xs font-bold"
                >
                  {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  <span>{speaking ? 'Stop' : 'Read aloud'}</span>
                </button>
              )}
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
                onClick={handleSave}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#123E35] px-3 py-1 text-xs font-bold text-[#123E35]"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>{savedToast ? 'Saved!' : 'Save'}</span>
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
              Clear Explanation / Translation
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-[#172522]">{result.translation}</p>
          </div>

          <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
              Transcription / Heard Summary
            </h3>
            <p className="mt-1 text-sm text-[#172522]">{result.heardSummary}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                Key Information
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#172522]">
                {result.keyInformation.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                Actionable Steps
              </h3>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-[#172522]">
                {result.actionSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          {result.uncertainOrUnclear.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Unclear / Unconfirmed Audio Portions</span>
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {result.uncertainOrUnclear.map((u, idx) => (
                  <li key={idx}>{u}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <InstitutionSelector />
    </div>
  );
};
