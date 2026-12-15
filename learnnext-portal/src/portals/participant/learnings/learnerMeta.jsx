import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { LIVE_TYPES, STEP_TYPES, lengthLabel, timeLabel } from '@/portals/training-partner/projects/workspace/workspaceMeta';
import { shortDate } from '@/portals/training-partner/projects/components/projectMeta';

/** Words for a learner (the workspace says "Pre / During / Post") */
export const MODULE_LABEL = { pre: 'Before the program', during: 'During the program', post: 'After the program' };
export const moduleLabel = (name = '') => MODULE_LABEL[name.toLowerCase()] ?? name;
/** Phones: Before / During / After */
export const moduleShort = (name = '') => ({ pre: 'Before', during: 'During', post: 'After' })[name.toLowerCase()] ?? name;

/** "Virtual session · 10:00 am · 2h" */
export function stepMetaLine(s) {
  const t = STEP_TYPES[s.type];
  return [t?.short, LIVE_TYPES.includes(s.type) ? timeLabel(s.time) : null, s.type === 'feedback' ? null : lengthLabel(s.minutes)].filter(Boolean).join(' · ');
}

/** The step's state in a word or two: Done / Today · 10:00 am / Open now / 14 Dec */
export function whenLabel(s) {
  if (s.state === 'done') return 'Done';
  if (s.state === 'today') return s.time ? `Today · ${timeLabel(s.time)}` : 'Today';
  if (s.state === 'open') return 'Open now';
  return shortDate(s.date);
}

/** Done = green tick; today / open now = blue ring with a dot; later = hollow ring */
export function StepMarker({ state, className }) {
  if (state === 'done')
    return (
      <span className={cn('inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-success-main text-white', className)} aria-hidden="true">
        <Check className="size-3" strokeWidth={3} />
      </span>
    );
  if (state === 'today' || state === 'open')
    return (
      <span className={cn('inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary-soft', className)} aria-hidden="true">
        <span className="size-1.5 rounded-full bg-primary" />
      </span>
    );
  return <span className={cn('inline-block size-5 shrink-0 rounded-full border-2 border-border-strong bg-surface', className)} aria-hidden="true" />;
}

/** A program's line under its name in My Learnings */
export function programLine(p) {
  if (p.status === 'completed') return `Completed ${shortDate(p.end)} · certificate ready`;
  if (p.status === 'upcoming') return `Starts ${shortDate(p.start)}${p.next?.state === 'open' ? ' · pre-work open' : ''}`;
  if (!p.next) return 'All steps done';
  const when = p.next.state === 'today' ? 'today' : p.next.state === 'open' ? 'open now' : shortDate(p.next.date);
  return `Next: ${p.next.name} · ${when}`;
}

/** A solid dot / bar colour per session type — the same hues as the Program page's soft type tiles */
export const TYPE_DOT = { self: 'bg-chart-1', virtual: 'bg-chart-2', inperson: 'bg-chart-4', assessment: 'bg-chart-3', feedback: 'bg-chart-5' };

/** Dot colour per program status */
export const STATUS_DOT = { 'in-progress': 'bg-primary', upcoming: 'bg-info-main', completed: 'bg-success-main' };

/** A project's (or program's) line about where it's at */
export function nextLine(status, start, next, end) {
  if (status === 'completed') return `Completed ${shortDate(end)}`;
  if (!next) return 'All sessions done';
  if (status === 'upcoming' && next.state === 'upcoming') return `Starts ${shortDate(start)}`;
  const when = next.state === 'today' ? 'today' : next.state === 'open' ? 'open now' : dayLabel(next.date);
  return `Next: ${next.name} · ${when}`;
}

