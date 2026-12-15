import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { learnerApi } from '@/services/api';
import { Card, IconButton } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { daysFromToday, relDay } from '@/portals/training-partner/projects/components/projectMeta';
import { LIVE_TYPES, STEP_TYPES, lengthLabel, timeLabel } from '@/portals/training-partner/projects/workspace/workspaceMeta';
import { TYPE_DOT, dayLabel } from '@/portals/participant/learnings/learnerMeta';

/** A day's key in local time ("2026-12-12") — sessions and strip days meet on it */
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dateOf = (key) => new Date(`${key}T00:00:00`);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** The Monday on or before a day */
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
/** Earliest first; untimed (self-paced) after timed ones on the same day */
const byTime = (a, b) => (a.time ?? '99').localeCompare(b.time ?? '99');
const plural = (n) => `${n} session${n === 1 ? '' : 's'}`;
const DIVIDER = 'border-text-muted/[0.18]';

/** A session's time block: a soft wash of its type colour with a solid edge */
const TYPE_BLOCK = {
  self: 'border-chart-1 bg-chart-1/[0.07] dark:bg-chart-1/[0.12]',
  virtual: 'border-chart-2 bg-chart-2/[0.08] dark:bg-chart-2/[0.12]',
  inperson: 'border-chart-4 bg-chart-4/[0.07] dark:bg-chart-4/[0.12]',
  assessment: 'border-chart-3 bg-chart-3/[0.09] dark:bg-chart-3/[0.12]',
  feedback: 'border-chart-5 bg-chart-5/[0.08] dark:bg-chart-5/[0.12]',
};

/** The status of a session: a small dot + word (no pills) */
const STATE = {
  done: { dot: 'bg-success-main', word: 'Done', text: 'text-success' },
  today: { dot: 'bg-primary', word: 'Today', text: 'text-primary-text' },
  open: { dot: 'bg-primary', word: 'Open now', text: 'text-primary-text' },
  upcoming: null,
};

const isLive = (s) => LIVE_TYPES.includes(s.type);
/** "Virtual session · 2h · First-Time Manager Program" (the time has its own column) */
const blockMeta = (s) => [STEP_TYPES[s.type]?.short, s.type === 'feedback' ? null : lengthLabel(s.minutes), s.program].filter(Boolean).join(' · ');

/** Every session of every program you're in, with where it opens */
function useSessions(projects) {
  return useMemo(
    () =>
      (projects ?? []).flatMap((p) =>
        p.programs.flatMap((g) =>
          g.steps
            .filter((s) => s.date)
            .map((s) => ({ ...s, key: keyOf(new Date(s.date)), program: g.name, to: `/my-learnings/${p.id}/${g.id}?session=${s.id}` })),
        ),
      ),
    [projects],
  );
}

