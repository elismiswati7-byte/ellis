import React from 'react';

export const FishermanBoatSvg: React.FC<{ className?: string; showBoy?: boolean }> = ({
  className = 'w-48 h-48',
  showBoy = true,
}) => (
  <svg viewBox="0 0 260 220" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Kapal Nelayan">
    <defs>
      <linearGradient id="hullBlue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="55%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#0369A1" />
      </linearGradient>
      <linearGradient id="hullRed" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#F87171" />
        <stop offset="100%" stopColor="#DC2626" />
      </linearGradient>
      <linearGradient id="cabinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
      <linearGradient id="strawHat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#EAB308" />
      </linearGradient>
    </defs>

    {/* Water splash behind hull */}
    <path d="M22 174 C38 158, 60 162, 74 172 C95 160, 125 162, 145 174 C168 158, 198 160, 224 176 C210 192, 175 198, 128 198 C75 198, 35 190, 22 174Z" fill="#E0F2FE" opacity="0.92" />
    <circle cx="34" cy="166" r="7" fill="#FFFFFF" opacity="0.85" />
    <circle cx="215" cy="168" r="6" fill="#FFFFFF" opacity="0.85" />
    <circle cx="48" cy="155" r="4" fill="#BAE6FD" />

    {/* Cabin */}
    <rect x="64" y="96" width="76" height="44" rx="10" fill="url(#cabinGrad)" stroke="#1E3A8A" strokeWidth="4" />
    <rect x="58" y="88" width="88" height="14" rx="7" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3.5" />
    <rect x="76" y="106" width="22" height="18" rx="4" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="3" />
    <rect x="106" y="106" width="22" height="18" rx="4" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="3" />
    {/* Mast & Small Flag */}
    <rect x="98" y="42" width="6" height="48" rx="3" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
    <path d="M104 44 L142 54 L104 66 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />

    {/* Fisherman Boy */}
    {showBoy && (
      <g transform="translate(118, 22)">
        {/* Waving Arm */}
        <path d="M52 54 C68 42, 76 30, 72 20" stroke="#FDBA74" strokeWidth="11" strokeLinecap="round" />
        <circle cx="72" cy="19" r="7" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
        {/* Torso & Overalls */}
        <rect x="20" y="48" width="38" height="36" rx="10" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
        <rect x="22" y="56" width="34" height="28" rx="7" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
        <circle cx="29" cy="62" r="2.5" fill="#FDE047" />
        <circle cx="49" cy="62" r="2.5" fill="#FDE047" />
        {/* Head */}
        <circle cx="39" cy="34" r="18" fill="#FDBA74" stroke="#9A3412" strokeWidth="3" />
        {/* Eyes & Cheerful Smile */}
        <circle cx="33" cy="33" r="2.6" fill="#1E293B" />
        <circle cx="45" cy="33" r="2.6" fill="#1E293B" />
        <path d="M33 41 Q39 47 45 41" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Rosy cheeks */}
        <circle cx="28" cy="38" r="3" fill="#FB7185" opacity="0.55" />
        <circle cx="50" cy="38" r="3" fill="#FB7185" opacity="0.55" />
        {/* Straw Hat */}
        <ellipse cx="39" cy="20" rx="28" ry="7" fill="url(#strawHat)" stroke="#854D0E" strokeWidth="3" />
        <path d="M22 19 C22 5, 56 5, 56 19 Z" fill="url(#strawHat)" stroke="#854D0E" strokeWidth="3" />
        <path d="M23 16 Q39 20 55 16" stroke="#DC2626" strokeWidth="4" fill="none" />
      </g>
    )}

    {/* Boat Hull */}
    <path d="M34 134 L224 134 C232 134, 236 144, 224 156 L196 178 C170 185, 92 186, 56 176 L34 148 C28 140, 30 134, 34 134Z" fill="url(#hullBlue)" stroke="#0F172A" strokeWidth="4" />
    {/* Red-White Trim Stripe */}
    <path d="M36 138 L224 138 L216 148 L42 148 Z" fill="url(#hullRed)" stroke="#7F1D1D" strokeWidth="2.5" />
    <path d="M44 150 L212 150 L206 157 L48 157 Z" fill="#FFFFFF" opacity="0.92" />
    {/* Anchor / Porthole */}
    <circle cx="170" cy="166" r="6" fill="#FDE047" stroke="#78350F" strokeWidth="2.5" />
  </svg>
);

