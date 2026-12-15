import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, SearchX, Truck } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { logisticsApi } from '@/services/api';
import { Button, DataTable, ListToolbar } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { StatPills } from '@/shared/clients/components/ClientStats';
import { ClientLogo } from '@/shared/clients/components/ClientLogo';
import { AREAS, AreaStatus, rangeLabel, whenLabel } from './logisticsMeta';
import { EMPTY_FILTERS, LogisticsFiltersDrawer, activeChips, clearFilter, filterPrograms } from './LogisticsFilters';

const PILLS = {
  all: () => true,
  todo: (p) => p.todo > 0,
  ready: (p) => p.ready,
};

const matches = (p, q) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [p.program, p.project, p.client.name, p.city].some((x) => x?.toLowerCase().includes(s));
};

/** The table's columns: the program (client logo, name, client · city), its dates, then one column per area */
const COLUMNS = [
  {
    key: 'program',
    header: 'Program',
    primary: true,
    sortable: true,
    hideable: false,
    wrap: true, // long names wrap onto a second line, never cut off
    cell: (p) => (
      <div className="relative flex min-w-[17rem] items-center gap-3">
        {/* Row hover as on the Training Partner's lists: a slim accent bar grows on the left edge and the name turns blue */}
        <span className="pointer-events-none absolute -inset-y-4 -left-5 w-[3px] origin-center scale-y-0 rounded-r-full bg-primary transition-transform duration-300 ease-out row-hover:scale-y-75 sm:-left-6" aria-hidden="true" />
        <ClientLogo client={p.client} size="md" />
        <div className="min-w-0">
          <p className="max-w-[20rem] text-sm font-semibold leading-snug text-text transition-colors row-hover:text-primary-text">
            {p.program}
          </p>
          <p className="max-w-[20rem] text-xs text-text-muted">
            {p.client.name} · {p.city}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: 'start',
    header: 'Dates',
    sortable: true,
    accessor: (p) => new Date(p.start),
    cell: (p) => (
      <div>
        <p className="text-[13px] font-medium tabular-nums text-text">{rangeLabel(p.start, p.end)}</p>
        <p className="text-xs text-text-muted">{whenLabel(p.start, p.end)}</p>
      </div>
    ),
  },
  ...AREAS.map((a) => ({
    key: a.key,
    header: a.label,
    sortable: true,
    hideBelow: a.key === 'workbooks' ? 'lg' : undefined,
    accessor: (p) => ['todo', 'wait', 'done', 'none'].indexOf(p.areas[a.key].tone),
    cell: (p) => <AreaStatus status={p.areas[a.key]} />,
  })),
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

/** A program's phone card, under the dashed line: the four areas as a 2 × 2 grid of label + status */
function CardFacts({ program: p }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
      <div className="col-span-2 text-[13px] text-text">
        <dt className="sr-only">Dates</dt>
        <dd>
          <span className="font-medium tabular-nums">{rangeLabel(p.start, p.end)}</span>
          <span className="text-text-muted"> · {whenLabel(p.start, p.end).toLowerCase()}</span>
        </dd>
      </div>
      {AREAS.map((a) => (
        <div key={a.key} className="min-w-0">
          <dt className="text-[11px] text-text-muted">{a.label}</dt>
          <dd>
            <AreaStatus status={p.areas[a.key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Logistics › Programs (home; picked from previews: "Status table → program page"): every upcoming program with an
 * in-person day, soonest first, with where its venue, travel, stay and workbooks stand (dot + word). Pills: All / To do
 * (something for Logistics to book or send) / Ready. A row opens the program's page.
 */
export default function LogisticsPrograms() {
  const navigate = useNavigate();
  // Both lists load once, so the filters drawer can count either before it's applied
  const { data, loading, error, reload } = useAsync(async () => {
    const [upcoming, completed] = await Promise.all([logisticsApi.list('upcoming'), logisticsApi.list('completed')]);
    return { upcoming, completed };
  }, []);
  const lists = useMemo(() => data ?? { upcoming: [], completed: [] }, [data]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const when = filters.when;
  const [pill, setPill] = useState('all');
  const [search, setSearch] = useState('');
  const q = useDebounce(search, 150);
  // Filters first (the pills count what the filters leave), then the pill and the search
  const all = useMemo(() => filterPrograms(lists[when], filters), [lists, when, filters]);
  const narrow = (list) => list.filter(PILLS[pill]).filter((p) => matches(p, q));
  const rows = useMemo(() => all.filter(PILLS[pill]).filter((p) => matches(p, q)), [all, pill, q]);
  const counts = useMemo(() => ({ all: all.length, todo: all.filter(PILLS.todo).length, ready: all.filter(PILLS.ready).length }), [all]);
  const chips = activeChips(filters, lists);
  const filtered = chips.length > 0 || pill !== 'all' || q.trim() !== '';
  const clearAll = () => {
    setPill('all');
    setSearch('');
    setFilters(EMPTY_FILTERS);
  };

  const emptyState =
    all.length === 0 ? (
      <EmptyState
        compact
        icon={Truck}
        title={when === 'completed' ? 'No completed programs' : 'Nothing to arrange'}
        description={when === 'completed' ? 'Programs with an in-person day show here once they finish.' : 'Upcoming programs with an in-person day will appear here.'}
      />
    ) : (
      <EmptyState
        compact
        icon={SearchX}
        title="No programs match"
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
                ariaLabel="Program summary"
                loading={loading}
                value={pill}
                onChange={setPill}
                className={className}
                items={[
                  { key: 'all', label: 'All programs', value: counts.all, tone: 'blue', title: `Show all ${when} programs`, filterable: true },
                  { key: 'todo', label: 'To do', value: counts.todo, tone: 'amber', title: 'Something to book or send', filterable: true, attention: true },
                  { key: 'ready', label: 'Ready', value: counts.ready, tone: 'green', title: 'Everything arranged', filterable: true },
                ]}
              />
            )}
            summaryOnPhones
            filterCount={chips.length}
            onOpenFilters={() => setFiltersOpen(true)}
            chips={chips.map((chip) => ({ ...chip, onRemove: () => setFilters((f) => clearFilter(f, chip.key)) }))}
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search programs…"
            searchLabel="Search programs"
            filtered={!loading && !error && filtered}
            result={{ shown: rows.length, total: lists[when].length, noun: `${when} programs` }}
            onClearAll={clearAll}
          />
        </div>
        <DataTable
          key={when}
          embedded
          stickyHeader
          columns={COLUMNS}
          onRowClick={(p) => navigate(`/programs/${p.projectId}/${p.id}`)}
          data={rows}
          loading={loading}
          error={error}
          onRetry={reload}
          defaultSort={{ key: 'start', direction: when === 'completed' ? 'desc' : 'asc' }}
          pagination={{ pageSize: 10, pageSizeOptions: [10, 20, 50, 'all'] }}
          emptyState={emptyState}
          mobileCards
          mobileFacts={(p) => <CardFacts program={p} />}
          caption="Programs"
        />
      </div>
      <LogisticsFiltersDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onApply={(f) => {
          if (f.when !== when) setPill('all');
          setFilters(f);
        }}
        lists={lists}
        narrow={narrow}
      />
    </div>
  );
}
