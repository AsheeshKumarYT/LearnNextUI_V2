/**
 * Certificate design model. A design = a background (one of the built-in templates, or an uploaded image) plus a list
 * of elements placed on an A4-landscape canvas measured in CSS pixels (1123 × 794 = A4 at 96 dpi). Elements are drawn
 * in list order (later = on top). Text may hold merge fields written {Like this}; each participant's certificate fills
 * them in.
 */
import { useEffect } from 'react';

export const CERT_W = 1123;
export const CERT_H = 794;
export const CX = CERT_W / 2;

/** Merge fields offered in the designer (their sample values come from sampleCertData) */
export const MERGE_FIELDS = ['Participant name', 'Designation', 'Program', 'Completion date', 'Certificate ID', 'Facilitator', 'Client'];

/* ---------------------------------------------------------------- fonts */

/** Fonts the designer offers — loaded from Google Fonts the first time a certificate is drawn */
export const CERT_FONTS = [
  { family: 'Playfair Display', kind: 'Serif' },
  { family: 'Cormorant Garamond', kind: 'Serif' },
  { family: 'Libre Baskerville', kind: 'Serif' },
  { family: 'Lora', kind: 'Serif' },
  { family: 'EB Garamond', kind: 'Serif' },
  { family: 'Cinzel', kind: 'Display' },
  { family: 'Cinzel Decorative', kind: 'Display' },
  { family: 'Marcellus', kind: 'Display' },
  { family: 'Montserrat', kind: 'Sans' },
  { family: 'Poppins', kind: 'Sans' },
  { family: 'Public Sans', kind: 'Sans' },
  { family: 'Raleway', kind: 'Sans' },
  { family: 'Josefin Sans', kind: 'Sans' },
  { family: 'Great Vibes', kind: 'Script' },
  { family: 'Pinyon Script', kind: 'Script' },
  { family: 'Allura', kind: 'Script' },
  { family: 'Dancing Script', kind: 'Script' },
  { family: 'Parisienne', kind: 'Script' },
  { family: 'Alex Brush', kind: 'Script' },
  { family: 'Italianno', kind: 'Script' },
];
const FALLBACK = { Serif: 'Georgia, serif', Display: 'Georgia, serif', Sans: 'system-ui, sans-serif', Script: 'cursive' };
export const fontStack = (family) => {
  const f = CERT_FONTS.find((x) => x.family === family);
  return `'${family}', ${FALLBACK[f?.kind ?? 'Sans']}`;
};

const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600' +
  '&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600' +
  '&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400' +
  '&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400' +
  '&family=Cinzel:wght@400;500;600;700' +
  '&family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400' +
  '&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400' +
  '&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600' +
  '&family=Cinzel+Decorative:wght@400;700&family=Marcellus' +
  '&family=Raleway:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400' +
  '&family=Josefin+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400' +
  '&family=Great+Vibes&family=Pinyon+Script&family=Allura&family=Dancing+Script:wght@400;500;600;700' +
  '&family=Parisienne&family=Alex+Brush&family=Italianno&display=swap';

/** Loads the certificate fonts once (a <link> in <head>) */
export function useCertFonts() {
  useEffect(() => {
    if (document.getElementById('ln-cert-fonts-v2')) return;
    const link = document.createElement('link');
    link.id = 'ln-cert-fonts-v2';
    link.rel = 'stylesheet';
    link.href = FONTS_HREF;
    document.head.appendChild(link);
  }, []);
}

/* ---------------------------------------------------------------- elements */

export const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).slice(0, 12);

const TEXT_DEFAULTS = {
  type: 'text',
  font: 'Montserrat',
  size: 18,
  weight: 400,
  italic: false,
  underline: false,
  upper: false,
  color: '#1c1917',
  align: 'center',
  spacing: 0,
  lineHeight: 1.3,
  opacity: 1,
  rotate: 0,
};

