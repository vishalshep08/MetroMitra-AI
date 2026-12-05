import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_INSTITUTION } from '../data/institutions';
import { TRANSLATIONS, type TranslationDictionary } from '../i18n';
import type {
  CitizenPersona,
  CitizenPreferences,
  GeminiContextPayload,
  InstitutionContextId,
  LanguageCode,
  SavedAssistanceItem,
} from '../types/civic';

const STORAGE_KEYS = {
  INSTITUTION: 'metromitra.institutionContext.v1',
  PREFERENCES: 'metromitra.citizenPreferences.v1',
  SAVED: 'metromitra.savedAssistance.v1',
} as const;

export const DEFAULT_PREFERENCES: CitizenPreferences = {
  language: 'en',
  persona: 'regular',
  customRequirements: '',
  avoidStairs: false,
  preferStepFree: false,
  minimizeWalking: false,
  simplifiedInstructions: false,
  largeText: false,
  voiceAssistance: false,
};

const VALID_INSTITUTIONS = new Set<InstitutionContextId>([
  'METRO_RAIL',
  'HOSPITAL',
  'GOVERNMENT_OFFICE',
  'EDUCATIONAL_INSTITUTION',
  'BUS_TERMINAL',
  'OTHER_PUBLIC_SPACE',
]);

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'mr', 'hi']);
const VALID_PERSONAS = new Set<CitizenPersona>([
  'regular',
  'senior',
  'student',
  'tourist',
  'wheelchair',
  'custom',
]);

function loadInstitutionContext(): InstitutionContextId {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.INSTITUTION);
    if (raw && VALID_INSTITUTIONS.has(raw as InstitutionContextId)) {
      return raw as InstitutionContextId;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_INSTITUTION;
}

function loadPreferences(): CitizenPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<CitizenPreferences>;
    return {
      language: parsed.language && VALID_LANGUAGES.has(parsed.language) ? parsed.language : 'en',
      persona: parsed.persona && VALID_PERSONAS.has(parsed.persona) ? parsed.persona : 'regular',
      customRequirements:
        typeof parsed.customRequirements === 'string' ? parsed.customRequirements.slice(0, 400) : '',
      avoidStairs: Boolean(parsed.avoidStairs),
      preferStepFree: Boolean(parsed.preferStepFree),
      minimizeWalking: Boolean(parsed.minimizeWalking),
      simplifiedInstructions: Boolean(parsed.simplifiedInstructions),
      largeText: Boolean(parsed.largeText),
      voiceAssistance: Boolean(parsed.voiceAssistance),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function loadSavedAssistance(): SavedAssistanceItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SAVED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface AppContextValue {
  institutionContext: InstitutionContextId;
  setInstitutionContext: (id: InstitutionContextId) => void;
  preferences: CitizenPreferences;
  updatePreferences: (patch: Partial<CitizenPreferences>) => void;
  setLanguage: (lang: LanguageCode) => void;
  resetPreferences: () => void;
  savedItems: SavedAssistanceItem[];
  saveAssistanceItem: (item: Omit<SavedAssistanceItem, 'id' | 'savedAt'>) => SavedAssistanceItem;
  deleteSavedItem: (id: string) => void;
  clearSavedItems: () => void;
  t: TranslationDictionary;
  getGeminiContextPayload: () => GeminiContextPayload;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [institutionContext, setInstitutionState] = useState<InstitutionContextId>(
    loadInstitutionContext,
  );
  const [preferences, setPreferences] = useState<CitizenPreferences>(loadPreferences);
  const [savedItems, setSavedItems] = useState<SavedAssistanceItem[]>(loadSavedAssistance);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.INSTITUTION, institutionContext);
    } catch {
      // Ignore storage errors
    }
  }, [institutionContext]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
  }, [preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(savedItems));
    } catch {
      // Ignore storage errors
    }
  }, [savedItems]);

  useEffect(() => {
    document.documentElement.lang = preferences.language;
    document.documentElement.classList.toggle('mm-large-text', preferences.largeText);
  }, [preferences.language, preferences.largeText]);

  const setInstitutionContext = useCallback((id: InstitutionContextId) => {
    setInstitutionState(id);
  }, []);

  const updatePreferences = useCallback((patch: Partial<CitizenPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const setLanguage = useCallback((language: LanguageCode) => {
    setPreferences((prev) => ({ ...prev, language }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const saveAssistanceItem = useCallback(
    (item: Omit<SavedAssistanceItem, 'id' | 'savedAt'>): SavedAssistanceItem => {
      const entry: SavedAssistanceItem = {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        savedAt: new Date().toISOString(),
      };
      setSavedItems((prev) => [entry, ...prev].slice(0, 40));
      return entry;
    },
    [],
  );

  const deleteSavedItem = useCallback((id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearSavedItems = useCallback(() => {
    setSavedItems([]);
  }, []);

  const getGeminiContextPayload = useCallback(
    (): GeminiContextPayload => ({
      institutionContext,
      preferences,
    }),
    [institutionContext, preferences],
  );

  const t = useMemo(() => TRANSLATIONS[preferences.language], [preferences.language]);

  return (
    <AppContext.Provider
      value={{
        institutionContext,
        setInstitutionContext,
        preferences,
        updatePreferences,
        setLanguage,
        resetPreferences,
        savedItems,
        saveAssistanceItem,
        deleteSavedItem,
        clearSavedItems,
        t,
        getGeminiContextPayload,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
