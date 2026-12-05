import React from 'react';
import { useApp } from '../context/AppContext';
import { InstitutionSelector } from '../components/InstitutionSelector';
import { PhaseUnavailableNotice } from '../components/PhaseUnavailableNotice';

type FeatureKey = 'scan' | 'listen' | 'assistant' | 'assistance' | 'report' | 'journey' | 'recover';

export const SecondaryFeaturePage: React.FC<{ feature: FeatureKey }> = ({ feature }) => {
  const { t } = useApp();
  const pageCopy = t.pages[feature];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
          {pageCopy.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#52645E] sm:text-base">
          {pageCopy.subtitle}
        </p>
      </header>

      <PhaseUnavailableNotice
        actionLabel={pageCopy.actionLabel}
        capabilityNote={pageCopy.capabilityNote}
      />

      <InstitutionSelector />
    </div>
  );
};