/** The soft blue "Next up" band: a big date tile, how soon, the session, and Open */
function NextUp({ s }) {
  const d = dateOf(s.key);
  const n = daysFromToday(d);
  return (
    <Link
      to={s.to}
      className="group flex items-center gap-4 bg-primary/[0.06] px-5 py-4 transition-colors hover:bg-primary/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus dark:bg-primary/[0.12] max-sm:gap-3 max-sm:rounded-2xl max-sm:px-4"
    >
      <span className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary text-white shadow-[0_6px_14px_-6px_var(--ln-primary-shadow)]">
        <span className="text-[10px] font-semibold uppercase tracking-wider opacity-85">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
        <span className="text-2xl font-semibold leading-none tabular-nums">{d.getDate()}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-primary-text">
          Next up · {n <= 0 ? 'today' : relDay(n)}
          {isLive(s) && s.time ? ` at ${timeLabel(s.time)}` : ''}
        </span>
        <span className="mt-0.5 block text-base font-semibold text-text">{s.name}</span>
        <span className="mt-0.5 block text-xs text-text-muted">{blockMeta(s)}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary-text max-sm:hidden">
        Open
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

/** One session as a time block: the time on the left, a tinted block with a coloured edge on the right */
function TimeBlock({ s, left }) {
  const st = STATE[s.state];
  return (
    <li className="flex gap-4 max-sm:gap-3">
      <span className="w-16 shrink-0 whitespace-nowrap pt-3 text-right text-xs font-medium tabular-nums text-text-muted">
        {left ?? (isLive(s) && s.time ? timeLabel(s.time) : 'Any time')}
      </span>
      <Link
        to={s.to}
        className={cn(
          'group flex min-w-0 flex-1 items-center gap-3 rounded-r-xl border-l-[3px] px-4 py-3 transition-[filter] hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus dark:hover:brightness-110',
          TYPE_BLOCK[s.type],
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text transition-colors group-hover:text-primary-text">{s.name}</span>
          <span className="mt-0.5 block text-xs text-text-secondary">{blockMeta(s)}</span>
        </span>
        {st && (
          <span className={cn('inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', st.text)}>
            <span className={cn('size-1.5 rounded-full', st.dot)} aria-hidden="true" />
            {st.word}
          </span>
        )}
      </Link>
    </li>
  );
}

/**
 * Participant › Events — the calendar ("Next up + week strip", picked from previews). One card:
 *  1. Next up — a soft blue band: big date tile, "Next up · in 2 days at 10:00 am", the session, Open.
 *  2. A two-week strip (one week on phones): the month, Today | ‹ ›, then day tiles with type-coloured dots;
 *     today ringed, the picked day filled blue.
 *  3. The picked day — its sessions as time blocks (time on the left; a soft wash of the type colour with a solid
 *     edge; name, "type · length · program", status dot + word). An empty day offers the next day with sessions.
 * Every session opens on its program page (`?session=`).
 */
export default function EventsCalendar() {
  const { data, loading, error, reload } = useAsync(() => learnerApi.projects(), []);
  const sessions = useSessions(data);
  const today = startOfDay(new Date());
  const todayKey = keyOf(today);
  const [start, setStart] = useState(() => mondayOf(today));
  const [picked, setPicked] = useState(todayKey);

  const byDay = useMemo(() => {
    const map = new Map();
    sessions.forEach((s) => map.set(s.key, [...(map.get(s.key) ?? []), s]));
    map.forEach((list) => list.sort(byTime));
    return map;
  }, [sessions]);

  if (error) return <ErrorState title="Couldn’t load your events" description={error.message} onRetry={reload} />;
  if (loading || !data) return <Skeleton className="h-[30rem] rounded-card" />;
  if (!sessions.length)
    return (
      <Card className="flex flex-col justify-center lg:flex-1">
        <EmptyState icon={CalendarDays} title="No sessions yet" description="Sessions from your programs show here." />
      </Card>
    );

  const keys = [...byDay.keys()].sort();
  // Next up: the first session from today on that isn't done
  const next = keys
    .filter((k) => k >= todayKey)
    .flatMap((k) => byDay.get(k))
    .find((s) => s.state !== 'done');
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  const fmt = (d, o) => d.toLocaleDateString('en-GB', o);
  const span =
    fmt(days[0], { month: 'long', year: 'numeric' }) === fmt(days[13], { month: 'long', year: 'numeric' })
      ? fmt(days[0], { month: 'long', year: 'numeric' })
      : `${fmt(days[0], { month: 'short' })} – ${fmt(days[13], { month: 'short', year: 'numeric' })}`;
  const pick = (d) => {
    setPicked(keyOf(d));
    setStart(mondayOf(d));
  };
  const pickedDate = dateOf(picked);
  const daySessions = byDay.get(picked) ?? [];
  // Coming up: the next four sessions after the picked day
  const comingUp = keys
    .filter((k) => k > picked)
    .flatMap((k) => byDay.get(k))
    .slice(0, 4);

  return (
    <Card padding="none" flatOnMobile className="overflow-hidden">
      {next && <NextUp s={next} />}

      {/* The two-week strip */}
      <section aria-label="Pick a day" className="px-5 pb-4 pt-4 max-sm:px-0">
        <div className="flex items-center gap-3">
          <h2 className="flex-1 text-base font-semibold text-text" aria-live="polite">
            {span}
          </h2>
          <div className="inline-flex h-9 items-center rounded-control border border-border-strong bg-surface p-1" role="group" aria-label="Weeks">
            <button
              type="button"
              onClick={() => pick(today)}
              className="h-7 rounded-md px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-sunken hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Today
            </button>
            <span className={cn('mx-1 h-4 border-l', DIVIDER)} aria-hidden="true" />
            <IconButton icon={ChevronLeft} label="Earlier" size="xs" onClick={() => setStart((d) => addDays(d, -7))} />
            <IconButton icon={ChevronRight} label="Later" size="xs" onClick={() => setStart((d) => addDays(d, 7))} />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 max-sm:grid-cols-7">
          {days.map((d, i) => {
            const k = keyOf(d);
            const list = byDay.get(k) ?? [];
            const isPicked = k === picked;
            const isToday = k === todayKey;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setPicked(k)}
                aria-pressed={isPicked}
                aria-label={`${dayLabel(d)}${list.length ? `, ${plural(list.length)}` : ''}`}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-2xl py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                  i >= 7 && 'max-sm:hidden',
                  isPicked
                    ? 'bg-primary text-white shadow-[0_6px_14px_-6px_var(--ln-primary-shadow)]'
                    : cn('hover:bg-primary/[0.06]', isToday && 'ring-1 ring-inset ring-primary/45'),
                )}
              >
                <span className={cn('text-[11px] font-medium', isPicked ? 'text-white/80' : 'text-text-muted')}>{fmt(d, { weekday: 'short' })}</span>
                <span
                  className={cn(
                    'text-base tabular-nums',
                    isPicked ? 'font-semibold' : isToday ? 'font-semibold text-primary-text' : list.length ? 'font-semibold text-text' : 'text-text-secondary',
                  )}
                >
                  {d.getDate()}
                </span>
                <span className="flex h-1.5 gap-[3px]" aria-hidden="true">
                  {list.slice(0, 3).map((s) => (
                    <span key={s.id} className={cn('size-1.5 rounded-full', isPicked ? 'bg-white/90' : TYPE_DOT[s.type])} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* The picked day */}
      <section aria-label={dayLabel(pickedDate)} className={cn('border-t px-5 pb-5 pt-4 max-sm:px-0', DIVIDER)}>
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold text-text">{picked === todayKey ? `Today · ${dayLabel(pickedDate)}` : dayLabel(pickedDate)}</h3>
          <span className="text-xs text-text-muted">{daySessions.length ? plural(daySessions.length) : 'Nothing on this day'}</span>
        </div>
        {daySessions.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2">
            {daySessions.map((s) => (
              <TimeBlock key={s.to} s={s} />
            ))}
          </ul>
        )}
      </section>

      {/* What's after it — same blocks, the date in the left column */}
      {comingUp.length > 0 && (
        <section aria-label="Coming up" className={cn('border-t px-5 pb-5 pt-4 max-sm:px-0', DIVIDER)}>
          <h3 className="text-sm font-semibold text-text">Coming up</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {comingUp.map((s) => (
              <TimeBlock
                key={s.to}
                s={s}
                left={
                  <button
                    type="button"
                    onClick={() => pick(dateOf(s.key))}
                    className="rounded-md text-right hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    aria-label={`Show ${dayLabel(dateOf(s.key))}`}
                  >
                    <span className="block text-text">{fmt(dateOf(s.key), { weekday: 'short', day: 'numeric' })}</span>
                    {isLive(s) && s.time && <span className="block font-normal">{timeLabel(s.time)}</span>}
                  </button>
                }
              />
            ))}
          </ul>
        </section>
      )}
    </Card>
  );
}
