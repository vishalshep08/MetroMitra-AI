export type LanguageCode = 'en' | 'mr' | 'hi';

export type InstitutionContextId =
  | 'METRO_RAIL'
  | 'HOSPITAL'
  | 'GOVERNMENT_OFFICE'
  | 'EDUCATIONAL_INSTITUTION'
  | 'BUS_TERMINAL'
  | 'OTHER_PUBLIC_SPACE';

export type CitizenPersona =
  | 'regular'
  | 'senior'
  | 'student'
  | 'tourist'
  | 'wheelchair'
  | 'custom';

export interface CitizenPreferences {
  language: LanguageCode;
  persona: CitizenPersona;
  customRequirements: string;
  avoidStairs: boolean;
  preferStepFree: boolean;
  minimizeWalking: boolean;
  simplifiedInstructions: boolean;
  largeText: boolean;
  voiceAssistance: boolean;
}

export interface SavedAssistanceItem {
  id: string;
  kind: 'scan' | 'assistant' | 'assistance_card' | 'audio' | 'civic_report';
  title: string;
  institution: InstitutionContextId;
  language: LanguageCode;
  summary: string;
  details?: string[];
  savedAt: string;
}

export interface GeminiContextPayload {
  institutionContext: InstitutionContextId;
  preferences: CitizenPreferences;
}

export interface EvidenceBreakdown {
  observed: string[];
  verified: string[];
  unconfirmed: string[];
}

export interface CivicLensResult {
  observedText: string[];
  explanation: string;
  nextSteps: string[];
  accessibilityGuidance: string;
  evidence: EvidenceBreakdown;
  caution: string | null;
  staffCheckRecommendation: string;
}

export interface ToolActionRecord {
  toolName:
    | 'get_citizen_context'
    | 'generate_assistance_card'
    | 'plan_metro_journey'
    | 'prepare_civic_issue_draft';
  statusLabel: string;
  payload: unknown;
}

export interface AssistantResult {
  answer: string;
  actionSteps: string[];
  accessibilityGuidance: string;
  evidence: EvidenceBreakdown;
  caution: string | null;
  suggestedFollowUp: string;
  toolActions?: ToolActionRecord[];
}

export type MetroLine = 'Purple Line' | 'Aqua Line';

export interface MetroStation {
  id: string;
  name: string;
  lines: MetroLine[];
  isInterchange?: boolean;
}

export interface MetroJourneyPlan {
  fromStation: string;
  toStation: string;
  stopsCount: number;
  stations: Array<{
    stationId: string;
    stationName: string;
    line: MetroLine;
    isInterchange: boolean;
  }>;
  interchanges: Array<{
    stationName: string;
    fromLine: MetroLine;
    toLine: MetroLine;
  }>;
  sourceUrl: string;
  verifiedDate: string;
  unknownAccessibility: string[];
}

export interface AssistanceCardResult {
  primaryMessage: string;
  englishSupportText: string;
  staffActionSummary: string;
  accessibilityNote: string;
}

export interface AudioInterpreterResult {
  heardSummary: string;
  translation: string;
  keyInformation: string[];
  actionSteps: string[];
  uncertainOrUnclear: string[];
  caution: string | null;
}

export interface CivicReportResult {
  category: string;
  title: string;
  evidenceBasedDescription: string;
  accessibilityImpact: string;
  suggestedDepartmentCategory: string;
  recommendedFollowUp: string[];
  unconfirmed: string[];
}

export interface AiEnvelope<T> {
  data: T;
  provider: 'vertex_ai' | 'gemini_api_key';
  model: string;
}

export type AppRoute =
  | '/'
  | '/scan'
  | '/listen'
  | '/assistant'
  | '/assistance'
  | '/report'
  | '/journey'
  | '/recover'
  | '/saved'
  | '/profile'
  | '/about';
