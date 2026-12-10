/**
 * The built-in certificate templates: each = a background drawn in SVG (fixed colours — it's printed paper, the same in
 * light and dark mode) + a starting layout of elements the designer can move and restyle.
 */
import { useId } from 'react';
import { CERT_H, CERT_W, CX, lineEl, sealEl, signaturePair, textEl } from './certModel';

const W = CERT_W;
const H = CERT_H;

/* ---------------------------------------------------------------- shared drawing bits */

/** A corner ornament drawn for the top-left corner; the others are mirrored copies */
function Corners({ children, inset = 0 }) {
  const at = [
    `translate(${inset} ${inset})`,
    `translate(${W - inset} ${inset}) scale(-1 1)`,
    `translate(${W - inset} ${H - inset}) scale(-1 -1)`,
    `translate(${inset} ${H - inset}) scale(1 -1)`,
  ];
  return at.map((t) => (
    <g key={t} transform={t}>
      {children}
    </g>
  ));
}

/** Concentric rings — a faint guilloché-style watermark */
function Rosette({ cx = CX, cy = H / 2, r = 230, color, opacity = 0.07, rings = 14 }) {
  return (
    <g opacity={opacity} fill="none" stroke={color} strokeWidth="1">
      {Array.from({ length: rings }, (_, i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.62} transform={`rotate(${(i * 180) / rings} ${cx} ${cy})`} />
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- 1. Heritage (navy & gold) */
function HeritageBg({ p }) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}hg-paper`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="1" stopColor="#f6efdc" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${p}hg-paper)`} />
      <Rosette color="#b5a46a" opacity={0.09} />
      <rect x="22" y="22" width={W - 44} height={H - 44} fill="none" stroke="#0c447c" strokeWidth="10" />
      <rect x="40" y="40" width={W - 80} height={H - 80} fill="none" stroke="#b5a46a" strokeWidth="1.6" />
      <rect x="47" y="47" width={W - 94} height={H - 94} fill="none" stroke="#b5a46a" strokeWidth="0.6" />
      <Corners inset={40}>
        <path d="M12 70 V12 H70" fill="none" stroke="#b5a46a" strokeWidth="2" />
        <path d="M20 46 C20 30 30 20 46 20 M20 46 C34 46 46 34 46 20" fill="none" stroke="#b5a46a" strokeWidth="1.3" />
        <circle cx="20" cy="20" r="3.5" fill="#b5a46a" />
      </Corners>
    </>
  );
}
const heritage = () => [
  textEl('Certificate', { y: 104, w: 700, font: 'Cinzel', size: 46, weight: 600, color: '#0c447c', spacing: 12, upper: true }),
  textEl('of Completion', { y: 166, w: 500, font: 'Great Vibes', size: 42, color: '#a8842f' }),
  textEl('This is to certify that', { y: 258, w: 600, font: 'Montserrat', size: 13, color: '#8a8172', spacing: 4, upper: true }),
  textEl('{Participant name}', { y: 286, w: 900, font: 'Playfair Display', size: 58, color: '#042c53' }),
  lineEl({ y: 372, w: 440, color: '#b5a46a' }),
  textEl('has successfully completed the program', { y: 394, w: 800, font: 'Lora', size: 17, color: '#57534e', italic: true }),
  textEl('{Program}', { y: 424, w: 880, font: 'Playfair Display', size: 30, weight: 600, color: '#1c1917' }),
  textEl('on {Completion date}', { y: 472, w: 500, font: 'Lora', size: 15, color: '#78716c' }),
  ...signaturePair(548, [270, W - 270], { ink: '#042c53', lineColor: '#b5a46a' }),
  sealEl({ y: 548, w: 112, tone: 'gold' }),
  textEl('Certificate ID · {Certificate ID}', { y: 706, w: 420, font: 'Montserrat', size: 10, color: '#a8a29e', spacing: 1 }),
];

