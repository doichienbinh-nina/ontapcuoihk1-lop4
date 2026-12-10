import type { SubjectId } from '../types';

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'celebrate' | 'encourage';

/**
 * High-detail 3D Cel-Shaded Vector SVG of the Fantasy Sci-Fi Sky Lab Floating Observatory Island.
 */
export function SkyLabIslandHero({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 540 380"
      className={`w-full h-auto select-none ${className}`}
      role="img"
      aria-label="Phòng thí nghiệm Sky Lab bay giữa bầu trời xanh"
    >
      <defs>
        {/* Island rock 3D gradients */}
        <linearGradient id="rockLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6A97A" />
          <stop offset="52%" stopColor="#A6744C" />
          <stop offset="100%" stopColor="#6D472F" />
        </linearGradient>
        <linearGradient id="rockShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#855839" />
          <stop offset="100%" stopColor="#4A2E1E" />
        </linearGradient>
        {/* Lush cel-shaded grass turf */}
        <linearGradient id="grassTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="48%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        {/* Anti-gravity crystal core */}
        <linearGradient id="crystalCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0F7FF" />
          <stop offset="35%" stopColor="#38BDF8" />
          <stop offset="78%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>
        <radialGradient id="crystalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        {/* Lab observatory dome */}
        <radialGradient id="domeGlass" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#BAE6FD" />
          <stop offset="72%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0369A1" />
        </radialGradient>
        {/* Lab white ceramic body */}
        <linearGradient id="labBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#EBF4FF" />
          <stop offset="100%" stopColor="#BDD6F2" />
        </linearGradient>
        {/* Warm golden brass */}
        <linearGradient id="brassGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        {/* Coral flag / roof accent */}
        <linearGradient id="coralAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="50%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
        {/* Soft drop shadow */}
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0C4A6E" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Ambient orbit ring behind island */}
      <ellipse
        cx="272"
        cy="182"
        rx="224"
        ry="76"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="2.5"
        strokeDasharray="10 8"
        opacity="0.6"
        transform="rotate(-9 272 182)"
      />

      {/* Left mini floating satellite rock */}
      <g className="animate-float-gentle">
        <ellipse cx="78" cy="148" rx="28" ry="10" fill="url(#grassTop)" stroke="#065F46" strokeWidth="2" />
        <path
          d="M52 148 L104 148 L88 184 L74 196 L60 176 Z"
          fill="url(#rockLight)"
          stroke="#5C3A21"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="71,191 81,191 76,208" fill="url(#crystalCyan)" stroke="#0369A1" strokeWidth="1.5" />
        {/* Tiny glowing lantern crystal on mini island */}
        <polygon
          points="78,118 88,136 78,146 68,136"
          fill="url(#crystalCyan)"
          stroke="#0369A1"
          strokeWidth="2"
        />
        <polygon points="78,122 83,134 78,138" fill="#FFFFFF" opacity="0.65" />
      </g>

      {/* Right mini floating crystal satellite */}
      <g className="animate-float-slow" style={{ animationDelay: '1.1s' }}>
        <ellipse cx="468" cy="134" rx="22" ry="8" fill="url(#grassTop)" stroke="#065F46" strokeWidth="2" />
        <path
          d="M448 134 L488 134 L476 164 L466 172 L454 156 Z"
          fill="url(#rockLight)"
          stroke="#5C3A21"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="468" cy="116" r="12" fill="url(#brassGold)" stroke="#92400E" strokeWidth="2" />
        <ellipse cx="464" cy="112" rx="4" ry="2.5" fill="#FFFBEB" opacity="0.85" />
      </g>

      {/* Main Floating Island Group */}
      <g className="animate-float-slow" filter="url(#softShadow)">
        {/* Crystal thruster glow aura */}
        <circle cx="272" cy="316" r="64" fill="url(#crystalGlow)" className="animate-pulse-core" />

        {/* Energy levitation rings under crystal */}
        <ellipse
          cx="272"
          cy="334"
          rx="58"
          ry="12"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3"
          opacity="0.7"
        />
        <ellipse
          cx="272"
          cy="352"
          rx="36"
          ry="8"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="2.5"
          opacity="0.55"
        />

        {/* Giant Anti-Gravity Crystal Core */}
        <polygon
          points="244,274 300,274 288,314 272,344 256,314"
          fill="url(#crystalCyan)"
          stroke="#075985"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Crystal specular facet */}
        <polygon points="256,278 272,278 270,336 259,312" fill="#E0F7FF" opacity="0.58" />

        {/* Faceted 3D Floating Island Base Rock */}
        <path
          d="M116 210 L428 210 L398 262 L352 290 L306 278 L272 302 L238 278 L186 292 L144 258 Z"
          fill="url(#rockLight)"
          stroke="#5C3A21"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Cel-shaded right shadow plane on rock */}
        <path
          d="M272 212 L426 212 L398 262 L352 290 L306 278 L272 302 Z"
          fill="url(#rockShadow)"
          opacity="0.45"
        />
        {/* Crisp rock ridge highlight */}
        <path
          d="M144 222 L200 264 L244 244 L272 288"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.32"
        />

        {/* Waterfall cascading off left edge */}
        <path
          d="M158 214 C154 244 150 278 156 306 L176 306 C172 276 176 244 178 214 Z"
          fill="url(#crystalCyan)"
          opacity="0.88"
        />
        <path d="M164 218 L162 296" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />

        {/* Lush Emerald Grass Platform */}
        <ellipse
          cx="272"
          cy="206"
          rx="162"
          ry="34"
          fill="url(#grassTop)"
          stroke="#065F46"
          strokeWidth="3.5"
        />
        {/* Grass rim highlight */}
        <path
          d="M134 198 C184 178 358 178 408 198"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.65"
        />
        {/* Rounded grass overhangs */}
        <path
          d="M128 214 Q142 232 156 218 Q174 236 196 222 Q220 238 244 226 Q274 240 302 226 Q330 238 356 220 Q382 234 402 216"
          fill="#10B981"
          stroke="#065F46"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Rotating Golden Lab Gear behind Observatory */}
        <g transform="translate(364, 152)">
          <g className="animate-spin-slow">
            <circle cx="0" cy="0" r="28" fill="url(#brassGold)" stroke="#92400E" strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="-6"
                y="-36"
                width="12"
                height="12"
                rx="3"
                fill="url(#brassGold)"
                stroke="#92400E"
                strokeWidth="2.5"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="12" fill="#E0F2FE" stroke="#92400E" strokeWidth="2.5" />
          </g>
        </g>

        {/* Main Observatory Glass Dome */}
        <path
          d="M188 148 A84 82 0 0 1 356 148 Z"
          fill="url(#domeGlass)"
          stroke="#0369A1"
          strokeWidth="3.5"
        />
        {/* Dome brass structural ribs */}
        <path
          d="M272 66 L272 148 M232 76 C224 104 222 128 222 148 M312 76 C320 104 322 128 322 148"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.5"
          opacity="0.55"
        />
        {/* Glossy 3D specular highlight on glass dome */}
        <path
          d="M210 124 C218 96 238 82 260 77"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.88"
        />
        <circle cx="206" cy="135" r="4" fill="#FFFFFF" opacity="0.88" />

        {/* Brass Telescope emerging from Observatory */}
        <g transform="translate(318, 96) rotate(-26)">
          <rect
            x="0"
            y="-12"
            width="64"
            height="24"
            rx="8"
            fill="url(#brassGold)"
            stroke="#92400E"
            strokeWidth="3"
          />
          <rect
            x="54"
            y="-15"
            width="16"
            height="30"
            rx="5"
            fill="url(#coralAccent)"
            stroke="#9F1239"
            strokeWidth="3"
          />
          <ellipse cx="69" cy="0" rx="5" ry="12" fill="#E0F7FF" stroke="#0369A1" strokeWidth="2" />
          <line x1="10" y1="-6" x2="48" y2="-6" stroke="#FEF9C3" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Top Antenna & Glowing Sky Beacon */}
        <line x1="272" y1="66" x2="272" y2="36" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="272" cy="30" r="10" fill="url(#brassGold)" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="269" cy="27" r="3.2" fill="#FFFFFF" />

        {/* Main Ceramic Sky Lab Building Body */}
        <rect
          x="176"
          y="144"
          width="192"
          height="66"
          rx="18"
          fill="url(#labBody)"
          stroke="#1E40AF"
          strokeWidth="3.5"
        />
        {/* Cel-shaded golden brass band */}
        <rect
          x="170"
          y="140"
          width="204"
          height="14"
          rx="7"
          fill="url(#brassGold)"
          stroke="#92400E"
          strokeWidth="3"
        />
        {/* Left & Right Glowing Porthole Windows */}
        <circle cx="212" cy="180" r="15" fill="#0369A1" stroke="#92400E" strokeWidth="3.5" />
        <circle cx="212" cy="180" r="10" fill="#7DD3FC" />
        <circle cx="208" cy="176" r="3.5" fill="#FFFFFF" />

        <circle cx="332" cy="180" r="15" fill="#0369A1" stroke="#92400E" strokeWidth="3.5" />
        <circle cx="332" cy="180" r="10" fill="#7DD3FC" />
        <circle cx="328" cy="176" r="3.5" fill="#FFFFFF" />

        {/* Arched Sky Lab Entrance Door */}
        <path
          d="M250 210 L250 176 A22 22 0 0 1 294 176 L294 210 Z"
          fill="url(#crystalCyan)"
          stroke="#075985"
          strokeWidth="3.5"
        />
        <path
          d="M258 206 L258 178 A14 14 0 0 1 286 178 L286 206 Z"
          fill="#E0F7FF"
          opacity="0.45"
        />
        {/* Door Star Crest */}
        <polygon
          points="272,174 275,182 283,182 277,187 279,195 272,190 265,195 267,187 261,182 269,182"
          fill="url(#brassGold)"
          stroke="#92400E"
          strokeWidth="1.5"
        />

        {/* Cute Stylized 3D Pine Trees on Island */}
        <g transform="translate(148, 178)">
          <rect x="-4" y="14" width="8" height="16" rx="3" fill="#78350F" />
          <polygon points="0,-24 -18,16 18,16" fill="#059669" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="0,-24 -14,2 14,2" fill="#34D399" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
        <g transform="translate(392, 182) scale(0.86)">
          <rect x="-4" y="14" width="8" height="16" rx="3" fill="#78350F" />
          <polygon points="0,-24 -18,16 18,16" fill="#059669" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="0,-24 -14,2 14,2" fill="#34D399" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

