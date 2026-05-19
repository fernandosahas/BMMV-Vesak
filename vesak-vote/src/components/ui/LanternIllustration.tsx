interface LanternIllustrationProps {
  number: number;
  glowing?: boolean;
  className?: string;
}

const LANTERN_COLORS = [
  ['#f4c542', '#d4941a'], ['#ff6b9d', '#c9184a'], ['#4fc3f7', '#0277bd'],
  ['#a5d6a7', '#2e7d32'], ['#ffb74d', '#e65100'], ['#ce93d8', '#6a1b9a'],
  ['#f48fb1', '#880e4f'], ['#80cbc4', '#00695c'], ['#fff176', '#f9a825'],
  ['#b39ddb', '#4527a0'], ['#ef9a9a', '#b71c1c'], ['#80deea', '#006064'],
];

export function LanternIllustration({ number, glowing = false, className = '' }: LanternIllustrationProps) {
  const [primary, secondary] = LANTERN_COLORS[(number - 1) % LANTERN_COLORS.length];
  const id = `lantern-grad-${number}`;

  return (
    <svg
      viewBox="0 0 120 180"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      aria-label={`Lantern ${number}`}
    >
      <defs>
        <radialGradient id={id} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.9" />
          <stop offset="100%" stopColor={secondary} stopOpacity="0.7" />
        </radialGradient>
        {glowing && (
          <filter id={`glow-${number}`}>
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* String */}
      <line x1="60" y1="0" x2="60" y2="20" stroke="#f4c542" strokeWidth="1.5" opacity="0.6" />

      {/* Top cap */}
      <ellipse cx="60" cy="22" rx="18" ry="5" fill={secondary} opacity="0.9" />

      {/* Main body */}
      <path
        d="M42,25 Q28,55 28,90 Q28,130 42,145 L78,145 Q92,130 92,90 Q92,55 78,25 Z"
        fill={`url(#${id})`}
        filter={glowing ? `url(#glow-${number})` : undefined}
        opacity="0.95"
      />

      {/* Inner glow */}
      <ellipse cx="60" cy="85" rx="20" ry="35" fill="rgba(255,255,220,0.15)" />

      {/* Decorative rings */}
      <ellipse cx="60" cy="55"  rx="32" ry="6" fill="none" stroke={secondary} strokeWidth="1" opacity="0.5" />
      <ellipse cx="60" cy="90"  rx="32" ry="6" fill="none" stroke={secondary} strokeWidth="1" opacity="0.5" />
      <ellipse cx="60" cy="125" rx="30" ry="5" fill="none" stroke={secondary} strokeWidth="1" opacity="0.5" />

      {/* Lantern number */}
      <text x="60" y="95" textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize="22" fontFamily="serif" fontWeight="bold">
        {number}
      </text>

      {/* Bottom cap */}
      <ellipse cx="60" cy="145" rx="18" ry="5" fill={secondary} opacity="0.9" />

      {/* Tassel */}
      <line x1="55" y1="150" x2="52" y2="170" stroke={primary} strokeWidth="1.5" opacity="0.7" />
      <line x1="60" y1="150" x2="60" y2="172" stroke={primary} strokeWidth="1.5" opacity="0.7" />
      <line x1="65" y1="150" x2="68" y2="170" stroke={primary} strokeWidth="1.5" opacity="0.7" />
      <circle cx="52" cy="171" r="2" fill={primary} opacity="0.7" />
      <circle cx="60" cy="173" r="2" fill={primary} opacity="0.7" />
      <circle cx="68" cy="171" r="2" fill={primary} opacity="0.7" />
    </svg>
  );
}
