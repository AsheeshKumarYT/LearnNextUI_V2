import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';
import { Card, Drawer, IconButton } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';
import { rangeLabel } from '@/portals/training-partner/projects/components/projectMeta';
import { STATUS_DOT } from './learnerMeta';

/*
 * The participant's Timeline view, built like the Training Partner's Client details › Projects schedule (the user asked
 * for it to look the same): one year at a time with a ‹ year › stepper, months across the top (alternating shading, the
 * current month as a soft blue pill, a "Today" tag and line), each project a soft status-coloured bar over its dates
 * labelled with its program count (blue running — its elapsed part a touch deeper —, cyan upcoming, green done; a bar
 * that carries on into another year fades out at that edge), a key under it. Clicking a project opens a side panel
 * with its programs, each opening the program.
 */

const DAY = 86400000;
const STATUS_ORDER = ['in-progress', 'upcoming', 'completed'];
const LABEL = { 'in-progress': 'In progress', upcoming: 'Upcoming', completed: 'Completed' };
const BAR = {
  'in-progress': 'bg-primary/[0.12] ring-primary/30 text-primary-text',
  upcoming: 'bg-info-main/[0.12] ring-info/25 text-info',
  completed: 'bg-success-main/[0.12] ring-success/25 text-success',
};
const LABEL_W = 'w-56 lg:w-64';
const LABEL_PAD = 'left-56 lg:left-64';
const yearOf = (d) => new Date(d).getFullYear();
const inYear = (x, year) => yearOf(x.start) <= year && yearOf(x.end) >= year;
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

function useScale(year) {
  return useMemo(() => {
    const today = startOfToday();
    const from = new Date(year, 0, 1);
    const to = new Date(year + 1, 0, 1);
    const pct = (d) => ((new Date(d) - from) / (to - from)) * 100;
    const months = Array.from({ length: 12 }, (_, i) => {
      const m = new Date(year, i, 1);
      return { key: i, date: m, left: pct(m), width: pct(new Date(year, i + 1, 1)) - pct(m) };
    });
    const span = (start, end) => {
      const a = pct(start);
      const b = pct(new Date(new Date(end).getTime() + DAY));
      const left = Math.max(a, 0);
      return { left, width: Math.max(Math.min(b, 100) - left, 0.8), before: a < 0, after: b > 100 };
    };
    return { months, span, today: today >= from && today < to ? pct(today) : null, todayDate: today };
  }, [year]);
}

function ProjectRow({ p, scale, onOpen }) {
  const { left, width, before, after } = scale.span(p.start, p.end);
  const elapsed = p.status === 'in-progress' && scale.today != null ? Math.min(100, Math.max(0, ((scale.today - left) / width) * 100)) : 0;
  // Near the year's end the pill grows leftwards (it's never narrower than its label), so it stays inside December
  const toEnd = left + width > 85;
  const n = p.programs.length;
  return (
    <li className="border-t border-text-muted/[0.18] first:border-t-0">
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="group flex min-h-16 w-full items-center rounded-lg py-3 text-left transition-colors hover:bg-primary-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
      >
        <span className={cn('flex min-w-0 shrink-0 items-center gap-2 pl-1 pr-4', LABEL_W)}>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-sm font-semibold leading-5 text-text transition-colors group-hover:text-primary-text">{p.name}</span>
            <span className="mt-0.5 block whitespace-nowrap text-xs tabular-nums text-text-secondary">{rangeLabel(p.start, p.end, true)}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 -translate-x-1 text-primary-text opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
        </span>
        <span className="relative h-8 flex-1" aria-hidden="true">
          <span className={cn('absolute inset-y-0 min-w-[5.75rem]', BAR[p.status].split(' ').find((c) => c.startsWith('text-')))} style={toEnd ? { right: `${100 - left - width}%`, width: `${width}%` } : { left: `${left}%`, width: `${width}%` }}>
            <span
              className={cn(
                'absolute inset-0 overflow-hidden rounded-full ring-1 ring-inset transition-shadow group-hover:shadow-card',
                BAR[p.status],
                before && 'rounded-l-none [mask-image:linear-gradient(to_right,transparent,black_1.5rem)]',
                after && 'rounded-r-none [mask-image:linear-gradient(to_left,transparent,black_1.5rem)]',
                before && after && '[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]',
              )}
            >
              {elapsed > 0 && elapsed < 100 && <span className="absolute inset-y-0 left-0 bg-current opacity-[0.10]" style={{ width: `${elapsed}%` }} />}
            </span>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-semibold">
              {n} {n === 1 ? 'program' : 'programs'}
            </span>
          </span>
        </span>
        <span className="sr-only">
          {LABEL[p.status]}, {n} {n === 1 ? 'program' : 'programs'}. View programs
        </span>
      </button>
    </li>
  );
}

