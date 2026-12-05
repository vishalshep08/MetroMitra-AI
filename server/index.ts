import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { serverConfig } from './config/env.js';
import {
  analyzeCivicAudio,
  analyzeCivicImage,
  explainMetroJourney,
  GeminiRequestContextSchema,
  GeminiServiceError,
  generateAssistanceCard,
  generateCivicReport,
  getGeminiCapabilityStatus,
  InstitutionContextSchema,
  LanguageCodeSchema,
  runCivicAssistant,
} from './services/geminiService.js';
import {
  planMetroJourney,
  PUNE_METRO_SOURCE,
  PUNE_METRO_STATIONS,
} from './services/metroPlanner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '9mb' }));

// Global and per-client rate limits to protect hackathon event credits
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_CLIENT = 30;
const RATE_MAX_GLOBAL = 180;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
let globalBucket = { count: 0, resetAt: Date.now() + RATE_WINDOW_MS };

function aiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  if (now > globalBucket.resetAt) {
    globalBucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
  }
  if (globalBucket.count >= RATE_MAX_GLOBAL) {
    return res.status(429).json({
      error: 'Service is experiencing high traffic. Please try again in a minute.',
      code: 'GLOBAL_RATE_LIMITED',
    });
  }
  globalBucket.count += 1;

  const key = req.ip || 'local';
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return next();
  }
  if (bucket.count >= RATE_MAX_PER_CLIENT) {
    return res.status(429).json({
      error: 'Too many AI requests in a short window. Please pause a moment.',
      code: 'RATE_LIMITED',
    });
  }
  bucket.count += 1;
  return next();
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
]);

const ImageAnalyzeRequestSchema = z.object({
  imageBase64: z.string().min(16).max(6_000_000),
  mimeType: z.string().refine((v) => ALLOWED_IMAGE_TYPES.has(v), {
    message: 'Unsupported image type. Use JPEG, PNG, or WebP.',
  }),
  question: z.string().max(400).optional(),
  context: GeminiRequestContextSchema,
});

const AssistantRequestSchema = z.object({
  message: z.string().trim().min(1).max(800),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        text: z.string().max(1500),
      }),
    )
    .max(10)
    .default([]),
  context: GeminiRequestContextSchema,
});

const AssistanceCardRequestSchema = z.object({
  customRequest: z.string().trim().min(2).max(400),
  context: GeminiRequestContextSchema,
});

const AudioAnalyzeRequestSchema = z.object({
  audioBase64: z.string().min(16).max(8_000_000),
  mimeType: z
    .string()
    .transform((v) => v.split(';')[0].trim().toLowerCase())
    .refine((v) => ALLOWED_AUDIO_TYPES.has(v), {
      message: 'Unsupported audio format. Use WebM, MP3, WAV, OGG, MP4, or AAC.',
    }),
  context: GeminiRequestContextSchema,
});

const CivicReportRequestSchema = z.object({
  imageBase64: z.string().max(6_000_000).optional(),
  mimeType: z
    .string()
    .refine((v) => ALLOWED_IMAGE_TYPES.has(v), {
      message: 'Unsupported image type. Use JPEG, PNG, or WebP.',
    })
    .optional(),
  locationNote: z.string().max(240).optional(),
  userDescription: z.string().max(600).optional(),
  context: GeminiRequestContextSchema,
});

const MetroPlanRequestSchema = z.object({
  fromStation: z.string().trim().min(1).max(120),
  toStation: z.string().trim().min(1).max(120),
  recoveryMode: z.boolean().optional(),
  includeAiSummary: z.boolean().optional().default(true),
  context: GeminiRequestContextSchema.optional(),
});

