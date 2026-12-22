import type { CuriCharacter } from '../lib/sandbox';

interface CuriSpriteProps {
  curi: CuriCharacter;
  windTilt?: number;
  size?: number;
}

export function CuriSprite({ curi, windTilt = 0, size = 56 }: CuriSpriteProps) {
  const tilt = curi.role === 'tomando-sol' ? 0 : windTilt * 0.14;
  const flip = curi.facing;

  if (curi.role === 'pinguino') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 60 64"
        style={{
          transform: `rotate(${tilt}deg) scaleX(${flip})`,
          overflow: 'visible',
        }}
        aria-hidden="true"
      >
        <ellipse cx="30" cy="56" rx="14" ry="4" fill="rgba(0,0,0,0.22)" />
        {/* Body */}
        <ellipse cx="30" cy="37" rx="14" ry="18" fill="#1e293b" stroke="#0b0f17" strokeWidth="2.8" />
        <ellipse cx="30" cy="40" rx="9" ry="12" fill="#f8fafc" />
        {/* Flippers */}
        <path d="M16 32 Q8 40 13 48" fill="#1e293b" stroke="#0b0f17" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M44 32 Q52 40 47 48" fill="#1e293b" stroke="#0b0f17" strokeWidth="2.5" strokeLinecap="round" />
        {/* Eyes & beak */}
        <circle cx="25" cy="24" r="2.2" fill="#0b0f17" />
        <circle cx="35" cy="24" r="2.2" fill="#0b0f17" />
        <circle cx="25.6" cy="23.2" r="0.8" fill="#ffffff" />
        <circle cx="35.6" cy="23.2" r="0.8" fill="#ffffff" />
        <polygon points="30,27 25,31 35,31" fill="#f97316" stroke="#0b0f17" strokeWidth="2" strokeLinejoin="round" />
        {/* Feet */}
        <ellipse cx="24" cy="55" rx="5" ry="2.6" fill="#f97316" stroke="#0b0f17" strokeWidth="2" />
        <ellipse cx="36" cy="55" rx="5" ry="2.6" fill="#f97316" stroke="#0b0f17" strokeWidth="2" />
      </svg>
    );
  }

  if (curi.role === 'perro') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 56"
        style={{
          transform: `rotate(${tilt * 0.6}deg) scaleX(${flip})`,
          overflow: 'visible',
        }}
        aria-hidden="true"
      >
        <ellipse cx="30" cy="48" rx="18" ry="4" fill="rgba(0,0,0,0.2)" />
        {/* Tail */}
        <path d="M12 31 Q4 20 10 15" fill="none" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
        {/* Body */}
        <rect x="14" y="25" width="28" height="16" rx="8" fill="#d97706" stroke="#0b0f17" strokeWidth="2.6" />
        {/* Legs */}
        <line x1="19" y1="40" x2="18" y2="48" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="25" y1="40" x2="26" y2="48" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="34" y1="40" x2="34" y2="48" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="39" y1="40" x2="41" y2="48" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />
        {/* Head */}
        <circle cx="44" cy="22" r="10" fill="#d97706" stroke="#0b0f17" strokeWidth="2.6" />
        <ellipse cx="38" cy="20" rx="3.5" ry="6.5" fill="#92400e" stroke="#0b0f17" strokeWidth="2" />
        <circle cx="47" cy="19" r="1.9" fill="#0b0f17" />
        <circle cx="53" cy="22" r="2.2" fill="#0b0f17" />
        <path d="M47 26 Q50 29 53 26" fill="none" stroke="#fb7185" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 64 74"
      style={{
        transform: `rotate(${tilt}deg) scaleX(${flip})`,
        overflow: 'visible',
      }}
      aria-hidden="true"
    >
      <ellipse cx="32" cy="68" rx="14" ry="4" fill="rgba(0,0,0,0.22)" />

      {/* Kite floating above */}
      {curi.role === 'barrilete' && (
        <g>
          <path
            d={`M43 40 Q${50 + windTilt * 0.4} 16 ${58 + windTilt * 0.8} -12`}
            fill="none"
            stroke="#f8fafc"
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
          <polygon
            points={`${58 + windTilt * 0.8},-24 ${69 + windTilt * 0.8},-12 ${58 + windTilt * 0.8},0 ${47 + windTilt * 0.8},-12`}
            fill="#f43f5e"
            stroke="#0b0f17"
            strokeWidth="2"
          />
        </g>
      )}

      {/* Legs */}
      <line x1="26" y1="52" x2="23" y2="66" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="38" y1="52" x2="41" y2="66" stroke="#0b0f17" strokeWidth="3.2" strokeLinecap="round" />

      {/* Doodle Jacket Body */}
      <rect x="20" y="32" width="24" height="22" rx="9" fill={curi.color} stroke="#0b0f17" strokeWidth="2.8" />

      {/* Scarf blowing in the wind */}
      <path
        d={`M22 33 Q12 ${34 + windTilt * 0.08} ${6 - Math.abs(windTilt) * 0.25} 37`}
        fill="none"
        stroke={curi.hatColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={`M22 33 Q12 ${34 + windTilt * 0.08} ${6 - Math.abs(windTilt) * 0.25} 37`}
        fill="none"
        stroke="#0b0f17"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Arms + role props */}
      <line x1="21" y1="39" x2="12" y2={curi.role === 'arbolito' ? '33' : '45'} stroke="#0b0f17" strokeWidth="3" strokeLinecap="round" />
      <line x1="43" y1="39" x2="51" y2={curi.role === 'mateando' || curi.role === 'arbolito' ? '34' : '44'} stroke="#0b0f17" strokeWidth="3" strokeLinecap="round" />

      {/* Soccer ball for jugando */}
      {curi.role === 'jugando' && (
        <g transform="translate(49, 61)">
          <circle r="7" fill="#ffffff" stroke="#0b0f17" strokeWidth="2.2" />
          <circle r="2.2" fill="#0b0f17" />
        </g>
      )}

      {/* Mate gourd */}
      {curi.role === 'mateando' && (
        <g transform="translate(53, 33)">
          <circle r="5.5" fill="#7c3f1d" stroke="#0b0f17" strokeWidth="1.8" />
          <line x1="2" y1="-4" x2="6" y2="-11" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Camera / phone for arbolito */}
      {curi.role === 'arbolito' && (
        <g transform="translate(49, 28)">
          <rect x="-5" y="-4" width="11" height="8" rx="2" fill="#334155" stroke="#0b0f17" strokeWidth="1.8" />
          <circle cx="1" cy="0" r="2.2" fill="#38bdf8" />
        </g>
      )}

      {/* Curi Head (cute chubby doodle) */}
      <circle cx="32" cy="21" r="14" fill="#ffe6cf" stroke="#0b0f17" strokeWidth="2.8" />

      {/* Beanie hat */}
      <path d="M18 19 Q32 2 46 19 Z" fill={curi.hatColor} stroke="#0b0f17" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="32" cy="6" r="3.6" fill={curi.hatColor} stroke="#0b0f17" strokeWidth="2" />

      {/* Sunglasses if sunbathing, else cute curi eyes */}
      {curi.role === 'tomando-sol' ? (
        <g>
          <rect x="22" y="18" width="9" height="6" rx="2" fill="#0b0f17" />
          <rect x="33" y="18" width="9" height="6" rx="2" fill="#0b0f17" />
          <line x1="31" y1="20" x2="33" y2="20" stroke="#0b0f17" strokeWidth="2" />
        </g>
      ) : (
        <g>
          <circle cx="27" cy="21" r="2.2" fill="#0b0f17" />
          <circle cx="37" cy="21" r="2.2" fill="#0b0f17" />
        </g>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="22.5" cy="25" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />
      <ellipse cx="41.5" cy="25" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />

      {/* Smile */}
      <path d="M27 26.5 Q32 30.5 37 26.5" fill="none" stroke="#0b0f17" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