export const PirateShipSvg: React.FC<{ className?: string }> = ({ className = 'w-48 h-48' }) => (
  <svg viewBox="0 0 260 230" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Kapal Bajak Laut">
    <defs>
      <linearGradient id="pirateWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9A5B25" />
        <stop offset="60%" stopColor="#78350F" />
        <stop offset="100%" stopColor="#451A03" />
      </linearGradient>
      <linearGradient id="sailDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
    </defs>

    {/* Foam */}
    <path d="M32 186 C65 172, 110 175, 136 184 C166 172, 206 176, 228 188 C206 202, 165 206, 128 206 C80 206, 46 198, 32 186Z" fill="#E0F2FE" opacity="0.88" />

    {/* Mast */}
    <rect x="125" y="24" width="10" height="122" rx="4" fill="#451A03" stroke="#1C0A00" strokeWidth="3" />
    {/* Top Skull Flag */}
    <path d="M135 24 L172 34 L135 46 Z" fill="#0F172A" stroke="#020617" strokeWidth="2.5" />
    <circle cx="147" cy="35" r="4" fill="#F8FAFC" />

    {/* Main Pirate Sail */}
    <path d="M72 48 Q130 38 188 48 Q202 88 186 126 Q130 116 74 126 Q58 88 72 48 Z" fill="url(#sailDark)" stroke="#020617" strokeWidth="4" />
    {/* Skull & Crossbones Emblem */}
    <g transform="translate(130, 86)">
      <path d="M-18 -14 L18 14 M18 -14 L-18 14" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
      <circle cx="0" cy="-3" r="13" fill="#F8FAFC" />
      <rect x="-7" y="6" width="14" height="7" rx="2" fill="#F8FAFC" />
      <circle cx="-5" cy="-4" r="3" fill="#0F172A" />
      <circle cx="5" cy="-4" r="3" fill="#0F172A" />
      <path d="M-3 9 L-3 12 M0 9 L0 12 M3 9 L3 12" stroke="#0F172A" strokeWidth="2" />
    </g>

    {/* Cartoon Pirate Captain */}
    <g transform="translate(148, 108)">
      <rect x="8" y="24" width="24" height="22" rx="6" fill="#B91C1C" stroke="#450A0A" strokeWidth="2.5" />
      <circle cx="20" cy="18" r="12" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" />
      {/* Beard */}
      <path d="M10 21 Q20 33 30 21 Z" fill="#1E293B" />
      {/* Eyepatch & Eye */}
      <circle cx="16" cy="17" r="2.2" fill="#0F172A" />
      <circle cx="24" cy="17" r="3.2" fill="#0F172A" />
      <line x1="12" y1="13" x2="29" y2="18" stroke="#0F172A" strokeWidth="2" />
      {/* Tricorn Hat */}
      <path d="M4 12 Q20 -2 36 12 L32 16 L8 16 Z" fill="#1E293B" stroke="#020617" strokeWidth="2.5" />
    </g>

    {/* Pirate Ship Hull */}
    <path d="M36 142 L226 140 C234 152, 224 176, 198 188 C164 196, 88 196, 54 184 C38 172, 30 156, 36 142 Z" fill="url(#pirateWood)" stroke="#2E1002" strokeWidth="4" />
    <path d="M38 148 L226 146" stroke="#F59E0B" strokeWidth="4" />
    {/* Cannon Ports */}
    <circle cx="78" cy="166" r="7" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
    <circle cx="116" cy="168" r="7" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
    <circle cx="154" cy="167" r="7" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
  </svg>
);

