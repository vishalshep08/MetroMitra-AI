import type { LanguageCode } from '../types/civic';
import type { TranslationDictionary } from './types';
import { en } from './en';
import { mr } from './mr';
import { hi } from './hi';

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en,
  mr,
  hi,
};

export type { TranslationDictionary };
