import type { LanguageCode } from '../types/civic';

export async function shareOrCopyText(params: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: params.title, text: params.text });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
      // Fall back to clipboard copy if share fails
    }
  }
  await navigator.clipboard.writeText(params.text);
  return 'copied';
}

export function formatOfflineNotice(language: LanguageCode): string {
  if (language === 'mr') {
    return 'तुम्ही ऑफलाइन आहात. जतन केलेली मदत, ऑफलाइन कार्डे आणि प्राधान्ये उपलब्ध आहेत; नवीन AI विश्लेषणासाठी इंटरनेट आवश्यक आहे.';
  }
  if (language === 'hi') {
    return 'आप ऑफ़लाइन हैं। सहेजी गई सहायता, ऑफ़लाइन कार्ड और प्राथमिकताएँ उपलब्ध हैं; नए AI विश्लेषण के लिए इंटरनेट आवश्यक है।';
  }
  return 'You are offline. Saved guidance, preset assistance cards, and preferences remain available; new AI requests require internet connectivity.';
}
