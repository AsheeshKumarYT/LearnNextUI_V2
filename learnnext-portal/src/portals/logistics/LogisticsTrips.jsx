import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plane, SearchX } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { logisticsApi } from '@/services/api';
import { Avatar, Button, DataTable, ListToolbar } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { StatPills } from '@/shared/clients/components/ClientStats';
import { AreaStatus, dayDate } from './logisticsMeta';

/** Something on the trip still to book (going, return or hotel) */
const toBook = (t) => [t.going, t.back, t.stay].some((s) => s.tone === 'todo');
/** Everything on the trip is booked (or the trainer books it / no hotel needed) */
const allSet = (t) => [t.going, t.back, t.stay].every((s) => s.tone === 'done' || s.tone === 'none');

const PILLS = { all: () => true, todo: toBook, booked: allSet };

const matches = (t, q) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [t.person.name, t.program, t.client.name, t.from, t.venueCity].some((x) => x?.toLowerCase().includes(s));
};

/** A journey cell: its date, then its status as a dot + word */
const Leg = ({ date, status }) => (
  <div>
    <p className="text-[13px] font-medium tabular-nums text-text">{dayDate(date)}</p>
    <AreaStatus status={status} className="text-xs" />
  </div>
);

/** Columns: the trainer, the program and route, then going / return / hotel */
const COLUMNS = [
  {
    key: 'trainer',
    header: 'Trainer',
    primary: true,
    sortable: true,
    hideable: false,
    accessor: (t) => t.person.name,
    cell: (t) => (
      <div className="relative flex min-w-[12rem] items-center gap-3">
        {/* Row hover as on the Training Partner's lists: a slim accent bar grows on the left edge and the name turns blue */}
        <span className="pointer-events-none absolute -inset-y-4 -left-5 w-[3px] origin-center scale-y-0 rounded-r-full bg-primary transition-transform duration-300 ease-out row-hover:scale-y-75 sm:-left-6" aria-hidden="true" />
        <Avatar name={t.person.name} src={t.person.photo} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-text transition-colors row-hover:text-primary-text">{t.person.name}</p>
          <p className="text-xs text-text-muted">{t.role}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'program',
    header: 'Program',
    sortable: true,
    wrap: true,
    accessor: (t) => t.program,
    cell: (t) => (
      <div className="min-w-[14rem] max-w-[18rem]">
        <p className="text-[13px] font-medium leading-snug text-text">{t.program}</p>
        <p className="flex items-center gap-1 text-xs text-text-muted">
          {t.from}
          <ArrowRight className="size-3" aria-hidden="true" />
          {t.venueCity}
        </p>
      </div>
    ),
  },
  { key: 'arrive', header: 'Going', sortable: true, accessor: (t) => new Date(t.arrive), cell: (t) => <Leg date={t.arrive} status={t.going} /> },
  { key: 'ret', header: 'Return', sortable: true, accessor: (t) => new Date(t.ret), cell: (t) => <Leg date={t.ret} status={t.back} /> },
  {
    key: 'stay',
    header: 'Hotel',
    sortable: true,
    hideBelow: 'lg',
    accessor: (t) => ['todo', 'wait', 'done', 'none'].indexOf(t.stay.tone),
    cell: (t) => <AreaStatus status={t.stay} />,
  },
  {
    key: 'actions',
    header: <span className="sr-only">Open</span>,
    align: 'right',
    hideable: false,
    width: 44,
    // "Go inside" cue — slides in on row hover (as on the Training Partner's lists)
    cell: () => (
      <span className="ml-auto inline-flex size-7 -translate-x-1.5 items-center justify-center rounded-full bg-primary-soft text-primary-text opacity-0 transition-[opacity,transform] duration-300 ease-out row-hover:translate-x-0 row-hover:opacity-100" aria-hidden="true">
        <ArrowRight className="size-3.5" />
      </span>
    ),
  },
];

/** A trip's phone card, under the dashed line: route, then going / return / hotel */
function CardFacts({ trip: t }) {
  return (
    <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
      <div className="col-span-3 flex items-center gap-1 text-[13px] text-text">
        <dt className="sr-only">Route</dt>
        <dd className="flex items-center gap-1">
          {t.from}
          <ArrowRight className="size-3 text-text-muted" aria-hidden="true" />
          {t.venueCity}
        </dd>
      </div>
      {[
        ['Going', t.arrive, t.going],
        ['Return', t.ret, t.back],
        ['Hotel', null, t.stay],
      ].map(([k, d, s]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[11px] text-text-muted">
            {k}
            {d && ` · ${dayDate(d).replace(/^\w+ /, '')}`}
          </dt>
          <dd>
            <AreaStatus status={s} className="text-xs" />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Logistics › Trips (picked with "This week" to fill the menu): every travelling trainer's trip across the upcoming
 * programs in one table — going, return and hotel, each with its status — so bookings can be done in one sweep. A row
 * opens that program's Travel tab on that trainer.
 */
export default function LogisticsTrips() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => logisticsApi.trips(), []);
  const all = useMemo(() => data ?? [], [data]);
  const [pill, setPill] = useState('all');
  const [search, setSearch] = useState('');
  const q = useDebounce(search, 150);
  const rows = useMemo(() => all.filter(PILLS[pill]).filter((t) => matches(t, q)), [all, pill, q]);
  const counts = useMemo(() => ({ all: all.length, todo: all.filter(toBook).length, booked: all.filter(allSet).length }), [all]);
  const filtered = pill !== 'all' || q.trim() !== '';
  const clearAll = () => {
    setPill('all');
    setSearch('');
  };

  const emptyState =
    all.length === 0 ? (
      <EmptyState compact icon={Plane} title="No trips to book" description="Trainers travelling to upcoming programs show here." />
    ) : (
      <EmptyState
        compact
        icon={SearchX}
        title="No trips match"
        description="Try a different search or another pill."
        action={
          <Button variant="secondary" onClick={clearAll}>
            Clear search
          </Button>
        }
      />
    );

  return (
    <div className="flex flex-col gap-6 lg:flex-1">
      <div className="ln-flat-mobile overflow-clip rounded-card border border-glass-border shadow-card glass lg:flex lg:flex-1 lg:flex-col">
        <div className="border-b border-border-strong p-3 max-sm:border-b-0 max-sm:pb-0 max-sm:pt-1 sm:px-5 sm:py-3.5">
          <ListToolbar
            renderSummary={(className) => (
              <StatPills
                ariaLabel="Trip summary"
                loading={loading}
                value={pill}
                onChange={setPill}
                className={className}
                items={[
                  { key: 'all', label: 'All trips', value: counts.all, tone: 'blue', title: 'Show every trip', filterable: true },
                  { key: 'todo', label: 'To book', value: counts.todo, tone: 'amber', title: 'Something still to book', filterable: true, attention: true },
                  { key: 'booked', label: 'All booked', value: counts.booked, tone: 'green', title: 'Going, return and hotel all set', filterable: true },
                ]}
              />
            )}
            summaryOnPhones
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search trips…"
            searchLabel="Search trips"
            filtered={!loading && !error && filtered}
            result={{ shown: rows.length, total: all.length, noun: 'trips' }}
            onClearAll={clearAll}
          />
        </div>
        <DataTable
          embedded
          stickyHeader
          columns={COLUMNS}
          onRowClick={(t) => navigate(`/programs/${t.projectId}/${t.programId}?tab=travel&trainer=${t.person.id}`)}
          data={rows}
          loading={loading}
          error={error}
          onRetry={reload}
          defaultSort={{ key: 'arrive', direction: 'asc' }}
          pagination={{ pageSize: 10, pageSizeOptions: [10, 20, 50, 'all'] }}
          emptyState={emptyState}
          mobileCards
          mobileFacts={(t) => <CardFacts trip={t} />}
          caption="Trips"
        />
      </div>
    </div>
  );
}
