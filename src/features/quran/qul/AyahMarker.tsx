import React from "react";

interface AyahMarkerProps {
  ayahNumber: number | string;
  className?: string;
}

export function AyahMarker({ ayahNumber, className = "" }: AyahMarkerProps) {
  return (
    <span
      className={`mx-1 inline-flex h-[1.45em] w-[1.45em] items-center justify-center align-middle select-none ${className}`}
      aria-label={`آية ${ayahNumber}`}
    >
      <svg
        viewBox="0 0 48 48"
        className="h-full w-full text-[#6B1D2F] dark:text-[#E5C158]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <polygon
          points="24,3 29,10 38,10 38,19 45,24 38,29 38,38 29,38 24,45 19,38 10,38 10,29 3,24 10,19 10,10 19,10"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="#C89D3C"
          strokeWidth="2"
        />
        <circle
          cx="24"
          cy="24"
          r="11"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <text
          x="24"
          y="28.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="14.5"
          fontWeight="700"
          style={{ fontFamily: 'var(--font-uthmanic, "UthmanicHafs", serif)' }}
        >
          {ayahNumber}
        </text>
      </svg>
    </span>
  );
}
