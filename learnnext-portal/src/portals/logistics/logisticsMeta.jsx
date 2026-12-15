import { BookCopy, Building, Hotel, Plane } from 'lucide-react';
import { cn } from '@/utils/cn';

/** "3 Dec" */
export const shortDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
/** "Wed 3 Dec" */
export const dayDate = (d) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
/** "3 – 5 Dec" / "30 Nov – 2 Dec" */
export function rangeLabel(a, b) {
  const x = new Date(a);
  const y = new Date(b);
  if (x.toDateString() === y.toDateString()) return shortDate(x);
  if (x.getMonth() === y.getMonth()) return `${x.getDate()} – ${shortDate(y)}`;
  return `${shortDate(x)} – ${shortDate(y)}`;
}
/** Whole days from today ("in 3 days") */
export function inDays(d) {
  const a = new Date();
  a.setHours(0, 0, 0, 0);
  const b = new Date(d);
  b.setHours(0, 0, 0, 0);
  const n = Math.round((b - a) / 86400000);
  return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
}
/** Where a program stands in time: "Starts tomorrow" / "On now" / "Ended 4 days ago" */
export function whenLabel(start, end) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const s = new Date(start);
  s.setHours(0, 0, 0, 0);
  const e = new Date(end);
  e.setHours(0, 0, 0, 0);
  if (s > today) return `Starts ${inDays(start)}`;
  if (e >= today) return 'On now';
  const n = Math.round((today - e) / 86400000);
  if (n === 1) return 'Ended yesterday';
  if (n <= 30) return `Ended ${n} days ago`;
  return `Ended ${e.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}`;
}

/** The four areas Logistics arranges, in order */
export const AREAS = [
  { key: 'venue', label: 'Venue', icon: Building },
  { key: 'travel', label: 'Travel', icon: Plane },
  { key: 'stay', label: 'Stay', icon: Hotel },
  { key: 'workbooks', label: 'Workbooks', icon: BookCopy },
];

const DOT = {
  done: 'bg-success-main',
  todo: 'bg-warning-main',
  wait: 'bg-text-muted/45',
  none: 'bg-text-muted/25',
};
const WORD = {
  done: 'text-text',
  todo: 'text-text',
  wait: 'text-text-secondary',
  none: 'text-text-muted',
};

/** A status as a small dot + word (green booked, amber to do, grey waiting / client / not needed) */
export function AreaStatus({ status, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px]', WORD[status.tone], className)}>
      <span className={cn('size-1.5 shrink-0 rounded-full', DOT[status.tone])} aria-hidden="true" />
      {status.label}
    </span>
  );
}
