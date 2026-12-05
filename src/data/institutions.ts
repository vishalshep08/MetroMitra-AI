import type { InstitutionContextId } from '../types/civic';

export interface InstitutionMeta {
  id: InstitutionContextId;
  code: string;
  accentTone: string;
}

export const INSTITUTION_LIST: InstitutionMeta[] = [
  { id: 'METRO_RAIL', code: 'MTR', accentTone: '#123E35' },
  { id: 'HOSPITAL', code: 'HSP', accentTone: '#1A5246' },
  { id: 'GOVERNMENT_OFFICE', code: 'GOV', accentTone: '#1D4E4E' },
  { id: 'EDUCATIONAL_INSTITUTION', code: 'EDU', accentTone: '#254C3E' },
  { id: 'BUS_TERMINAL', code: 'BUS', accentTone: '#2B4A38' },
  { id: 'OTHER_PUBLIC_SPACE', code: 'CIV', accentTone: '#2E433D' },
];

export const DEFAULT_INSTITUTION: InstitutionContextId = 'METRO_RAIL';