/** "Fri 12 Dec" */
export const dayLabel = (d) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** Each project gets one soft cover colour (picked by its id, so it never changes) */
const TONES = [
  { glow: 'var(--color-chart-1)', tint: 'primary', tile: 'bg-chart-1/[0.10] text-chart-1 ring-chart-1/20', band: 'from-chart-1/[0.09] via-chart-1/[0.03]', cover: 'from-chart-1/[0.16] via-chart-1/[0.06]', blob: 'bg-chart-1/[0.14]', bar: 'bg-chart-1/50' },
  { glow: 'var(--color-chart-4)', tint: 'violet', tile: 'bg-chart-4/[0.10] text-chart-4 ring-chart-4/20', band: 'from-chart-4/[0.08] via-chart-4/[0.03]', cover: 'from-chart-4/[0.13] via-chart-4/[0.05]', blob: 'bg-chart-4/[0.12]', bar: 'bg-chart-4/50' },
  { glow: 'var(--color-success-main)', tint: 'success', tile: 'bg-success-main/[0.10] text-success ring-success-main/20', band: 'from-success-main/[0.08] via-success-main/[0.03]', cover: 'from-success-main/[0.13] via-success-main/[0.05]', blob: 'bg-success-main/[0.12]', bar: 'bg-success-main/50' },
  { glow: 'var(--color-chart-2)', tint: 'info', tile: 'bg-chart-2/[0.12] text-info ring-chart-2/25', band: 'from-chart-2/[0.09] via-chart-2/[0.03]', cover: 'from-chart-2/[0.14] via-chart-2/[0.05]', blob: 'bg-chart-2/[0.12]', bar: 'bg-chart-2/50' },
];
export const toneOf = (id = '') => TONES[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];

/** A soft progress line with its % */
export function ProgressLine({ pct, className, bar = 'bg-primary/60' }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-border" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
        <div className={cn('h-full rounded-full transition-[width] duration-500', pct === 100 ? 'bg-success-main/70' : bar)} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-9 text-right text-xs font-semibold tabular-nums text-text-secondary">{pct}%</span>
    </div>
  );
}

/** A calendar-page date: weekday, big day number, month */
export function DateTile({ date, state, className }) {
  const d = new Date(date);
  const live = state === 'today' || state === 'open';
  return (
    <span
      className={cn(
        'flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-xl border text-center leading-none',
        live ? 'border-primary/40 bg-primary-soft' : state === 'done' ? 'border-text-muted/[0.18] bg-surface-sunken/70' : 'border-border-strong bg-surface',
        className,
      )}
      aria-hidden="true"
    >
      <span className={cn('w-full py-1 text-[10px] font-semibold uppercase tracking-wide', live ? 'bg-primary text-white' : 'bg-surface-sunken text-text-muted')}>
        {d.toLocaleDateString('en-GB', { month: 'short' })}
      </span>
      <span className={cn('pt-1.5 text-lg font-bold', state === 'done' ? 'text-text-muted' : 'text-text')}>{d.getDate()}</span>
      <span className="pb-1.5 text-[10px] text-text-muted">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
    </span>
  );
}

/** A project's % as a slim ring: a soft full track, the done part as a rounded arc, % in the middle — complete = a soft green ring with a tick */
export function ProjectRing({ pct, className }) {
  const r = 19;
  const c = 2 * Math.PI * r;
  const done = pct === 100;
  return (
    <span className={cn('relative inline-flex size-12 shrink-0 items-center justify-center', className)} role="img" aria-label={`${pct}% done`}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={r} fill="none" strokeWidth="3.5" className="stroke-border-strong" />
        {pct > 0 && (
          <circle
            cx="24"
            cy="24"
            r={r}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={`${(Math.max(pct, 3) / 100) * c} ${c}`}
            className={cn('transition-[stroke-dasharray] duration-700', done ? 'stroke-success-main/60' : 'stroke-primary')}
          />
        )}
      </svg>
      {done ? (
        <Check className="relative size-5 text-success" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <span className="relative text-[11px] font-semibold tabular-nums text-text">{pct}%</span>
      )}
    </span>
  );
}