function handleRouteError(res: Response, err: unknown) {
  if (err instanceof GeminiServiceError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
  }
  const msg = err instanceof Error ? err.message : 'Unexpected server error';
  return res.status(500).json({ error: msg, code: 'INTERNAL_ERROR' });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'metromitra-ai',
    phase: 'phase-3',
    environment: serverConfig.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/capabilities', (_req: Request, res: Response) => {
  res.status(200).json({
    service: 'metromitra-ai',
    tagline: 'Every Citizen. Every Language. Every Place.',
    phase: 'phase-3',
    institutions: InstitutionContextSchema.options,
    languages: LanguageCodeSchema.options,
    gemini: getGeminiCapabilityStatus(),
    features: {
      institutionContext: 'active',
      citizenPreferences: 'active',
      multilingualUi: 'active',
      civicLens: 'active',
      civicAssistant: 'active_with_native_tools',
      smartAssistanceCard: 'active',
      announcementInterpreter: 'active',
      communityIssueReporter: 'active',
      savedAssistance: 'active_local_storage',
      metroJourneyPlanner: 'active_deterministic',
      journeyRecovery: 'active_deterministic',
    },
  });
});

app.get('/api/metro/stations', (_req: Request, res: Response) => {
  res.status(200).json({
    stations: PUNE_METRO_STATIONS,
    ...PUNE_METRO_SOURCE,
  });
});

app.post('/api/metro/plan', async (req: Request, res: Response) => {
  const parsed = MetroPlanRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid metro route request.',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const plan = planMetroJourney(parsed.data.fromStation, parsed.data.toStation);
    let guidance: { summary: string; accessibilityNotes: string[] } | null = null;

    if (parsed.data.includeAiSummary && parsed.data.context) {
      try {
        const aiRes = await explainMetroJourney({
          plan,
          context: parsed.data.context,
          recoveryMode: parsed.data.recoveryMode,
        });
        guidance = aiRes.data;
      } catch {
        // Deterministic route remains valid even if optional AI summary fails
        guidance = null;
      }
    }

    return res.status(200).json({ plan, guidance });
  } catch (err) {
    return res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to plan route.',
    });
  }
});

app.post('/api/ai/analyze-image', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = ImageAnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid image analysis payload.',
      details: parsed.error.flatten().fieldErrors,
    });
  }
  try {
    const result = await analyzeCivicImage(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return handleRouteError(res, err);
  }
});

app.post('/api/ai/assistant', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = AssistantRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid assistant request.',
      details: parsed.error.flatten().fieldErrors,
    });
  }
  try {
    const result = await runCivicAssistant(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return handleRouteError(res, err);
  }
});

app.post('/api/ai/assistance-card', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = AssistanceCardRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid assistance card request.',
      details: parsed.error.flatten().fieldErrors,
    });
  }
  try {
    const result = await generateAssistanceCard(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return handleRouteError(res, err);
  }
});

app.post('/api/ai/analyze-audio', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = AudioAnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid audio analysis payload.',
      details: parsed.error.flatten().fieldErrors,
    });
  }
  try {
    const result = await analyzeCivicAudio(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return handleRouteError(res, err);
  }
});

app.post('/api/ai/civic-report', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = CivicReportRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid civic report payload.',
      details: parsed.error.flatten().fieldErrors,
    });
  }
  if (!parsed.data.imageBase64 && !parsed.data.userDescription?.trim()) {
    return res.status(400).json({
      error: 'Provide either a photo or a brief description of the issue.',
    });
  }
  try {
    const result = await generateCivicReport(parsed.data);
    return res.status(200).json(result);
  } catch (err) {
    return handleRouteError(res, err);
  }
});

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({
    error: 'API route not found.',
  });
});

const clientDistDir = path.resolve(__dirname, '..', 'client');
const clientIndexHtml = path.join(clientDistDir, 'index.html');

if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(clientIndexHtml);
  });
}

app.listen(serverConfig.port, '0.0.0.0', () => {
  console.log(
    `[CivicMitra AI] Server listening on 0.0.0.0:${serverConfig.port} (${serverConfig.nodeEnv})`,
  );
});