/* ---------------------------------------------------------------- 2. Royal emerald */
function EmeraldBg({ p }) {
  return (
    <>
      <defs>
        <pattern id={`${p}em-band`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="#0f3d2e" />
          <rect x="7" y="7" width="8" height="8" fill="none" stroke="#c9a85a" strokeWidth="0.9" opacity="0.55" />
        </pattern>
        <radialGradient id={`${p}em-paper`} cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#f5efdd" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${p}em-band)`} />
      <rect x="44" y="44" width={W - 88} height={H - 88} fill={`url(#${p}em-paper)`} />
      <rect x="36" y="36" width={W - 72} height={H - 72} fill="none" stroke="#c9a85a" strokeWidth="2" />
      <rect x="58" y="58" width={W - 116} height={H - 116} fill="none" stroke="#c9a85a" strokeWidth="1" />
      <rect x="64" y="64" width={W - 128} height={H - 128} fill="none" stroke="#0f3d2e" strokeWidth="0.6" opacity="0.5" />
      <Rosette color="#0f3d2e" opacity={0.05} r={250} />
      <Corners inset={44}>
        <circle cx="0" cy="0" r="30" fill="#0f3d2e" stroke="#c9a85a" strokeWidth="2" />
        <circle cx="0" cy="0" r="20" fill="none" stroke="#c9a85a" strokeWidth="1" />
        <path d="M0 -10 L4 0 L0 10 L-4 0 Z" fill="#c9a85a" transform="rotate(45)" />
      </Corners>
    </>
  );
}
const emerald = () => [
  textEl('Certificate of Achievement', { y: 112, w: 900, font: 'Cormorant Garamond', size: 56, weight: 600, color: '#0f3d2e' }),
  textEl('Proudly presented to', { y: 208, w: 600, font: 'Montserrat', size: 12, color: '#a08a4a', spacing: 5, upper: true }),
  textEl('{Participant name}', { y: 230, w: 900, font: 'Great Vibes', size: 78, color: '#0f3d2e' }),
  lineEl({ y: 340, w: 460, color: '#c9a85a' }),
  textEl('for successfully completing', { y: 360, w: 700, font: 'Cormorant Garamond', size: 21, italic: true, color: '#4a5a52' }),
  textEl('{Program}', { y: 392, w: 880, font: 'Cormorant Garamond', size: 34, weight: 700, color: '#0f3d2e' }),
  textEl('Awarded on {Completion date}', { y: 450, w: 600, font: 'Montserrat', size: 12, color: '#7a8a82', spacing: 3, upper: true }),
  ...signaturePair(552, [260, W - 260], { ink: '#0f3d2e', lineColor: '#c9a85a' }),
  sealEl({ y: 520, w: 112, tone: 'emerald' }),
  textEl('{Certificate ID}', { y: 694, w: 400, font: 'Montserrat', size: 10, color: '#9aa69f', spacing: 1 }),
];

/* ---------------------------------------------------------------- 3. Modern band */
function ModernBg({ p }) {
  return (
    <>
      <defs>
        <linearGradient id={`${p}mo-band`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#0c447c" />
          <stop offset="1" stopColor="#031d38" />
        </linearGradient>
        <pattern id={`${p}mo-lines`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="18" stroke="#fff" strokeWidth="1" opacity="0.06" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="#ffffff" />
      <rect width="320" height={H} fill={`url(#${p}mo-band)`} />
      <rect width="320" height={H} fill={`url(#${p}mo-lines)`} />
      <circle cx="60" cy={H - 40} r="190" fill="none" stroke="#85b7eb" strokeOpacity="0.18" strokeWidth="1.5" />
      <circle cx="60" cy={H - 40} r="140" fill="none" stroke="#85b7eb" strokeOpacity="0.12" strokeWidth="1.5" />
      <rect x="320" width="6" height={H} fill="#378add" />
      <circle cx={W - 90} cy="90" r="160" fill="#378add" opacity="0.05" />
      <circle cx={W - 30} cy="40" r="90" fill="#378add" opacity="0.05" />
    </>
  );
}
const modern = () => [
  textEl('LearnNext', { x: 48, y: 58, w: 240, align: 'left', font: 'Poppins', size: 30, weight: 600, color: '#ffffff' }),
  textEl('by BYLD Group', { x: 48, y: 100, w: 240, align: 'left', font: 'Poppins', size: 13, color: '#9fbbe0' }),
  sealEl({ x: 95, y: 560, w: 130, tone: 'sky' }),
  textEl('Certificate of completion', { x: 400, y: 168, w: 640, align: 'left', font: 'Montserrat', size: 14, weight: 600, color: '#185fa5', spacing: 5, upper: true }),
  textEl('{Participant name}', { x: 400, y: 206, w: 680, align: 'left', font: 'Poppins', size: 54, weight: 600, color: '#1c1917' }),
  lineEl({ x: 400, y: 300, w: 80, thickness: 5, color: '#378add' }),
  textEl('has successfully completed {Program} on {Completion date}.', { x: 400, y: 328, w: 620, align: 'left', font: 'Poppins', size: 17, color: '#57534e', lineHeight: 1.6 }),
  ...signaturePair(520, [515, 805], { ink: '#1c1917', lineColor: '#a8a29e', font: 'Poppins' }),
  textEl('Certificate ID {Certificate ID}', { x: 400, y: 708, w: 420, align: 'left', font: 'Montserrat', size: 10, color: '#a8a29e', spacing: 1 }),
];

/* ---------------------------------------------------------------- 4. Minimal */
function MinimalBg() {
  return (
    <>
      <rect width={W} height={H} fill="#ffffff" />
      <rect x="28" y="28" width={W - 56} height={H - 56} fill="none" stroke="#d6d3d1" strokeWidth="1" />
      <rect x="36" y="36" width={W - 72} height={H - 72} fill="none" stroke="#e7e5e4" strokeWidth="0.6" />
      <circle cx={CX} cy="130" r="36" fill="none" stroke="#a8a29e" strokeWidth="1" />
    </>
  );
}
const minimal = () => [
  textEl('LN', { y: 113, w: 100, font: 'Cormorant Garamond', size: 28, weight: 500, color: '#44403c', spacing: 3 }),
  textEl('Certificate of completion', { y: 214, w: 700, font: 'Montserrat', size: 13, color: '#a8a29e', spacing: 8, upper: true }),
  textEl('{Participant name}', { y: 252, w: 900, font: 'Montserrat', size: 52, weight: 300, color: '#1c1917' }),
  textEl('{Program}', { y: 342, w: 800, font: 'Montserrat', size: 19, color: '#78716c' }),
  textEl('{Completion date}', { y: 374, w: 500, font: 'Montserrat', size: 13, color: '#a8a29e' }),
  ...signaturePair(520, [CX - 200, CX + 200], { ink: '#57534e', lineColor: '#d6d3d1' }),
  textEl('{Certificate ID}', { x: W - 380, y: 724, w: 320, align: 'right', font: 'Montserrat', size: 10, color: '#c8c4c0', spacing: 1 }),
];

/* ---------------------------------------------------------------- 5. Gold ribbon */
function RibbonBg({ p }) {
  const corner = (
    <>
      <polygon points="0,0 390,0 0,270" fill="#1c1917" />
      <polygon points="390,0 438,0 0,303 0,270" fill={`url(#${p}rb-gold)`} />
      <polygon points="456,0 466,0 0,322 0,315" fill="#1c1917" />
    </>
  );
  return (
    <>
      <defs>
        <linearGradient id={`${p}rb-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d98b" />
          <stop offset="0.5" stopColor="#c99a37" />
          <stop offset="1" stopColor="#f0d27c" />
        </linearGradient>
        <pattern id={`${p}rb-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#1c1917" opacity="0.06" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="#ffffff" />
      <rect width={W} height={H} fill={`url(#${p}rb-dots)`} />
      {corner}
      <g transform={`rotate(180 ${CX} ${H / 2})`}>{corner}</g>
      <rect x="22" y="22" width={W - 44} height={H - 44} fill="none" stroke="#c99a37" strokeWidth="1" opacity="0.6" />
    </>
  );
}
const ribbon = () => [
  textEl('Certificate', { y: 140, w: 800, font: 'Montserrat', size: 58, weight: 700, color: '#1c1917', spacing: 9, upper: true }),
  textEl('of Achievement', { y: 216, w: 600, font: 'Montserrat', size: 17, weight: 500, color: '#b8892b', spacing: 10, upper: true }),
  textEl('This certificate is proudly presented to', { y: 288, w: 700, font: 'Montserrat', size: 12, color: '#78716c', spacing: 4, upper: true }),
  textEl('{Participant name}', { y: 312, w: 900, font: 'Great Vibes', size: 76, color: '#1c1917' }),
  lineEl({ y: 414, w: 470, color: '#c99a37' }),
  textEl('for successfully completing {Program} on {Completion date}', { y: 434, w: 760, font: 'Montserrat', size: 15, color: '#57534e', lineHeight: 1.6 }),
  sealEl({ x: W - 230, y: 56, w: 128, tone: 'gold', label: 'Award' }),
  ...signaturePair(560, [CX - 220, CX + 220], { ink: '#1c1917', lineColor: '#c99a37' }),
  textEl('{Certificate ID}', { y: 714, w: 400, font: 'Montserrat', size: 10, color: '#a8a29e', spacing: 1 }),
];

/* ---------------------------------------------------------------- 6. Ocean waves */
function WavesBg({ p }) {
  const top = (
    <>
      <path d={`M0 0 H${W} V96 C930 160 720 40 500 96 C310 144 160 70 0 118 Z`} fill={`url(#${p}wv-a)`} opacity="0.35" />
      <path d={`M0 0 H${W} V66 C900 118 700 18 480 70 C290 116 140 46 0 90 Z`} fill={`url(#${p}wv-b)`} opacity="0.85" />
      <path d={`M0 0 H${W} V34 C880 72 660 0 450 40 C270 74 130 24 0 54 Z`} fill={`url(#${p}wv-a)`} />
    </>
  );
  return (
    <>
      <defs>
        <linearGradient id={`${p}wv-a`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0ea5a4" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`${p}wv-b`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="#ffffff" />
      {top}
      <g transform={`rotate(180 ${CX} ${H / 2})`}>{top}</g>
    </>
  );
}
const waves = () => [
  textEl('Certificate', { y: 146, w: 700, font: 'Playfair Display', size: 58, weight: 700, color: '#0f4c75' }),
  textEl('of Completion', { y: 224, w: 600, font: 'Montserrat', size: 14, weight: 500, color: '#0ea5a4', spacing: 8, upper: true }),
  textEl('awarded to', { y: 276, w: 400, font: 'Lora', size: 17, italic: true, color: '#64748b' }),
  textEl('{Participant name}', { y: 300, w: 900, font: 'Dancing Script', size: 66, weight: 600, color: '#0f172a' }),
  lineEl({ y: 396, w: 460, color: '#0ea5a4' }),
  textEl('for completing {Program} on {Completion date}', { y: 416, w: 760, font: 'Lora', size: 17, color: '#475569', lineHeight: 1.6 }),
  ...signaturePair(500, [CX - 220, CX + 220], { ink: '#0f172a', lineColor: '#7dd3c8' }),
  textEl('{Certificate ID}', { y: 640, w: 400, font: 'Montserrat', size: 10, color: '#94a3b8', spacing: 1 }),
];

/* ---------------------------------------------------------------- 7. Burgundy heritage */
function BurgundyBg({ p }) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}bg-paper`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#fbf6ec" />
          <stop offset="1" stopColor="#efe2c9" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${p}bg-paper)`} />
      <rect x="20" y="20" width={W - 40} height={H - 40} fill="none" stroke="#6b1d2a" strokeWidth="3.5" />
      <rect x="31" y="31" width={W - 62} height={H - 62} fill="none" stroke="#6b1d2a" strokeWidth="1" />
      <rect x="37" y="37" width={W - 74} height={H - 74} fill="none" stroke="#a5774a" strokeWidth="0.6" />
      <Corners inset={31}>
        <path d="M0 64 A64 64 0 0 0 64 0" fill="none" stroke="#6b1d2a" strokeWidth="1.4" />
        <path d="M0 44 A44 44 0 0 0 44 0" fill="none" stroke="#a5774a" strokeWidth="1" />
        <path d="M18 18 l9 -9 l9 9 l-9 9 Z" fill="#6b1d2a" />
      </Corners>
      {/* Top & bottom centre flourishes */}
      {[46, H - 46].map((y, i) => (
        <g key={y} transform={`translate(${CX} ${y}) ${i ? 'scale(1 -1)' : ''}`} fill="none" stroke="#a5774a" strokeWidth="1.2">
          <path d="M-120 0 C-80 0 -60 -14 -30 -14 C-12 -14 -8 0 0 0 C8 0 12 -14 30 -14 C60 -14 80 0 120 0" />
          <path d="M-6 6 L0 0 L6 6 L0 12 Z" fill="#6b1d2a" stroke="none" />
        </g>
      ))}
    </>
  );
}
const burgundy = () => [
  textEl('Certificate of Excellence', { y: 112, w: 900, font: 'Libre Baskerville', size: 44, color: '#6b1d2a' }),
  textEl('This is presented to', { y: 206, w: 600, font: 'Libre Baskerville', size: 15, italic: true, color: '#8b6f5c' }),
  textEl('{Participant name}', { y: 232, w: 900, font: 'Pinyon Script', size: 70, color: '#3b0f17' }),
  lineEl({ y: 340, w: 480, color: '#a5774a' }),
  textEl('in recognition of successfully completing', { y: 362, w: 700, font: 'Libre Baskerville', size: 15, color: '#5c4a3e' }),
  textEl('{Program}', { y: 392, w: 880, font: 'Libre Baskerville', size: 27, weight: 700, color: '#6b1d2a' }),
  textEl('on {Completion date}', { y: 440, w: 500, font: 'Libre Baskerville', size: 14, italic: true, color: '#8b6f5c' }),
  ...signaturePair(556, [270, W - 270], { ink: '#3b0f17', lineColor: '#a5774a', font: 'Libre Baskerville' }),
  sealEl({ y: 520, w: 112, tone: 'rose' }),
  textEl('{Certificate ID}', { y: 700, w: 400, font: 'Libre Baskerville', size: 10, color: '#a89080', spacing: 1 }),
];

/* ---------------------------------------------------------------- 8. Midnight art deco */
function MidnightBg({ p }) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}mn-sky`} cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor="#172a55" />
          <stop offset="1" stopColor="#0a1430" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${p}mn-sky)`} />
      <rect x="26" y="26" width={W - 52} height={H - 52} fill="none" stroke="#c9a45c" strokeWidth="1.6" />
      <rect x="36" y="36" width={W - 72} height={H - 72} fill="none" stroke="#c9a45c" strokeWidth="0.6" opacity="0.7" />
      <Corners inset={36}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1="0" y1="0" x2={Math.cos((i * Math.PI) / 12) * 110} y2={Math.sin((i * Math.PI) / 12) * 110} stroke="#c9a45c" strokeWidth="0.8" opacity="0.75" />
        ))}
        <path d="M0 70 A70 70 0 0 0 70 0" fill="none" stroke="#c9a45c" strokeWidth="1.2" />
        <path d="M0 40 A40 40 0 0 0 40 0" fill="none" stroke="#c9a45c" strokeWidth="1" />
      </Corners>
      <g transform={`translate(${CX} 64)`} fill="#c9a45c">
        <path d="M0 -8 L8 0 L0 8 L-8 0 Z" />
        <rect x="-120" y="-0.5" width="100" height="1" />
        <rect x="20" y="-0.5" width="100" height="1" />
      </g>
      <Rosette color="#c9a45c" opacity={0.06} r={260} />
    </>
  );
}
const midnight = () => [
  textEl('Certificate', { y: 118, w: 800, font: 'Cinzel', size: 50, weight: 600, color: '#e6c47a', spacing: 14, upper: true }),
  textEl('of Completion', { y: 188, w: 600, font: 'Montserrat', size: 13, color: '#b8c4dc', spacing: 8, upper: true }),
  textEl('presented to', { y: 250, w: 400, font: 'Cormorant Garamond', size: 22, italic: true, color: '#b8c4dc' }),
  textEl('{Participant name}', { y: 274, w: 900, font: 'Great Vibes', size: 76, color: '#f3dfa8' }),
  lineEl({ y: 378, w: 460, color: '#c9a45c' }),
  textEl('for successfully completing {Program}', { y: 400, w: 800, font: 'Montserrat', size: 16, color: '#cdd6e8' }),
  textEl('{Completion date}', { y: 436, w: 500, font: 'Montserrat', size: 12, color: '#8e9bb8', spacing: 3, upper: true }),
  ...signaturePair(556, [270, W - 270], { ink: '#f3dfa8', lineColor: '#c9a45c' }),
  sealEl({ y: 516, w: 112, tone: 'gold' }),
  textEl('{Certificate ID}', { y: 704, w: 400, font: 'Montserrat', size: 10, color: '#6f7ea0', spacing: 1 }),
];

