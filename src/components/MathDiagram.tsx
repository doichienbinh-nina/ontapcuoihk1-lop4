import type { DiagramType } from '../types';
import { MathText } from './MathText';

interface MathDiagramProps {
  type: DiagramType;
  caption?: string;
  data?: Record<string, string | number>;
}

export function MathDiagram({ type, caption, data }: MathDiagramProps) {
  return (
    <figure className="my-4 rounded-2xl bg-gradient-to-b from-[#F4FAFF] to-[#E8F4FE] border-2 border-[#BBD9F5] p-4 shadow-inner">
      <div className="flex justify-center overflow-x-auto">
        {type === 'angles-types' && <AnglesDiagram angleDeg={Number(data?.angleDeg ?? 120)} />}
        {type === 'angle-measure' && (
          <AngleMeasureDiagram
            angleDeg={Number(data?.angleDeg ?? 60)}
            vertex={String(data?.vertex ?? 'O')}
            ray1={String(data?.ray1 ?? 'A')}
            ray2={String(data?.ray2 ?? 'B')}
          />
        )}
        {type === 'parallel-perp' && <ParallelPerpDiagram />}
        {type === 'rectangle-field' && (
          <RectangleFieldDiagram
            widthVal={Number(data?.width ?? 24)}
            heightVal={Number(data?.height ?? 15)}
            unit={String(data?.unit ?? 'm')}
          />
        )}
        {type === 'rect-cutout' && <RectCutoutDiagram data={data} />}
        {type === 'tally-table' && <TallyTableDiagram />}
        {type === 'shape-cards' && <ShapeCardsDiagram />}
        {type === 'basketball-table' && <BasketballTableDiagram />}
        {type === 'sum-diff-bar' && (
          <SumDiffBarDiagram
            sum={Number(data?.sum ?? 46)}
            diff={Number(data?.diff ?? 12)}
            labelA={String(data?.labelA ?? 'Chiều dài')}
            labelB={String(data?.labelB ?? 'Chiều rộng')}
            unit={String(data?.unit ?? 'm')}
          />
        )}
        {type === 'water-cycle' && <WaterCycleDiagram />}
        {type === 'light-prism' && <LightShadowDiagram />}
        {type === 'heat-transfer' && <HeatTransferDiagram />}
        {type === 'north-vietnam-map' && <NorthVietnamMapDiagram />}
        {type === 'vietnam-map-2025' && <VietnamMap2025Diagram />}
        {type === 'south-vietnam-map-2025' && <SouthVietnamMap2025Diagram />}
        {type === 'ngoc-lu-drum' && <NgocLuDrumDiagram />}
        {type === 'den-hung-map' && <DenHungMapDiagram />}
        {type === 'thang-long-citadel' && <ThangLongDiagram />}
        {type === 'potting-steps' && <PottingStepsDiagram />}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-center text-xs sm:text-sm font-medium text-[#2A507A]">
          <MathText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

function AnglesDiagram({ angleDeg }: { angleDeg: number }) {
  return (
    <svg viewBox="0 0 460 190" className="w-full max-w-[460px] h-auto" role="img" aria-label="Hình vẽ các góc và góc 120 độ">
      <defs>
        <linearGradient id="protGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id="angleFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Left: Reference 90° Right Angle */}
      <g transform="translate(24, 24)">
        <rect x="0" y="0" width="132" height="142" rx="14" fill="#FFFFFF" stroke="#BBD9F5" strokeWidth="2" />
        <line x1="30" y1="112" x2="108" y2="112" stroke="#0369A1" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="30" y1="112" x2="30" y2="34" stroke="#0369A1" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="30" y="94" width="18" height="18" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
        <text x="66" y="132" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F2440">
          Góc vuông (90°)
        </text>
      </g>

      {/* Right: Protractor measuring 120° angle AOB */}
      <g transform="translate(174, 16)">
        <rect x="0" y="0" width="268" height="158" rx="16" fill="url(#protGrad)" stroke="#7DD3FC" strokeWidth="2.5" />
        {/* Semi-circular protractor arc */}
        <path
          d="M36 126 A98 98 0 0 1 232 126 Z"
          fill="#FFFFFF"
          stroke="#93C5FD"
          strokeWidth="2"
          opacity="0.9"
        />
        {/* 90° dotted guide */}
        <line x1="134" y1="126" x2="134" y2="30" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="5 4" />
        <text x="134" y="23" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748B">
          90°
        </text>

        {/* Highlighted 120° sector */}
        <path d="M134 126 L216 126 A82 82 0 0 0 93 55 Z" fill="url(#angleFill)" />

        {/* Ray OA (horizontal right) */}
        <line x1="134" y1="126" x2="240" y2="126" stroke="#0369A1" strokeWidth="4" strokeLinecap="round" />
        {/* Ray OB (120° from OA) */}
        <line x1="134" y1="126" x2="82" y2="36" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />

        {/* Vertex O */}
        <circle cx="134" cy="126" r="5.5" fill="#0F2440" />
        <text x="134" y="146" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F2440">
          O
        </text>
        <text x="246" y="130" fontSize="14" fontWeight="800" fill="#0369A1">
          A
        </text>
        <text x="72" y="34" fontSize="14" fontWeight="800" fill="#E11D48">
          B
        </text>
        <text x="150" y="92" fontSize="16" fontWeight="800" fill="#B45309">
          {angleDeg}°
        </text>
      </g>
    </svg>
  );
}

function ParallelPerpDiagram() {
  return (
    <svg viewBox="0 0 420 190" className="w-full max-w-[420px] h-auto" role="img" aria-label="Hình chữ nhật ABCD với các cạnh song song và vuông góc">
      <defs>
        <linearGradient id="rectFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
      </defs>
      {/* Rectangle ABCD */}
      <rect x="82" y="42" width="256" height="106" rx="4" fill="url(#rectFill)" stroke="#0284C7" strokeWidth="4" />
      {/* Right-angle markers at 4 corners */}
      <rect x="82" y="42" width="16" height="16" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
      <rect x="322" y="42" width="16" height="16" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
      <rect x="82" y="132" width="16" height="16" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
      <rect x="322" y="132" width="16" height="16" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />

      {/* Parallel arrow indicators on AB and DC */}
      <path d="M204 36 L216 42 L204 48" fill="none" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M204 142 L216 148 L204 154" fill="none" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Vertex Labels */}
      <text x="64" y="42" fontSize="18" fontWeight="800" fill="#0F2440">A</text>
      <text x="346" y="42" fontSize="18" fontWeight="800" fill="#0F2440">B</text>
      <text x="346" y="160" fontSize="18" fontWeight="800" fill="#0F2440">C</text>
      <text x="64" y="160" fontSize="18" fontWeight="800" fill="#0F2440">D</text>

      <text x="210" y="25" textAnchor="middle" fontSize="12" fontWeight="700" fill="#E11D48">
        Cạnh trên AB
      </text>
      <text x="210" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#E11D48">
        Cạnh dưới DC
      </text>
    </svg>
  );
}

function RectangleFieldDiagram({
  widthVal,
  heightVal,
  unit,
}: {
  widthVal: number;
  heightVal: number;
  unit: string;
}) {
  return (
    <svg viewBox="0 0 430 195" className="w-full max-w-[430px] h-auto" role="img" aria-label={`Hình chữ nhật dài ${widthVal}${unit}, rộng ${heightVal}${unit}`}>
      <defs>
        <linearGradient id="fieldGrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      {/* Subtle 3D tile grid inside rectangle */}
      <rect x="74" y="46" width="260" height="114" rx="10" fill="url(#fieldGrass)" stroke="#047857" strokeWidth="3.5" />
      {[118, 162, 206, 250, 294].map((x) => (
        <line key={x} x1={x} y1="48" x2={x} y2="158" stroke="#059669" strokeWidth="1.2" opacity="0.35" />
      ))}
      {[84, 122].map((y) => (
        <line key={y} x1="76" y1={y} x2="332" y2={y} stroke="#059669" strokeWidth="1.2" opacity="0.35" />
      ))}

      {/* Top length dimension bracket */}
      <line x1="74" y1="28" x2="334" y2="28" stroke="#0369A1" strokeWidth="2.5" />
      <line x1="74" y1="21" x2="74" y2="35" stroke="#0369A1" strokeWidth="2.5" />
      <line x1="334" y1="21" x2="334" y2="35" stroke="#0369A1" strokeWidth="2.5" />
      <rect x="164" y="14" width="80" height="24" rx="8" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2" />
      <text x="204" y="31" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1">
        {widthVal} {unit}
      </text>

      {/* Right width dimension bracket */}
      <line x1="354" y1="46" x2="354" y2="160" stroke="#D97706" strokeWidth="2.5" />
      <line x1="347" y1="46" x2="361" y2="46" stroke="#D97706" strokeWidth="2.5" />
      <line x1="347" y1="160" x2="361" y2="160" stroke="#D97706" strokeWidth="2.5" />
      <rect x="364" y="90" width="58" height="26" rx="8" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="2" />
      <text x="393" y="108" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B45309">
        {heightVal} {unit}
      </text>

      <text x="204" y="109" textAnchor="middle" fontSize="15" fontWeight="800" fill="#064E3B">
        Diện tích S = ? {unit}²
      </text>
    </svg>
  );
}

function SumDiffBarDiagram({
  sum,
  diff,
  labelA,
  labelB,
  unit,
}: {
  sum: number;
  diff: number;
  labelA: string;
  labelB: string;
  unit: string;
}) {
  return (
    <svg viewBox="0 0 460 154" className="w-full max-w-[460px] h-auto" role="img" aria-label={`Sơ đồ đoạn thẳng Tổng ${sum} và Hiệu ${diff}`}>
      <defs>
        <linearGradient id="barA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="barDiff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="barB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Row 1: Chiều dài */}
      <text x="16" y="48" fontSize="14" fontWeight="700" fill="#0F2440">{labelA}</text>
      <rect x="108" y="28" width="160" height="28" rx="8" fill="url(#barA)" stroke="#075985" strokeWidth="2.2" />
      <rect x="268" y="28" width="84" height="28" rx="8" fill="url(#barDiff)" stroke="#92400E" strokeWidth="2.2" />
      <text x="310" y="47" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
        +{diff} {unit}
      </text>

      {/* Vertical dashed alignment guide */}
      <line x1="268" y1="58" x2="268" y2="112" stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />

      {/* Row 2: Chiều rộng */}
      <text x="16" y="106" fontSize="14" fontWeight="700" fill="#0F2440">{labelB}</text>
      <rect x="108" y="86" width="160" height="28" rx="8" fill="url(#barB)" stroke="#065F46" strokeWidth="2.2" />

      {/* Sum curly bracket on the right */}
      <path
        d="M364 30 C376 30 374 68 384 71 C374 74 376 112 364 112"
        fill="none"
        stroke="#E11D48"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="390" y="56" width="62" height="30" rx="10" fill="#FFE4E6" stroke="#FDA4AF" strokeWidth="2" />
      <text x="421" y="76" textAnchor="middle" fontSize="14" fontWeight="800" fill="#BE123C">
        {sum} {unit}
      </text>
    </svg>
  );
}

function WaterCycleDiagram() {
  return (
    <svg viewBox="0 0 460 200" className="w-full max-w-[460px] h-auto" role="img" aria-label="Sơ đồ vòng tuần hoàn nước trong tự nhiên">
      <defs>
        <radialGradient id="sunCycle" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
      </defs>
      {/* Sky background frame */}
      <rect x="8" y="8" width="444" height="184" rx="16" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2" />

      {/* Sun */}
      <circle cx="72" cy="52" r="24" fill="url(#sunCycle)" stroke="#D97706" strokeWidth="2.5" />

      {/* Mountain on left */}
      <polygon points="16,178 96,92 178,178" fill="#10B981" stroke="#065F46" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="96,92 132,178 178,178" fill="#059669" opacity="0.55" />

      {/* Ocean on right */}
      <path d="M168 156 Q240 148 310 156 Q380 164 446 154 L446 188 L168 188 Z" fill="url(#seaGrad)" stroke="#075985" strokeWidth="2" />

      {/* Cloud & Rain */}
      <g transform="translate(154, 48)">
        <ellipse cx="0" cy="14" rx="46" ry="16" fill="#94A3B8" opacity="0.4" />
        <circle cx="-22" cy="4" r="18" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
        <circle cx="2" cy="-4" r="22" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
        <circle cx="26" cy="5" r="16" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
        <rect x="-24" y="4" width="52" height="16" fill="#FFFFFF" />
        {/* Rain drops */}
        <line x1="-14" y1="26" x2="-18" y2="44" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <line x1="4" y1="26" x2="0" y2="44" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <line x1="22" y1="26" x2="18" y2="44" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Evaporation wavy arrows going UP */}
      <path d="M312 142 C304 124 320 112 312 92" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
      <polygon points="312,84 305,96 319,96" fill="#E11D48" />
      <path d="M352 142 C344 124 360 112 352 92" fill="none" stroke="#E11D48" strokeWidth="3.5" strokeLinecap="round" />
      <polygon points="352,84 345,96 359,96" fill="#E11D48" />

      {/* Condensation arrow Cloud -> Left */}
      <path d="M294 60 Q252 44 216 52" fill="none" stroke="#0284C7" strokeWidth="3" strokeDasharray="6 4" />
      <polygon points="208,54 220,46 220,60" fill="#0284C7" />

      {/* Clear Labels */}
      <rect x="272" y="102" width="128" height="26" rx="8" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="2" />
      <text x="336" y="120" textAnchor="middle" fontSize="13" fontWeight="800" fill="#BE123C">
        ? (Hơi nước bay lên)
      </text>
      <text x="154" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369A1">
        Mưa rơi xuống
      </text>
      <text x="310" y="177" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
        Sông, hồ, biển
      </text>
    </svg>
  );
}

function LightShadowDiagram() {
  return (
    <svg viewBox="0 0 460 175" className="w-full max-w-[460px] h-auto" role="img" aria-label="Thí nghiệm ánh sáng truyền thẳng tạo bóng phía sau vật">
      <defs>
        <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FDE047" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="444" height="159" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />

      {/* Light Beam Cone */}
      <polygon points="94,88 396,26 396,150" fill="url(#beamGrad)" />
      {/* Shadow behind opaque ball */}
      <polygon points="246,60 396,42 396,134 246,116" fill="#1E293B" />

      {/* Flashlight */}
      <rect x="28" y="72" width="54" height="32" rx="8" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
      <polygon points="82,72 98,64 98,112 82,104" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />

      {/* Opaque Object (3D sphere) */}
      <circle cx="236" cy="88" r="28" fill="#E11D48" stroke="#881337" strokeWidth="3" />
      <ellipse cx="226" cy="78" rx="9" ry="5" fill="#FDA4AF" opacity="0.7" transform="rotate(-25 226 78)" />

      {/* Screen & Cast Shadow */}
      <rect x="396" y="22" width="16" height="132" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
      <rect x="396" y="46" width="10" height="84" rx="3" fill="#0F172A" />

      {/* Labels */}
      <text x="64" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FDE68A">Đèn pin</text>
      <text x="236" y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FDA4AF">Vật chắn sáng</text>
      <text x="366" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#E2E8F0">Bóng trên màn</text>
    </svg>
  );
}

function HeatTransferDiagram() {
  return (
    <svg viewBox="0 0 430 185" className="w-full max-w-[430px] h-auto" role="img" aria-label="Hình chiếc nồi kim loại dẫn nhiệt và quai cầm cách nhiệt">
      <defs>
        <linearGradient id="metalPot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="35%" stopColor="#F8FAFC" />
          <stop offset="75%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="60%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>
      </defs>

      {/* Flames underneath */}
      <path d="M160 162 Q170 130 180 162 Q195 122 210 162 Q225 128 240 162 Q255 130 268 162 Z" fill="url(#flame)" />

      {/* Pot handles (Insulator plastic/wood) */}
      <rect x="108" y="72" width="44" height="16" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="278" y="72" width="44" height="16" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />

      {/* Metal Pot Body */}
      <rect x="148" y="54" width="134" height="86" rx="14" fill="url(#metalPot)" stroke="#475569" strokeWidth="3" />
      {/* Lid */}
      <ellipse cx="215" cy="54" rx="70" ry="12" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
      <rect x="199" y="34" width="32" height="12" rx="6" fill="#1E293B" />

      {/* Callout Annotations */}
      <text x="64" y="84" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0F2440">Quai nhựa</text>
      <text x="64" y="100" textAnchor="middle" fontSize="11" fontWeight="600" fill="#059669">(Cách nhiệt)</text>

      <text x="366" y="108" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0F2440">Thân kim loại</text>
      <text x="366" y="124" textAnchor="middle" fontSize="11" fontWeight="600" fill="#DC2626">(Dẫn nhiệt tốt)</text>
    </svg>
  );
}

function NorthVietnamMapDiagram() {
  return (
    <svg viewBox="0 0 460 190" className="w-full max-w-[460px] h-auto" role="img" aria-label="Lược đồ dãy Hoàng Liên Sơn và Đồng bằng Bắc Bộ">
      <rect x="8" y="8" width="444" height="174" rx="16" fill="#FEFCE8" stroke="#FCD34D" strokeWidth="2.5" />
      {/* Mountain peaks (Hoang Lien Son) */}
      <polygon points="48,154 116,44 184,154" fill="#92400E" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="116,44 148,154 184,154" fill="#B45309" />
      {/* Snow/Cloud peak crown */}
      <polygon points="116,44 100,72 116,66 132,72" fill="#FFFFFF" />
      {/* Red Star Marker at Fansipan */}
      <circle cx="116" cy="40" r="8" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />

      {/* Red River flowing to Red River Delta */}
      <path d="M168 62 C216 94 260 112 324 128 C362 138 398 142 432 146" fill="none" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
      <path d="M168 62 C216 94 260 112 324 128 C362 138 398 142 432 146" fill="none" stroke="#7DD3FC" strokeWidth="3" strokeLinecap="round" />

      {/* Delta green fertile zone */}
      <ellipse cx="332" cy="134" rx="76" ry="30" fill="#34D399" opacity="0.45" stroke="#059669" strokeWidth="2" />

      {/* Labels */}
      <rect x="132" y="24" width="150" height="28" rx="8" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="2" />
      <text x="207" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#BE123C">
        Đỉnh ? (3 143 m)
      </text>
      <text x="116" y="172" textAnchor="middle" fontSize="12" fontWeight="700" fill="#78350F">
        Dãy Hoàng Liên Sơn
      </text>
      <text x="332" y="114" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369A1">
        Sông Hồng
      </text>
      <text x="332" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
        Đồng bằng Bắc Bộ
      </text>
    </svg>
  );
}

function ThangLongDiagram() {
  return (
    <svg viewBox="0 0 430 180" className="w-full max-w-[430px] h-auto" role="img" aria-label="Biểu tượng Hoàng thành Thăng Long năm 1010">
      <defs>
        <linearGradient id="wallGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="roofRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      {/* Stone citadel wall base */}
      <rect x="52" y="106" width="326" height="56" rx="8" fill="url(#wallGold)" stroke="#92400E" strokeWidth="3" />
      {/* Three arched gates (Đoan Môn) */}
      <path d="M108 162 L108 134 A16 16 0 0 1 140 134 L140 162 Z" fill="#78350F" />
      <path d="M192 162 L192 126 A23 23 0 0 1 238 126 L238 162 Z" fill="#78350F" />
      <path d="M290 162 L290 134 A16 16 0 0 1 322 134 L322 162 Z" fill="#78350F" />

      {/* Pavilion & curved roofs */}
      <rect x="136" y="64" width="158" height="42" fill="#FFFBEB" stroke="#92400E" strokeWidth="2.5" />
      <path d="M108 68 Q215 30 322 68 L296 74 L134 74 Z" fill="url(#roofRed)" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M142 46 Q215 16 288 46 L266 52 L164 52 Z" fill="url(#roofRed)" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />

      <text x="215" y="92" textAnchor="middle" fontSize="14" fontWeight="800" fill="#9F1239">
        THĂNG LONG · 1010
      </text>
    </svg>
  );
}

function PottingStepsDiagram() {
  const steps = [
    { num: '1', label: 'Cho giá thể', color: '#F59E0B', sub: 'Cách miệng 2-3 cm' },
    { num: '2', label: 'Đặt cây con', color: '#10B981', sub: 'Tạo hốc giữa chậu' },
    { num: '3', label: 'Lấp & ấn nhẹ', color: '#8B5CF6', sub: 'Cố định gốc cây' },
    { num: '4', label: 'Tưới giữ ẩm', color: '#0284C7', sub: 'Tưới nhẹ quanh gốc' },
  ];

  return (
    <svg viewBox="0 0 480 140" className="w-full max-w-[480px] h-auto" role="img" aria-label="Quy trình 4 bước trồng hoa trong chậu">
      {steps.map((s, i) => {
        const x = 14 + i * 116;
        return (
          <g key={s.num} transform={`translate(${x}, 14)`}>
            <rect x="0" y="0" width="102" height="110" rx="14" fill="#FFFFFF" stroke={s.color} strokeWidth="2.5" />
            <circle cx="51" cy="30" r="17" fill={s.color} />
            <text x="51" y="36" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">
              {s.num}
            </text>
            <text x="51" y="68" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0F2440">
              {s.label}
            </text>
            <text x="51" y="88" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
              {s.sub}
            </text>
            {i < 3 && (
              <path d="M104 54 L114 54 M110 49 L115 54 L110 59" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function AngleMeasureDiagram({
  angleDeg,
  vertex,
  ray1,
  ray2,
}: {
  angleDeg: number;
  vertex: string;
  ray1: string;
  ray2: string;
}) {
  const cx = angleDeg >= 170 ? 210 : angleDeg > 95 ? 215 : 155;
  const cy = 136;
  const len = 116;
  const rad = (angleDeg * Math.PI) / 180;
  const x1 = cx + len;
  const y1 = cy;
  const x2 = cx + Math.cos(rad) * len;
  const y2 = cy - Math.sin(rad) * len;

  const arcR = 36;
  const ax1 = cx + arcR;
  const ay1 = cy;
  const ax2 = cx + Math.cos(rad) * arcR;
  const ay2 = cy - Math.sin(rad) * arcR;
  const largeArc = angleDeg > 180 ? 1 : 0;

  return (
    <svg
      viewBox="0 0 420 175"
      className="w-full max-w-[420px] h-auto"
      role="img"
      aria-label={`Hình vẽ góc đỉnh ${vertex}, cạnh ${vertex}${ray1} và ${vertex}${ray2}`}
    >
      <defs>
        <linearGradient id="angCardBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
        <radialGradient id="angSector" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <rect x="10" y="10" width="400" height="155" rx="18" fill="url(#angCardBg)" stroke="#93C5FD" strokeWidth="2.5" />
      {/* Subtle geometric dot grid */}
      {[70, 120, 170, 220, 270, 320, 370].map((gx) =>
        [40, 80, 120].map((gy) => (
          <circle key={`${gx}-${gy}`} cx={gx} cy={gy} r="1.4" fill="#CBD5E1" />
        ))
      )}

      {/* Angle shaded arc */}
      {angleDeg === 90 ? (
        <rect x={cx} y={cy - 24} width="24" height="24" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
      ) : (
        <>
          <path
            d={`M ${cx} ${cy} L ${ax1} ${ay1} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax2} ${ay2} Z`}
            fill="url(#angSector)"
          />
          <path
            d={`M ${ax1} ${ay1} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax2} ${ay2}`}
            fill="none"
            stroke="#D97706"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Ray 1 */}
      <line x1={cx} y1={cy} x2={x1} y2={y1} stroke="#0369A1" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx={x1} cy={y1} r="4.5" fill="#0284C7" />
      {/* Ray 2 */}
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx={x2} cy={y2} r="4.5" fill="#E11D48" />

      {/* Vertex */}
      <circle cx={cx} cy={cy} r="6.5" fill="#0F2440" stroke="#FFFFFF" strokeWidth="2" />
      <text x={cx} y={cy + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill="#0F2440">
        {vertex}
      </text>
      <text x={x1 + 14} y={y1 + 5} fontSize="16" fontWeight="800" fill="#0369A1">
        {ray1}
      </text>
      <text
        x={angleDeg >= 170 ? x2 - 18 : x2 + (angleDeg > 95 ? -16 : 12)}
        y={angleDeg >= 170 ? y2 + 5 : y2 - 8}
        fontSize="16"
        fontWeight="800"
        fill="#E11D48"
      >
        {ray2}
      </text>
    </svg>
  );
}

function RectCutoutDiagram({ data }: { data?: Record<string, string | number> }) {
  const mode = String(data?.mode ?? 'square-corner');
  const w = Number(data?.width ?? 24);
  const h = Number(data?.height ?? 12);
  const cut = Number(data?.cut ?? 4);
  const cutW = Number(data?.cutW ?? 12);
  const cutH = Number(data?.cutH ?? 3);
  const unit = String(data?.unit ?? 'm');
  const cutLabel = String(data?.cutLabel ?? 'Phần góc');

  if (mode === 'two-beds') {
    const w1 = Number(data?.w1 ?? 18);
    const h1 = Number(data?.h1 ?? 5);
    const w2 = Number(data?.w2 ?? 16);
    const h2 = Number(data?.h2 ?? 4);
    return (
      <svg viewBox="0 0 460 175" className="w-full max-w-[460px] h-auto" role="img" aria-label="Hai luống rau hình chữ nhật">
        <defs>
          <linearGradient id="bed1Grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <linearGradient id="bed2Grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect x="26" y="42" width="186" height="96" rx="12" fill="url(#bed1Grad)" stroke="#047857" strokeWidth="3" />
        <text x="119" y="31" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">{w1} {unit}</text>
        <text x="119" y="88" textAnchor="middle" fontSize="13" fontWeight="800" fill="#064E3B">Luống thứ nhất</text>
        <text x="119" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">Rộng {h1} {unit}</text>

        <rect x="252" y="50" width="174" height="84" rx="12" fill="url(#bed2Grad)" stroke="#0369A1" strokeWidth="3" />
        <text x="339" y="39" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0369A1">{w2} {unit}</text>
        <text x="339" y="90" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0C4A6E">Luống thứ hai</text>
        <text x="339" y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="#075985">Rộng {h2} {unit}</text>
      </svg>
    );
  }

  if (mode === 'four-parts') {
    return (
      <svg viewBox="0 0 440 165" className="w-full max-w-[440px] h-auto" role="img" aria-label="Khu đất hình chữ nhật chia thành 4 phần bằng nhau">
        <defs>
          <linearGradient id="fourPartGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
        </defs>
        <rect x="44" y="42" width="320" height="90" rx="10" fill="url(#fourPartGrad)" stroke="#047857" strokeWidth="3" />
        {[124, 204, 284].map((x) => (
          <line key={x} x1={x} y1="42" x2={x} y2="132" stroke="#065F46" strokeWidth="2.5" strokeDasharray="6 4" />
        ))}
        {[1, 2, 3, 4].map((n, idx) => (
          <text key={n} x={84 + idx * 80} y="92" textAnchor="middle" fontSize="13" fontWeight="800" fill="#064E3B">
            Phần {n}
          </text>
        ))}
        <text x="204" y="28" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1">
          Chiều dài: {w} {unit}
        </text>
        <text x="404" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">
          Rộng ?
        </text>
      </svg>
    );
  }

  if (mode === 'two-flower-beds') {
    return (
      <svg viewBox="0 0 440 185" className="w-full max-w-[440px] h-auto" role="img" aria-label="Sân hình chữ nhật có hai bồn hoa">
        <defs>
          <linearGradient id="yardGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <rect x="44" y="42" width="300" height="114" rx="12" fill="url(#yardGrad)" stroke="#0284C7" strokeWidth="3" />
        <rect x="74" y="66" width="88" height="64" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <text x="118" y="95" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400E">Bồn hoa 1</text>
        <text x="118" y="113" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">9 {unit}²</text>

        <rect x="224" y="66" width="88" height="64" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <text x="268" y="95" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400E">Bồn hoa 2</text>
        <text x="268" y="113" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">9 {unit}²</text>

        <text x="194" y="28" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1">{w} {unit}</text>
        <text x="386" y="102" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B45309">{h} {unit}</text>
      </svg>
    );
  }

  if (mode === 'reading-room') {
    return (
      <svg viewBox="0 0 440 185" className="w-full max-w-[440px] h-auto" role="img" aria-label="Sàn phòng đọc sách hình chữ nhật có khu đặt tủ sách">
        <rect x="48" y="42" width="290" height="114" rx="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
        <rect x="48" y="42" width="96" height="58" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <text x="96" y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">Khu tủ sách</text>
        <text x="96" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">400 dm²</text>
        <text x="234" y="114" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0369A1">Phần trải thảm (5 m² / cuộn)</text>
        <text x="193" y="28" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0369A1">{w} {unit}</text>
        <text x="378" y="104" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B45309">{h} {unit}</text>
      </svg>
    );
  }

  const isRectCut = mode === 'rect-corner';
  return (
    <svg viewBox="0 0 440 190" className="w-full max-w-[440px] h-auto" role="img" aria-label={`Hình chữ nhật dài ${w}${unit}, rộng ${h}${unit} có phần góc cắt`}>
      <defs>
        <linearGradient id="mainRectG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id="cutSqG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      {/* Main Rectangle */}
      <rect x="52" y="42" width="286" height="118" rx="10" fill="url(#mainRectG)" stroke="#047857" strokeWidth="3" />
      {/* Corner Cutout */}
      <rect
        x={isRectCut ? 228 : 262}
        y="42"
        width={isRectCut ? 110 : 76}
        height={isRectCut ? 62 : 70}
        rx="6"
        fill="url(#cutSqG)"
        stroke="#B45309"
        strokeWidth="2.5"
        strokeDasharray="5 3"
      />
      <text
        x={isRectCut ? 283 : 300}
        y={isRectCut ? 68 : 72}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#92400E"
      >
        {cutLabel}
      </text>
      <text
        x={isRectCut ? 283 : 300}
        y={isRectCut ? 86 : 90}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#78350F"
      >
        {isRectCut ? `${cutW} × ${cutH} ${unit}` : `Cạnh ${cut} ${unit}`}
      </text>

      {/* Remaining area label */}
      <text x="158" y="114" textAnchor="middle" fontSize="13" fontWeight="800" fill="#064E3B">
        Phần còn lại = ? {unit}²
      </text>

      {/* Top length dimension */}
      <line x1="52" y1="26" x2="338" y2="26" stroke="#0369A1" strokeWidth="2.2" />
      <line x1="52" y1="20" x2="52" y2="32" stroke="#0369A1" strokeWidth="2.2" />
      <line x1="338" y1="20" x2="338" y2="32" stroke="#0369A1" strokeWidth="2.2" />
      <rect x="159" y="13" width="72" height="24" rx="8" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2" />
      <text x="195" y="29" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0369A1">
        {w} {unit}
      </text>

      {/* Right width dimension */}
      <line x1="358" y1="42" x2="358" y2="160" stroke="#D97706" strokeWidth="2.2" />
      <line x1="352" y1="42" x2="364" y2="42" stroke="#D97706" strokeWidth="2.2" />
      <line x1="352" y1="160" x2="364" y2="160" stroke="#D97706" strokeWidth="2.2" />
      <rect x="368" y="88" width="60" height="25" rx="8" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="2" />
      <text x="398" y="105" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">
        {h} {unit}
      </text>
    </svg>
  );
}

function TallyTableDiagram() {
  const cols = [
    { name: 'Đỏ', count: 3, fill: '#FFE4E6', stroke: '#E11D48', text: '#9F1239' },
    { name: 'Xanh', count: 5, fill: '#E0F2FE', stroke: '#0284C7', text: '#075985' },
    { name: 'Vàng', count: 2, fill: '#FEF3C7', stroke: '#D97706', text: '#92400E' },
  ];
  return (
    <svg viewBox="0 0 440 130" className="w-full max-w-[440px] h-auto" role="img" aria-label="Bảng kiểm đếm kết quả quay vòng quay 10 lần">
      <rect x="14" y="14" width="412" height="102" rx="14" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2.5" />
      <rect x="14" y="14" width="118" height="51" rx="12" fill="#EFF6FF" />
      <text x="73" y="45" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F2440">Màu</text>
      <text x="73" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F2440">Vạch ghi</text>
      <line x1="14" y1="65" x2="426" y2="65" stroke="#BBD9F5" strokeWidth="2" />
      <line x1="132" y1="14" x2="132" y2="116" stroke="#BBD9F5" strokeWidth="2" />

      {cols.map((c, idx) => {
        const x = 132 + idx * 98;
        const startX = x + 49 - ((c.count - 1) * 12) / 2;
        return (
          <g key={c.name}>
            {idx > 0 && <line x1={x} y1="14" x2={x} y2="116" stroke="#BBD9F5" strokeWidth="2" />}
            <rect x={x + 6} y="20" width="86" height="38" rx="10" fill={c.fill} stroke={c.stroke} strokeWidth="1.8" />
            <text x={x + 49} y="44" textAnchor="middle" fontSize="14" fontWeight="800" fill={c.text}>{c.name}</text>
            {Array.from({ length: c.count }).map((_, i) => (
              <line
                key={i}
                x1={startX + i * 12}
                y1="77"
                x2={startX + i * 12}
                y2="103"
                stroke="#0F2440"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function ShapeCardsDiagram() {
  // Sequence: ○ □ △ ○ △ □ △ ○ △ (9 cards, 4 triangles)
  const cards: Array<'circle' | 'square' | 'triangle'> = [
    'circle',
    'square',
    'triangle',
    'circle',
    'triangle',
    'square',
    'triangle',
    'circle',
    'triangle',
  ];
  return (
    <svg viewBox="0 0 470 96" className="w-full max-w-[470px] h-auto" role="img" aria-label="9 thẻ hình kết quả rút thẻ: tròn, vuông, tam giác">
      {cards.map((shape, i) => {
        const x = 12 + i * 50;
        return (
          <g key={i} transform={`translate(${x}, 18)`}>
            <rect x="0" y="0" width="44" height="58" rx="10" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2.5" />
            <text x="22" y="14" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">{i + 1}</text>
            {shape === 'circle' && (
              <circle cx="22" cy="36" r="12" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.8" />
            )}
            {shape === 'square' && (
              <rect x="11" y="25" width="22" height="22" rx="3" fill="#FDE68A" stroke="#D97706" strokeWidth="2.8" />
            )}
            {shape === 'triangle' && (
              <polygon points="22,23 34,46 10,46" fill="#FECDD3" stroke="#E11D48" strokeWidth="2.8" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function BasketballTableDiagram() {
  const results = ['Vào', 'Trượt', 'Vào', 'Vào', 'Trượt', 'Vào', 'Trượt', 'Vào'];
  return (
    <svg viewBox="0 0 490 112" className="w-full max-w-[490px] h-auto" role="img" aria-label="Bảng kết quả 8 lần ném bóng vào rổ của Nam">
      <rect x="8" y="12" width="474" height="88" rx="14" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2.5" />
      <rect x="8" y="12" width="84" height="88" rx="12" fill="#EFF6FF" />
      <text x="50" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0F2440">Lần ném</text>
      <text x="50" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0F2440">Kết quả</text>
      <line x1="8" y1="56" x2="482" y2="56" stroke="#BBD9F5" strokeWidth="2" />
      <line x1="92" y1="12" x2="92" y2="100" stroke="#BBD9F5" strokeWidth="2" />

      {results.map((res, idx) => {
        const x = 92 + idx * 48.75;
        const isIn = res === 'Vào';
        return (
          <g key={idx}>
            {idx > 0 && <line x1={x} y1="12" x2={x} y2="100" stroke="#E2E8F0" strokeWidth="1.5" />}
            <text x={x + 24.3} y="40" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0369A1">
              {idx + 1}
            </text>
            <rect
              x={x + 4}
              y="64"
              width="40.5"
              height="26"
              rx="7"
              fill={isIn ? '#D1FAE5' : '#FFE4E6'}
              stroke={isIn ? '#10B981' : '#FB7185'}
              strokeWidth="1.6"
            />
            <text
              x={x + 24.3}
              y="81"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={isIn ? '#065F46' : '#9F1239'}
            >
              {res}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function VietnamMap2025Diagram() {
  return (
    <svg
      viewBox="0 0 460 320"
      className="w-full max-w-[460px] h-auto"
      role="img"
      aria-label="Lược đồ hành chính Việt Nam năm 2025 thể hiện vị trí Hà Nội, Đà Nẵng, Thành phố Hồ Chí Minh và Cần Thơ"
    >
      <defs>
        <linearGradient id="vnSea25" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
        <linearGradient id="vnNorthG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="vnCentralG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id="vnSouthG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FECDD3" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>

      {/* Ocean backdrop */}
      <rect x="8" y="8" width="444" height="304" rx="18" fill="url(#vnSea25)" stroke="#0284C7" strokeWidth="2.5" />
      {/* Neighboring landmass silhouette */}
      <path d="M8 8 L225 8 L192 52 L144 64 L118 118 L170 170 L176 225 L132 256 L8 256 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="64" y="102" fontSize="11" fontWeight="700" fill="#64748B">LÀO</text>
      <text x="58" y="218" fontSize="11" fontWeight="700" fill="#64748B">CAM-PU-CHIA</text>
      <text x="200" y="26" fontSize="11" fontWeight="700" fill="#64748B">TRUNG QUỐC</text>

      {/* Vietnam S-shaped stylized 3-region landmass with 3D drop shadow */}
      <g transform="translate(3, 4)" opacity="0.22">
        <path d="M126 30 L196 34 L214 68 L188 94 L166 112 L196 142 L222 178 L216 226 L184 260 L152 292 L138 274 L162 246 L176 218 L184 180 L152 134 L126 98 L108 64 Z" fill="#0F172A" />
      </g>

      {/* Miền Bắc */}
      <path d="M126 30 L196 34 L214 68 L188 94 L166 112 L138 102 L108 64 Z" fill="url(#vnNorthG)" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      {/* Miền Trung */}
      <path d="M138 102 L166 112 L196 142 L222 178 L216 218 L184 216 L184 180 L152 134 Z" fill="url(#vnCentralG)" stroke="#065F46" strokeWidth="2" strokeLinejoin="round" />
      {/* Miền Nam */}
      <path d="M184 216 L216 218 L212 242 L184 260 L152 292 L138 274 L162 246 Z" fill="url(#vnSouthG)" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />

      {/* City Markers */}
      {/* Hà Nội */}
      <circle cx="170" cy="64" r="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
      <text x="182" y="61" fontSize="11" fontWeight="800" fill="#7F1D1D">★ HÀ NỘI</text>
      {/* Hải Phòng */}
      <circle cx="192" cy="72" r="4" fill="#0F2440" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="200" y="77" fontSize="10" fontWeight="700" fill="#0F2440">Hải Phòng</text>
      {/* Huế */}
      <circle cx="188" cy="146" r="4" fill="#0F2440" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="197" y="148" fontSize="10.5" fontWeight="700" fill="#0F2440">Huế</text>
      {/* Đà Nẵng */}
      <circle cx="201" cy="160" r="4.5" fill="#0F2440" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="210" y="164" fontSize="10.5" fontWeight="800" fill="#0F2440">Đà Nẵng</text>

      {/* TP. Hồ Chí Minh (highlighted + coastal) */}
      <circle cx="188" cy="242" r="6.5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2.2" />
      <rect x="202" y="230" width="136" height="22" rx="7" fill="#FFFFFF" stroke="#E11D48" strokeWidth="1.8" />
      <text x="270" y="245" textAnchor="middle" fontSize="11" fontWeight="800" fill="#BE123C">
        TP. HỒ CHÍ MINH
      </text>

      {/* Cần Thơ */}
      <circle cx="164" cy="264" r="4.5" fill="#0F2440" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="155" y="271" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#0F2440">Cần Thơ</text>

      {/* Sea & Archipelagos */}
      <text x="294" y="138" fontSize="14" fontWeight="800" fill="#0369A1" letterSpacing="2">BIỂN ĐÔNG</text>
      <circle cx="282" cy="168" r="3" fill="#0284C7" />
      <text x="290" y="172" fontSize="10" fontWeight="700" fill="#075985">QĐ. Hoàng Sa</text>
      <circle cx="316" cy="266" r="3" fill="#0284C7" />
      <text x="324" y="270" fontSize="10" fontWeight="700" fill="#075985">QĐ. Trường Sa</text>

      {/* Compass Rose (Top-Right) */}
      <g transform="translate(394, 58)">
        <circle cx="0" cy="0" r="32" fill="#FFFFFF" fillOpacity="0.9" stroke="#0284C7" strokeWidth="2" />
        <polygon points="0,-24 5,-5 0,-8 -5,-5" fill="#DC2626" />
        <polygon points="0,24 5,5 0,8 -5,5" fill="#0369A1" />
        <polygon points="24,0 5,5 8,0 5,-5" fill="#64748B" />
        <polygon points="-24,0 -5,5 -8,0 -5,-5" fill="#64748B" />
        <text x="0" y="-26" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">Bắc</text>
        <text x="0" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369A1">Nam</text>
        <text x="31" y="4" textAnchor="start" fontSize="9.5" fontWeight="800" fill="#334155">Đ</text>
        <text x="-31" y="4" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#334155">T</text>
      </g>
    </svg>
  );
}

function SouthVietnamMap2025Diagram() {
  return (
    <svg
      viewBox="0 0 470 300"
      className="w-full max-w-[470px] h-auto"
      role="img"
      aria-label="Trích bản đồ hành chính miền Nam Việt Nam năm 2025 cho thấy TP. Hồ Chí Minh giáp Tây Ninh, Đồng Nai và Biển Đông"
    >
      <defs>
        <linearGradient id="sSeaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>
      {/* Sea Background */}
      <rect x="8" y="8" width="454" height="284" rx="18" fill="url(#sSeaGrad)" stroke="#0284C7" strokeWidth="2.5" />

      {/* Cambodia landmass on upper-left */}
      <path d="M8 8 L224 8 L214 66 L184 114 L138 148 L108 184 L8 184 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.6" />
      <text x="74" y="86" fontSize="12" fontWeight="700" fill="#64748B">CAM-PU-CHIA</text>

      {/* Upper Central Highlands / South Central provinces */}
      <path d="M224 14 L276 14 L288 52 L222 54 Z" fill="#FECACA" stroke="#7F1D1D" strokeWidth="1.5" />
      <text x="252" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7F1D1D">QUẢNG NGÃI</text>

      <path d="M222 54 L288 52 L294 94 L216 94 Z" fill="#D9F99D" stroke="#3F6212" strokeWidth="1.5" />
      <text x="256" y="77" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#365314">GIA LAI</text>

      <path d="M216 94 L294 94 L298 134 L210 132 Z" fill="#FEF08A" stroke="#854D0E" strokeWidth="1.5" />
      <text x="254" y="118" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713F12">ĐẮK LẮK</text>

      <path d="M266 132 L318 134 L310 174 L262 168 Z" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.5" />
      <text x="290" y="151" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7C2D12">KHÁNH</text>
      <text x="290" y="162" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7C2D12">HOÀ</text>

      {/* Lâm Đồng */}
      <path d="M210 132 L266 132 L262 174 L220 184 L208 162 Z" fill="#A7F3D0" stroke="#065F46" strokeWidth="1.6" />
      <text x="237" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#064E3B">LÂM</text>
      <text x="237" y="167" textAnchor="middle" fontSize="9" fontWeight="800" fill="#064E3B">ĐỒNG</text>

      {/* ĐỒNG NAI (Directly bordering TP.HCM to the North/Northeast) */}
      <path d="M178 132 L210 132 L222 184 L196 196 L176 172 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
      <text x="197" y="159" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#92400E">ĐỒNG</text>
      <text x="197" y="171" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#92400E">NAI</text>

      {/* TÂY NINH (Directly bordering TP.HCM to the West/Northwest) */}
      <path d="M138 148 L178 144 L176 196 L142 196 L134 172 Z" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2.2" />
      <text x="157" y="169" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9D174D">TÂY</text>
      <text x="157" y="181" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9D174D">NINH</text>

      {/* TP. HỒ CHÍ MINH (Highlighted, bordering Tây Ninh, Đồng Nai & Biển Đông) */}
      <path d="M170 176 L198 176 L220 194 L210 220 L178 216 L168 196 Z" fill="#FB7185" stroke="#881337" strokeWidth="2.8" />
      <circle cx="190" cy="196" r="4.5" fill="#FFFFFF" stroke="#881337" strokeWidth="2" />
      <line x1="208" y1="202" x2="248" y2="210" stroke="#881337" strokeWidth="2" />
      <rect x="248" y="196" width="124" height="26" rx="8" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
      <text x="310" y="213" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#BE123C">
        TP. HỒ CHÍ MINH
      </text>

      {/* Mekong Delta Provinces (wider polygons + 2-line labels so zero overlap) */}
      <path d="M98 182 L138 184 L138 218 L96 216 Z" fill="#FED7AA" stroke="#C2410C" strokeWidth="1.5" />
      <text x="117" y="198" textAnchor="middle" fontSize="8" fontWeight="700" fill="#9A3412">AN</text>
      <text x="117" y="209" textAnchor="middle" fontSize="8" fontWeight="700" fill="#9A3412">GIANG</text>

      <path d="M138 194 L178 196 L176 222 L138 220 Z" fill="#BBF7D0" stroke="#15803D" strokeWidth="1.5" />
      <text x="158" y="206" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#14532D">ĐỒNG</text>
      <text x="158" y="216" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#14532D">THÁP</text>

      <path d="M150 221 L194 222 L188 248 L150 247 Z" fill="#FDE68A" stroke="#A16207" strokeWidth="1.5" />
      <text x="171" y="233" textAnchor="middle" fontSize="8" fontWeight="700" fill="#713F12">VĨNH</text>
      <text x="171" y="243" textAnchor="middle" fontSize="8" fontWeight="700" fill="#713F12">LONG</text>

      <path d="M108 217 L150 220 L150 248 L112 247 Z" fill="#A5F3FC" stroke="#0E7490" strokeWidth="1.5" />
      <text x="130" y="232" textAnchor="middle" fontSize="8" fontWeight="800" fill="#155E75">CẦN</text>
      <text x="130" y="242" textAnchor="middle" fontSize="8" fontWeight="800" fill="#155E75">THƠ</text>

      <path d="M106 247 L148 248 L134 282 L102 272 Z" fill="#DDD6FE" stroke="#6D28D9" strokeWidth="1.5" />
      <text x="124" y="266" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#5B21B6">CÀ MAU</text>

      {/* Seas & Islands */}
      <text x="366" y="138" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0369A1" letterSpacing="2">
        BIỂN ĐÔNG
      </text>
      <text x="58" y="246" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">
        VỊNH THÁI LAN
      </text>
      <circle cx="82" cy="212" r="3" fill="#0284C7" />
      <text x="76" y="216" textAnchor="end" fontSize="8.5" fontWeight="700" fill="#075985">Phú Quốc</text>
      <circle cx="194" cy="264" r="3" fill="#0284C7" />
      <text x="202" y="268" fontSize="8.5" fontWeight="700" fill="#075985">QĐ. Côn Sơn</text>
      <circle cx="384" cy="256" r="3.5" fill="#0284C7" />
      <text x="384" y="274" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#075985">QĐ. Trường Sa</text>
    </svg>
  );
}

function NgocLuDrumDiagram() {
  return (
    <svg viewBox="0 0 470 215" className="w-full max-w-[470px] h-auto" role="img" aria-label="4 hoa văn trên mặt trống đồng Ngọc Lũ: thuyền, giã gạo, thổi kèn nhảy múa, nhà sàn mái cong">
      <defs>
        <linearGradient id="bronzeBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
      </defs>
      {/* 4 Motif Cards */}
      {/* a) Hình thuyền */}
      <g transform="translate(10, 10)">
        <rect x="0" y="0" width="218" height="92" rx="14" fill="url(#bronzeBg)" stroke="#B45309" strokeWidth="2.2" />
        <path d="M28 56 Q109 78 190 56 Q178 44 168 48 Q109 64 50 48 Q40 44 28 56 Z" fill="#92400E" />
        {[66, 94, 122, 150].map((px) => (
          <g key={px}>
            <circle cx={px} cy="34" r="4.5" fill="#78350F" />
            <line x1={px} y1="39" x2={px} y2="54" stroke="#78350F" strokeWidth="3" />
            <line x1={px} y1="44" x2={px - 10} y2="62" stroke="#B45309" strokeWidth="2" />
          </g>
        ))}
        <text x="109" y="83" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350F">
          a) Hình thuyền chèo
        </text>
      </g>

      {/* b) Hình người giã gạo */}
      <g transform="translate(242, 10)">
        <rect x="0" y="0" width="218" height="92" rx="14" fill="url(#bronzeBg)" stroke="#B45309" strokeWidth="2.2" />
        {/* Mortar */}
        <path d="M95 50 L123 50 L118 66 L100 66 Z" fill="#92400E" />
        {/* Two people pounding rice */}
        <circle cx="76" cy="26" r="5" fill="#78350F" />
        <line x1="76" y1="32" x2="76" y2="62" stroke="#78350F" strokeWidth="3.5" />
        <line x1="82" y1="36" x2="104" y2="54" stroke="#B45309" strokeWidth="2.8" />
        <circle cx="142" cy="26" r="5" fill="#78350F" />
        <line x1="142" y1="32" x2="142" y2="62" stroke="#78350F" strokeWidth="3.5" />
        <line x1="136" y1="36" x2="114" y2="54" stroke="#B45309" strokeWidth="2.8" />
        <text x="109" y="83" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350F">
          b) Hình người giã gạo
        </text>
      </g>

      {/* c) Hình người thổi kèn, nhảy múa */}
      <g transform="translate(10, 114)">
        <rect x="0" y="0" width="218" height="92" rx="14" fill="url(#bronzeBg)" stroke="#B45309" strokeWidth="2.2" />
        {[58, 109, 160].map((px, i) => (
          <g key={px}>
            <path d={`M${px - 8} 20 Q${px} 12 ${px + 8} 20`} fill="none" stroke="#B45309" strokeWidth="2.5" />
            <circle cx={px} cy="28" r="5" fill="#78350F" />
            <path d={`M${px} 33 L${px - 9} 58 L${px + 9} 58 Z`} fill="#92400E" />
            <line x1={px + 6} y1="38" x2={px + 18} y2={i === 1 ? 30 : 42} stroke="#78350F" strokeWidth="2.5" />
          </g>
        ))}
        <text x="109" y="82" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350F">
          c) Hình người thổi kèn, nhảy múa
        </text>
      </g>

      {/* d) Hình nhà sàn mái cong */}
      <g transform="translate(242, 114)">
        <rect x="0" y="0" width="218" height="92" rx="14" fill="url(#bronzeBg)" stroke="#B45309" strokeWidth="2.2" />
        {/* Curved saddle roof */}
        <path d="M52 24 Q109 42 166 24 L154 46 L64 46 Z" fill="#92400E" stroke="#78350F" strokeWidth="2" />
        {/* Stilts */}
        {[72, 96, 122, 146].map((sx) => (
          <line key={sx} x1={sx} y1="46" x2={sx} y2="66" stroke="#78350F" strokeWidth="3" />
        ))}
        <line x1="62" y1="54" x2="156" y2="54" stroke="#B45309" strokeWidth="3" />
        <text x="109" y="82" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350F">
          d) Hình nhà sàn mái cong
        </text>
      </g>
    </svg>
  );
}

function DenHungMapDiagram() {
  return (
    <svg
      viewBox="0 0 470 255"
      className="w-full max-w-[470px] h-auto"
      role="img"
      aria-label="Sơ đồ khu di tích Đền Hùng: Đền Thượng ở trên cùng, Đền Trung ngay dưới Đền Thượng, Đền Hạ và Đền Giếng ở bên phải Đền Hạ"
    >
      <defs>
        <linearGradient id="hillBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#D9F99D" />
        </linearGradient>
        <linearGradient id="templeRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="454" height="239" rx="18" fill="url(#hillBg)" stroke="#65A30D" strokeWidth="2.5" />

      {/* Winding Mountain Path connecting sites */}
      <path
        d="M114 198 C134 176 150 156 196 144 C228 136 226 112 206 94 C190 80 194 56 206 46 C230 34 268 42 296 58 M206 144 C242 152 266 156 292 156 C322 156 350 156 376 156"
        fill="none"
        stroke="#D97706"
        strokeWidth="5"
        strokeDasharray="8 5"
        strokeLinecap="round"
      />

      {/* Đền Thượng (Top Center) */}
      <g transform="translate(154, 18)">
        <rect x="0" y="0" width="104" height="44" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.2" />
        <path d="M16 14 Q52 4 88 14 L82 20 L22 20 Z" fill="url(#templeRoof)" />
        <text x="52" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#9F1239">
          Đền Thượng
        </text>
      </g>

      {/* Lăng Vua Hùng (Top Right of Đền Thượng) */}
      <g transform="translate(284, 34)">
        <rect x="0" y="0" width="124" height="38" rx="10" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <text x="62" y="23" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
          Lăng Vua Hùng
        </text>
      </g>

      {/* Đền Trung (Immediately below Đền Thượng) */}
      <g transform="translate(154, 82)">
        <rect x="0" y="0" width="104" height="44" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
        <path d="M16 14 Q52 4 88 14 L82 20 L22 20 Z" fill="url(#templeRoof)" />
        <text x="52" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0369A1">
          Đền Trung
        </text>
      </g>

      {/* Cổng Đền Hùng (Lower Left) */}
      <g transform="translate(24, 134)">
        <rect x="0" y="0" width="112" height="40" rx="10" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
        <text x="56" y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">
          Cổng Đền Hùng
        </text>
      </g>

      {/* Bảo tàng Hùng Vương (Bottom Left) */}
      <g transform="translate(88, 192)">
        <rect x="0" y="0" width="144" height="38" rx="10" fill="#EFF6FF" stroke="#0284C7" strokeWidth="2" />
        <text x="72" y="23" textAnchor="middle" fontSize="11" fontWeight="800" fill="#075985">
          Bảo tàng Hùng Vương
        </text>
      </g>

      {/* Đền Hạ (Below-Right of Đền Trung) */}
      <g transform="translate(230, 136)">
        <rect x="0" y="0" width="94" height="44" rx="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.2" />
        <path d="M14 14 Q47 4 80 14 L74 20 L20 20 Z" fill="url(#templeRoof)" />
        <text x="47" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#9F1239">
          Đền Hạ
        </text>
      </g>

      {/* Đền Giếng (To the Right of Đền Hạ) */}
      <g transform="translate(348, 136)">
        <rect x="0" y="0" width="98" height="44" rx="10" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
        <path d="M14 14 Q49 4 84 14 L78 20 L20 20 Z" fill="url(#templeRoof)" />
        <text x="49" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#065F46">
          Đền Giếng
        </text>
      </g>

      <text x="348" y="226" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#365314">
        Sơ đồ Khu di tích Đền Hùng (Núi Nghĩa Lĩnh, Phú Thọ)
      </text>
    </svg>
  );
}

