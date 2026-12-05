import React from 'react';
import { AlertTriangle, BadgeCheck, Eye, HelpCircle } from 'lucide-react';
import type { EvidenceBreakdown } from '../types/civic';

interface EvidencePanelProps {
  evidence: EvidenceBreakdown;
  caution?: string | null;
  staffRecommendation?: string;
}

export const EvidencePanel: React.FC<EvidencePanelProps> = ({
  evidence,
  caution,
  staffRecommendation,
}) => {
  return (
    <div className="space-y-3 rounded-2xl border border-[#DCE0D7] bg-[#F7F7F2] p-4">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#52645E]">
        Evidence & Verification Breakdown
      </div>

      {caution && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>{caution}</span>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {/* Observed */}
        <div className="rounded-xl border border-[#DCE0D7] bg-white p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#123E35]">
            <Eye className="h-3.5 w-3.5" />
            <span>Observed</span>
          </div>
          {evidence.observed.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172522]">
              {evidence.observed.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[#52645E]">No direct items extracted.</p>
          )}
        </div>

        {/* Verified */}
        <div className="rounded-xl border border-[#DCE0D7] bg-white p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#4285F4]">
            <BadgeCheck className="h-3.5 w-3.5" />
            <span>Verified</span>
          </div>
          {evidence.verified.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172522]">
              {evidence.verified.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[#52645E]">
              No external official database connected in this request.
            </p>
          )}
        </div>

        {/* Unconfirmed */}
        <div className="rounded-xl border border-[#DCE0D7] bg-white p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Unconfirmed</span>
          </div>
          {evidence.unconfirmed.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172522]">
              {evidence.unconfirmed.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-[#52645E]">None flagged.</p>
          )}
        </div>
      </div>

      {staffRecommendation && (
        <p className="text-xs leading-relaxed text-[#52645E]">
          <strong className="text-[#172522]">On-site check:</strong> {staffRecommendation}
        </p>
      )}
    </div>
  );
};