/**
 * 3D Cel-Shaded Cartoon Robot-Owl Mascot ("Pipi") that reacts dynamically to student progress.
 */
export function PipiMascot({
  mood = 'idle',
  size = 96,
  className = '',
}: {
  mood?: MascotMood;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      className={`select-none shrink-0 ${className}`}
      role="img"
      aria-label="Rô-bốt Cú Mây Pipi đồng hành cùng học sinh"
    >
      <defs>
        <radialGradient id="owlBodyGrad" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </radialGradient>
        <linearGradient id="owlWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="60%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>
        <linearGradient id="goggleGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id="visorScreen" cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>

      {/* Hover floor shadow */}
      <ellipse cx="80" cy="146" rx="34" ry="8" fill="#0369A1" opacity="0.18" />

      <g className={mood === 'celebrate' ? 'animate-bounce' : 'animate-float-gentle'}>
        {/* Antenna */}
        <line x1="80" y1="26" x2="80" y2="12" stroke="#0369A1" strokeWidth="4" strokeLinecap="round" />
        <circle cx="80" cy="10" r="7" fill="url(#goggleGold)" stroke="#92400E" strokeWidth="2" />
        <circle cx="78" cy="8" r="2.2" fill="#FFFBEB" />

        {/* Cute robot owl ear tufts */}
        <path
          d="M42 46 L30 22 L58 34 Z"
          fill="url(#owlWingGrad)"
          stroke="#075985"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M118 46 L130 22 L102 34 Z"
          fill="url(#owlWingGrad)"
          stroke="#075985"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Wings (raised when celebrating/happy) */}
        <path
          d={
            mood === 'celebrate' || mood === 'happy'
              ? 'M36 82 C12 66 12 44 26 42 C36 42 42 58 42 74 Z'
              : 'M36 74 C16 84 18 110 34 114 C42 114 44 96 42 82 Z'
          }
          fill="url(#owlWingGrad)"
          stroke="#075985"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d={
            mood === 'celebrate' || mood === 'happy'
              ? 'M124 82 C148 66 148 44 134 42 C124 42 118 58 118 74 Z'
              : 'M124 74 C144 84 142 110 126 114 C118 114 116 96 118 82 Z'
          }
          fill="url(#owlWingGrad)"
          stroke="#075985"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Main glossy ceramic owl body */}
        <rect
          x="36"
          y="28"
          width="88"
          height="102"
          rx="44"
          fill="url(#owlBodyGrad)"
          stroke="#0369A1"
          strokeWidth="3.5"
        />
        {/* Specular highlight curve */}
        <path
          d="M52 40 C62 33 78 32 92 34"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* Aviator Brass Goggle Mask */}
        <rect
          x="44"
          y="46"
          width="72"
          height="38"
          rx="19"
          fill="url(#goggleGold)"
          stroke="#92400E"
          strokeWidth="3"
        />
        <rect
          x="50"
          y="51"
          width="60"
          height="28"
          rx="14"
          fill="url(#visorScreen)"
          stroke="#0F172A"
          strokeWidth="2"
        />

        {/* Expressive LED Eyes based on mood */}
        {mood === 'happy' || mood === 'celebrate' ? (
          <>
            <path d="M58 68 Q66 56 74 68" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M86 68 Q94 56 102 68" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : mood === 'thinking' ? (
          <>
            <circle cx="66" cy="64" r="6" fill="#38BDF8" />
            <circle cx="68" cy="62" r="2.2" fill="#FFFFFF" />
            <rect x="86" y="61" width="14" height="5" rx="2.5" fill="#FBBF24" />
          </>
        ) : mood === 'encourage' ? (
          <>
            <circle cx="66" cy="65" r="6" fill="#34D399" />
            <circle cx="64" cy="63" r="2.2" fill="#FFFFFF" />
            <circle cx="94" cy="65" r="6" fill="#34D399" />
            <circle cx="92" cy="63" r="2.2" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <circle cx="66" cy="65" r="6.5" fill="#38BDF8" />
            <circle cx="64" cy="62.5" r="2.5" fill="#FFFFFF" />
            <circle cx="94" cy="65" r="6.5" fill="#38BDF8" />
            <circle cx="92" cy="62.5" r="2.5" fill="#FFFFFF" />
          </>
        )}

        {/* Cute Golden Beak */}
        <polygon
          points="73,83 87,83 80,94"
          fill="url(#goggleGold)"
          stroke="#92400E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Rosy Cheek Dots */}
        <ellipse cx="52" cy="89" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.7" />
        <ellipse cx="108" cy="89" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.7" />

        {/* Glowing Chest Energy Core */}
        <circle cx="80" cy="110" r="13" fill="#0284C7" stroke="#075985" strokeWidth="2.5" />
        <polygon
          points="80,101 82.6,107 89,107.4 84,111.5 85.6,118 80,114.4 74.4,118 76,111.5 71,107.4 77.4,107"
          fill="#FEF08A"
        />

        {/* Hover Thruster Feet */}
        <rect x="58" y="127" width="14" height="9" rx="4.5" fill="url(#goggleGold)" stroke="#92400E" strokeWidth="2" />
        <rect x="88" y="127" width="14" height="9" rx="4.5" fill="url(#goggleGold)" stroke="#92400E" strokeWidth="2" />
      </g>
    </svg>
  );
}

