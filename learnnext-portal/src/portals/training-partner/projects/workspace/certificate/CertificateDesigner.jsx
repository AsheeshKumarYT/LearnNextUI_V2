import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Award,
  Bold,
  CaseUpper,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Image as ImageIcon,
  ImageUp,
  Italic,
  Layers,
  LayoutTemplate,
  Minus,
  PenLine,
  Plus,
  Redo2,
  Signature as SignatureIcon,
  SlidersHorizontal,
  Trash2,
  Type,
  Underline,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast } from '@/hooks/useToast';
import { Button, ConfirmDialog, IconButton, Input, SearchableSelect, Select, Switch, Textarea } from '@/components/ui';
import { Overlay } from '@/components/ui/Overlay';
import {
  CERT_FONTS,
  CERT_H,
  CERT_W,
  CX,
  IMAGE_ACCEPT,
  MERGE_FIELDS,
  cleanSignature,
  fillFields,
  fontStack,
  imageEl,
  lineEl,
  readImage,
  sealEl,
  signatureEl,
  textEl,
  uid,
  useCertFonts,
} from './certModel';
import { CERT_TEMPLATES, CertBackground, designFrom } from './certTemplates';
import { ElementBody, FitCertificate, SEAL_TONE_NAMES, placeStyle } from './CertificateCanvas';

/* ---------------------------------------------------------------- history (undo / redo) */

function useHistory(initial) {
  const [h, setH] = useState({ past: [], present: initial, future: [] });
  const last = useRef({ key: null, t: 0 });
  /** A change; changes with the same key close together (slider drags, typing) become one undo step */
  const set = useCallback((updater, key) => {
    const now = Date.now();
    const merge = Boolean(key) && last.current.key === key && now - last.current.t < 900;
    last.current = { key, t: now };
    setH((s) => {
      const next = typeof updater === 'function' ? updater(s.present) : updater;
      if (next === s.present) return s;
      return { past: merge ? s.past : [...s.past.slice(-100), s.present], present: next, future: [] };
    });
  }, []);
  /** While dragging: move without recording; commitFrom(base) records the whole drag as one step */
  const live = useCallback((updater) => setH((s) => ({ ...s, present: updater(s.present) })), []);
  const commitFrom = useCallback((base) => {
    last.current = { key: null, t: 0 };
    setH((s) => (base === s.present ? s : { past: [...s.past.slice(-100), base], present: s.present, future: [] }));
  }, []);
  const undo = useCallback(() => {
    last.current = { key: null, t: 0 };
    setH((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] } : s));
  }, []);
  const redo = useCallback(() => {
    last.current = { key: null, t: 0 };
    setH((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s));
  }, []);
  return { doc: h.present, set, live, commitFrom, undo, redo, canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}

/* ---------------------------------------------------------------- small controls */

const SWATCHES = ['#1c1917', '#44403c', '#78716c', '#ffffff', '#042c53', '#0c447c', '#185fa5', '#0f3d2e', '#6b1d2a', '#a8842f', '#c9a45c', '#0ea5a4'];

function Row({ label, children, className }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="w-[72px] shrink-0 text-xs text-text-secondary">{label}</span>
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
    </div>
  );
}

function NumberBox({ value, onChange, min, max, step = 1, label, suffix }) {
  return (
    <label className="relative flex min-w-0 flex-1 items-center">
      <span className="sr-only">{label}</span>
      <input
        type="number"
        value={Math.round(value * 100) / 100}
        min={min}
        max={max}
        step={step}
        onChange={(e) => e.target.value !== '' && onChange(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, Number(e.target.value))))}
        className="h-8 w-full min-w-0 rounded-md border border-control-border bg-control pl-2 pr-6 text-xs tabular-nums text-text focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-focus"
      />
      {suffix && <span className="pointer-events-none absolute right-2 text-[11px] text-text-muted">{suffix}</span>}
    </label>
  );
}

function Slider({ label, value, onChange, min, max, step = 1, suffix }) {
  return (
    <Row label={label}>
      <input type="range" value={value} min={min} max={max} step={step} onChange={(e) => onChange(Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--ln-primary)]" aria-label={label} />
      <div className="w-[68px] shrink-0">
        <NumberBox value={value} onChange={onChange} min={min} max={max} step={step} label={label} suffix={suffix} />
      </div>
    </Row>
  );
}

