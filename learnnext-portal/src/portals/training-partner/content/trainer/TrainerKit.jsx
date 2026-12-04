import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRightLeft, ArrowUp, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Copy, Eye, GripVertical, Link2, MoreHorizontal, PenLine, Pencil, PlayCircle, Plus, Presentation, ToggleLeft, ToggleRight, Trash2, Upload, Video, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useRetained } from '@/hooks/useRetained';
import { trainerKitApi } from '@/services/api';
import { versionName, versionNameLower } from '@/utils/kitVersion';
import { Button, Card, ConfirmDialog, Dropdown, FormField, IconButton, Input, Modal, SegmentedControl, Switch, Textarea } from '@/components/ui';
import { Skeleton } from '@/components/feedback';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { AddContentButton } from '../components/AddContentButton';

const SECTIONS = [
  { key: 'material', label: 'Training material', empty: 'The guides and deck facilitators deliver from' },
  { key: 'resources', label: 'Other resources', empty: 'Extras such as activity cards, session plans or videos' },
];
const SECTION_LABEL = Object.fromEntries(SECTIONS.map((s) => [s.key, s.label]));

/* ---- Files ---- */
const KINDS = {
  pdf: { label: 'PDF', tone: 'bg-danger-soft text-danger' },
  ppt: { label: 'PPT', tone: 'bg-warning-soft text-warning' },
  doc: { label: 'DOC', tone: 'bg-info-soft text-info' },
  xls: { label: 'XLS', tone: 'bg-success-soft text-success' },
  video: { label: 'MP4', tone: 'bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]' },
  zip: { label: 'ZIP', tone: 'bg-surface-sunken text-text-secondary' },
};
const SLIDES = ['pdf', 'ppt'];
const isSlides = (f) => SLIDES.includes(f?.kind) && f?.pages > 0;
const extOf = (name = '') => name.split('.').pop().toLowerCase();
/** Trainer content takes slides only */
const ACCEPTED = ['pdf', 'ppt', 'pptx'];
const kindOf = (name = '') => {
  const ext = extOf(name);
  if (ext === 'pdf') return 'pdf';
  if (['ppt', 'pptx', 'key'].includes(ext)) return 'ppt';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'xls';
  if (['mp4', 'mov', 'webm', 'm4v'].includes(ext)) return 'video';
  if (['zip', 'rar', '7z'].includes(ext)) return 'zip';
  return 'doc';
};
/** "High_Stake_Negotiation_FG.pdf" → "High Stake Negotiation FG" */
const titleFrom = (name) => name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
const sizeLabel = (b) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const first = (name = '') => name.split(' ')[0];
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Counts a PDF's pages or a PowerPoint (.pptx) file's slides from the file itself (null when it can't tell) */
async function countPages(file) {
  const ext = extOf(file.name);
  if (!['pdf', 'pptx'].includes(ext)) return null;
  try {
    const text = new TextDecoder('latin1').decode(await file.arrayBuffer());
    if (ext === 'pdf') return text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length || null;
    return new Set(text.match(/ppt\/slides\/slide\d+\.xml/g) ?? []).size || null;
  } catch {
    return null;
  }
}

function KindTile({ kind }) {
  const k = KINDS[kind] ?? KINDS.doc;
  return (
    <span className={cn('relative inline-flex h-10 w-8 shrink-0 items-end justify-center rounded-[5px] pb-1 text-[9px] font-bold tracking-wide', k.tone)} aria-hidden="true">
      <span className="absolute right-0 top-0 size-2.5 rounded-bl-[3px] bg-surface/70 dark:bg-black/20" />
      {k.label}
    </span>
  );
}

/** "32 pages · 2 editable · 1 video · 12.6 MB" */
const itemMeta = (f) =>
  [f.pages ? plural(f.pages, 'page') : null, f.editable?.length ? `${f.editable.length} editable` : null, f.videos?.length ? plural(f.videos.length, 'video') : null, sizeLabel(f.size)].filter(Boolean).join(' · ');

/* ---- Add / edit content: just what it is, where it goes and its file ---- */
const BLANK = { title: '', fileName: '', kind: null, size: 0, url: null, pages: null, editable: [], notes: {}, videos: [] };

function ContentModal({ open, item, section: initialSection, dropped, busy, onClose, onSave }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const [v, setV] = useState(() => (item ? structuredClone(item) : { ...BLANK }));
  const [section, setSection] = useState(initialSection);
  const [tried, setTried] = useState(false);
  const [counting, setCounting] = useState(false);
  const set = (patch) => setV((s) => ({ ...s, ...patch }));
  const slides = SLIDES.includes(v.kind);

  const takeFile = async (file) => {
    if (!file) return;
    if (!ACCEPTED.includes(extOf(file.name))) {
      toast.error('Only PDF or PowerPoint files', { description: `${file.name} can’t be added here.` });
      return;
    }
    setCounting(true);
    const n = await countPages(file);
    setCounting(false);
    const kind = kindOf(file.name);
    setV((s) => {
      const keep = (pg) => !n || pg <= n; // a shorter deck drops what was set on pages it no longer has
      return {
        ...s,
        title: s.title || titleFrom(file.name),
        fileName: file.name,
        kind,
        size: file.size,
        url: URL.createObjectURL(file),
        pages: SLIDES.includes(kind) ? n : null,
        editable: s.editable.filter(keep),
        notes: Object.fromEntries(Object.entries(s.notes).filter(([pg]) => keep(Number(pg)))),
        videos: s.videos.filter((x) => keep(x.page)),
      };
    });
    if (SLIDES.includes(kind) && !n) toast.info('Couldn’t count the pages', { description: 'Enter how many pages the slides have.' });
  };
  // A file dropped on a section opens this with it
  useEffect(() => {
    if (dropped) takeFile(dropped);
  }, [dropped]); // eslint-disable-line react-hooks/exhaustive-deps

  const errors = { ...(!v.title.trim() && { title: 'Give it a name' }), ...(!v.fileName && { file: 'Choose a file' }), ...(slides && !v.pages && { pages: 'Enter the number of pages' }) };
  const err = (k) => (tried ? errors[k] : undefined);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={item ? Pencil : Plus}
      title={item ? 'Edit content' : 'Add content'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={() => {
              setTried(true);
              if (!Object.keys(errors).length) onSave(section, v);
            }}
          >
            {item ? 'Save changes' : 'Add content'}
          </Button>
        </>
      }
    >
      <input ref={fileRef} type="file" accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="hidden" onChange={(e) => (takeFile(e.target.files?.[0]), (e.target.value = ''))} />
      <div className="flex flex-col gap-4">
        <FormField label="Content name" required error={err('title')}>
          <Input value={v.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Facilitator guide" />
        </FormField>
        <FormField label="Section">
          <SegmentedControl tabs={SECTIONS.map((s) => ({ value: s.key, label: s.label }))} value={section} onChange={setSection} ariaLabel="Section" fullWidth />
        </FormField>
        <FormField label="File" required error={err('file') ?? err('pages')}>
          {v.fileName ? (
            <div className="flex items-center gap-3 rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 dark:bg-surface-secondary">
              <KindTile kind={v.kind} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-text">{v.fileName}</p>
                <p className="text-xs text-text-muted">
                  {sizeLabel(v.size)}
                  {counting ? ' · counting pages…' : slides && v.pages ? ` · ${plural(v.pages, 'page')}` : ''}
                </p>
              </div>
              {slides && !counting && !v.pages && (
                <Input type="number" min={1} max={500} size="sm" className="w-24" placeholder="Pages" invalid={Boolean(err('pages'))} onChange={(e) => set({ pages: e.target.value ? Math.min(500, Math.max(1, Number(e.target.value))) : null })} aria-label="Number of pages" />
              )}
              <Button size="sm" variant="ghost" onClick={() => fileRef.current?.click()}>
                Replace
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                takeFile(e.dataTransfer.files?.[0]);
              }}
              className="flex w-full flex-col items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-text-muted/40 bg-surface-sunken/30 px-4 py-7 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Upload className="size-5 text-text-muted" aria-hidden="true" />
              <span className="text-[13px] font-medium text-text">Drop the file here or choose it</span>
              <span className="text-xs text-text-muted">PDF or PowerPoint only</span>
            </button>
          )}
        </FormField>
      </div>
    </Modal>
  );
}