/**
 * 5 Bespoke 3D Cel-Shaded Subject Emblem Artworks (no flat generic icons!).
 */
export function SubjectEmblem3D({
  subjectId,
  size = 56,
}: {
  subjectId: SubjectId;
  size?: number;
}) {
  if (subjectId === 'toan') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <linearGradient id="mCubeTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="mCubeLeft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#075985" />
          </linearGradient>
          <linearGradient id="mGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="2.5" />
        {/* 3D isometric crystal cube */}
        <polygon points="40,14 63,27 40,40 17,27" fill="url(#mCubeTop)" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="17,27 40,40 40,66 17,53" fill="url(#mCubeLeft)" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="63,27 40,40 40,66 63,53" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Golden protractor arc accent */}
        <path d="M22 50 A20 20 0 0 0 58 50" fill="none" stroke="url(#mGold)" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="40" cy="27" r="4.5" fill="#FFFFFF" opacity="0.8" />
      </svg>
    );
  }

  if (subjectId === 'tieng-viet') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <linearGradient id="tvScroll" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <linearGradient id="tvQuill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="50%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#FFE4E6" stroke="#FDA4AF" strokeWidth="2.5" />
        {/* 3D rolled storybook scroll */}
        <rect x="17" y="24" width="38" height="36" rx="7" fill="url(#tvScroll)" stroke="#B45309" strokeWidth="2.4" />
        <line x1="25" y1="35" x2="46" y2="35" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="25" y1="43" x2="43" y2="43" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="25" y1="51" x2="38" y2="51" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        {/* Cel-shaded crimson feather quill */}
        <path
          d="M64 16 C50 18 40 30 36 52 L43 55 C55 48 64 34 64 16 Z"
          fill="url(#tvQuill)"
          stroke="#881337"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M36 52 L31 62 L43 55 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
        <path d="M58 22 C50 28 45 37 41 48" fill="none" stroke="#FFF1F2" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (subjectId === 'khoa-hoc') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <linearGradient id="khLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="khGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CFFAFE" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#D1FAE5" stroke="#6EE7B7" strokeWidth="2.5" />
        {/* Orbit ring */}
        <ellipse cx="40" cy="44" rx="26" ry="10" fill="none" stroke="#10B981" strokeWidth="2" transform="rotate(-20 40 44)" opacity="0.65" />
        {/* 3D Erlenmeyer flask */}
        <path
          d="M33 17 L47 17 L47 31 L60 55 C62 59 59 63 54 63 L26 63 C21 63 18 59 20 55 L33 31 Z"
          fill="url(#khGlass)"
          stroke="#065F46"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Glowing green potion */}
        <path
          d="M27 44 L53 44 L59 55 C60 58 58 61 54 61 L26 61 C22 61 20 58 21 55 Z"
          fill="url(#khLiquid)"
        />
        <rect x="30" y="14" width="20" height="5" rx="2.5" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        {/* Specular highlight & bubbles */}
        <circle cx="35" cy="52" r="3" fill="#ECFDF5" />
        <circle cx="45" cy="56" r="2.2" fill="#ECFDF5" />
        <line x1="35" y1="24" x2="35" y2="35" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (subjectId === 'lich-su-dia-ly') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <radialGradient id="lsOcean" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>
          <linearGradient id="lsGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="2.5" />
        {/* Brass globe stand */}
        <path d="M24 58 L56 58 L50 64 L30 64 Z" fill="url(#lsGold)" stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M40 16 A24 24 0 0 1 40 58" fill="none" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
        {/* 3D Globe sphere */}
        <circle cx="38" cy="36" r="19" fill="url(#lsOcean)" stroke="#075985" strokeWidth="2.4" />
        {/* Stylized green continent */}
        <path d="M30 24 C36 22 44 26 42 33 C40 38 46 42 41 47 C35 49 28 43 29 36 Z" fill="#34D399" stroke="#047857" strokeWidth="1.5" />
        {/* Specular shine */}
        <ellipse cx="31" cy="27" rx="5" ry="3" fill="#FFFFFF" opacity="0.7" transform="rotate(-25 31 27)" />
      </svg>
    );
  }

  if (subjectId === 'tieng-anh') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
        <defs>
          <linearGradient id="taBubble" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>
          <linearGradient id="taStar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="36" fill="#E0E7FF" stroke="#A5B4FC" strokeWidth="2.5" />
        {/* 3D Speech Bubble with ABC */}
        <path
          d="M17 24 C17 18 22 15 28 15 L52 15 C58 15 63 18 63 24 L63 44 C63 50 58 53 52 53 L36 53 L24 63 L26 53 L28 53 C22 53 17 50 17 44 Z"
          fill="url(#taBubble)"
          stroke="#1E1B4B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <text
          x="40"
          y="39"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="16"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="0.5"
        >
          ABC
        </text>
        {/* Golden Sparkle Badge */}
        <circle cx="59" cy="54" r="9" fill="url(#taStar)" stroke="#92400E" strokeWidth="2" />
        <path
          d="M59 48.5 L60.6 52.1 L64.5 52.5 L61.5 55 L62.4 58.8 L59 56.8 L55.6 58.8 L56.5 55 L53.5 52.5 L57.4 52.1 Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // cong-nghe
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="cnPot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <linearGradient id="cnPetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="2.5" />
      {/* Stem & leaves */}
      <line x1="40" y1="30" x2="40" y2="48" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 43 C30 42 26 36 28 32 C34 32 38 36 40 43 Z" fill="#34D399" stroke="#065F46" strokeWidth="2" />
      <path d="M40 42 C50 41 54 35 52 31 C46 31 42 35 40 42 Z" fill="#10B981" stroke="#065F46" strokeWidth="2" />
      {/* Sunflower blossom */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="40"
          cy="17"
          rx="4"
          ry="7.5"
          fill="url(#cnPetal)"
          stroke="#B45309"
          strokeWidth="1.5"
          transform={`rotate(${deg} 40 26)`}
        />
      ))}
      <circle cx="40" cy="26" r="7" fill="#78350F" stroke="#451A03" strokeWidth="2" />
      <circle cx="38" cy="24" r="2" fill="#FDE68A" opacity="0.7" />
      {/* 3D Terracotta pot */}
      <polygon points="27,48 53,48 49,64 31,64" fill="url(#cnPot)" stroke="#7C2D12" strokeWidth="2.3" strokeLinejoin="round" />
      <rect x="24" y="45" width="32" height="6" rx="3" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.2" />
    </svg>
  );
}