function ColorRow({ label, value, onChange }) {
  return (
    <div>
      <Row label={label}>
        <label className="relative inline-flex size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-control-border" style={{ background: value }}>
          <span className="sr-only">Pick {label.toLowerCase()}</span>
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} hex`}
          className="h-8 w-full min-w-0 rounded-md border border-control-border bg-control px-2 font-mono text-xs uppercase text-text focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-focus"
        />
      </Row>
      <div className="ml-[84px] mt-2 flex flex-wrap gap-1.5">
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            aria-label={c}
            className={cn('size-5 rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus', value.toLowerCase() === c ? 'border-primary ring-2 ring-primary/30' : 'border-black/10')}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

function ToggleIcon({ icon: Icon, label, on, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={label}
      onClick={onClick}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
        on ? 'border-primary/40 bg-primary-soft text-primary-text' : 'border-control-border text-text-secondary hover:bg-surface-sunken hover:text-text',
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </button>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-3 border-t border-border px-4 py-4 first:border-t-0">
      {title && <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">{title}</h4>}
      {children}
    </section>
  );
}

const FieldChips = ({ onInsert }) => (
  <div className="flex flex-wrap gap-1.5">
    {MERGE_FIELDS.map((f) => (
      <button
        key={f}
        type="button"
        onClick={() => onInsert(f)}
        className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-medium text-primary-text transition-colors hover:bg-primary-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Plus className="size-3" aria-hidden="true" />
        {f}
      </button>
    ))}
  </div>
);

/** A hidden file input behind a button */
function FilePick({ onFile, children, className, accept = IMAGE_ACCEPT }) {
  const ref = useRef(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) onFile(f);
        }}
      />
      {children(() => ref.current?.click(), className)}
    </>
  );
}

const TYPE_LABEL = { text: 'Text', signature: 'Signature', image: 'Image', seal: 'Seal', line: 'Line' };
const TYPE_ICON = { text: Type, signature: SignatureIcon, image: ImageIcon, seal: Award, line: Minus };
// All 20 fonts in one searchable list (type to filter, the list scrolls); the style shows under each name
const FONT_OPTIONS = CERT_FONTS.map((f) => ({ value: f.family, label: f.family, description: f.kind }));

function FontPicker({ value, onChange }) {
  return <SearchableSelect options={FONT_OPTIONS} value={value} onChange={(v) => v && onChange(v)} searchPlaceholder="Search fonts…" emptyText="No font with that name" />;
}
/** The next / previous font in the list (wraps around) */
const stepFont = (family, dir) => {
  const i = CERT_FONTS.findIndex((f) => f.family === family);
  return CERT_FONTS[(i + dir + CERT_FONTS.length) % CERT_FONTS.length].family;
};
const WEIGHTS = [
  { value: 300, label: 'Light' },
  { value: 400, label: 'Regular' },
  { value: 500, label: 'Medium' },
  { value: 600, label: 'Semibold' },
  { value: 700, label: 'Bold' },
];

/* ---------------------------------------------------------------- designer */

/**
 * Full-screen certificate designer: pick a template (or upload your own design as the background), then drag any
 * element anywhere and style it — font, size, weight, colour, spacing, rotation… Signatures take an uploaded image
 * (white paper is faded out). Undo / redo, keyboard nudging, centre snapping. Nothing is saved until "Save design".
 */
export function CertificateDesigner({ open, onClose, ...props }) {
  // The body unmounts when the designer closes, so each opening starts from the saved design
  return (
    <Overlay
      open={open}
      onClose={onClose}
      closeOnBackdrop={false}
      closeOnEsc={false}
      labelledBy="cert-designer-title"
      containerClassName="items-stretch justify-center sm:p-4"
      panelClassName="h-full w-full max-w-[1720px] overflow-hidden sm:rounded-2xl sm:border sm:border-border"
      enterClassName="animate-scale-in"
      exitClassName="opacity-0 scale-[0.99]"
    >
      <DesignerBody onClose={onClose} {...props} />
    </Overlay>
  );
}

function DesignerBody({ onClose, initial, uploads: initialUploads = [], data, programName, onSave, saving }) {
  useCertFonts();
  const toast = useToast();
  const { doc, set, live, commitFrom, undo, redo, canUndo, canRedo } = useHistory(initial);
  const [uploads, setUploads] = useState(initialUploads);
  const [selectedId, setSelectedId] = useState(null);
  // 'templates' | 'add' — and 'edit' (below lg the three panels share one tab strip under the page)
  const [tab, setTab] = useState('templates');
  /** Select an element; below lg also bring up its style panel (on desktop the right column always shows it) */
  const pick = useCallback((id) => {
    setSelectedId(id);
    if (id && window.matchMedia('(max-width: 1023.98px)').matches) setTab('edit');
  }, []);
  // Touch screens get a bigger resize dot (a 12px one is hard to hit with a finger)
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);
  const [sample, setSample] = useState(true);
  const [guides, setGuides] = useState({ v: false, h: false });
  const [confirmClose, setConfirmClose] = useState(false);
  const selected = doc.elements.find((e) => e.id === selectedId) ?? null;
  const dirty = canUndo || uploads !== initialUploads;
  const fillData = sample ? data : null;

  /* ---- element operations */
  const updateEl = useCallback(
    (id, patch, key) => set((d) => ({ ...d, elements: d.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)) }), key ?? `${id}:${Object.keys(patch).join(',')}`),
    [set],
  );
  const addEl = (el) => {
    set((d) => ({ ...d, elements: [...d.elements, el] }));
    pick(el.id);
  };
  const removeEl = useCallback(
    (id) => {
      set((d) => ({ ...d, elements: d.elements.filter((e) => e.id !== id) }));
      setSelectedId(null);
    },
    [set],
  );
  const duplicateEl = useCallback(
    (id) => {
      const copy = { ...doc.elements.find((e) => e.id === id), id: uid() };
      copy.x += 18;
      copy.y += 18;
      set((d) => {
        const i = d.elements.findIndex((e) => e.id === id);
        return { ...d, elements: [...d.elements.slice(0, i + 1), copy, ...d.elements.slice(i + 1)] };
      });
      pick(copy.id);
    },
    [doc.elements, set, pick],
  );
  const restack = (id, to) =>
    set((d) => {
      const list = [...d.elements];
      const i = list.findIndex((e) => e.id === id);
      const [el] = list.splice(i, 1);
      const j = to === 'front' ? list.length : to === 'back' ? 0 : to === 'up' ? Math.min(list.length, i + 1) : Math.max(0, i - 1);
      list.splice(j, 0, el);
      return { ...d, elements: list };
    });
  const applyTemplate = (base) => {
    set(designFrom(base));
    setSelectedId(null);
    toast.success('Template applied', { description: 'Ctrl + Z brings your previous layout back.' });
  };

  /* ---- stage scale (fit the page in the middle area) */
  const stageRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const pad = width < 640 ? 20 : 48; // phones: use the width, little margin
      setScale(Math.max(0.15, Math.min((width - pad) / CERT_W, (height - pad) / CERT_H)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- drag to move / resize */
  const nodes = useRef({});
  const drag = useRef(null);
  const startDrag = (e, el, mode = 'move') => {
    if (e.button !== 0) return;
    e.stopPropagation();
    pick(el.id);
    const node = nodes.current[el.id];
    drag.current = { mode, id: el.id, sx: e.clientX, sy: e.clientY, x: el.x, y: el.y, w: el.w, nw: node?.offsetWidth ?? el.w, nh: node?.offsetHeight ?? 40, base: doc, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.sx) / scale;
    const dy = (e.clientY - d.sy) / scale;
    if (!d.moved && Math.hypot(dx, dy) < 2) return;
    d.moved = true;
    if (d.mode === 'resize') {
      const w = Math.max(24, Math.round(d.w + dx));
      live((doc0) => ({ ...doc0, elements: doc0.elements.map((x) => (x.id === d.id ? { ...x, w } : x)) }));
      return;
    }
    let x = Math.round(d.x + dx);
    let y = Math.round(d.y + dy);
    const snap = 6 / scale;
    let v = false;
    let h = false;
    // Snap the element's centre to the page's centre lines (hold Alt to place freely)
    if (!e.altKey) {
      if (Math.abs(x + d.nw / 2 - CERT_W / 2) < snap) {
        x = Math.round(CERT_W / 2 - d.nw / 2);
        v = true;
      }
      if (Math.abs(y + d.nh / 2 - CERT_H / 2) < snap) {
        y = Math.round(CERT_H / 2 - d.nh / 2);
        h = true;
      }
    }
    setGuides((g) => (g.v === v && g.h === h ? g : { v, h }));
    live((doc0) => ({ ...doc0, elements: doc0.elements.map((el) => (el.id === d.id ? { ...el, x, y } : el)) }));
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    setGuides({ v: false, h: false });
    if (d?.moved) commitFrom(d.base);
  };

  /* ---- keyboard: nudge, delete, duplicate, undo / redo, Esc */
  const textRef = useRef(null);
  const blocked = confirmClose;
  useEffect(() => {
    const onKey = (e) => {
      if (blocked) return;
      const t = e.target;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && (k === 'z' || k === 'y') && !typing) {
        e.preventDefault();
        if (k === 'y' || e.shiftKey) redo();
        else undo();
        return;
      }
      if (typing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedId) setSelectedId(null);
        else requestClose();
        return;
      }
      if (!selectedId) return;
      const el = doc.elements.find((x) => x.id === selectedId);
      if (!el) return;
      const step = e.shiftKey ? 10 : 1;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[e.key]) {
        e.preventDefault();
        updateEl(el.id, { x: el.x + moves[e.key][0], y: el.y + moves[e.key][1] }, `${el.id}:nudge`);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeEl(el.id);
      } else if (mod && k === 'd') {
        e.preventDefault();
        duplicateEl(el.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const requestClose = () => (dirty ? setConfirmClose(true) : onClose());

  /* ---- uploads */
  const uploadDesign = async (file) => {
    try {
      const { src } = await readImage(file);
      const entry = { id: `up-${uid()}`, label: file.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'My design', src };
      setUploads((u) => [...u, entry]);
      set((d) => ({ ...d, base: entry.id, background: { kind: 'image', src } }));
      setSelectedId(null);
      toast.success('Design uploaded', { description: 'It’s the background now — your text and signatures stay on top.' });
    } catch (err) {
      toast.error('Couldn’t use that image', { description: err.message });
    }
  };
  const addImage = async (file) => {
    try {
      const { src, ratio } = await readImage(file);
      addEl(imageEl(src, ratio, { y: 70 }));
    } catch (err) {
      toast.error('Couldn’t use that image', { description: err.message });
    }
  };

  const centred = { y: CERT_H / 2 - 30 };
  const thumbs = useMemo(() => CERT_TEMPLATES.map((t) => ({ ...t, design: designFrom(t.id) })), []);

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      {/* Top bar */}
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-3 max-sm:flex-nowrap max-sm:gap-x-1.5 max-sm:px-2 max-sm:py-2 sm:px-5">
        {/* Phones: × instead of the Cancel button (same discard check) */}
        <IconButton icon={X} label="Close designer" tooltip={false} onClick={() => requestClose()} className="sm:hidden" />
        <div className="min-w-0 flex-1">
          <h2 id="cert-designer-title" className="text-[15px] font-semibold text-text">
            Design certificate
          </h2>
          <p className="truncate text-xs text-text-muted max-sm:hidden">{programName}</p>
        </div>
        <div className="flex items-center gap-1">
          <IconButton icon={Undo2} label="Undo (Ctrl + Z)" size="sm" onClick={undo} disabled={!canUndo} />
          <IconButton icon={Redo2} label="Redo (Ctrl + Y)" size="sm" onClick={redo} disabled={!canRedo} />
        </div>
        <Switch size="sm" label="Sample data" checked={sample} onChange={setSample} className="gap-3 max-sm:hidden" />
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={requestClose} className="max-sm:hidden">
            Cancel
          </Button>
          <Button size="sm" loading={saving} onClick={() => onSave({ ...doc, edited: true }, uploads)}>
            <span className="sm:hidden">Save</span>
            <span className="max-sm:hidden">Save design</span>
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-[264px_minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
        {/* Left: templates / add */}
        {/* Stable gutter: the scrollbar coming and going used to resize the thumbnails, which brought it back again (loop) */}
        <aside className={cn('order-2 border-border [scrollbar-gutter:stable] lg:order-none lg:overflow-y-auto lg:border-r', tab === 'edit' && 'max-lg:hidden')}>
          <div className="flex gap-1 border-b border-border p-2 max-lg:hidden" role="tablist" aria-label="Designer panels">
            {[
              ['templates', 'Templates', LayoutTemplate],
              ['add', 'Add', Plus],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id || (id === 'templates' && tab === 'edit')}
                onClick={() => setTab(id)}
                className={cn(
                  'inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                  tab === id || (id === 'templates' && tab === 'edit') ? 'bg-primary-soft text-primary-text' : 'text-text-secondary hover:bg-surface-sunken hover:text-text',
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          {tab !== 'add' ? (
            <div className="space-y-4 p-3">
              <div className="grid grid-cols-2 gap-2 sm:max-lg:grid-cols-4">
                {thumbs.map((t) => (
                  <TemplateTile key={t.id} label={t.label} on={doc.base === t.id} onClick={() => applyTemplate(t.id)}>
                    <FitCertificate design={t.design} data={data} plain className="w-full" />
                  </TemplateTile>
                ))}
              </div>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">Your designs</p>
                <div className="grid grid-cols-2 gap-2 sm:max-lg:grid-cols-4">
                  {uploads.map((u) => (
                    <div key={u.id} className="relative">
                      <TemplateTile label={u.label} on={doc.base === u.id} onClick={() => applyTemplate(u)}>
                        <img src={u.src} alt="" className="aspect-[1123/794] w-full object-cover" />
                      </TemplateTile>
                      <button
                        type="button"
                        onClick={() => setUploads((list) => list.filter((x) => x.id !== u.id))}
                        aria-label={`Remove ${u.label}`}
                        className="absolute right-1 top-1 inline-flex size-5 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <FilePick onFile={uploadDesign}>
                    {(pick) => (
                      <button
                        type="button"
                        onClick={pick}
                        className="flex aspect-[1123/794] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border-strong text-text-muted transition-colors hover:border-primary/50 hover:bg-primary-soft/40 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                      >
                        <ImageUp className="size-5" aria-hidden="true" />
                        <span className="text-[11px] font-semibold">Upload design</span>
                      </button>
                    )}
                  </FilePick>
                </div>
                <p className="mt-2 text-[11px] leading-4 text-text-muted">PNG, JPG or WebP, landscape A4 (e.g. 3508 × 2480). It becomes the background.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 p-3">
              <AddGroup title="Text">
                <AddButton icon={Type} label="Heading" onClick={() => addEl(textEl('Your heading', { ...centred, font: 'Playfair Display', size: 40, weight: 600 }))} />
                <AddButton icon={Type} label="Paragraph" onClick={() => addEl(textEl('Write something here', { ...centred, w: 600, font: 'Lora', size: 17, color: '#44403c' }))} />
                <AddButton icon={Type} label="Small caption" onClick={() => addEl(textEl('Caption', { ...centred, w: 400, size: 11, spacing: 3, upper: true, color: '#78716c' }))} />
              </AddGroup>
              <AddGroup title="Merge fields" hint="Filled in for each participant">
                <div className="col-span-2">
                  <FieldChips onInsert={(f) => addEl(textEl(`{${f}}`, { ...centred, w: 600, font: 'Playfair Display', size: f === 'Participant name' ? 48 : 20 }))} />
                </div>
              </AddGroup>
              <AddGroup title="Signatures">
                {[
                  ['Facilitator', '{Facilitator}'],
                  ['Program author', 'Author name'],
                  ['CHO', 'Rohit Malhotra'],
                  ['Other', 'Name'],
                ].map(([role, name]) => (
                  <AddButton key={role} icon={PenLine} label={role} onClick={() => addEl(signatureEl({ x: CX - 115, y: 540, name, role: role === 'Other' ? 'Role' : role }))} />
                ))}
              </AddGroup>
              <AddGroup title="Graphics">
                <FilePick onFile={addImage}>{(pick) => <AddButton icon={ImageIcon} label="Logo / image" onClick={pick} />}</FilePick>
                <AddButton icon={Award} label="Seal" onClick={() => addEl(sealEl({ y: CERT_H / 2 - 70 }))} />
                <AddButton icon={Minus} label="Divider line" onClick={() => addEl(lineEl({ y: CERT_H / 2 }))} />
              </AddGroup>
            </div>
          )}
        </aside>

        {/* Middle: the page. Below lg it stays pinned at the top (with the panel tabs under it) while the panels scroll;
            on desktop the wrapper disappears (display: contents) and the page is the grid's middle column */}
        <div className="order-1 shrink-0 max-lg:sticky max-lg:top-0 max-lg:z-10 max-lg:bg-surface lg:contents">
        <div
          ref={stageRef}
          className="relative order-1 h-[58vh] shrink-0 overflow-hidden bg-surface-sunken [background-image:radial-gradient(var(--ln-border)_1px,transparent_1px)] [background-size:18px_18px] max-lg:h-[min(58vh,calc(100vw*0.707+28px))] lg:order-none lg:h-auto dark:bg-black/30"
          onPointerDown={() => setSelectedId(null)}
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_6px_30px_rgb(0_0_0/0.18)]" style={{ width: CERT_W * scale, height: CERT_H * scale }}>
            <div
              className="relative origin-top-left select-none overflow-hidden bg-white"
              style={{ width: CERT_W, height: CERT_H, transform: `scale(${scale})`, '--o': `${1 / scale}px` }}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <CertBackground background={doc.background} />
              {doc.elements.map((el) => {
                const on = el.id === selectedId;
                return (
                  <div
                    key={el.id}
                    ref={(n) => {
                      nodes.current[el.id] = n;
                    }}
                    style={{ ...placeStyle(el), cursor: 'move', touchAction: 'none', outline: on ? `${2 / scale}px solid #2f7de1` : undefined, outlineOffset: on ? `${3 / scale}px` : undefined }}
                    className={cn(!on && 'hover:[outline:var(--o)_dashed_rgb(47_125_225/0.7)] hover:[outline-offset:calc(var(--o)*3)]')}
                    onPointerDown={(e) => startDrag(e, el)}
                    onDoubleClick={() => el.type === 'text' && requestAnimationFrame(() => textRef.current?.focus())}
                  >
                    <ElementBody el={el} data={fillData} />
                    {on && (
                      <span
                        role="presentation"
                        title="Drag to resize"
                        onPointerDown={(e) => startDrag(e, el, 'resize')}
                        className="absolute rounded-full border-white bg-[#2f7de1] shadow"
                        style={{ width: (coarse ? 22 : 12) / scale, height: (coarse ? 22 : 12) / scale, right: -(coarse ? 14 : 9) / scale, bottom: -(coarse ? 14 : 9) / scale, borderWidth: 2 / scale, cursor: 'nwse-resize', touchAction: 'none' }}
                      />
                    )}
                  </div>
                );
              })}
              {guides.v && <div className="pointer-events-none absolute inset-y-0" style={{ left: CERT_W / 2, width: 1 / scale, background: '#e0457b' }} />}
              {guides.h && <div className="pointer-events-none absolute inset-x-0" style={{ top: CERT_H / 2, height: 1 / scale, background: '#e0457b' }} />}
            </div>
          </div>
          <p className="pointer-events-none absolute bottom-2 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-elevated/90 px-3 py-1 text-[11px] text-text-muted shadow-xs lg:block">
            Drag to move · corner dot resizes · arrows nudge (Shift = 10) · Delete removes · Ctrl + D duplicates · Alt = no snapping
          </p>
        </div>
        {/* Below lg: one tab strip for the three panels */}
        <div className="flex gap-1 border-y border-border p-2 lg:hidden" role="tablist" aria-label="Designer panels">
          {[
            ['templates', 'Templates', LayoutTemplate],
            ['add', 'Add', Plus],
            ['edit', 'Edit', SlidersHorizontal],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                'inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                tab === id ? 'bg-primary-soft text-primary-text' : 'text-text-secondary hover:bg-surface-sunken hover:text-text',
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        </div>

        {/* Right: style the selected element, or the layer list */}
        <aside className={cn('order-3 border-border lg:overflow-y-auto lg:border-l', tab !== 'edit' && 'max-lg:hidden')}>
          {selected ? (
            <Inspector
              key={selected.id}
              el={selected}
              update={(patch, key) => updateEl(selected.id, patch, key)}
              onDuplicate={() => duplicateEl(selected.id)}
              onRemove={() => removeEl(selected.id)}
              onRestack={(to) => restack(selected.id, to)}
              textRef={textRef}
              toast={toast}
            />
          ) : (
            <LayerList elements={doc.elements} data={data} onSelect={pick} background={doc.background} sample={sample} onSample={setSample} />
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        title="Discard your changes?"
        description="The certificate goes back to how it was when you opened the designer."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => {
          setConfirmClose(false);
          onClose();
        }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- left panel bits */

function TemplateTile({ label, on, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        'w-full rounded-lg border p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
        on ? 'border-primary/60 bg-primary-soft/60' : 'border-border-strong hover:border-primary/40',
      )}
    >
      <span className="block overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">{children}</span>
      <span className={cn('mt-1 block truncate text-[11px] font-medium', on ? 'text-primary-text' : 'text-text')}>{label}</span>
    </button>
  );
}

function AddGroup({ title, hint, children }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">{title}</p>
      {hint && <p className="mt-0.5 text-[11px] text-text-muted">{hint}</p>}
      <div className="mt-2 grid grid-cols-2 gap-1.5">{children}</div>
    </div>
  );
}

function AddButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong px-2.5 text-left text-xs font-medium text-text transition-colors hover:border-primary/40 hover:bg-primary-soft/40 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <Icon className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </button>
  );
}