/** The side panel for a project: its dates and status, then its programs (each opens the program) */
function ProjectPanel({ p }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className={cn('size-1.5 rounded-full', STATUS_DOT[p.status])} aria-hidden="true" />
          {LABEL[p.status]}
        </span>
        <span className="text-text-muted">·</span>
        {rangeLabel(p.start, p.end, true)}
        <span className="text-text-muted">·</span>
        {p.progress.pct}% done
      </p>
      <ul className="flex flex-col divide-y divide-text-muted/[0.18] rounded-2xl border border-text-muted/[0.18]">
        {[...p.programs]
          .sort((a, b) => new Date(a.start) - new Date(b.start))
          .map((g) => (
            <li key={g.id}>
              <Link to={`/my-learnings/${p.id}/${g.id}`} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-sunken/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus">
                <ProgramLogo program={g.brand} className="size-10 rounded-lg text-[9px]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text group-hover:text-primary-text">{g.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
                    <span className={cn('size-1.5 shrink-0 rounded-full', STATUS_DOT[g.status])} aria-hidden="true" />
                    {rangeLabel(g.start, g.end)} · {g.progress.pct}% done
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function ProjectSchedule({ data }) {
  const years = useMemo(() => {
    const now = yearOf(startOfToday());
    const first = Math.min(now, ...data.map((p) => yearOf(p.start)));
    const last = Math.max(now, ...data.map((p) => yearOf(p.end)));
    return { first, last, start: data.some((p) => inYear(p, now)) ? now : last };
  }, [data]);
  const [year, setYear] = useState(years.start);
  const [detail, setDetail] = useState({ open: false, p: null });
  const scale = useScale(year);
  const { months, today, todayDate } = scale;
  const shown = data.filter((p) => p.start && inYear(p, year)).sort((a, b) => new Date(a.start) - new Date(b.start));

  return (
    <Card padding="none" flatOnMobile className="lg:flex lg:flex-1 lg:flex-col">
      {/* Year stepper */}
      <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-6">
        <p className="text-[13px] text-text-secondary">
          <span className="font-semibold tabular-nums text-text">{shown.length}</span> project{shown.length === 1 ? '' : 's'} in {year}
        </p>
        <div className="inline-flex h-9 items-center gap-0.5 rounded-control border border-border-strong bg-surface px-1" role="group" aria-label="Year">
          <IconButton icon={ChevronLeft} label={`Show ${year - 1}`} size="xs" disabled={year <= years.first} onClick={() => setYear(year - 1)} />
          <span className="w-11 text-center text-sm font-bold tabular-nums text-text" aria-live="polite">
            {year}
          </span>
          <IconButton icon={ChevronRight} label={`Show ${year + 1}`} size="xs" disabled={year >= years.last} onClick={() => setYear(year + 1)} />
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState compact icon={FolderKanban} title={`No projects in ${year}`} description="Use the arrows to see other years." />
      ) : (
        <div className="overflow-x-auto lg:flex lg:flex-1 lg:flex-col">
          {/* Fills the page: the month columns and today line run down to the key */}
          <div className="relative min-w-[720px] px-5 pb-4 sm:px-6 lg:flex lg:flex-1 lg:flex-col">
            <div className="relative lg:flex-1">
              {/* Month shading + today line, behind the time area */}
              <div className={cn('pointer-events-none absolute inset-y-0 right-0', LABEL_PAD)} aria-hidden="true">
                {months.map((m, i) => (
                  <span key={m.key} className={cn('absolute inset-y-0 border-l border-border-strong/70', i % 2 === 1 && 'bg-text-muted/[0.025]')} style={{ left: `${m.left}%`, width: `${m.width}%` }} />
                ))}
                {today != null && <span className="absolute inset-y-0 w-px bg-primary/50" style={{ left: `${today}%` }} />}
              </div>

              {/* Month scale */}
              <div className="relative flex h-11 items-center">
                <div className={cn('flex h-full shrink-0 items-center pr-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted', LABEL_W)}>Project</div>
                <div className="relative h-full flex-1">
                  {months.map((m) => {
                    const current = today != null && m.key === todayDate.getMonth();
                    return (
                      <span key={m.key} className="absolute inset-y-0 flex items-center justify-center" style={{ left: `${m.left}%`, width: `${m.width}%` }}>
                        <span
                          className={cn(
                            'rounded-full text-[11px] font-semibold uppercase tracking-[0.06em]',
                            current ? 'bg-primary-soft px-1.5 py-0.5 tracking-[0.02em] text-primary-text ring-1 ring-inset ring-primary/20' : 'text-text-secondary',
                          )}
                        >
                          {m.date.toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3)}
                        </span>
                      </span>
                    );
                  })}
                  {today != null && (
                    <span className="absolute bottom-0 z-10 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary px-1.5 text-[10px] font-semibold leading-4 text-primary-fg shadow-xs" style={{ left: `${today}%` }} title={formatDate(todayDate)}>
                      Today
                    </span>
                  )}
                </div>
              </div>

              <ul className="relative">
                {shown.map((p) => (
                  <ProjectRow key={p.id} p={p} scale={scale} onOpen={() => setDetail({ open: true, p })} />
                ))}
              </ul>
            </div>

            {/* Key: only the statuses on screen */}
            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 border-t border-text-muted/[0.18] pt-3 text-xs text-text-secondary">
              {STATUS_ORDER.filter((s) => shown.some((p) => p.status === s)).map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span className={cn('h-2.5 w-4 rounded-full ring-1 ring-inset', BAR[s])} aria-hidden="true" />
                  {LABEL[s]}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <Drawer open={detail.open} onClose={() => setDetail((d) => ({ ...d, open: false }))} title={detail.p?.name ?? ''} description="Its programs" icon={FolderKanban} size="md">
        {detail.p && <ProjectPanel p={detail.p} />}
      </Drawer>
    </Card>
  );
}