/** A text element; without x it's centred on the page */
export const textEl = (text, o = {}) => {
  const w = o.w ?? 700;
  return { ...TEXT_DEFAULTS, x: CX - w / 2, ...o, w, text, id: uid() };
};
export const lineEl = (o = {}) => {
  const w = o.w ?? 400;
  return { type: 'line', x: CX - w / 2, thickness: 1.5, color: '#b5a46a', style: 'solid', opacity: 1, rotate: 0, ...o, w, id: uid() };
};
export const sealEl = (o = {}) => {
  const w = o.w ?? 110;
  return { type: 'seal', x: CX - w / 2, tone: 'gold', label: 'Certified', rotate: 0, opacity: 1, ...o, w, id: uid() };
};
export const signatureEl = (o = {}) => ({
  type: 'signature',
  w: 230,
  src: null,
  name: 'Name',
  role: 'Role',
  ink: '#1c1917',
  lineColor: '#a8a29e',
  line: true,
  font: 'Montserrat',
  opacity: 1,
  rotate: 0,
  ...o,
  id: uid(),
});
export const imageEl = (src, ratio, o = {}) => {
  const w = o.w ?? 160;
  return { type: 'image', src, ratio, x: CX - w / 2, y: 60, radius: 0, opacity: 1, rotate: 0, ...o, w, id: uid() };
};

/** Two signatures side by side, centred on the given x positions */
export const signaturePair = (y, [ax, bx], o = {}) => [
  signatureEl({ x: ax - 115, y, name: '{Facilitator}', role: 'Facilitator', ...o }),
  signatureEl({ x: bx - 115, y, name: 'Rohit Malhotra', role: 'Chief Human Officer', ...o }),
];

/** Height a seal takes for its width (the ribbon tails hang below the disc) */
export const sealHeight = (w) => w * 1.25;

/* ---------------------------------------------------------------- merge fields */

/** Fills {Merge fields} from data; unknown names stay as written */
export const fillFields = (text, data) => (data ? String(text).replace(/\{([^{}]+)\}/g, (m, name) => data[name] ?? m) : String(text));

/** The sample participant shown while designing / previewing */
export function sampleCertData({ program, end, facilitator, client, longDate }) {
  return {
    'Participant name': 'Aditi Sharma',
    Designation: 'Area Manager',
    Program: program,
    'Completion date': end ? longDate(end) : '',
    'Certificate ID': 'LN-2026-004812',
    Facilitator: facilitator ?? 'Facilitator',
    Client: client ?? '',
  };
}

/* ---------------------------------------------------------------- images */

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',');
const MAX_IMAGE = 5 * 1024 * 1024;

/** Reads an image file → { src (data URL), ratio (h / w) }; throws a readable message when it can't be used */
export async function readImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Use a PNG, JPG, WebP or SVG image');
  if (file.size > MAX_IMAGE) throw new Error('That image is over 5 MB — pick a smaller one');
  const src = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Couldn’t read that file'));
    r.readAsDataURL(file);
  });
  const img = await loadImg(src);
  return { src, ratio: img.naturalHeight / img.naturalWidth || 1, img };
}

const loadImg = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That image couldn’t be opened'));
    img.src = src;
  });

/**
 * A signature photo/scan → transparent PNG: near-white paper fades out so only the ink stays, then it's trimmed to the
 * ink. SVGs are kept as they are.
 */
export async function cleanSignature(file) {
  const { src, ratio, img } = await readImage(file);
  if (file.type === 'image/svg+xml') return { src, ratio };
  const scale = Math.min(1, 900 / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  let minX = w,
    minY = h,
    maxX = -1,
    maxY = -1;
  for (let i = 0; i < px.length; i += 4) {
    const light = (px[i] + px[i + 1] + px[i + 2]) / 3;
    // 200 → fully ink, 235+ → paper; in between fades so edges stay smooth
    const keep = light >= 235 ? 0 : light <= 200 ? 1 : (235 - light) / 35;
    px[i + 3] = Math.round(px[i + 3] * keep);
    if (px[i + 3] > 24) {
      const p = i / 4;
      const x = p % w;
      const y = (p - x) / w;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  ctx.putImageData(data, 0, 0);
  if (maxX < 0) return { src: canvas.toDataURL('image/png'), ratio: h / w };
  const pad = 6;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w, maxX + pad) - cx;
  const ch = Math.min(h, maxY + pad) - cy;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  out.getContext('2d').drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
  return { src: out.toDataURL('image/png'), ratio: ch / cw };
}
