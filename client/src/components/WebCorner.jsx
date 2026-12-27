import React from 'react';

/**
 * Subtle geometric Spider-Web corner motif for hero banners (purely decorative).
 */
export function WebCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path d="M220 0L0 220M220 0L65 220M220 0L145 220M220 0L0 140M220 0L0 65" stroke="currentColor" strokeWidth="1.5" />
      <path d="M220 45Q185 45 175 18" stroke="currentColor" strokeWidth="1.3" />
      <path d="M220 90Q160 88 130 35Q122 18 125 0" stroke="currentColor" strokeWidth="1.3" />
      <path d="M220 138Q135 130 92 65Q75 34 78 0" stroke="currentColor" strokeWidth="1.3" />
      <path d="M220 185Q105 175 52 95Q30 50 32 0" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
