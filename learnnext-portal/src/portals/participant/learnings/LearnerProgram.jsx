import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Award, CheckCircle2, Clock, FileSpreadsheet, Hourglass, Play, Presentation, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, ExternalLink, FileText, Link2, MapPin, MessagesSquare, PlayCircle, SearchX, Video } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { useLogoColor } from '@/hooks/useLogoColor';
import { useAuth } from '@/hooks/useAuth';
import { learnerApi } from '@/services/api';
import { fileKey } from '@/services/learnerApi';
import { formatFileSize } from '@/utils/formatNumber';
import { Avatar, Button, Card, Modal } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';
import { longDate, rangeLabel } from '@/portals/training-partner/projects/components/projectMeta';
import { STEP_TYPES, lengthLabel, timeLabel } from '@/portals/training-partner/projects/workspace/workspaceMeta';
import { designFrom } from '@/portals/training-partner/projects/workspace/certificate/certTemplates';
import { CertificateThumb, FitCertificate } from '@/portals/training-partner/projects/workspace/certificate/CertificateCanvas';
import { ProjectRing, dayLabel, moduleLabel, toneOf } from './learnerMeta';

/** Content tiles: a soft coloured thumbnail per kind */
const KIND = {
  video: { icon: PlayCircle, tile: 'bg-chart-1/[0.10] text-chart-1', label: 'Video' },
  document: { icon: FileText, tile: 'bg-chart-3/[0.12] text-warning', label: 'Document' },
  url: { icon: Link2, tile: 'bg-chart-2/[0.12] text-info', label: 'Link' },
};

/** The program's header: a soft glow of the program logo's own colour in the corner; logo, name, dates · project; facilitator; % ring */
function Header({ g }) {
  const logoColor = useLogoColor(g.brand?.logo) ?? toneOf(g.project.id).glow;
  return (
    <div className="relative isolate overflow-hidden border-b border-text-muted/[0.18]">
      <span
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: `radial-gradient(520px 260px at 0 0, color-mix(in srgb, ${logoColor} 7%, transparent), transparent 70%)` }}
        aria-hidden="true"
      />
      {/* Picked from previews: "Compact with the facilitator on the right" — the program on the left (logo, name, dates ·
          project); on the right, each thing in its own place: the facilitator, a thin divider, the progress ring */}
      <div className="flex items-center gap-4 px-6 py-4 max-sm:flex-wrap max-sm:px-4">
        <ProgramLogo program={g.brand} />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold leading-snug text-text">{g.name}</h1>
          <p className="mt-0.5 text-xs text-text-muted">
            {rangeLabel(g.start, g.end, true)} · {g.project.name}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          {/* Opens their portfolio (the page the Training Partner made) in a new tab */}
          {g.facilitator && (
            <span className="border-r border-text-muted/[0.18] pr-4">
              <Link
                to={`/facilitators/${g.facilitator.id}/portfolio`}
                target="_blank"
                rel="noopener"
                title={`View ${g.facilitator.name}’s portfolio`}
                className="group -m-1.5 flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-surface-sunken/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Avatar src={g.facilitator.photo} name={g.facilitator.name} size="sm" />
                <span>
                  <span className="block text-[11px] text-text-muted">Facilitator</span>
                  <span className="flex items-center gap-1 text-[13px] font-medium text-text group-hover:text-primary">
                    {g.facilitator.name}
                    <ArrowUpRight className="size-3.5 text-primary opacity-0 transition duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </span>
          )}
          <span title={`${g.progress.done} of ${g.progress.total} sessions done`}>
            <ProjectRing pct={g.progress.pct} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** Each session type's little icon tile (soft, in its own colour) */
