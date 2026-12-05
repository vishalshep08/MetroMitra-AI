import React from 'react';

export const CivicLensGraphic: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 190"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle civic grid lines */}
    <rect
      x="16"
      y="14"
      width="228"
      height="162"
      rx="18"
      fill="#0C2B24"
      stroke="#235B4E"
      strokeWidth="1.5"
    />
    {/* Stylized public directional sign board */}
    <rect
      x="46"
      y="38"
      width="168"
      height="114"
      rx="12"
      fill="#174B40"
      stroke="#2C6B5D"
      strokeWidth="1.5"
    />
    {/* Sign header bar */}
    <rect x="62" y="54" width="68" height="10" rx="5" fill="#C9F36B" />
    <rect x="138" y="54" width="24" height="10" rx="5" fill="#4285F4" />
    {/* Sign content lines (signage / timetable / notice) */}
    <rect x="62" y="78" width="136" height="8" rx="4" fill="#F7F7F2" fillOpacity="0.82" />
    <rect x="62" y="96" width="106" height="8" rx="4" fill="#F7F7F2" fillOpacity="0.48" />
    {/* Step-free accessible path glyph on sign */}
    <circle cx="70" cy="126" r="7" fill="#C9F36B" fillOpacity="0.22" stroke="#C9F36B" strokeWidth="1.5" />
    <path d="M67 126H73M71 123L73.5 126L71 129" stroke="#C9F36B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="86" y="122" width="76" height="8" rx="4" fill="#F7F7F2" fillOpacity="0.6" />

    {/* Camera viewfinder brackets */}
    <path d="M32 52V32H52" stroke="#C9F36B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M228 52V32H208" stroke="#C9F36B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M32 138V158H52" stroke="#C9F36B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M228 138V158H208" stroke="#C9F36B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

    {/* Scan plane indicator */}
    <line x1="38" y1="95" x2="222" y2="95" stroke="#C9F36B" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4" />
  </svg>
);
