import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartGantt, Check, ChevronDown, ChevronRight, FolderKanban, GraduationCap, ListOrdered } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useLogoColor } from '@/hooks/useLogoColor';
import { learnerApi } from '@/services/api';
import { Card, SegmentedControl } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';
import { daysFromToday, rangeLabel, relDay, shortDate } from '@/portals/training-partner/projects/components/projectMeta';
import { ProjectRing, STATUS_DOT, dayLabel } from './learnerMeta';
import { StageMeter } from './ProgramCard';
import { ProjectSchedule } from './ProjectSchedule';

const programLink = (project, g) => `/my-learnings/${project.id}/${g.id}`;
const STATUS_WORD = { 'in-progress': 'Live', upcoming: 'Coming up', completed: 'Completed' };

/** A program's one line: what's next, when it starts, or when it finished */
function programWhen(g) {
  if (g.status === 'completed') return `Completed ${shortDate(g.end)}`;
  if (g.status === 'upcoming') {
    const n = daysFromToday(g.start);
    return n <= 1 ? `Starts ${relDay(n)}` : `Starts in ${n} days`;
  }
  if (!g.next) return 'All sessions done';
  const when = g.next.state === 'open' ? 'open now' : g.next.state === 'today' ? 'today' : dayLabel(g.next.date);
  return `Next: ${g.next.name} · ${when}`;
}

/** A program's logo in its row, outlined in the logo's own main colour (grey when it has none) */
function RowLogo({ program }) {
  const color = useLogoColor(program.logo);
  return (
    <span
      className="flex size-10 shrink-0 rounded-lg max-sm:hidden"
      style={{ boxShadow: `0 0 0 1px color-mix(in srgb, ${color ?? 'var(--color-text-muted)'} ${color ? 30 : 22}%, transparent)` }}
    >
      <ProgramLogo program={program} className="size-10 rounded-lg text-[9px] ring-0" />
    </span>
  );
}

/* ------------------------------------------------------------------ Step-wise view */

/** Walked first, then where you are, then what's ahead (each in date order) */
const RANK = { completed: 0, 'in-progress': 1, upcoming: 2 };

/**
 * A project, step by step (picked from previews: "Project with a program path"): one card — name, status, dates and its
 * % — and its programs as a short path in date order: delivered ones ticked on a green line, the one you're on now
 * highlighted with a blue stop and what's next, later ones hollow. Each program row opens the program. Only live
 * projects start open; coming-up and delivered ones fold to their header (tap to open).
 */
