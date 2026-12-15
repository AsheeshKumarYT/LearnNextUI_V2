import { useState } from 'react';
import { Award, ChevronDown, FileSpreadsheet, FileText, FileVideo, FolderArchive, Presentation, StickyNote } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { trainerApi } from '@/services/api';
import { versionName } from '@/utils/kitVersion';
import { Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';
import { longDate } from '@/portals/training-partner/projects/components/projectMeta';

/** A kit file's type: icon, soft tile, word */
const KIND = {
  pdf: { icon: FileText, tile: 'bg-danger-main/10 text-danger', label: 'PDF' },
  ppt: { icon: Presentation, tile: 'bg-warning-main/10 text-warning', label: 'Slides' },
  doc: { icon: FileText, tile: 'bg-info-main/10 text-info', label: 'Document' },
  xls: { icon: FileSpreadsheet, tile: 'bg-success-main/10 text-success', label: 'Spreadsheet' },
  video: { icon: FileVideo, tile: 'bg-chart-4/10 text-chart-4', label: 'Video' },
  zip: { icon: FolderArchive, tile: 'bg-text-muted/10 text-text-secondary', label: 'Zip' },
};
const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** How long the trainer can open this kit: full program access, or direct access until a date */
function accessLine(a) {
  if (a.direct) return a.directUntil ? `Access until ${longDate(a.directUntil)}` : 'Direct access, no end date';
  return a.full ? 'Full program access' : 'View access';
}

/** One file row: type tile, title, type · pages · size, and the facilitator notes / editable slides if any */
function KitFile({ f, onOpen }) {
  const k = KIND[f.kind] ?? KIND.doc;
  const Icon = k.icon;
  const notes = Object.keys(f.notes ?? {}).length;
  return (
    <li>
      <button type="button" onClick={() => onOpen(f)} className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', k.tile)} aria-hidden="true">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-medium text-text group-hover:text-primary-text">{f.title}</p>
          <p className="text-xs text-text-muted">{[k.label, f.pages && `${f.pages} pages`, mb(f.size), f.editable?.length ? `you can edit page ${f.editable.join(', ')}` : null].filter(Boolean).join(' · ')}</p>
        </div>
        {notes > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-text-secondary max-sm:hidden" title="Facilitator notes on some pages">
            <StickyNote className="size-3.5" aria-hidden="true" />
            {notes} note{notes === 1 ? '' : 's'}
          </span>
        )}
        <span className="text-xs text-text-muted">Open</span>
      </button>
    </li>
  );
}

/** One assigned kit: the program row, and (open) its Training material + Other resources */
function KitRow({ a, open, onToggle, onFile }) {
  const { data: kit, loading } = useAsync(() => (open ? trainerApi.kit(a.programId, a.no) : Promise.resolve(null)), [open, a.programId, a.no]);
  return (
    <li>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-primary/[0.03] focus-visible:bg-primary/[0.05] focus-visible:outline-none sm:px-6">
        <ProgramLogo program={a.program} size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-text">{a.program.name}</p>
          <p className="mt-0.5 text-xs text-text-muted">
            {versionName(a.version)} · {a.version.items} item{a.version.items === 1 ? '' : 's'} · {a.program.entity}
          </p>
        </div>
        <span className="text-right text-xs text-text-secondary max-sm:hidden">{accessLine(a)}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-text-muted transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t border-border bg-primary/[0.02] px-3 pb-4 pt-2 sm:px-4">
          <p className="px-3 pb-2 pt-1 text-xs text-text-secondary sm:hidden">{accessLine(a)}</p>
          {loading || !kit ? (
            <div className="flex flex-col gap-2 px-3 py-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-11 rounded-xl" />
              ))}
            </div>
          ) : (
            [
              ['Training material', kit.material],
              ['Other resources', kit.resources],
            ]
              .filter(([, list]) => list.length)
              .map(([label, list]) => (
                <section key={label} className="mt-1">
                  <p className="px-3 pb-1 pt-2 text-xs font-medium text-text-muted">{label}</p>
                  <ul>
                    {list.map((f) => (
                      <KitFile key={f.id} f={f} onOpen={onFile} />
                    ))}
                  </ul>
                </section>
              ))
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Facilitator › Program kit (the old portal's Program Kit; picked "kit library" over removing the page): the program
 * kits the Training Partner has assigned to this trainer — Facilitator details › Trainer content — each with its
 * version and how long it can be opened; a kit opens in place to its Training material and Other resources, and a file
 * opens in the preview. So the trainer can prepare from the master kit before (or without) a booking. "Certified for"
 * sits on top.
 */
export default function ProgramKit() {
  const { data, loading, error, reload } = useAsync(() => trainerApi.programKit(), []);
  const [openId, setOpenId] = useState(null);
  const [file, setFile] = useState(null);

  if (error)
    return (
      <Card>
        <ErrorState onRetry={reload} />
      </Card>
    );

  return (
    <div className="flex flex-col gap-5 lg:flex-1">
      <Card padding="none" flatOnMobile className="divide-y divide-border">
        <section className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 sm:px-6">
          <p className="text-xs font-medium text-text-muted">Certified for</p>
          {loading ? (
            <Skeleton className="h-5 w-72 rounded-lg" />
          ) : (
            data.certifications.map((c) => (
              <span key={c} className="flex items-center gap-2 text-[13.5px] font-medium text-text">
                <Award className="size-4 text-warning" aria-hidden="true" />
                {c}
              </span>
            ))
          )}
        </section>

        <section className="py-1">
          <p className="px-5 pb-1 pt-3 text-xs font-medium text-text-muted sm:px-6">Your program kits</p>
          {loading ? (
            <div className="flex flex-col gap-2 px-5 py-3 sm:px-6">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : data.kits.length ? (
            <ul className="divide-y divide-border">
              {data.kits.map((a) => (
                <KitRow key={a.programId} a={a} open={openId === a.programId} onToggle={() => setOpenId((x) => (x === a.programId ? null : a.programId))} onFile={setFile} />
              ))}
            </ul>
          ) : (
            <EmptyState compact icon={FileText} title="No kits yet" description="Program kits the Training Partner assigns to you will appear here." />
          )}
        </section>
      </Card>
      <FilePreviewModal file={file && { name: file.fileName, type: file.kind === 'pdf' ? 'application/pdf' : '', size: file.size, url: file.url }} onClose={() => setFile(null)} missingText="This file can’t be previewed here yet — ask the Training Partner for a copy." />
    </div>
  );
}
