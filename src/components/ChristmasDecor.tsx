import React, { useMemo } from 'react';

export const SnowfallOverlay: React.FC<{ enabled?: boolean }> = ({ enabled = true }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => {
        const symbols = ['❄', '❅', '❆', '•', '✦'];
        return {
          id: i,
          symbol: symbols[i % symbols.length],
          left: `${(i * 3.03 + ((i * 17) % 11)) % 100}%`,
          size: i % 4 === 0 ? 18 : i % 3 === 0 ? 14 : 10,
          opacity: 0.35 + ((i * 13) % 55) / 100,
          duration: 8 + ((i * 7) % 11),
          delay: -((i * 1.3) % 14),
        };
      }),
    []
  );

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-40" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: f.left,
            fontSize: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          {f.symbol}
        </span>
      ))}
    </div>
  );
};

export const ChristmasLightsBar: React.FC = () => {
  const bulbs = [
    { color: '#ef4444', glow: 'rgba(239,68,68,0.85)' },
    { color: '#facc15', glow: 'rgba(250,204,21,0.85)' },
    { color: '#22c55e', glow: 'rgba(34,197,94,0.85)' },
    { color: '#38bdf8', glow: 'rgba(56,189,248,0.85)' },
    { color: '#f97316', glow: 'rgba(249,115,22,0.85)' },
  ];

  return (
    <div
      className="w-full overflow-hidden pointer-events-none select-none h-5 flex items-start justify-around px-2 border-b border-red-900/40 bg-gradient-to-r from-red-950/60 via-slate-950/80 to-emerald-950/60"
      aria-hidden="true"
    >
      {Array.from({ length: 24 }).map((_, i) => {
        const b = bulbs[i % bulbs.length];
        return (
          <div key={i} className="flex flex-col items-center">
            <div className="w-0.5 h-1.5 bg-slate-600" />
            <div
              className="w-2.5 h-3 rounded-full twinkle-bulb"
              style={{
                backgroundColor: b.color,
                boxShadow: `0 0 10px 2px ${b.glow}`,
                animationDelay: `${(i % 5) * 0.35}s`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export const ChristmasTreeSvg: React.FC<{ className?: string }> = ({ className = 'w-24 h-28' }) => (
  <svg viewBox="0 0 120 150" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    {/* Star on top */}
    <path
      d="M60 6L64.2 17.5L76.5 18L66.8 25.4L70.2 37L60 30.2L49.8 37L53.2 25.4L43.5 18L55.8 17.5L60 6Z"
      fill="#FACC15"
      className="twinkle-bulb"
    />
    {/* Tree layers */}
    <path d="M60 28L34 62H86L60 28Z" fill="#15803D" />
    <path d="M60 48L26 90H94L60 48Z" fill="#166534" />
    <path d="M60 72L18 122H102L60 72Z" fill="#14532D" />
    {/* Snow accents on branches */}
    <path d="M46 46L60 28L74 46C68 43 52 43 46 46Z" fill="#E2E8F0" fillOpacity="0.3" />
    <path d="M36 78L60 48L84 78C74 73 46 73 36 78Z" fill="#E2E8F0" fillOpacity="0.2" />
    {/* Gold garland */}
    <path d="M42 56Q60 64 78 56" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
    <path d="M33 84Q60 95 87 84" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
    <path d="M26 112Q60 124 94 112" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
    {/* Ornaments */}
    <circle cx="52" cy="52" r="3.8" fill="#EF4444" className="twinkle-bulb" />
    <circle cx="69" cy="55" r="3.5" fill="#FACC15" className="twinkle-bulb" />
    <circle cx="44" cy="80" r="4" fill="#38BDF8" className="twinkle-bulb" />
    <circle cx="62" cy="76" r="4.2" fill="#EF4444" className="twinkle-bulb" />
    <circle cx="77" cy="83" r="3.8" fill="#FACC15" className="twinkle-bulb" />
    <circle cx="38" cy="108" r="4.2" fill="#FACC15" className="twinkle-bulb" />
    <circle cx="58" cy="104" r="4.2" fill="#EF4444" className="twinkle-bulb" />
    <circle cx="78" cy="109" r="4" fill="#38BDF8" className="twinkle-bulb" />
    {/* Trunk */}
    <rect x="52" y="122" width="16" height="18" rx="3" fill="#78350F" />
    {/* Gift boxes */}
    <rect x="24" y="126" width="20" height="16" rx="2.5" fill="#DC2626" />
    <rect x="32.5" y="126" width="3" height="16" fill="#FACC15" />
    <rect x="24" y="132.5" width="20" height="3" fill="#FACC15" />

    <rect x="76" y="128" width="18" height="14" rx="2.5" fill="#0284C7" />
    <rect x="83.5" y="128" width="3" height="14" fill="#FDE047" />
    <rect x="76" y="133.5" width="18" height="3" fill="#FDE047" />
  </svg>
);