function ProjectPath({ p }) {
  const [open, setOpen] = useState(p.status === 'in-progress');
  const list = [...p.programs].sort((a, b) => RANK[a.status] - RANK[b.status] || new Date(a.start) - new Date(b.start));
  const currentIdx = list.findIndex((g) => g.status !== 'completed');
  return (
    <Card as="section" padding="none" flatOnMobile aria-label={p.name} className={cn('relative isolate overflow-hidden', open && 'xl:col-span-2')}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          // The project's header: plain white, a neutral folder tile (per-project tints + coloured tiles read as too much);
          // the name large, its % as a ring
          'flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-surface-sunken/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus max-sm:gap-3 max-sm:px-4',
        )}
      >
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-text-muted/[0.07] text-text-secondary" aria-hidden="true">
          <FolderKanban className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-semibold leading-snug text-text">{p.name}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className={cn('size-1.5 rounded-full', STATUS_DOT[p.status])} aria-hidden="true" />
              {STATUS_WORD[p.status]}
            </span>
            <span aria-hidden="true">
              ·
            </span>
            <span>{p.start ? rangeLabel(p.start, p.end, true) : 'Dates to be shared'}</span>
            <span aria-hidden="true">
              ·
            </span>
            <span>
              {list.length} program{list.length === 1 ? '' : 's'}
            </span>
          </span>
        </span>
        <ProjectRing pct={p.progress.pct} className="size-11" />
        <ChevronDown className={cn('size-4 shrink-0 text-text-muted transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <ol className="relative animate-fade-in border-t border-text-muted/[0.18] px-5 py-3 max-sm:px-4" aria-label={`Programs in ${p.name}`}>
          {list.map((g, i) => {
            const done = g.status === 'completed';
            const current = i === currentIdx;
            const last = i === list.length - 1;
            return (
              <li key={g.id} className="relative">
                {/* The path between this stop and the next: solid green once walked, dashed ahead */}
                {!last && (
                  <span
                    className={cn(
                      'pointer-events-none absolute left-[0.4375rem] top-[calc(50%+0.625rem)] z-[1] h-[calc(100%-1.25rem)] w-0.5 rounded-full',
                      done ? 'bg-success-main/45' : 'border-l-2 border-dashed border-text-muted/60',
                    )}
                    aria-hidden="true"
                  />
                )}
                <Link
                  to={programLink(p, g)}
                  className={cn(
                    'group relative -mx-2 flex items-center gap-3.5 rounded-xl px-2 py-4 transition-colors hover:bg-surface-sunken/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                  )}
                >
                  {/* The stop */}
                  <span className="relative flex size-4 shrink-0 items-center justify-center">
                    {current && <span className="absolute -inset-[3px] rounded-full bg-primary/15 motion-safe:animate-breathe" aria-hidden="true" />}
                    <span
                      className={cn(
                        'relative flex size-4 items-center justify-center rounded-full',
                        done ? 'bg-success-main text-white' : current ? 'bg-primary text-white' : 'border-[1.5px] border-text-muted/55 bg-surface',
                      )}
                      aria-hidden="true"
                    >
                      {done && <Check className="size-2.5" strokeWidth={3.5} />}
                      {current && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                  </span>
                  <RowLogo program={g.brand} />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-sm font-semibold transition-colors group-hover:text-primary-text', done && !current ? 'text-text-secondary' : 'text-text')}>{g.name}</span>
                    <span className="mt-1 block truncate text-xs text-text-muted">
                      {rangeLabel(g.start, g.end)} · <span className={cn(current && 'font-medium text-primary-text')}>{programWhen(g)}</span>
                    </span>
                  </span>
                  <span className="w-28 shrink-0 max-md:hidden">
                    <StageMeter modules={g.modules} bare />
                  </span>
                  <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-text-secondary">{g.progress.pct}%</span>
                  <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ The page */

const VIEWS = [
  { value: 'steps', label: 'Step-wise', icon: ListOrdered, tooltip: 'Projects, step by step' },
  { value: 'timeline', label: 'Timeline', icon: ChartGantt, tooltip: 'Programs on their dates' },
];

/**
 * Participant › My Learnings: your projects and their programs. Two views (the switch is remembered):
 * Step-wise — each project a card with its programs as a path (done → now → ahead); Timeline — a row per project, its
 * programs as bars on their dates, with a line for today. Tap a program to open it (its sessions Before / During /
 * After and their content). Kept plain on request: no banners, agenda or counts.
 */
export default function MyLearnings() {
  const { data, loading, error, reload } = useAsync(() => learnerApi.projects(), []);
  const [stored, setView] = useLocalStorage('ln.learner.view', 'steps');
  const view = stored === 'timeline' ? 'timeline' : 'steps';

  if (error) return <ErrorState title="Couldn’t load your learnings" description={error.message} onRetry={reload} />;
  if (loading || !data)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="ml-auto h-9 w-52 rounded-xl" />
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-48 rounded-card" />
        ))}
      </div>
    );
  if (!data.length)
    return (
      <Card className="flex flex-col justify-center lg:flex-1">
        <EmptyState icon={GraduationCap} title="No projects yet" description="Projects you’re part of show here." />
      </Card>
    );

  return (
    <div className={cn('flex flex-col gap-3', view === 'timeline' && 'lg:flex-1')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-text">Your projects</h2>
        <SegmentedControl size="sm" ariaLabel="View" value={view} onChange={setView} tabs={VIEWS.map((v) => ({ ...v, label: <span className="max-sm:sr-only">{v.label}</span> }))} />
      </div>
      {view === 'timeline' ? (
        <ProjectSchedule data={data} />
      ) : (
        // Wide screens: folded projects sit two to a row (full-width cards read as too wide); an open one takes the whole row
        <div className="grid items-start gap-3 xl:grid-cols-2">
          {data.map((p) => (
            <ProjectPath key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}