export const NusantaraMapScrollSvg: React.FC<{ className?: string }> = ({ className = 'w-56 h-32' }) => (
  <svg viewBox="0 0 320 175" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Peta Migrasi Nusantara">
    {/* Scroll rolls */}
    <rect x="18" y="16" width="284" height="142" rx="10" fill="#FEF3C7" stroke="#92400E" strokeWidth="5" />
    <rect x="8" y="10" width="20" height="154" rx="10" fill="#D97706" stroke="#78350F" strokeWidth="4" />
    <rect x="292" y="10" width="20" height="154" rx="10" fill="#D97706" stroke="#78350F" strokeWidth="4" />
    {/* Stylized Indonesian Archipelago */}
    <path d="M54 58 L78 86 L98 96 L88 106 L58 76 Z" fill="#78350F" opacity="0.85" />
    <path d="M102 108 L156 114 L154 124 L98 118 Z" fill="#78350F" opacity="0.85" />
    <path d="M120 62 L156 58 L160 88 L124 94 Z" fill="#78350F" opacity="0.85" />
    <path d="M174 64 L196 58 L194 94 L176 92 Z" fill="#78350F" opacity="0.85" />
    <path d="M214 78 L234 74 L230 98 L216 94 Z" fill="#78350F" opacity="0.85" />
    <path d="M244 82 L280 94 L276 116 L242 102 Z" fill="#78350F" opacity="0.85" />
    {/* Migration Route Dashed Lines */}
    <path d="M56 36 Q84 54 118 106" stroke="#DC2626" strokeWidth="3" strokeDasharray="5 4" fill="none" />
    <path d="M156 32 Q194 48 188 74 T252 94" stroke="#0284C7" strokeWidth="3" strokeDasharray="5 4" fill="none" />
    <circle cx="56" cy="36" r="4.5" fill="#DC2626" />
    <circle cx="156" cy="32" r="4.5" fill="#0284C7" />
    <text x="160" y="145" textAnchor="middle" fill="#78350F" fontSize="12" fontWeight="700" fontFamily="Fredoka, sans-serif">
      PETA JALUR NENEK MOYANG NUSANTARA
    </text>
  </svg>
);

export const CoralQuestionSvg: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 110" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Bongkahan Karang Pertanyaan">
    <ellipse cx="60" cy="88" rx="48" ry="14" fill="#FACC15" opacity="0.45" />
    <path d="M22 86 C20 62, 34 40, 56 32 C76 26, 94 46, 100 76 C94 90, 32 94, 22 86 Z" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
    <path d="M34 80 C36 62, 48 48, 62 44 C76 42, 86 58, 90 78 Z" fill="#94A3B8" opacity="0.55" />
    <circle cx="62" cy="56" r="18" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
    <text x="62" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800" fontFamily="Fredoka, sans-serif">
      ?
    </text>
  </svg>
);

