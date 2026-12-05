import type {
  AiEnvelope,
  AssistanceCardResult,
  AssistantResult,
  AudioInterpreterResult,
  CivicLensResult,
  CivicReportResult,
  GeminiContextPayload,
  MetroJourneyPlan,
  MetroStation,
} from '../types/civic';

async function postJson<T>(url: string, body: unknown): Promise<AiEnvelope<T>> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    data?: T;
    provider?: 'vertex_ai' | 'gemini_api_key';
    model?: string;
  };

  if (!response.ok || !payload.data) {
    throw new Error(payload.error || `Request failed with status ${response.status}.`);
  }

  return {
    data: payload.data,
    provider: payload.provider || 'vertex_ai',
    model: payload.model || 'gemini-2.5-flash',
  };
}

export function analyzeCivicImageApi(params: {
  imageBase64: string;
  mimeType: string;
  question?: string;
  context: GeminiContextPayload;
}) {
  return postJson<CivicLensResult>('/api/ai/analyze-image', params);
}

export function runCivicAssistantApi(params: {
  message: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  context: GeminiContextPayload;
}) {
  return postJson<AssistantResult>('/api/ai/assistant', params);
}

export function generateAssistanceCardApi(params: {
  customRequest: string;
  context: GeminiContextPayload;
}) {
  return postJson<AssistanceCardResult>('/api/ai/assistance-card', params);
}

export function analyzeCivicAudioApi(params: {
  audioBase64: string;
  mimeType: string;
  context: GeminiContextPayload;
}) {
  return postJson<AudioInterpreterResult>('/api/ai/analyze-audio', params);
}

export function generateCivicReportApi(params: {
  imageBase64?: string;
  mimeType?: string;
  locationNote?: string;
  userDescription?: string;
  context: GeminiContextPayload;
}) {
  return postJson<CivicReportResult>('/api/ai/civic-report', params);
}

export async function getMetroStationsApi(): Promise<{
  stations: MetroStation[];
  sourceUrl: string;
  verifiedDate: string;
}> {
  const res = await fetch('/api/metro/stations');
  if (!res.ok) {
    throw new Error('Unable to load Pune Metro stations.');
  }
  return res.json();
}

export async function planMetroJourneyApi(params: {
  fromStation: string;
  toStation: string;
  recoveryMode?: boolean;
  context: GeminiContextPayload;
}): Promise<{
  plan: MetroJourneyPlan;
  guidance: { summary: string; accessibilityNotes: string[] } | null;
}> {
  const res = await fetch('/api/metro/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...params, includeAiSummary: true }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Unable to calculate metro route.');
  }
  return payload;
}
