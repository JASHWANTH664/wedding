export function GoldRule({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gold-500/60" />
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-gold-600 shrink-0">
        <path
          d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gold-500/60" />
    </div>
  );
}

export function LotusDivider({ light = false, className = '' }: { light?: boolean; className?: string }) {
  const lineClass = light ? 'bg-gold-300/40' : 'bg-gold-500/45';
  const colorClass = light ? 'text-gold-300' : 'text-gold-600';

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className={`h-px w-16 sm:w-24 ${lineClass}`} />
      <svg width="42" height="22" viewBox="0 0 42 22" fill="none" className={colorClass}>
        <path
          d="M21 2C24 7 25.2 12 21 19C16.8 12 18 7 21 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M21 19C15 16 11 12 9 7C14 8 18 12 21 19Z"
          stroke="currentColor"
          strokeWidth="1.1"
          fill="none"
        />
        <path
          d="M21 19C27 16 31 12 33 7C28 8 24 12 21 19Z"
          stroke="currentColor"
          strokeWidth="1.1"
          fill="none"
        />
        <path d="M5 18C10 17.5 14 18.2 21 19.5C28 18.2 32 17.5 37 18" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span className={`h-px w-16 sm:w-24 ${lineClass}`} />
    </div>
  );
}

/**
 * Illustrated temple arch monogram plate used for The Couple section.
 * Depicts South Indian mandapam arch geometry, sacred kuthu vilakku lamps,
 * and the S & K initials framed in antique gold and deep wine.
 */