/* ---------------------------------------------------------------- right panel */

function LayerList({ elements, data, onSelect, background, sample, onSample }) {
  return (
    <div>
      <Section title="Page">
        <p className="text-xs leading-5 text-text-secondary">
          {background?.kind === 'image' ? 'Background: your uploaded design.' : 'Background: built-in template.'} Tap or click anything on the certificate to move and style it.
        </p>
        {/* Phones: the Sample data switch lives here (no room in the top bar) */}
        <Switch size="sm" label="Sample data" checked={sample} onChange={onSample} className="gap-3 sm:hidden" />
      </Section>
      <Section title={`Layers · ${elements.length}`}>
        <ul className="-mx-2 space-y-0.5">
          {[...elements].reverse().map((el) => {
            const Icon = TYPE_ICON[el.type] ?? Layers;
            const text = el.type === 'text' ? fillFields(el.text, data) : el.type === 'signature' ? fillFields(el.name, data) : el.type === 'seal' ? el.label || 'Seal' : TYPE_LABEL[el.type];
            return (
              <li key={el.id}>
                <button
                  type="button"
                  onClick={() => onSelect(el.id)}
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-primary-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <Icon className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-xs text-text">{text}</span>
                  <span className="text-[10px] text-text-muted">{TYPE_LABEL[el.type]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}

function Inspector({ el, update, onDuplicate, onRemove, onRestack, textRef, toast }) {
  const Icon = TYPE_ICON[el.type] ?? Layers;
  const insertInto = (prop) => (field) => {
    const token = `{${field}}`;
    const node = prop === 'text' ? textRef.current : null;
    const value = el[prop] ?? '';
    const at = node ? node.selectionStart : value.length;
    const end = node ? node.selectionEnd : value.length;
    update({ [prop]: value.slice(0, at) + token + value.slice(end) });
    if (node) requestAnimationFrame(() => node.setSelectionRange(at + token.length, at + token.length));
  };

  return (
    <div>
      {/* Header: what's selected + layer / copy / delete */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Icon className="size-4 text-text-muted" aria-hidden="true" />
        <p className="flex-1 text-[13px] font-semibold text-text">{TYPE_LABEL[el.type]}</p>
        <IconButton icon={ArrowUpToLine} label="Bring to front" size="xs" onClick={() => onRestack('front')} />
        <IconButton icon={ChevronUp} label="Forward" size="xs" onClick={() => onRestack('up')} />
        <IconButton icon={ChevronDown} label="Backward" size="xs" onClick={() => onRestack('down')} />
        <IconButton icon={ArrowDownToLine} label="Send to back" size="xs" onClick={() => onRestack('back')} />
        <IconButton icon={Copy} label="Duplicate (Ctrl + D)" size="xs" onClick={onDuplicate} />
        <IconButton icon={Trash2} label="Delete" size="xs" onClick={onRemove} className="hover:bg-danger-soft hover:text-danger" />
      </div>

      {el.type === 'text' && (
        <>
          <Section title="Text">
            <Textarea ref={textRef} value={el.text} onChange={(e) => update({ text: e.target.value })} rows={3} aria-label="Text" className="text-[13px]" />
            <FieldChips onInsert={insertInto('text')} />
          </Section>
          <Section title="Font">
            <FontPicker value={el.font} onChange={(font) => update({ font }, `${el.id}:font`)} />
            {/* Sample with arrows: step through the fonts and watch the certificate change */}
            <div className="flex items-center gap-1 rounded-md bg-surface-sunken p-1">
              <IconButton icon={ChevronLeft} label="Previous font" size="xs" tooltip={false} onClick={() => update({ font: stepFont(el.font, -1) }, `${el.id}:font`)} />
              <p className="min-w-0 flex-1 truncate text-center text-lg text-text" style={{ fontFamily: fontStack(el.font) }} title={el.font}>
                The quick brown fox
              </p>
              <IconButton icon={ChevronRight} label="Next font" size="xs" tooltip={false} onClick={() => update({ font: stepFont(el.font, 1) }, `${el.id}:font`)} />
            </div>
            <Row label="Weight">
              <Select size="sm" options={WEIGHTS} value={el.weight} onChange={(e) => update({ weight: Number(e.target.value) })} aria-label="Weight" />
            </Row>
            <Slider label="Size" value={el.size} onChange={(v) => update({ size: v })} min={6} max={160} suffix="px" />
            <Row label="Style">
              <ToggleIcon icon={Bold} label="Bold" on={el.weight >= 600} onClick={() => update({ weight: el.weight >= 600 ? 400 : 700 })} />
              <ToggleIcon icon={Italic} label="Italic" on={el.italic} onClick={() => update({ italic: !el.italic })} />
              <ToggleIcon icon={Underline} label="Underline" on={el.underline} onClick={() => update({ underline: !el.underline })} />
              <ToggleIcon icon={CaseUpper} label="Capitals" on={el.upper} onClick={() => update({ upper: !el.upper })} />
            </Row>
            <Row label="Align">
              <ToggleIcon icon={AlignLeft} label="Align left" on={el.align === 'left'} onClick={() => update({ align: 'left' })} />
              <ToggleIcon icon={AlignCenter} label="Centre" on={el.align === 'center'} onClick={() => update({ align: 'center' })} />
              <ToggleIcon icon={AlignRight} label="Align right" on={el.align === 'right'} onClick={() => update({ align: 'right' })} />
            </Row>
            <Slider label="Letter spacing" value={el.spacing} onChange={(v) => update({ spacing: v })} min={-2} max={24} step={0.5} suffix="px" />
            <Slider label="Line height" value={el.lineHeight} onChange={(v) => update({ lineHeight: v })} min={0.8} max={2.4} step={0.05} />
          </Section>
          <Section title="Colour">
            <ColorRow label="Text" value={el.color} onChange={(v) => update({ color: v })} />
          </Section>
        </>
      )}

      {el.type === 'signature' && (
        <>
          <Section title="Signature">
            <div className="flex items-center gap-3">
              <div className="flex h-14 flex-1 items-center justify-center rounded-md border border-dashed border-border-strong bg-white p-1.5">
                {el.src ? <img src={el.src} alt="Uploaded signature" className="max-h-full max-w-full object-contain" /> : <span className="text-[11px] text-[#a8a29e]">No signature yet</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <FilePick
                  onFile={async (file) => {
                    try {
                      const { src } = await cleanSignature(file);
                      update({ src });
                      toast.success('Signature added', { description: 'The paper background was faded out.' });
                    } catch (err) {
                      toast.error('Couldn’t use that image', { description: err.message });
                    }
                  }}
                >
                  {(pick) => (
                    <Button size="sm" variant="secondary" leftIcon={Upload} onClick={pick}>
                      {el.src ? 'Replace' : 'Upload'}
                    </Button>
                  )}
                </FilePick>
                {el.src && (
                  <Button size="sm" variant="ghost" onClick={() => update({ src: null })}>
                    Remove
                  </Button>
                )}
              </div>
            </div>
            <p className="text-[11px] leading-4 text-text-muted">A photo or scan of the signature on white paper — the paper is faded out automatically.</p>
            <Row label="Name">
              <Input size="sm" value={el.name} onChange={(e) => update({ name: e.target.value })} aria-label="Name" />
            </Row>
            <Row label="Role">
              <Input size="sm" value={el.role} onChange={(e) => update({ role: e.target.value })} aria-label="Role" />
            </Row>
            <Row label="Font">
              <FontPicker value={el.font} onChange={(font) => update({ font }, `${el.id}:font`)} />
            </Row>
            <Row label="Line">
              <Switch size="sm" checked={el.line} onChange={(v) => update({ line: v })} aria-label="Show signature line" />
            </Row>
          </Section>
          <Section title="Colour">
            <ColorRow label="Ink" value={el.ink} onChange={(v) => update({ ink: v })} />
            <ColorRow label="Line & role" value={el.lineColor} onChange={(v) => update({ lineColor: v })} />
          </Section>
        </>
      )}

      {el.type === 'seal' && (
        <Section title="Seal">
          <Row label="Colour">
            <div className="flex flex-wrap gap-1.5">
              {SEAL_TONE_NAMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => update({ tone: t })}
                  aria-pressed={el.tone === t}
                  className={cn('rounded-md border px-2 py-1 text-[11px] font-medium capitalize transition-colors', el.tone === t ? 'border-primary/40 bg-primary-soft text-primary-text' : 'border-control-border text-text-secondary hover:bg-surface-sunken')}
                >
                  {t}
                </button>
              ))}
            </div>
          </Row>
          <Row label="Label">
            <Input size="sm" value={el.label} maxLength={14} onChange={(e) => update({ label: e.target.value })} aria-label="Seal label" />
          </Row>
        </Section>
      )}

      {el.type === 'line' && (
        <Section title="Line">
          <Slider label="Thickness" value={el.thickness} onChange={(v) => update({ thickness: v })} min={0.5} max={12} step={0.5} suffix="px" />
          <Row label="Style">
            <Select
              size="sm"
              options={[
                { value: 'solid', label: 'Solid' },
                { value: 'dashed', label: 'Dashed' },
                { value: 'dotted', label: 'Dotted' },
                { value: 'double', label: 'Double' },
              ]}
              value={el.style}
              onChange={(e) => update({ style: e.target.value })}
              aria-label="Line style"
            />
          </Row>
          <ColorRow label="Colour" value={el.color} onChange={(v) => update({ color: v })} />
        </Section>
      )}

      {el.type === 'image' && (
        <Section title="Image">
          <FilePick
            onFile={async (file) => {
              try {
                const { src, ratio } = await readImage(file);
                update({ src, ratio });
              } catch (err) {
                toast.error('Couldn’t use that image', { description: err.message });
              }
            }}
          >
            {(pick) => (
              <Button size="sm" variant="secondary" leftIcon={Upload} onClick={pick}>
                Replace image
              </Button>
            )}
          </FilePick>
          <Slider label="Corners" value={el.radius} onChange={(v) => update({ radius: v })} min={0} max={200} suffix="px" />
        </Section>
      )}

      <Section title="Position">
        <Row label="X / Y">
          <NumberBox label="X" value={el.x} onChange={(v) => update({ x: v })} suffix="x" />
          <NumberBox label="Y" value={el.y} onChange={(v) => update({ y: v })} suffix="y" />
        </Row>
        <Row label="Width">
          <NumberBox label="Width" value={el.w} onChange={(v) => update({ w: Math.max(24, v) })} min={24} max={CERT_W} suffix="px" />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => update({ x: Math.round(CERT_W / 2 - el.w / 2) })}
          >
            Centre
          </Button>
        </Row>
        <Slider label="Rotate" value={el.rotate ?? 0} onChange={(v) => update({ rotate: v })} min={-180} max={180} suffix="°" />
        <Slider label="Opacity" value={Math.round((el.opacity ?? 1) * 100)} onChange={(v) => update({ opacity: v / 100 })} min={0} max={100} suffix="%" />
      </Section>
    </div>
  );
}
