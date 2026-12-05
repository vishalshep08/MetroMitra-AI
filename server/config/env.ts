import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envFilePath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envFilePath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envFilePath);
  } catch {
    // Ignore unreadable .env in container environments
  }
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  GOOGLE_CLOUD_PROJECT: z.string().min(1).default('gdp-event-puk7hq'),
  GOOGLE_CLOUD_LOCATION: z.string().min(1).default('global'),
  GOOGLE_GENAI_USE_VERTEXAI: z.string().default('true'),
  GEMINI_MODEL: z.string().min(1).default('gemini-3-flash-preview'),
  GEMINI_API_KEY: z.string().optional(),
  GOOGLE_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;
const apiKey = (raw.GEMINI_API_KEY || raw.GOOGLE_API_KEY || '').trim();
const useVertexAi = raw.GOOGLE_GENAI_USE_VERTEXAI.trim().toLowerCase() !== 'false';
const configuredModel = raw.GEMINI_MODEL.trim();
// Upgrade retired default automatically if inherited from an older .env
const resolvedModel =
  configuredModel === 'gemini-2.5-flash' ? 'gemini-3-flash-preview' : configuredModel;

export const serverConfig = {
  nodeEnv: raw.NODE_ENV,
  port: raw.PORT,
  googleCloudProject: raw.GOOGLE_CLOUD_PROJECT.trim(),
  googleCloudLocation: raw.GOOGLE_CLOUD_LOCATION.trim(),
  useVertexAi,
  geminiModel: resolvedModel,
  hasGeminiApiKey: apiKey.length > 0,
  /**
   * Server-side only accessor. Never serialize, return, or log this value.
   */
  getGeminiApiKey(): string | null {
    return apiKey.length > 0 ? apiKey : null;
  },
} as const;