const TYPE_TILE = {
  self: 'bg-chart-1/[0.10] text-chart-1',
  virtual: 'bg-chart-2/[0.12] text-info',
  inperson: 'bg-chart-4/[0.10] text-chart-4',
  assessment: 'bg-chart-3/[0.14] text-warning',
  feedback: 'bg-chart-5/[0.12] text-chart-5',
};
/** One fact line in the session panel */
function Fact({ icon: Icon, children }) {
  return (
    <p className="flex items-start gap-2.5 text-[13px] text-text-secondary">
      <Icon className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** The last stop: your certificate, filled in with your name — ready once the program is over */
function CertificatePanel({ g }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const design = useMemo(() => g.certificate.design ?? designFrom(g.certificate.template), [g.certificate.design, g.certificate.template]);
  const data = useMemo(
    () => ({
      'Participant name': user?.name ?? 'Participant',
      Designation: user?.designation ?? '',
      Program: g.name,
      'Completion date': longDate(g.end),
      'Certificate ID': `LN-${new Date(g.end).getFullYear()}-${g.id.replace(/\D/g, '').slice(-6).padStart(6, '0')}`,
      Facilitator: g.facilitator?.name ?? '',
      Client: g.client,
    }),
    [user, g],
  );
  return (
    <div className="flex items-center gap-4 max-sm:flex-wrap">
      {g.certificate.ready ? (
        <button type="button" onClick={() => setOpen(true)} className="shrink-0 overflow-hidden rounded-md shadow-sm ring-1 ring-text-muted/[0.18] transition-shadow hover:shadow-raised" aria-label="View your certificate">
          <CertificateThumb design={design} data={data} width={150} />
        </button>
      ) : (
        <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-border-strong text-text-muted" aria-hidden="true">
          <Award className="size-6" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold text-text">{g.certificate.ready ? 'Your certificate is ready' : 'Your certificate'}</h2>
        <p className="text-[13px] text-text-secondary">{g.certificate.ready ? `Issued ${longDate(g.end)}` : `Issued once the program ends on ${longDate(g.end)}`}</p>
      </div>
      {g.certificate.ready && (
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          View
        </Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} size="xl" title="Your certificate" description={g.name}>
        <FitCertificate design={design} data={data} className="mx-auto max-w-[min(100%,calc((100dvh-170px)*1.414))]" />
      </Modal>
    </div>
  );
}

/* ------------------------------------------------------------------ Course player (picked: "Course-player style") */

const CERT = 'certificate';

/** Where / how for a session, as one short line (the full address is in its tooltip) */
function where(s, g) {
  if (s.type === 'inperson') return g.venue ? [g.venue.room ?? g.venue.name, g.venue.address?.split(',').slice(-2, -1)[0]?.trim()].filter(Boolean).join(', ') : 'venue to be shared';
  if (s.type === 'virtual') return s.platform;
  if (s.type === 'assessment' && s.assessment) return `pass mark ${s.assessment.passScore}%`;
  if (s.type === 'feedback') return `open ${s.closesAfter ?? 7} days`;
  return null;
}

/** A material's look by file type: soft tile wash, icon + its colour, and a short type word (kept colourful — grey was undone) */
const EXT_LOOK = {
  slides: { icon: Presentation, thumb: 'bg-chart-3/[0.12]', ink: 'text-warning', label: 'Slides' },
  pdf: { icon: FileText, thumb: 'bg-danger-main/[0.08]', ink: 'text-danger', label: 'PDF' },
  sheet: { icon: FileSpreadsheet, thumb: 'bg-success-main/[0.10]', ink: 'text-success', label: 'Sheet' },
  doc: { icon: FileText, thumb: 'bg-chart-4/[0.10]', ink: 'text-chart-4', label: 'Document' },
  video: { icon: Play, thumb: 'bg-chart-1/[0.12]', ink: 'text-chart-1', label: 'Video' },
  url: { icon: Link2, thumb: 'bg-chart-2/[0.12]', ink: 'text-info', label: 'Link' },
};
const extOf = (name = '') => (name.includes('.') ? name.split('.').pop().toLowerCase() : '');
function fileLook(f) {
  if (f.kind === 'video') return EXT_LOOK.video;
  if (f.kind === 'url') return EXT_LOOK.url;
  const ext = extOf(f.name);
  if (['ppt', 'pptx', 'key'].includes(ext)) return EXT_LOOK.slides;
  if (ext === 'pdf') return EXT_LOOK.pdf;
  if (['xls', 'xlsx', 'csv'].includes(ext)) return EXT_LOOK.sheet;
  return EXT_LOOK.doc;
}
/** The file name without its extension (the type is said under it) */
const baseName = (name = '') => (/\.[a-z0-9]{2,4}$/i.test(name) ? name.replace(/\.[a-z0-9]{2,4}$/i, '') : name);

/** A session's facts for the strip: when, time, length, and where / pass mark / open for */
function facts(s, g) {
  const out = [{ icon: CalendarDays, label: 'When', value: dayLabel(s.date) }];
  if (s.time) out.push({ icon: Clock, label: 'Time', value: timeLabel(s.time) });
  if (s.type !== 'feedback' && s.minutes) out.push({ icon: Hourglass, label: 'Length', value: lengthLabel(s.minutes) });
  if (s.type === 'inperson') out.push({ icon: MapPin, label: 'Where', value: where(s, g), title: g.venue ? [g.venue.name, g.venue.room, g.venue.address].filter(Boolean).join(', ') : undefined });
  if (s.type === 'virtual' && s.platform) out.push({ icon: Video, label: 'Where', value: s.platform });
  if (s.type === 'assessment' && s.assessment) out.push({ icon: ClipboardList, label: 'Pass mark', value: `${s.assessment.passScore}%` });
  if (s.type === 'feedback') out.push({ icon: MessagesSquare, label: 'Open for', value: `${s.closesAfter ?? 7} days` });
  return out;
}

/** The selected session, big: its video playing (or a calm cover), when and where, its materials, previous / next */
function Player({ s, g, viewed, onOpen, inline }) {
  const t = STEP_TYPES[s.type];
  const Icon = t?.icon;
  const files = s.items.flatMap((item) => item.files.map((f) => ({ f, item })));
  const nextFile = files.find((x) => !viewed.has(fileKey(x.item.id, x.f.id))); // what Start / Continue opens
  const anyOpened = files.some((x) => viewed.has(fileKey(x.item.id, x.f.id)));
  return (
    <Card as={inline ? 'div' : undefined} padding="none" flatOnMobile className={cn('overflow-hidden', inline && 'rounded-none border-0 bg-transparent shadow-none backdrop-blur-none')}>
      <div className="flex flex-col gap-6 px-8 py-7 max-sm:px-4 max-sm:py-5">
        {/* Title with its facts in one plain line; status (dot + word) beside it; Directions / Join on the right */}
        <div className="flex items-start gap-4 max-sm:flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-xl font-semibold leading-snug tracking-[-0.01em] text-text">{s.name}</h2>
              {s.state !== 'upcoming' && !(s.state === 'done' && s.type !== 'inperson') && (
                <span className={cn('inline-flex translate-y-px items-center gap-1.5 text-xs font-medium', s.state === 'done' ? 'text-success' : 'text-primary-text')}>
                  <span className={cn('size-1.5 rounded-full', s.state === 'done' ? 'bg-success-main' : 'bg-primary')} aria-hidden="true" />
                  {s.state === 'done' ? 'Done' : s.state === 'open' ? 'Open now' : 'Today'}
                </span>
              )}
            </div>
          </div>
          {s.type === 'inperson' && g.venue && (
            <Button
              as="a"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([g.venue.name, g.venue.address].filter(Boolean).join(', '))}`}
              target="_blank"
              rel="noreferrer"
              title={[g.venue.name, g.venue.room, g.venue.address].filter(Boolean).join(', ')}
              variant="secondary"
              size="sm"
              leftIcon={MapPin}
              className="shrink-0"
            >
              Directions
            </Button>
          )}
          {/* Virtual sessions: the meeting link, until the session is done */}
          {s.type === 'virtual' && s.state !== 'done' && s.link && (
            <Button as="a" href={s.link} target="_blank" rel="noreferrer" variant="secondary" size="sm" leftIcon={Video} title={`Opens ${s.platform ?? 'the meeting'} in a new tab`} className="shrink-0">
              Join meeting
            </Button>
          )}
          {/* Self-paced steps: Start / Continue opens the next unopened material */}
          {s.type !== 'inperson' && s.type !== 'virtual' && s.state !== 'done' && s.state !== 'upcoming' && nextFile && (
            <Button variant="secondary" size="sm" leftIcon={PlayCircle} onClick={() => { if (nextFile.f.kind === 'url') window.open(nextFile.f.url, '_blank', 'noopener'); onOpen(nextFile.f, nextFile.item); }} className="shrink-0">
              {anyOpened ? 'Continue' : 'Start'}
            </Button>
          )}
          {/* Done: a quiet mark in the same place — Joined for virtual sessions, Completed for the rest */}
          {s.state === 'done' && s.type !== 'inperson' && (
            <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-success-main/25 bg-success-main/[0.06] px-3 text-[13px] font-medium text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              {s.type === 'virtual' ? 'Joined' : 'Completed'}
            </span>
          )}
        </div>

        {/* The facts as a strip (picked from previews: "Facts strip + richer rows"): small label + value, hairline-divided (a full box was tried and undone).
            A soft grey band and the original one-line version were tried and undone. */}
        <dl className="grid grid-cols-2 border-y border-text-muted/[0.18] sm:flex">
          {facts(s, g).map((x) => (
            <div key={x.label} className="min-w-0 py-2.5 sm:flex-1 sm:border-l sm:border-text-muted/[0.18] sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
              <dt className="flex items-center gap-1.5 text-[11.5px] text-text-muted">
                <x.icon className="size-3.5" aria-hidden="true" />
                {x.label}
              </dt>
              <dd className="mt-0.5 text-[13.5px] font-medium text-text" title={x.title}>{x.value}</dd>
            </div>
          ))}
        </dl>
        {/* Materials: a quiet heading with how many are opened, then rows — a soft icon tile by file type, the name with
            "Type · size" under it, a green tick once opened */}
        {files.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center justify-between text-xs text-text-muted">
              <span>Materials</span>
              <span>{files.filter((x) => viewed.has(fileKey(x.item.id, x.f.id))).length} of {files.length} opened</span>
            </p>
            <ul className="-mx-2.5 flex flex-col gap-1.5">
              {files.map(({ f, item }) => {
                const look = fileLook(f);
                const LIcon = look.icon;
                const opened = viewed.has(fileKey(item.id, f.id));
                const body = (
                  <>
                    <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-[10px]', look.thumb)}>
                      <LIcon className={cn('size-[17px]', look.ink)} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] leading-snug text-text group-hover:text-primary-text">{baseName(f.name)}</span>
                      <span className="block text-[11.5px] text-text-muted">{[look.label, f.kind === 'url' ? null : f.size ? formatFileSize(f.size) : null].filter(Boolean).join(' · ')}</span>
                    </span>
                    {/* Right end: what a click does (Play / Visit / Open), or a green tick + "Opened" once done */}
                    {opened ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-success">
                        <Check className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
                        Opened
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-text-muted transition-colors group-hover:text-primary-text">
                        {f.kind === 'video' ? <Play className="size-3.5" aria-hidden="true" /> : f.kind === 'url' ? <ExternalLink className="size-3.5" aria-hidden="true" /> : <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                        {f.kind === 'video' ? 'Play' : f.kind === 'url' ? 'Visit' : 'Open'}
                      </span>
                    )}
                  </>
                );
                const cls = 'group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-primary/[0.04] dark:hover:bg-primary/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
                return (
                  <li key={`${item.id}-${f.id}`}>
                    {f.kind === 'url' ? (
                      <a href={f.url} target="_blank" rel="noreferrer" onClick={() => onOpen(f, item)} className={cls}>
                        {body}
                      </a>
                    ) : (
                      <button type="button" onClick={() => onOpen(f, item)} className={cls}>
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}

/** The stage cards' soft tints, in order */
const STAGE_TINT = ['bg-chart-2/[0.06]', 'bg-chart-1/[0.05]', 'bg-chart-4/[0.06]', 'bg-success-main/[0.06]'];
/** The chosen step inside a stage card: a light, see-through white wash (a deeper tint read as too vibrant) */
const STAGE_ACTIVE = ['bg-surface/85', 'bg-surface/85', 'bg-surface/85', 'bg-surface/85'];

/**
 * The steps, numbered, in a vertical list grouped by stage (Before / During / After): a green tick when done, the next
 * one in blue, later ones hollow with their number; a thin line joins them. The chosen step is softly highlighted with
 * a blue edge. The certificate is the last step. On phones the chosen step's details open right under it.
 */
function Stepper({ g, selected, onPick, details }) {
  let n = 0;
  const marker = (state, isNext, num) => (
    <span
      className={cn(
        'relative z-[1] flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums',
        state === 'done' ? 'bg-success-main/85 text-white' : isNext ? 'bg-primary text-white' : 'border-[1.5px] border-text-muted/35 bg-surface text-text-muted',
      )}
      aria-hidden="true"
    >
      {state === 'done' ? <Check className="size-3" strokeWidth={3.25} /> : num}
    </span>
  );
  const row = (key, on, onClick, children, activeTint) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      aria-current={on ? 'step' : undefined}
      className={cn(
        'relative flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus',
        // The chosen step: a deeper shade of its own stage's colour, like a highlighter (picked from previews)
        on ? activeTint : 'hover:bg-surface/40',
      )}
    >
      {children}
    </button>
  );
  return (
    <nav aria-label="Steps" className="border-text-muted/[0.18] p-4 lg:overflow-y-auto lg:border-r lg:[scrollbar-width:thin]">
      {g.modules.map((m, k) => (
        // Each stage as its own softly tinted card (sky / indigo / violet — the trail bands' tints)
        <section key={m.id} aria-label={moduleLabel(m.name)} className={cn('mb-3 rounded-2xl p-2', STAGE_TINT[k % STAGE_TINT.length])}>
          <p className="px-3 pb-2 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-text-secondary">{moduleLabel(m.name)}</p>
          <ol className="relative">
            {/* The thin line joining the markers */}
            <span className="pointer-events-none absolute bottom-5 left-[21.5px] top-5 w-px bg-text-muted/15" aria-hidden="true" />
            {m.steps.map((s) => {
              n += 1;
              const on = s.id === selected;
              const isNext = g.next?.id === s.id;
              return (
                <li key={s.id}>
                  {row(
                    s.id,
                    on,
                    () => onPick(s.id),
                    <>
                      {marker(s.state, isNext, n)}
                      <span className="min-w-0 flex-1">
                        <span className={cn('block text-[13px] leading-5', on ? 'font-semibold text-text' : isNext ? 'font-medium text-primary-text' : s.state === 'done' ? 'text-text-muted' : 'text-text-secondary')}>{s.name}</span>
                      </span>
                    </>,
                    STAGE_ACTIVE[k % STAGE_ACTIVE.length],
                  )}
                  {/* Phones: the details under the tapped row, on the same soft white as that row (it also hides the joining line) */}
                  {on && <div className="relative mt-1 animate-fade-in rounded-xl bg-surface/85 lg:hidden">{details}</div>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      {/* The certificate, last */}
      {/* The certificate, in its own soft gold card like the stages */}
      <div className="rounded-2xl bg-warning-main/[0.06] p-2">
        {row(
          'certificate',
          selected === CERT,
          () => onPick(CERT),
          <>
            <span
              className={cn(
                'relative z-[1] flex size-5 shrink-0 items-center justify-center rounded-full ring-2',
                g.certificate.ready ? 'bg-[color-mix(in_srgb,var(--color-warning-main)_18%,var(--color-surface))] text-warning ring-warning-main/45' : 'bg-[color-mix(in_srgb,var(--color-warning-main)_9%,var(--color-surface))] text-warning/75 ring-warning-main/25',
              )}
              aria-hidden="true"
            >
              <Award className="size-3" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block text-[13px] leading-5', selected === CERT ? 'font-semibold text-text' : 'text-text-secondary')}>Certificate</span>
            </span>
          </>,
          'bg-surface/85',
        )}
        {selected === CERT && <div className="animate-fade-in lg:hidden">{details}</div>}
      </div>
    </nav>
  );
}

/**
 * Participant › a program — the wavy trail (restored on request) with the chosen stop in full under it. Earlier: "One calm card",
 * then one card with every session — Before / During / After as quiet labels with a tiny progress bar; each session a
 * type-icon row, done ones quieter, the next one marked Up next. Tap a session to open its details and content right
 * there. The certificate comes last. Scrolls to your next session (?session= opens one).
 */
export default function LearnerProgram() {
  const { projectId, programId } = useParams();
  const [params, setParams] = useSearchParams();
  const { data: g, loading, error, reload, setData } = useAsync(() => learnerApi.program(projectId, programId), [projectId, programId]);
  const [file, setFile] = useState(null);
  const [viewed, setViewed] = useState(() => new Set(JSON.parse(localStorage.getItem('ln.learner.viewed') || '[]')));
  // On arrival, bring the open session (your next one, or ?session=) into view
  const landing = g ? (params.get('session') ?? g.next?.id) : null;
  useEffect(() => {
    if (landing) document.getElementById(`session-${landing}`)?.scrollIntoView({ block: 'center' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g?.id]);

  if (error) return <ErrorState title="Couldn’t load this program" description={error.message} onRetry={reload} />;
  if (loading && !g)
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[96px] rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  if (!g)
    return (
      <Card className="flex flex-col justify-center lg:flex-1">
        <EmptyState
          icon={SearchX}
          title="Program not found"
          description="It isn’t one of your programs."
          action={
            <Button as={Link} to="/my-learnings" variant="secondary" leftIcon={ArrowLeft}>
              My Learnings
            </Button>
          }
        />
      </Card>
    );

  // The selected stop: ?session= (a session or the certificate), else your next session, else the certificate
  const stops = g.modules.flatMap((m) => m.steps.map((s) => ({ ...s, moduleName: m.name })));
  const order = [...stops, { id: CERT }];
  const asked = params.get('session');
  const selected = order.some((x) => x.id === asked) ? asked : (g.next?.id ?? CERT);
  const session = stops.find((s) => s.id === selected) ?? null;
  const go = (id) => {
    setParams((p) => {
      p.set('session', id);
      return p;
    });
  };
  const openFile = (f, item) => {
    learnerApi.markViewed(fileKey(item.id, f.id));
    setViewed((v) => new Set(v).add(fileKey(item.id, f.id)));
    // Stay on this step even if opening it completes it (else the page would jump to the new next session)
    if (!params.get('session') && session) go(session.id);
    if (f.kind !== 'url') setFile({ ...f, canDownload: item.canDownload });
    // Quietly refresh: the session may now be done
    learnerApi.program(projectId, programId).then((fresh) => fresh && setData(fresh));
  };

  // The chosen step in full: a session's details, or the certificate
  const details = session ? (
    <Player inline s={session} g={g} viewed={viewed} onOpen={openFile} />
  ) : (
    <div className="px-6 py-5 max-sm:px-4">
      <CertificatePanel g={g} />
    </div>
  );

  return (
    // Wide screens: the card fills the screen (the footer sits below it); the steps and the details each scroll inside if needed
    <div className="flex flex-col gap-5 lg:h-[calc(100dvh-6.75rem)] lg:min-h-0">
      {/* One card (picked: "Vertical stepper + details beside"): the program on top; below, the steps on the left and the
          chosen step's details on the right. Phones: the details open right under the tapped step. */}
      <Card padding="none" className="overflow-hidden lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <Header g={g} />
        <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <Stepper g={g} selected={selected} onPick={go} details={details} />
          <div key={selected} className="hidden min-w-0 animate-fade-in lg:block lg:overflow-y-auto lg:[scrollbar-width:thin]">
            {details}
          </div>
        </div>
      </Card>
      <FilePreviewModal file={file} onClose={() => setFile(null)} canDownload={file?.canDownload} missingText="This file can’t be previewed here yet. Ask your facilitator for a copy." />
    </div>
  );
}
