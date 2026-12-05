import React from 'react';
import {
  Building2,
  Bus,
  GraduationCap,
  Hospital,
  Landmark,
  TrainFront,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INSTITUTION_LIST } from '../data/institutions';
import type { InstitutionContextId } from '../types/civic';

const INSTITUTION_ICONS: Record<
  InstitutionContextId,
  React.ComponentType<{ className?: string }>
> = {
  METRO_RAIL: TrainFront,
  HOSPITAL: Hospital,
  GOVERNMENT_OFFICE: Landmark,
  EDUCATIONAL_INSTITUTION: GraduationCap,
  BUS_TERMINAL: Bus,
  OTHER_PUBLIC_SPACE: Building2,
};

export const InstitutionSelector: React.FC = () => {
  const { institutionContext, setInstitutionContext, t } = useApp();

  return (
    <section aria-labelledby="institution-context-heading" className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="institution-context-heading"
            className="text-lg font-extrabold tracking-tight text-[#172522] sm:text-xl"
          >
            {t.home.contextSectionTitle}
          </h2>
          <p className="text-sm text-[#52645E]">{t.home.contextSectionHint}</p>
        </div>
      </div>

      {/* Horizontal scroll on mobile, responsive grid on tablet/desktop */}
      <div
        role="radiogroup"
        aria-label={t.home.contextSectionTitle}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3"
      >
        {INSTITUTION_LIST.map((item) => {
          const Icon = INSTITUTION_ICONS[item.id];
          const copy = t.institutions[item.id];
          const selected = institutionContext === item.id;

          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setInstitutionContext(item.id)}
              className={`group flex min-h-14 w-[250px] shrink-0 snap-start items-start gap-3 rounded-2xl border p-3.5 text-left transition-all sm:w-auto sm:min-w-0 ${
                selected
                  ? 'border-[#123E35] bg-[#123E35] text-[#F7F7F2] shadow-sm'
                  : 'border-[#DCE0D7] bg-white text-[#172522] hover:border-[#123E35]/50'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  selected
                    ? 'bg-[#C9F36B] text-[#123E35]'
                    : 'bg-[#ECECE4] text-[#123E35] group-hover:bg-[#123E35]/10'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold leading-snug">{copy.label}</span>
                  {selected && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-[#C9F36B]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span
                  className={`mt-0.5 line-clamp-2 block text-xs leading-relaxed ${
                    selected ? 'text-[#F7F7F2]/80' : 'text-[#52645E]'
                  }`}
                >
                  {copy.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
