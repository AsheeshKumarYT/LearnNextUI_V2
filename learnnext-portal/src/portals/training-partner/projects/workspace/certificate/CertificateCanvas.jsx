import { memo, useEffect, useId, useRef, useState } from 'react';
import { CERT_H, CERT_W, fillFields, fontStack, sealHeight, useCertFonts } from './certModel';
import { CertBackground } from './certTemplates';

/* ---------------------------------------------------------------- seal */

const SEAL_TONES = {
  gold: ['#f8dc8c', '#d49b26', '#9c6a0c', '#fff6d8'],
  silver: ['#f4f6f8', '#b8bec7', '#7c848f', '#ffffff'],
  emerald: ['#5fbf94', '#17784f', '#0b4630', '#e6fff2'],
  navy: ['#6f9fd8', '#1d4f8f', '#0b2a55', '#e8f1ff'],
  sky: ['#bfe0ff', '#4b9be6', '#1b5fa8', '#ffffff'],
  rose: ['#e98a96', '#a52a3c', '#661321', '#fff0f2'],
};
export const SEAL_TONE_NAMES = Object.keys(SEAL_TONES);

/** A starburst award seal with ribbon tails (100 × 125 viewBox) */
function Seal({ tone = 'gold', label }) {
  const [light, mid, dark, ink] = SEAL_TONES[tone] ?? SEAL_TONES.gold;
  const p = useId().replace(/:/g, '');
  const points = Array.from({ length: 48 }, (_, i) => {
    const r = i % 2 ? 41 : 46;
    const a = (i * Math.PI) / 24 - Math.PI / 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 100 125" className="block size-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${p}s`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      {/* Ribbon tails */}
      <polygon points="30,70 46,76 38,124 31,112 22,118" fill={dark} />
      <polygon points="70,70 54,76 62,124 69,112 78,118" fill={dark} />
      <polygon points="32,72 44,77 38,112 33,104 27,108" fill={mid} opacity="0.85" />
      <polygon points="68,72 56,77 62,112 67,104 73,108" fill={mid} opacity="0.85" />
      <polygon points={points} fill={`url(#${p}s)`} />
      <circle cx="50" cy="50" r="33" fill="none" stroke={ink} strokeOpacity="0.75" strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="50" cy="50" r="28.5" fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="0.6" />
      <path d="M50 34 l3.2 6.5 7.2 1 -5.2 5 1.2 7.1 -6.4-3.4 -6.4 3.4 1.2-7.1 -5.2-5 7.2-1z" fill={ink} opacity="0.95" />
      {label && (
        <text x="50" y="66" textAnchor="middle" fill={ink} style={{ font: `700 7px ${fontStack('Montserrat')}`, letterSpacing: '1.2px', textTransform: 'uppercase' }}>
          {label}
        </text>
      )}
    </svg>
  );
}

/* ---------------------------------------------------------------- elements */

/** Style for a text element (shared with the designer's text box) */
export const textStyle = (el) => ({
  fontFamily: fontStack(el.font),
  fontSize: el.size,
  fontWeight: el.weight,
  fontStyle: el.italic ? 'italic' : 'normal',
  textDecoration: el.underline ? 'underline' : 'none',
  textTransform: el.upper ? 'uppercase' : 'none',
  color: el.color,
  textAlign: el.align,
  letterSpacing: `${el.spacing}px`,
  lineHeight: el.lineHeight,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'break-word',
});

function Signature({ el, data }) {
  const name = fillFields(el.name, data);
  return (
    <div className="text-center" style={{ color: el.ink }}>
      <div className="flex items-end justify-center" style={{ height: el.w * 0.3 }}>
        {el.src ? (
          <img src={el.src} alt="" draggable={false} className="max-h-full max-w-full select-none object-contain" />
        ) : (
          // No signature uploaded yet: the name in a handwriting font stands in for it
          <span style={{ fontFamily: fontStack('Great Vibes'), fontSize: el.w * 0.14, lineHeight: 1, opacity: 0.85 }}>{name}</span>
        )}
      </div>
      {el.line && <div className="mt-1.5" style={{ height: 1, background: el.lineColor }} />}
      <p className="mt-2" style={{ fontFamily: fontStack(el.font), fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>
        {name}
      </p>
      {el.role && (
        <p style={{ fontFamily: fontStack(el.font), fontSize: 10.5, letterSpacing: '1.5px', textTransform: 'uppercase', color: el.lineColor, marginTop: 3 }}>
          {fillFields(el.role, data)}
        </p>
      )}
    </div>
  );
}

/** The inside of one element (no positioning) */
export function ElementBody({ el, data }) {
  if (el.type === 'text') return <div style={textStyle(el)}>{fillFields(el.text, data) || ' '}</div>;
  if (el.type === 'line') {
    return <div style={{ paddingBlock: 4 }}><div style={{ borderTop: `${el.thickness}px ${el.style} ${el.color}` }} /></div>;
  }
  if (el.type === 'seal') {
    return (
      <div style={{ width: el.w, height: sealHeight(el.w) }}>
        <Seal tone={el.tone} label={el.label} />
      </div>
    );
  }
  if (el.type === 'image') {
    return <img src={el.src} alt="" draggable={false} className="block w-full select-none object-contain" style={{ height: el.w * el.ratio, borderRadius: el.radius }} />;
  }
  if (el.type === 'signature') return <Signature el={el} data={data} />;
  return null;
}

/** Absolute position + rotation + opacity for an element */
export const placeStyle = (el) => ({
  position: 'absolute',
  left: el.x,
  top: el.y,
  width: el.w,
  opacity: el.opacity ?? 1,
  transform: el.rotate ? `rotate(${el.rotate}deg)` : undefined,
});

/* ---------------------------------------------------------------- the certificate */

/**
 * A whole certificate at full size (1123 × 794). Fixed colours — it's paper, the same in light and dark mode.
 * Memoised: a page shows 8+ of these (template tiles) and they're costly to draw, so they only redraw when their own
 * design or data changes — not on every toggle / toast / save elsewhere on the step.
 */
export const CertificatePage = memo(function CertificatePage({ design, data }) {
  useCertFonts();
  return (
    <div className="relative overflow-hidden bg-white text-left" style={{ width: CERT_W, height: CERT_H }}>
      <CertBackground background={design.background} />
      {design.elements.map((el) => (
        <div key={el.id} style={placeStyle(el)}>
          <ElementBody el={el} data={data} />
        </div>
      ))}
    </div>
  );
});

/**
 * A certificate shrunk to a set width (template tiles). The shrunk page is its own cached layer (will-change) with its
 * painting contained, so hovering the tile, scrolling or anything else on the page doesn't re-draw the certificate.
 */
export function CertificateThumb({ design, data, width }) {
  const scale = width / CERT_W;
  return (
    <div className="relative overflow-hidden [contain:strict]" style={{ width, height: CERT_H * scale }} aria-hidden="true">
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left [contain:layout_paint] [will-change:transform]" style={{ transform: `scale(${scale})` }}>
        <CertificatePage design={design} data={data} />
      </div>
    </div>
  );
}

/** A certificate scaled to fill its parent's width (previews) */
export function FitCertificate({ design, data, className, plain }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // offsetWidth, not the observer's contentRect: in some browsers / zoom levels contentRect came back a few px off and
    // the shrunk certificate didn't fill its tile (looked cut off)
    const measure = () => setWidth(el.offsetWidth);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {width > 0 && (
        <div className={plain ? undefined : 'shadow-[0_2px_10px_rgb(0_0_0/0.12)]'}>
          <CertificateThumb design={design} data={data} width={width} />
        </div>
      )}
    </div>
  );
}