export function CoupleCrestIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none bg-cream-50 p-3 sm:p-4 border border-gold-300 shadow-[0_24px_60px_-24px_rgba(75,23,28,0.28)]">
      <div className="relative aspect-[3/4] w-full bg-gradient-to-b from-wine-800 via-wine-900 to-wine-950 p-4 sm:p-6 overflow-hidden">
        <svg
          viewBox="0 0 360 480"
          className="w-full h-full"
          role="img"
          aria-label="Illustrated South Indian temple arch monogram for D.K. Sri Balaguru and K. Kamatchi"
        >
          <defs>
            <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0DBA8" />
              <stop offset="50%" stopColor="#C9A255" />
              <stop offset="100%" stopColor="#9A712C" />
            </linearGradient>
            <radialGradient id="templeGlow" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#9C3F38" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#4B171C" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#2B0F13" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#E6B254" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#E6B254" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="360" height="480" fill="url(#templeGlow)" />

          {/* Outer double frame */}
          <rect x="8" y="8" width="344" height="464" fill="none" stroke="url(#goldStroke)" strokeWidth="1.5" />
          <rect x="16" y="16" width="328" height="448" fill="none" stroke="url(#goldStroke)" strokeWidth="0.7" opacity="0.7" />

          {/* Corner floral notches */}
          {[
            [16, 16, 1, 1],
            [344, 16, -1, 1],
            [16, 464, 1, -1],
            [344, 464, -1, -1],
          ].map(([x, y, sx, sy], idx) => (
            <g key={idx} transform={`translate(${x}, ${y}) scale(${sx}, ${sy})`} stroke="url(#goldStroke)" fill="none">
              <path d="M0 24 Q14 24 24 0" strokeWidth="1" />
              <circle cx="8" cy="8" r="2.2" fill="#D9BE86" stroke="none" />
            </g>
          ))}

          {/* Sacred temple mandapam arch */}
          <path
            d="M44 432 V178 C44 106 100 58 180 34 C260 58 316 106 316 178 V432"
            fill="none"
            stroke="url(#goldStroke)"
            strokeWidth="1.6"
          />
          <path
            d="M54 424 V182 C54 118 106 72 180 50 C254 72 306 118 306 182 V424"
            fill="none"
            stroke="url(#goldStroke)"
            strokeWidth="0.8"
            opacity="0.75"
          />

          {/* Kalasam spire finial at apex */}
          <g transform="translate(180, 62)" fill="none" stroke="url(#goldStroke)" strokeWidth="1.2">
            <path d="M0 -18 C-4 -10 -7 -4 -7 2 C-7 8 -3.5 11 0 11 C3.5 11 7 8 7 2 C7 -4 4 -10 0 -18 Z" fill="#C9A255" fillOpacity="0.22" />
            <line x1="-14" y1="15" x2="14" y2="15" />
            <circle cx="0" cy="-21" r="2" fill="#F0DBA8" stroke="none" />
          </g>

          {/* Hanging jasmine / garland arcs */}
          <path d="M62 152 Q120 202 180 156 Q240 202 298 152" fill="none" stroke="#E9D7B1" strokeWidth="1.2" opacity="0.6" strokeDasharray="2 5" />
          <path d="M72 138 Q125 178 180 142 Q235 178 288 138" fill="none" stroke="url(#goldStroke)" strokeWidth="0.9" opacity="0.75" />

          {/* Subtle mandala halo */}
          <circle cx="180" cy="242" r="88" fill="none" stroke="url(#goldStroke)" strokeWidth="0.8" opacity="0.4" />
          <circle cx="180" cy="242" r="76" fill="none" stroke="url(#goldStroke)" strokeWidth="0.8" strokeDasharray="3 6" opacity="0.6" />
          <circle cx="180" cy="242" r="64" fill="#3D1317" stroke="url(#goldStroke)" strokeWidth="1.2" />

          {/* Petal scallops around central medallion */}
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * 360) / 16;
            return (
              <path
                key={i}
                d="M180 156 C185 164 185 170 180 176 C175 170 175 164 180 156 Z"
                transform={`rotate(${angle} 180 242)`}
                fill="#C9A255"
                fillOpacity="0.24"
                stroke="url(#goldStroke)"
                strokeWidth="0.6"
              />
            );
          })}

          {/* Monogram S & K */}
          <text
            x="180"
            y="246"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#F3DFB4"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '50px', fontWeight: 600, letterSpacing: '0.06em' }}
          >
            S &amp; K
          </text>
          <text
            x="180"
            y="278"
            textAnchor="middle"
            fill="#D9BE86"
            style={{ fontFamily: "'Noto Serif Tamil', serif", fontSize: '13px', letterSpacing: '0.04em' }}
          >
            திருமண வைபவம்
          </text>

          {/* Left & right traditional kuthu vilakku oil lamps */}
          {[96, 264].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 382)`} stroke="url(#goldStroke)" fill="none">
              <circle cx="0" cy="-64" r="14" fill="url(#flameGlow)" stroke="none" />
              <path d="M0 -72 C-4 -64 -4 -58 0 -55 C4 -58 4 -64 0 -72 Z" fill="#FBE5A2" stroke="none" />
              <path d="M-14 -50 H14 L9 -42 H-9 Z" fill="#C9A255" fillOpacity="0.28" strokeWidth="1" />
              <line x1="0" y1="-42" x2="0" y2="10" strokeWidth="2.2" />
              <circle cx="0" cy="-22" r="3.5" fill="#C9A255" fillOpacity="0.4" strokeWidth="0.8" />
              <path d="M-16 14 Q0 6 16 14 L18 18 H-18 Z" fill="#C9A255" fillOpacity="0.25" strokeWidth="1" />
            </g>
          ))}

          {/* Wedding date engraved at base */}
          <line x1="126" y1="364" x2="234" y2="364" stroke="url(#goldStroke)" strokeWidth="0.8" opacity="0.65" />
          <text
            x="180"
            y="386"
            textAnchor="middle"
            fill="#F3DFB4"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '18px', letterSpacing: '0.16em' }}
          >
            11 · 02 · 2027
          </text>
          <text
            x="180"
            y="406"
            textAnchor="middle"
            fill="#D9BE86"
            style={{ fontFamily: "'Manrope', sans-serif", fontSize: '9.5px', letterSpacing: '0.2em' }}
          >
            TIRUVANNAMALAI
          </text>
          <text
            x="180"
            y="112"
            textAnchor="middle"
            fill="#E9D7B1"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '18px' }}
          >
            ॐ
          </text>
        </svg>
      </div>
      <div className="pt-3 text-center">
        <p className="font-display italic text-sm text-ink-500">
          Ceremonial crest · Arulmigu Sri Vadaveedhi Subramaniya Swamy Temple
        </p>
      </div>
    </div>
  );
}