/* ---------------------------------------------------------------- registry */

export const CERT_TEMPLATES = [
  { id: 'heritage', label: 'Heritage', Bg: HeritageBg, elements: heritage },
  { id: 'emerald', label: 'Royal emerald', Bg: EmeraldBg, elements: emerald },
  { id: 'modern', label: 'Modern', Bg: ModernBg, elements: modern },
  { id: 'minimal', label: 'Minimal', Bg: MinimalBg, elements: minimal },
  { id: 'ribbon', label: 'Gold ribbon', Bg: RibbonBg, elements: ribbon },
  { id: 'waves', label: 'Ocean waves', Bg: WavesBg, elements: waves },
  { id: 'burgundy', label: 'Burgundy', Bg: BurgundyBg, elements: burgundy },
  { id: 'midnight', label: 'Midnight gold', Bg: MidnightBg, elements: midnight },
];
// Older saved choices → their closest new template
const ALIAS = { classic: 'heritage' };
export const templateById = (id) => CERT_TEMPLATES.find((t) => t.id === (ALIAS[id] ?? id));

/** Starting layout for an uploaded design: the usual text and signatures in dark ink, ready to be moved */
const uploadedLayout = () => [
  textEl('{Participant name}', { y: 300, w: 900, font: 'Playfair Display', size: 56, color: '#1c1917' }),
  textEl('has successfully completed {Program} on {Completion date}', { y: 392, w: 780, font: 'Lora', size: 17, color: '#44403c', lineHeight: 1.6 }),
  ...signaturePair(540, [270, W - 270]),
  textEl('{Certificate ID}', { y: 706, w: 400, font: 'Montserrat', size: 10, color: '#78716c', spacing: 1 }),
];

/** A fresh design from a built-in template id, or from an uploaded design { id, src } */
export function designFrom(base) {
  if (typeof base === 'object' && base?.src) return { base: base.id, background: { kind: 'image', src: base.src }, elements: uploadedLayout() };
  const t = templateById(base) ?? CERT_TEMPLATES[0];
  return { base: t.id, background: { kind: 'template', id: t.id }, elements: t.elements() };
}

/** The background layer of a design (fills the canvas) */
export function CertBackground({ background }) {
  if (background?.kind === 'image') {
    return <img src={background.src} alt="" draggable={false} className="absolute inset-0 size-full select-none object-cover" />;
  }
  return <TemplateSvg id={background?.id} />;
}

/** Gradient / pattern ids get a per-drawing prefix: many certificates are on screen at once (template tiles) */
function TemplateSvg({ id }) {
  const p = useId().replace(/:/g, '');
  const Tpl = templateById(id) ?? CERT_TEMPLATES[0];
  return (
    <svg className="absolute inset-0 size-full" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <Tpl.Bg p={p} />
    </svg>
  );
}

