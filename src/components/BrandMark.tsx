import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="11" fill="#123E35" />
    {/* Civic arch / transit portal */}
    <path
      d="M11 29V18.5C11 13.8056 14.8056 10 19.5 10H20.5C25.1944 10 29 13.8056 29 18.5V29"
      stroke="#F7F7F2"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Accessible step-free ramp / pathway */}
    <path
      d="M8.5 29H21.5L27.5 23.5H31.5"
      stroke="#C9F36B"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Intelligent civic beacon */}
    <circle cx="20" cy="18.5" r="3" fill="#C9F36B" />
    <circle cx="20" cy="18.5" r="1.2" fill="#123E35" />
  </svg>
);

export const GeminiAttribution: React.FC<{ label: string; dark?: boolean }> = ({
  label,
  dark = false,
}) => (
  <span
    className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-tight ${
      dark ? 'text-[#F7F7F2]/80' : 'text-[#52645E]'
    }`}
  >
    <span
      className="inline-block w-2 h-2 rounded-full bg-[#4285F4]"
      aria-hidden="true"
    />
    <span>{label}</span>
  </span>
);