export const ShieldBadgeSvg: React.FC<{
  variant: 'green' | 'gold' | 'red';
  stars: 1 | 3;
  className?: string;
}> = ({ variant, stars, className = 'w-28 h-32' }) => {
  const palette = {
    green: { top: '#4ADE80', bottom: '#15803D', rim: '#FDE047', stroke: '#14532D' },
    gold: { top: '#FBBF24', bottom: '#D97706', rim: '#FEF3C7', stroke: '#78350F' },
    red: { top: '#F87171', bottom: '#B91C1C', rim: '#FDE047', stroke: '#7F1D1D' },
  }[variant];

  return (
    <svg viewBox="0 0 140 160" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`shield-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.top} />
          <stop offset="100%" stopColor={palette.bottom} />
        </linearGradient>
      </defs>
      <path
        d="M70 10 L126 30 V78 C126 116 98 142 70 152 C42 142 14 116 14 78 V30 L70 10 Z"
        fill={palette.rim}
        stroke={palette.stroke}
        strokeWidth="5"
      />
      <path
        d="M70 20 L116 36 V77 C116 109 93 131 70 140 C47 131 24 109 24 77 V36 L70 20 Z"
        fill={`url(#shield-${variant})`}
        stroke={palette.stroke}
        strokeWidth="3"
      />
      {stars === 1 ? (
        <path
          d="M70 36 L76 49 L90 51 L80 61 L82 75 L70 68 L58 75 L60 61 L50 51 L64 49 Z"
          fill="#FDE047"
          stroke="#78350F"
          strokeWidth="2.5"
        />
      ) : (
        <g>
          <path d="M44 46 L48 54 L57 55 L50 61 L52 70 L44 65 L36 70 L38 61 L31 55 L40 54 Z" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          <path d="M70 36 L75 47 L87 49 L78 57 L80 69 L70 63 L60 69 L62 57 L53 49 L65 47 Z" fill="#FDE047" stroke="#78350F" strokeWidth="2.2" />
          <path d="M96 46 L100 54 L109 55 L102 61 L104 70 L96 65 L88 70 L90 61 L83 55 L92 54 Z" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

export const OceanBackdropSvg: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
    {/* Sky gradient */}
    <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-400 to-cyan-600" />
    {/* Soft clouds */}
    <div className="absolute top-6 left-[12%] h-12 w-36 rounded-full bg-white/80 blur-[1px]" />
    <div className="absolute top-3 left-[16%] h-14 w-24 rounded-full bg-white/90" />
    <div className="absolute top-10 right-[14%] h-12 w-40 rounded-full bg-white/80" />
    <div className="absolute top-6 right-[18%] h-16 w-24 rounded-full bg-white/90" />

    {/* Distant Horizon Ocean */}
    <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-b from-cyan-500 via-sky-600 to-blue-800" />

    {/* Tropical Left & Right Islands with Palms */}
    <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[62%] w-full">
      {/* Left Island */}
      <path d="M0 245 Q90 205 210 242 Q265 260 295 280 L0 280 Z" fill="#FDE68A" />
      <path d="M0 220 Q70 185 160 220 L0 245 Z" fill="#22C55E" />
      {/* Left Palm Trunk */}
      <path d="M55 225 Q72 150 100 100" stroke="#78350F" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M100 100 Q55 82 35 112 M100 100 Q80 56 122 54 M100 100 Q144 80 156 112 M100 100 Q130 124 114 146" stroke="#16A34A" strokeWidth="14" strokeLinecap="round" fill="none" />

      {/* Right Island */}
      <path d="M1150 280 Q1210 225 1330 218 Q1395 212 1440 232 L1440 280 Z" fill="#FDE68A" />
      <path d="M1240 235 Q1340 185 1440 215 L1440 245 Z" fill="#22C55E" />
      <path d="M1370 225 Q1352 150 1324 102" stroke="#78350F" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M1324 102 Q1280 82 1265 112 M1324 102 Q1315 54 1358 62 M1324 102 Q1368 80 1384 114" stroke="#16A34A" strokeWidth="14" strokeLinecap="round" fill="none" />

      {/* Animated Layered Ocean Waves */}
      <path d="M0 278 Q120 258 240 278 T480 278 T720 278 T960 278 T1200 278 T1440 278 V420 H0 Z" fill="#0284C7" opacity="0.88" />
      <path d="M0 322 Q150 300 300 322 T600 322 T900 322 T1200 322 T1440 322 V420 H0 Z" fill="#0369A1" opacity="0.92" />
      <path d="M0 368 Q180 344 360 368 T720 368 T1080 368 T1440 368 V420 H0 Z" fill="#075985" />
    </svg>

    {/* Seagulls */}
    <svg viewBox="0 0 120 40" className="absolute top-14 left-[28%] w-20 opacity-85 animate-float-slow">
      <path d="M10 22 Q24 8 36 20 Q48 8 62 22" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M68 15 Q78 6 88 14 Q98 6 108 15" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
    </svg>
  </div>
);
