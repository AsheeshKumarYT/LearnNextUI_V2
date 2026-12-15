import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookCopy, Building, CalendarDays, ChevronRight, Hotel, Plane, PlaneLanding } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { logisticsApi } from '@/services/api';
import { cn } from '@/utils/cn';
import { Avatar } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { StatPills } from '@/shared/clients/components/ClientStats';
import { ClientLogo } from '@/shared/clients/components/ClientLogo';
import { AreaStatus, dayDate } from './logisticsMeta';

/** Each kind of event: its icon and the soft tint of the program tab it opens (Travel / Stay / Venue / Workbooks) */
const KIND = {
  going: { icon: Plane, tile: 'bg-info-main/10 text-info', iconClass: 'rotate-45' },
  return: { icon: PlaneLanding, tile: 'bg-info-main/10 text-info' },
  stay: { icon: Hotel, tile: 'bg-chart-4/10 text-chart-4' },
  session: { icon: Building, tile: 'bg-primary/10 text-primary-text' },
  workbooks: { icon: BookCopy, tile: 'bg-warning-main/10 text-warning' },
};

const PILLS = { all: () => true, todo: (e) => e.status.tone === 'todo', done: (e) => e.status.tone === 'done' };

const dayKey = (d) => new Date(d).toDateString();
/** "Today" / "Tomorrow" / the weekday, then the date */
function dayHeading(d) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const n = Math.round((x - today) / 86400000);
  const date = x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return n === 0 ? `Today · ${date}` : n === 1 ? `Tomorrow · ${date}` : `${dayDate(x)}`;
}

/** One thing happening: icon tile, what (and who), the program, its status, and a chevron — the whole row opens it */
function EventRow({ e, onOpen }) {
  const k = KIND[e.kind];
  const Icon = k.icon;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="group flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-primary/[0.04] focus-visible:bg-primary/[0.05] focus-visible:outline-none max-sm:px-3"
      >
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', k.tile)} aria-hidden="true">
          <Icon className={cn('size-4', k.iconClass)} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-[13.5px] font-semibold leading-snug text-text group-hover:text-primary-text">
            {e.person && <Avatar name={e.person.name} src={e.person.photo} size="xs" className="size-5" />}
            {e.title}
            <span className="font-normal text-text-secondary">{e.detail}</span>
          </p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
            <ClientLogo client={e.client} size="sm" className="size-4 rounded text-[7px]" />
            {e.program}
          </p>
          {/* Phones: the status goes under the program instead of on the right */}
          <AreaStatus status={e.status} className="mt-1 text-xs sm:hidden" />
        </div>
        <AreaStatus status={e.status} className="shrink-0 max-sm:hidden" />
        <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
    </li>
  );
}

/**
 * Logistics › This week (home; picked with "Trips" to fill the menu): the next 7 days as an agenda — trainers flying in
 * and back, hotel check-ins, workbooks due at the venue, and the in-person session days — grouped by day, each with
 * its status. Pills: All / To do / Done. A row opens the program on the right tab (and trainer).
 */
export default function LogisticsWeek() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => logisticsApi.week(7), []);
  const all = useMemo(() => data ?? [], [data]);
  const [pill, setPill] = useState('all');
  const shown = useMemo(() => all.filter(PILLS[pill]), [all, pill]);
  const counts = useMemo(() => ({ all: all.length, todo: all.filter(PILLS.todo).length, done: all.filter(PILLS.done).length }), [all]);
  const days = useMemo(() => {
    const map = new Map();
    shown.forEach((e) => map.set(dayKey(e.date), [...(map.get(dayKey(e.date)) ?? []), e]));
    return [...map.values()];
  }, [shown]);
  const open = (e) => navigate(`/programs/${e.projectId}/${e.programId}?tab=${e.tab}${e.trainer ? `&trainer=${e.trainer}` : ''}`);

  return (
    <div className="flex flex-col gap-6 lg:flex-1">
      <div className="ln-flat-mobile overflow-clip rounded-card border border-glass-border shadow-card glass lg:flex lg:flex-1 lg:flex-col">
        <div className="border-b border-border-strong p-3 max-sm:border-b-0 max-sm:pb-0 max-sm:pt-1 sm:px-5 sm:py-3.5">
          <StatPills
            ariaLabel="This week"
            loading={loading}
            value={pill}
            onChange={setPill}
            items={[
              { key: 'all', label: 'This week', value: counts.all, tone: 'blue', title: 'Everything in the next 7 days', filterable: true },
              { key: 'todo', label: 'To do', value: counts.todo, tone: 'amber', title: 'Still to book or send', filterable: true, attention: true },
              { key: 'done', label: 'Done', value: counts.done, tone: 'green', title: 'Booked, sent or set', filterable: true },
            ]}
          />
        </div>

        {error ? (
          <ErrorState onRetry={reload} />
        ) : loading ? (
          <div className="flex flex-col gap-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !days.length ? (
          <EmptyState
            compact
            icon={CalendarDays}
            title={all.length ? 'Nothing here' : 'A quiet week'}
            description={all.length ? 'Try another pill.' : 'No trainers travelling, check-ins or sessions in the next 7 days.'}
          />
        ) : (
          <div className="flex flex-col">
            {days.map((list) => (
              <section key={dayKey(list[0].date)} aria-label={dayHeading(list[0].date)}>
                <h2 className="sticky top-0 z-[1] border-b border-border bg-surface-sunken/70 px-5 py-2 text-xs font-semibold text-text-secondary backdrop-blur max-sm:px-3">
                  {dayHeading(list[0].date)}
                  <span className="ml-2 font-normal text-text-muted">{list.length}</span>
                </h2>
                <ul className="divide-y divide-border">
                  {list.map((e) => (
                    <EventRow key={e.id} e={e} onOpen={() => open(e)} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