/* ---- Set up pages (picked from previews: "Presenter view") ---- */

/** The slide itself: PDFs show the real page; other slides show a numbered placeholder */
function SlidePreview({ item, page }) {
  if (item.kind === 'pdf' && item.url) {
    return <iframe key={page} src={`${item.url}#page=${page}&toolbar=0&navpanes=0&view=FitH`} title={`${item.title}, page ${page}`} className="h-full w-full bg-white" />;
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-sunken text-text-muted dark:bg-black/20">
      <Presentation className="size-8" aria-hidden="true" />
      <p className="text-sm font-medium text-text-secondary">Slide {page}</p>
      <p className="text-xs">A preview shows here for PDF slides</p>
    </div>
  );
}

/**
 * Like a presenter view: the slide large on the left with ‹ › to flip (arrow keys too), and beside it what's set for
 * that page — can facilitators edit it, its notes, the videos that play on it. A dot row under the slide marks the
 * pages that already have something set.
 */
function PageSetup({ open, item, busy, onClose, onSave }) {
  const toast = useToast();
  const videoRef = useRef(null);
  const [v, setV] = useState(() => (item ? structuredClone(item) : null));
  const [page, setPage] = useState(1);
  const [link, setLink] = useState(null);
  const pages = v?.pages ?? 0;
  const go = (n) => setPage(Math.min(pages, Math.max(1, n)));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') setPage((p) => Math.min(pages, p + 1));
      if (e.key === 'ArrowLeft') setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pages]);

  if (!v) return null;
  const set = (patch) => setV((s) => ({ ...s, ...patch }));
  const editable = v.editable.includes(page);
  const videosHere = v.videos.filter((x) => x.page === page);
  const has = (n) => v.editable.includes(n) || v.notes[n]?.trim() || v.videos.some((x) => x.page === n);
  const addVideo = (video) => set({ videos: [...v.videos, { id: `v-${Date.now().toString(36)}`, page, ...video }] });
  const addLink = () => {
    const url = (link ?? '').trim();
    if (!/^https?:\/\/\S+\.\S+/.test(url)) {
      toast.error('That link looks incomplete', { description: 'Paste the full video link.' });
      return;
    }
    let name = 'Video link';
    try {
      name = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      /* keep the default */
    }
    addVideo({ source: 'link', name, url });
    setLink(null);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="full"
      icon={Presentation}
      title={`${v.title} · set up pages`}
      description="What facilitators can edit, say and play on each page"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} onClick={() => onSave({ ...v, notes: Object.fromEntries(Object.entries(v.notes).filter(([, t]) => t.trim())) })}>
            Save pages
          </Button>
        </>
      }
    >
      <input
        ref={videoRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) addVideo({ source: 'upload', name: titleFrom(f.name), url: URL.createObjectURL(f) });
        }}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* The slide */}
        <div className="flex min-w-0 flex-col gap-3">
          <div className="aspect-[16/10] overflow-hidden rounded-xl border border-border-strong">
            <SlidePreview item={v} page={page} />
          </div>
          <div className="flex items-center justify-center gap-3">
            <IconButton icon={ChevronLeft} label="Previous page" variant="secondary" size="sm" disabled={page === 1} onClick={() => go(page - 1)} />
            <p className="min-w-24 text-center text-sm font-medium tabular-nums text-text">
              {page} <span className="text-text-muted">/ {pages}</span>
            </p>
            <IconButton icon={ChevronRight} label="Next page" variant="secondary" size="sm" disabled={page === pages} onClick={() => go(page + 1)} />
          </div>
          {/* Every page as a dot: filled where something is set; click to jump */}
          <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Jump to a page">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                title={`Page ${n}`}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'true' : undefined}
                onClick={() => go(n)}
                className={cn('size-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus', n === page ? 'scale-125 bg-primary' : has(n) ? 'bg-primary/45 hover:bg-primary/70' : 'bg-text-muted/25 hover:bg-text-muted/45')}
              />
            ))}
          </div>
        </div>

        {/* This page */}
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border-strong px-3.5 py-3">
            <span className="flex items-center gap-2 text-[13px] font-medium text-text">
              <PenLine className="size-4 text-text-muted" aria-hidden="true" />
              Facilitators can edit this page
            </span>
            <Switch checked={editable} onChange={(on) => set({ editable: on ? [...v.editable, page] : v.editable.filter((x) => x !== page) })} aria-label="Facilitators can edit this page" />
          </div>
          <FormField label="Notes" optional>
            <Textarea rows={5} value={v.notes[page] ?? ''} onChange={(e) => set({ notes: { ...v.notes, [page]: e.target.value } })} placeholder="What the facilitator says or does on this page" />
          </FormField>
          {/* Videos on this page: an inviting slot when there are none; small play cards once added */}
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-text">Videos</p>
            {videosHere.map((x) => (
              <div key={x.id} className="flex items-center gap-3 rounded-lg border border-border-strong bg-surface px-3 py-2.5 dark:bg-surface-secondary">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]">
                  <PlayCircle className="size-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-text">{x.name}</p>
                  <p className="truncate text-xs text-text-muted">{x.source === 'link' ? x.url : 'Uploaded video'}</p>
                </div>
                <IconButton icon={X} label={`Remove ${x.name}`} size="sm" variant="ghost" onClick={() => set({ videos: v.videos.filter((y) => y.id !== x.id) })} />
              </div>
            ))}
            {link !== null ? (
              <div className="flex gap-2 rounded-lg border border-border-strong p-2">
                <Input
                  size="sm"
                  autoFocus
                  value={link}
                  placeholder="Paste a YouTube, Vimeo or video link"
                  onChange={(e) => setLink(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setLink(null);
                    if (e.key === 'Enter') addLink();
                  }}
                  aria-label="Video link"
                  className="flex-1"
                />
                <Button size="sm" onClick={addLink}>
                  Add
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setLink(null)}>
                  Cancel
                </Button>
              </div>
            ) : videosHere.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border-[1.5px] border-dashed border-[#6d4fc2]/30 bg-[#f3eefe]/35 px-4 py-5 text-center dark:border-[#c4b2f5]/30 dark:bg-[#6d4fc2]/[0.07]">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]">
                  <Video className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-text">Show a video on this page</p>
                  <p className="text-xs text-text-muted">It plays when the facilitator reaches page {page}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="secondary" leftIcon={Upload} onClick={() => videoRef.current?.click()}>
                    Upload video
                  </Button>
                  <Button size="sm" variant="secondary" leftIcon={Link2} onClick={() => setLink('')}>
                    Paste a link
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-1">
                <Button size="xs" variant="ghost" leftIcon={Plus} onClick={() => videoRef.current?.click()}>
                  Upload another
                </Button>
                <Button size="xs" variant="ghost" leftIcon={Link2} onClick={() => setLink('')}>
                  Add a link
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ---- The list ---- */

/** One section: its items in order (drag to reorder, or Move up / down from the menu); drop a file on it to add it */
function Section({ section, items, onAdd, onOpen, onEdit, onSetup, onRemove, onMove, onReorder, onSwitch }) {
  const [dragId, setDragId] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const [dropping, setDropping] = useState(false);
  const other = SECTIONS.find((s) => s.key !== section.key);

  const onDrop = (e) => {
    e.preventDefault();
    setDropping(false);
    if (e.dataTransfer.files?.length) onAdd(section.key, e.dataTransfer.files[0]);
    else if (dragId && overIndex !== null) {
      const ids = items.map((f) => f.id).filter((x) => x !== dragId);
      const from = items.findIndex((f) => f.id === dragId);
      ids.splice(overIndex > from ? overIndex - 1 : overIndex, 0, dragId);
      onReorder(section.key, ids);
    }
    setDragId(null);
    setOverIndex(null);
  };

  return (
    <section
      aria-label={section.label}
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer.types.includes('Files')) setDropping(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDropping(false)}
      onDrop={onDrop}
      className={cn('transition-colors', dropping && 'bg-primary-soft/40')}
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4 sm:px-6">
        <h3 className="text-[13px] font-semibold text-text">
          {section.label} <span className="font-medium text-text-muted">{items.length}</span>
        </h3>
        {/* The same Add content button as the Manage Content list */}
        <AddContentButton onClick={() => onAdd(section.key)} />
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          onClick={() => onAdd(section.key)}
          className="mx-5 mb-5 flex w-[calc(100%-2.5rem)] flex-col items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-text-muted/40 bg-surface-sunken/30 px-4 py-6 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:mx-6 sm:w-[calc(100%-3rem)]"
        >
          <Upload className="size-5 text-text-muted" aria-hidden="true" />
          <span className="text-[13px] font-medium text-text">Add content or drop a file here</span>
          <span className="text-xs text-text-muted">{section.empty}</span>
        </button>
      ) : (
        <ol className="pb-2">
          {items.map((f, i) => (
            <li
              key={f.id}
              draggable
              onDragStart={(e) => {
                setDragId(f.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragEnd={() => {
                setDragId(null);
                setOverIndex(null);
              }}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                const r = e.currentTarget.getBoundingClientRect();
                setOverIndex(e.clientY < r.top + r.height / 2 ? i : i + 1);
              }}
              className={cn('group relative flex items-center gap-3 border-t border-border px-5 py-3 transition-colors hover:bg-surface-sunken/50 sm:px-6', dragId === f.id && 'opacity-40')}
            >
              {dragId && overIndex === i && <span className="absolute inset-x-5 -top-px h-0.5 rounded-full bg-primary" aria-hidden="true" />}
              {dragId && overIndex === items.length && i === items.length - 1 && <span className="absolute inset-x-5 -bottom-px h-0.5 rounded-full bg-primary" aria-hidden="true" />}
              <GripVertical className="size-4 shrink-0 cursor-grab text-text-muted/60 transition-colors group-hover:text-text-muted max-sm:hidden" aria-hidden="true" />
              <span className="w-4 shrink-0 text-center text-xs font-semibold tabular-nums text-text-muted">{i + 1}</span>
              <KindTile kind={f.kind} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text" title={f.title}>
                  {f.title}
                </p>
                <p className="truncate text-xs text-text-muted" title={f.fileName}>
                  {itemMeta(f)} · added {formatDate(f.addedAt)} by {first(f.addedBy)}
                  {f.modifiedAt && ` · modified ${formatDate(f.modifiedAt)} by ${first(f.modifiedBy)}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {isSlides(f) && (
                  <Button size="xs" variant="secondary" leftIcon={Presentation} onClick={() => onSetup(f)} className="max-sm:hidden">
                    Set up pages
                  </Button>
                )}
                <IconButton icon={Eye} label={`Preview ${f.title}`} size="sm" variant="ghost" onClick={() => onOpen(f)} />
                <Dropdown
                  items={[
                    ...(isSlides(f) ? [{ label: 'Set up pages', icon: Presentation, onSelect: () => onSetup(f) }] : []),
                    { label: 'Edit details', icon: Pencil, onSelect: () => onEdit(f, section.key) },
                    { label: 'Move up', icon: ArrowUp, disabled: i === 0, onSelect: () => onMove(section.key, i, -1) },
                    { label: 'Move down', icon: ArrowDown, disabled: i === items.length - 1, onSelect: () => onMove(section.key, i, 1) },
                    { label: `Move to ${other.label}`, icon: ArrowRightLeft, onSelect: () => onSwitch(f, other.key) },
                    { type: 'separator' },
                    { label: 'Delete', icon: Trash2, danger: true, onSelect: () => onRemove(f) },
                  ]}
                  trigger={<IconButton icon={MoreHorizontal} label={`More for ${f.title}`} size="sm" variant="ghost" />}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/**
 * A program's Trainer content tab (the program page has Participant content / Element permissions │ Trainer content
 * tabs; picked from previews: "Sectioned list"). Training material and Other resources as sections of one list, in the
 * order facilitators see them — drag, or Move up / down. Adding content is small (name, section, PDF or PowerPoint);
 * slides then get "Set up pages" — a presenter view (picked from previews) for what facilitators can edit, say and play
 * on each page. Replaces the old Training Content Uploader.
 *
 * Versions (picked from previews: "Version menu"): the kit is kept as numbered versions, made and managed here only —
 * which version a program run uses is assigned on another page, so nothing here is "current" or published. A version
 * menu switches between them; "Make a copy" starts a new version from the open one; ⋯ deletes a version. Until the
 * first copy there are no versions to speak of: no menu, no ⋯ — just the kit (and Make a copy once it has content).
 */
export function TrainerKitTab({ program: p }) {
  const toast = useToast();
  const { user } = useAuth();
  const { data, loading, setData } = useAsync(() => trainerKitApi.get(p.id), [p.id]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [editor, setEditor] = useState(null); // { item?, section, dropped? }
  const [setup, setSetup] = useState(null); // the item whose pages are being set up
  const [modalKey, setModalKey] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false); // the open version
  const [naming, setNaming] = useState(null); // 'copy' | 'rename' — the version name box
  const shownNaming = useRetained(naming);
  const shownEditor = useRetained(editor);
  const shownSetup = useRetained(setup);
  const shownRemoving = useRetained(removing);

  if (loading && !data) return <Skeleton className="h-80 w-full rounded-card" />;
  if (!data) return null;

  const { kit } = data;
  const no = kit.no;
  const versioned = kit.versions.length > 1;
  const me = user?.name ?? 'You';
  const total = kit.material.length + kit.resources.length;
  const vOf = (n) => kit.versions.find((v) => v.no === n) ?? { no: n };
  const sectionOf = (id) => (kit.material.some((f) => f.id === id) ? 'material' : 'resources');
  const save = async (call, message) => {
    setBusy(true);
    try {
      const next = await call();
      setData((d) => ({ ...d, kit: next }));
      const msg = typeof message === 'function' ? message(next) : message;
      if (msg) toast.success(...(Array.isArray(msg) ? msg : [msg]));
      return next;
    } catch (e) {
      toast.error('Couldn’t save that', { description: e.message });
      return null;
    } finally {
      setBusy(false);
    }
  };
  const openVersion = (n) => save(() => trainerKitApi.get(p.id, n).then((r) => r.kit));
  const openEditor = (state) => {
    setModalKey((k) => k + 1);
    setEditor(state);
  };
  const openNaming = (mode) => {
    setModalKey((k) => k + 1);
    setNaming(mode);
  };
  const openSetup = (item) => {
    setModalKey((k) => k + 1);
    setSetup(item);
  };
  const move = (section, i, dir) => {
    const ids = kit[section].map((f) => f.id);
    [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]];
    save(() => trainerKitApi.reorder(p.id, no, section, ids));
  };

  const versionMenu = (
    <Dropdown
      placement="bottom-end"
      items={kit.versions.map((v) => ({
        key: `v${v.no}`,
        label: <span className="font-medium">{v.enabled ? versionName(v) : `${versionName(v)} · Disabled`}</span>,
        // Kept short — where a version was copied from and by whom shows under the title once it's open
        description: `${plural(v.items, 'item')} · ${formatDate(v.createdAt)}`,
        checked: v.no === no,
        onSelect: () => v.no !== no && openVersion(v.no),
      }))}
      trigger={
        <Button variant="secondary" size="sm" rightIcon={ChevronDown} aria-label={`${versionName(kit)}, change version`}>
          {versionName(kit)}
        </Button>
      }
    />
  );

  return (
    <div className="flex flex-col lg:flex-1">
      <Card padding="none" className="divide-y divide-border-strong lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-text">
              Trainer kit
              {/* The version being viewed (once there are versions), quieter than the title */}
              {versioned && <span className="font-medium text-text-muted"> · {versionName(kit)}</span>}
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              {/* Enable / disable lives in the ⋯ menu; only the disabled state is called out (dot + word) */}
              {!kit.enabled && (
                <>
                  {/* Inline (not inline-flex) so it sits on the same baseline as the rest of the line */}
                  <span className="font-medium text-warning">
                    <span className="mr-1.5 inline-block size-1.5 -translate-y-px rounded-full bg-warning align-middle" aria-hidden="true" />
                    Disabled
                  </span>
                  {' · '}
                </>
              )}
              {plural(total, 'item')} · {kit.from ? `copied from ${versionNameLower(vOf(kit.from))}` : 'created'} {formatDate(kit.createdAt)} by {first(kit.createdBy)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Versions only show once there's more than one — the first "Make a copy" keeps the original as the Standard version */}
            {versioned && versionMenu}
            {total > 0 && (
              <IconButton icon={Copy} label="Make a copy" size="sm" variant="secondary" disabled={busy} onClick={() => openNaming('copy')} />
            )}
            {/* Enable / disable (= can be assigned to facilitators), plus Rename and Delete for copies — the Standard
                version (the original) keeps its name and can't be deleted, so it always means the same kit */}
            <Dropdown
              placement="bottom-end"
              items={[
                ...(versioned && no !== 1 ? [{ key: 'rename', label: 'Rename', icon: PenLine, onSelect: () => openNaming('rename') }] : []),
                {
                  key: 'enabled',
                  label: kit.enabled ? 'Disable' : 'Enable',
                  icon: kit.enabled ? ToggleLeft : ToggleRight,
                  disabled: busy,
                  onSelect: () =>
                    save(() => trainerKitApi.setVersionEnabled(p.id, no, !kit.enabled), [
                      `${versioned ? versionName(kit) : 'Kit'} ${kit.enabled ? 'disabled' : 'enabled'}`,
                      { description: kit.enabled ? 'It can’t be assigned to facilitators until it’s enabled.' : 'It can be assigned to facilitators.' },
                    ]),
                },
                ...(versioned && no !== 1 ? [{ key: 'delete', label: 'Delete', icon: Trash2, danger: true, onSelect: () => setDeleting(true) }] : []),
              ]}
              trigger={<IconButton icon={MoreHorizontal} label={versioned ? `More for ${versionNameLower(kit)}` : 'More for the kit'} size="sm" variant="ghost" />}
            />

          </div>
        </div>

        {total === 0 && (
          <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
              <BookOpen className="size-4" aria-hidden="true" />
            </span>
            <p className="text-[13px] text-text-secondary">No content yet. Start with the facilitator guide, participant guide and deck.</p>
          </div>
        )}
        {SECTIONS.map((s) => (
          <Section
            key={`${no}-${s.key}`}
            section={s}
            items={kit[s.key]}
            onAdd={(section, dropped) => openEditor({ section, dropped })}
            onOpen={(f) => (f.url ? setPreview({ name: f.fileName, url: f.url, size: f.size }) : toast.info('Preview isn’t available for this file', { description: f.fileName }))}
            onEdit={(item, section) => openEditor({ item, section })}
            onSetup={openSetup}
            onRemove={setRemoving}
            onMove={move}
            onReorder={(section, ids) => save(() => trainerKitApi.reorder(p.id, no, section, ids))}
            onSwitch={(f, to) => save(() => trainerKitApi.moveItem(p.id, no, f.id, to), `Moved to ${SECTION_LABEL[to]}`)}
          />
        ))}
      </Card>

      <ContentModal
        key={`c-${modalKey}`}
        open={Boolean(editor)}
        item={shownEditor?.item}
        section={shownEditor?.section ?? 'material'}
        dropped={shownEditor?.dropped}
        busy={busy}
        onClose={() => setEditor(null)}
        onSave={async (section, item) => {
          const next = await save(() => trainerKitApi.saveItem(p.id, no, section, item, me), item.id ? 'Content saved' : null);
          if (!next) return;
          setEditor(null);
          if (!item.id) {
            // A new deck goes straight on to setting up its pages
            const added = next[section].at(-1);
            if (isSlides(added)) {
              toast.success('Content added', { description: 'Now set up its pages, or do it later from the list.' });
              openSetup(added);
            } else toast.success('Content added', { description: `${item.title} · ${SECTION_LABEL[section]}` });
          }
        }}
      />
      <PageSetup
        key={`s-${modalKey}`}
        open={Boolean(setup)}
        item={shownSetup}
        busy={busy}
        onClose={() => setSetup(null)}
        onSave={async (item) => {
          if (await save(() => trainerKitApi.saveItem(p.id, no, sectionOf(item.id), item, me), ['Pages saved', { description: item.title }])) setSetup(null);
        }}
      />
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`Delete ${shownRemoving?.title ?? 'this content'}?`}
        description={versioned ? `It’s removed from ${versionNameLower(kit)} only. Other versions keep it.` : 'Facilitators won’t see it any more.'}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={async () => {
          if (await save(() => trainerKitApi.removeItem(p.id, no, removing.id), ['Content deleted', { description: removing.title }])) setRemoving(null);
        }}
      />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`Delete ${versionNameLower(kit)}?`}
        description={`${versionName(kit)} and its ${plural(total, 'item')} are deleted. Other versions stay as they are.`}
        confirmLabel="Delete version"
        loading={busy}
        onConfirm={async () => {
          if (await save(() => trainerKitApi.deleteVersion(p.id, no), `${versionName(kit)} deleted`)) setDeleting(false);
        }}
      />
      <VersionNameModal
        key={`n-${modalKey}`}
        open={Boolean(naming)}
        mode={shownNaming}
        kit={kit}
        busy={busy}
        onClose={() => setNaming(null)}
        onSave={async (name) => {
          const next =
            naming === 'copy'
              ? await save(
                  () => trainerKitApi.copyVersion(p.id, no, me, name),
                  (made) => [`${versionName(made)} created`, { description: versioned ? `A copy of ${versionNameLower(kit)}, which stays as it is.` : 'A copy of this kit. The original is kept as the Standard version.' }],
                )
              : await save(() => trainerKitApi.renameVersion(p.id, no, name), (made) => [`Renamed to ${versionName(made)}`]);
          if (next) setNaming(null);
        }}
      />
      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

/**
 * Names a version: "Make a copy" asks for the new version's name, ⋯ Rename changes it. Optional — left blank it's
 * "Version n". The Standard version (the original) keeps its name.
 */
function VersionNameModal({ open, mode, kit, busy, onClose, onSave }) {
  const copying = mode !== 'rename';
  const nextNo = Math.max(...kit.versions.map((v) => v.no)) + 1;
  const [name, setName] = useState(copying ? '' : (kit.name ?? ''));
  const [checked, setChecked] = useState(false);
  const inputRef = useRef(null);
  // Put the cursor in the name field (from the ⋯ menu, the menu takes focus back as it closes, so autoFocus isn't enough)
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.select(), 60);
    return () => clearTimeout(t);
  }, [open]);
  const clean = name.replace(/\s+/g, ' ').trim();
  const ownNo = copying ? nextNo : kit.no;
  const taken = clean && kit.versions.some((v) => v.no !== ownNo && versionName(v).toLowerCase() === clean.toLowerCase());
  const error = checked && taken ? `There’s already a version called “${clean}”` : undefined;
  const submit = () => {
    setChecked(true);
    if (!taken) onSave(clean);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      icon={copying ? Copy : PenLine}
      title={copying ? 'Make a copy' : 'Rename version'}
      description={copying ? `From ${versionNameLower(kit)}` : versionName(kit)}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} onClick={submit}>
            {copying ? 'Make a copy' : 'Save name'}
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <FormField label="Version name" optional error={error}>
          <Input ref={inputRef} value={name} maxLength={40} invalid={Boolean(error)} onChange={(e) => setName(e.target.value)} onBlur={() => setChecked(true)} placeholder={`Version ${ownNo}`} />
        </FormField>
      </form>
    </Modal>
  );
}
