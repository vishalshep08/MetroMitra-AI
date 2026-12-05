import type { LanguageCode } from '../types/civic';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_AUDIO_BYTES = 6 * 1024 * 1024;

export interface EncodedImage {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  previewUrl: string;
  width: number;
  height: number;
}

export async function resizeImageFile(file: File, maxDimension = 1280): Promise<EncodedImage> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please choose a JPEG, PNG, or WebP photo.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Image is too large (over 12 MB). Please choose a smaller image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image preparation.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const targetMime: 'image/jpeg' | 'image/webp' =
      file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(targetMime, 0.84);
    const base64 = dataUrl.split(',')[1] || '';

    return {
      base64,
      mimeType: targetMime,
      previewUrl: dataUrl,
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function encodeAudioBlob(blob: Blob): Promise<{ base64: string; mimeType: string }> {
  if (blob.size > MAX_AUDIO_BYTES) {
    throw new Error('Audio clip exceeds 6 MB limit. Please record or upload a shorter clip.');
  }
  const cleanMime = (blob.type || 'audio/webm').split(';')[0].trim().toLowerCase();

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read audio clip.'));
    reader.readAsDataURL(blob);
  });

  const base64 = dataUrl.split(',')[1] || '';
  if (!base64) {
    throw new Error('Audio file was empty.');
  }
  return { base64, mimeType: cleanMime };
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  mr: 'mr-IN',
  hi: 'hi-IN',
};

export function speakText(text: string, language: LanguageCode, onEnd?: () => void): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG_MAP[language];
  utterance.rate = 0.96;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}
