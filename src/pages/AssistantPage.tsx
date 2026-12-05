import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  MessageSquare,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GeminiAttribution } from '../components/BrandMark';
import { EvidencePanel } from '../components/EvidencePanel';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { useApp } from '../context/AppContext';
import { runCivicAssistantApi } from '../services/aiClient';
import type { AssistantResult } from '../types/civic';
import { isSpeechSupported, speakText, stopSpeech } from '../utils/media';

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  structured?: AssistantResult;
}

export const AssistantPage: React.FC = () => {
  const { institutionContext, preferences, getGeminiContextPayload, saveAssistanceItem, t } =
    useApp();

  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeInst = t.institutions[institutionContext];

  const suggestedPrompts = [
    activeInst.assistantPrompt,
    preferences.language === 'mr'
      ? 'पायऱ्या न वापरता मदत मिळवण्यासाठी कर्मचाऱ्यांना काय विचारावे?'
      : preferences.language === 'hi'
        ? 'बिना सीढ़ियों के रास्ता पूछने के लिए स्टाफ से क्या कहें?'
        : 'What should I ask on-site staff to find a step-free route?',
  ];

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    setError(null);
    if (!textOverride) setInput('');

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };
    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setLoading(true);

    try {
      const historyPayload = turns.slice(-6).map((item) => ({
        role: item.role,
        text: item.text,
      }));
      const res = await runCivicAssistantApi({
        message: query,
        history: historyPayload,
        context: getGeminiContextPayload(),
      });

      const modelTurn: ChatTurn = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: res.data.answer,
        structured: res.data,
      };
      setTurns([...nextTurns, modelTurn]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeakTurn = (turn: ChatTurn) => {
    if (speakingId === turn.id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    const content = turn.structured
      ? [turn.structured.answer, ...turn.structured.actionSteps].join('. ')
      : turn.text;
    const ok = speakText(content, preferences.language, () => setSpeakingId(null));
    if (ok) setSpeakingId(turn.id);
  };

  const handleCopyTurn = async (turn: ChatTurn) => {
    const content = turn.structured
      ? [
          turn.structured.answer,
          ...turn.structured.actionSteps.map((s, i) => `${i + 1}. ${s}`),
          turn.structured.accessibilityGuidance,
        ].join('\n')
      : turn.text;
    await navigator.clipboard.writeText(content);
    setCopiedId(turn.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{activeInst.label}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.assistant.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.assistant.subtitle}
          </p>
        </div>
        <GeminiAttribution label={t.brand.poweredByGemini} />
      </header>

      <section className="rounded-3xl border border-[#DCE0D7] bg-white p-5 sm:p-6">
        {/* Quick Prompt Starters */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE0D7] pb-4">
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(prompt)}
                className="rounded-full border border-[#DCE0D7] bg-[#F7F7F2] px-3.5 py-1.5 text-left text-xs font-semibold text-[#172522] transition-colors hover:border-[#123E35]"
              >
                “{prompt}”
              </button>
            ))}
          </div>
          {turns.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setTurns([]);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#52645E] hover:text-[#172522]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Conversation Turns */}
        <div className="mt-5 space-y-4">
          {turns.length === 0 && (
            <div className="rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-5 text-sm text-[#52645E]">
              Ask a question in <strong>{t.languages[preferences.language]}</strong> tailored to{' '}
              <strong>{activeInst.label}</strong> ({t.personas[preferences.persona].label}). Responses
              separate observed context from unconfirmed details and never fabricate facility rules.
            </div>
          )}

          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`rounded-2xl p-4 sm:p-5 ${
                turn.role === 'user'
                  ? 'ml-auto max-w-2xl bg-[#123E35] text-[#F7F7F2]'
                  : 'border border-[#DCE0D7] bg-[#F7F7F2] text-[#172522]'
              }`}
            >
              {turn.role === 'user' ? (
                <p className="text-sm leading-relaxed">{turn.text}</p>
              ) : turn.structured ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#123E35]">
                      CivicMitra Companion
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={() => handleSpeakTurn(turn)}
                          className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#DCE0D7] bg-white px-2.5 py-1 text-xs font-bold"
                        >
                          {speakingId === turn.id ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>{speakingId === turn.id ? 'Stop' : 'Read'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyTurn(turn)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#DCE0D7] bg-white px-2.5 py-1 text-xs font-bold"
                      >
                        {copiedId === turn.id ? (
                          <Check className="h-3.5 w-3.5 text-[#123E35]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedId === turn.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          saveAssistanceItem({
                            kind: 'assistant',
                            title: turn.structured?.answer.slice(0, 60) || 'Assistant Guidance',
                            institution: institutionContext,
                            language: preferences.language,
                            summary: turn.structured?.answer || turn.text,
                            details: turn.structured?.actionSteps,
                          })
                        }
                        className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#123E35] bg-white px-2.5 py-1 text-xs font-bold text-[#123E35]"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed sm:text-base">{turn.structured.answer}</p>

                  {turn.structured.toolActions && turn.structured.toolActions.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-[#123E35]/20 bg-white p-3">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#123E35]">
                        Executed Tools
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {turn.structured.toolActions.map((act, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#123E35] px-3 py-1 text-xs font-bold text-[#C9F36B]"
                          >
                            <Check className="h-3 w-3" />
                            <span>{act.statusLabel}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {turn.structured.actionSteps.length > 0 && (
                    <ol className="space-y-1.5 rounded-xl bg-white p-3.5 border border-[#DCE0D7]">
                      {turn.structured.actionSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#123E35] text-[11px] font-bold text-[#C9F36B]">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  <p className="rounded-xl bg-[#123E35]/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#172522]">
                    <strong className="text-[#123E35]">Accessibility note:</strong>{' '}
                    {turn.structured.accessibilityGuidance}
                  </p>

                  <EvidencePanel
                    evidence={turn.structured.evidence}
                    caution={turn.structured.caution}
                  />

                  {turn.structured.suggestedFollowUp && (
                    <button
                      type="button"
                      onClick={() => sendMessage(turn.structured!.suggestedFollowUp)}
                      className="rounded-full border border-[#4285F4]/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172522] hover:border-[#4285F4]"
                    >
                      Ask follow-up: “{turn.structured.suggestedFollowUp}”
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm">{turn.text}</p>
              )}
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            maxLength={800}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${activeInst.shortLabel} in ${t.languages[preferences.language]}...`}
            className="min-h-12 flex-1 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] px-4 text-sm text-[#172522] placeholder:text-[#52645E]/70"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#123E35] px-6 py-3 text-sm font-extrabold text-[#C9F36B] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{loading ? 'Thinking...' : 'Ask'}</span>
          </button>
        </form>
      </section>

      <InstitutionSelector />
    </div>
  );
};
