import type { CitizenPersona, InstitutionContextId, LanguageCode } from '../types/civic';

export interface InstitutionCopy {
  label: string;
  shortLabel: string;
  description: string;
  lensHint: string;
  listenHint: string;
  assistantPrompt: string;
}

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
    poweredByGemini: string;
    editionBadge: string;
  };
  languages: Record<LanguageCode, string>;
  nav: {
    home: string;
    journey: string;
    scan: string;
    assistant: string;
    profile: string;
    listen: string;
    about: string;
  };
  home: {
    heroHeadline: string;
    heroSupport: string;
    activeSpaceLabel: string;
    lensTitle: string;
    lensSupport: string;
    lensCta: string;
    contextSectionTitle: string;
    contextSectionHint: string;
    secondarySectionTitle: string;
    listenTitle: string;
    listenCta: string;
    assistantTitle: string;
    assistantSupport: string;
    assistantCta: string;
    moreActionsTitle: string;
    actions: {
      assistance: { title: string; desc: string };
      report: { title: string; desc: string };
      journey: { title: string; desc: string };
      saved: { title: string; desc: string };
      recover: { title: string; desc: string };
      about: { title: string; desc: string };
    };
    preferencesSummaryTitle: string;
    editPreferences: string;
    noAccessibilityFlags: string;
  };
  institutions: Record<InstitutionContextId, InstitutionCopy>;
  personas: Record<CitizenPersona, { label: string; desc: string }>;
  accessibilityFlags: {
    avoidStairs: { label: string; desc: string };
    preferStepFree: { label: string; desc: string };
    minimizeWalking: { label: string; desc: string };
    simplifiedInstructions: { label: string; desc: string };
    largeText: { label: string; desc: string };
    voiceAssistance: { label: string; desc: string };
  };
  profile: {
    title: string;
    subtitle: string;
    languageSection: string;
    personaSection: string;
    accessibilitySection: string;
    accessibilityNote: string;
    customRequirementsLabel: string;
    customRequirementsPlaceholder: string;
    resetButton: string;
    resetDone: string;
    privacyGuardrail: string;
    savedAutomatically: string;
  };
  phaseBanner: {
    badge: string;
    title: string;
    body: string;
    contextLabel: string;
    backHome: string;
    configurePreferences: string;
  };
  pages: {
    scan: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    listen: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    assistant: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    assistance: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    report: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    journey: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    recover: { title: string; subtitle: string; actionLabel: string; capabilityNote: string };
    saved: { title: string; subtitle: string; emptyTitle: string; emptyBody: string };
    about: {
      title: string;
      subtitle: string;
      visionTitle: string;
      visionBody: string;
      principlesTitle: string;
      principles: string[];
    };
  };
}
