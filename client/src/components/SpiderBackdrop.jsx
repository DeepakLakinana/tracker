import React from 'react';

/**
 * Dual-theme Spider-Verse Backdrop:
 * - Dark mode: glowing HD Spider + crimson radial web burst + neon glitch bars on true obsidian black.
 * - Light mode: crisp classic comic cover (warm paper, ink-black & crimson webs, subtle halftone corners).
 */
export function SpiderBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Atmospheric glows */}
      <div className="spider-glow-red absolute -left-44 -top-44 h-[600px] w-[600px] rounded-full" />
      <div className="spider-glow-right absolute right-0 top-1/2 h-[640px] w-[520px] -translate-y-1/2 rounded-full lg:right-4" />

      {/* Vignetted Ben-Day comic halftone dots */}
      <div className="spider-mesh-vignette absolute inset-0" />

      {/* Top-Left Comic Web */}
      <svg
        viewBox="0 0 440 440"
        fill="none"
        className="spider-web-primary absolute -left-6 -top-6 h-[320px] w-[320px] sm:h-[420px] sm:w-[420px]"
      >
        <g stroke="currentColor" strokeLinecap="round">
          <path d="M0 0L440 0M0 0L425 110M0 0L388 214M0 0L316 316M0 0L214 388M0 0L110 425M0 0L0 440" strokeWidth="1.6" />
          <path d="M76 0Q56 20 74 22Q60 38 64 42Q48 56 50 58Q36 70 36 74Q18 74 0 76" strokeWidth="1.25" />
          <path d="M148 0Q114 32 144 36Q118 68 128 76Q100 102 104 104Q72 124 76 128Q40 138 36 144Q20 142 0 148" strokeWidth="1.3" />
          <path d="M226 0Q176 52 220 56Q180 104 194 114Q154 154 160 158Q112 188 114 194Q62 210 56 220Q26 220 0 226" strokeWidth="1.35" />
          <path d="M312 0Q248 74 302 80Q248 144 268 160Q212 214 220 220Q154 262 160 268Q88 290 80 302Q38 304 0 312" strokeWidth="1.4" />
          <path d="M404 0Q324 96 392 102Q324 186 348 206Q274 274 282 282Q200 336 206 348Q114 378 102 392Q50 394 0 404" strokeWidth="1.45" />
        </g>
      </svg>

      {/* Right-Flank Hero Composition */}
      <div className="absolute right-0 top-1/2 hidden h-[640px] w-[420px] -translate-y-1/2 sm:block lg:right-4 lg:h-[680px] lg:w-[460px]">
        <svg viewBox="0 0 460 680" fill="none" className="absolute inset-0 h-full w-full">
          {/* Silk drop thread */}
          <line x1="238" y1="0" x2="238" y2="210" style={{ stroke: 'var(--web-thread)' }} strokeWidth="1.4" strokeDasharray="5 5" />
          {/* Radial web burst */}
          <g style={{ stroke: 'var(--web-burst)' }} strokeWidth="1.2">
            <line x1="238" y1="340" x2="460" y2="230" />
            <line x1="238" y1="340" x2="460" y2="340" />
            <line x1="238" y1="340" x2="460" y2="460" />
            <line x1="238" y1="340" x2="360" y2="590" />
            <line x1="238" y1="340" x2="115" y2="570" />
            <line x1="238" y1="340" x2="45" y2="420" />
            <line x1="238" y1="340" x2="60" y2="230" />
            <circle cx="238" cy="340" r="118" strokeOpacity="0.45" strokeDasharray="6 8" />
            <circle cx="238" cy="340" r="175" strokeOpacity="0.26" />
          </g>
          {/* Theme-aware accent bars */}
          <rect x="64" y="218" width="54" height="3" style={{ fill: 'var(--glitch-1)' }} />
          <rect x="44" y="226" width="32" height="2" style={{ fill: 'var(--glitch-2)' }} />
          <rect x="348" y="182" width="66" height="3" style={{ fill: 'var(--glitch-2)' }} />
          <rect x="372" y="190" width="28" height="2" style={{ fill: 'var(--glitch-3)' }} />
          <rect x="330" y="476" width="76" height="3" fill="#E62429" fillOpacity="0.65" />
          <rect x="358" y="485" width="44" height="2" style={{ fill: 'var(--glitch-1)' }} />
          <rect x="82" y="460" width="42" height="2.5" style={{ fill: 'var(--glitch-3)' }} />
          <rect x="96" y="468" width="18" height="2" style={{ fill: 'var(--glitch-4)' }} />
          <rect x="94" y="268" width="6" height="6" style={{ fill: 'var(--glitch-2)' }} />
          <rect x="382" y="294" width="5" height="5" style={{ fill: 'var(--glitch-1)' }} />
          <rect x="366" y="416" width="6" height="6" style={{ fill: 'var(--glitch-3)' }} />
          <rect x="116" y="396" width="5" height="5" fill="#E62429" fillOpacity="0.55" />
          <rect x="314" y="150" width="4" height="4" style={{ fill: 'var(--glitch-4)' }} />
        </svg>

        {/* HD Spider shown cleanly in dark mode only (no inverted JPEG box in light mode) */}
        <img
          src="/spider-hd.jpg"
          alt=""
          className="spider-hd-floating absolute left-1/2 top-1/2 h-[610px] w-auto -translate-x-1/2 -translate-y-1/2 object-contain lg:h-[660px]"
        />
      </div>

      {/* Top accent bar */}
      <div
        className="h-1 w-full"
        style={{
          background: 'linear-gradient(90deg, #E62429 0%, #FF2A85 50%, var(--top-bar-end) 100%)',
        }}
      />
    </div>
  );
}
