import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, FolderKanban, SearchX } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { trainerApi } from '@/services/api';
import { Button, DataTable, Drawer, ListToolbar } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { StatPills } from '@/shared/clients/components/ClientStats';
import { ClientLogo } from '@/shared/clients/components/ClientLogo';
import { rangeLabel } from '@/portals/training-partner/projects/components/projectMeta';

/** A program's status from the trainer's side (dot + word) */
export const TRAINER_STATUS = {
  upcoming: { label: 'Coming up', dot: 'bg-info' },
  'in-progress': { label: 'Running', dot: 'bg-chart-1' },
  completed: { label: 'Delivered', dot: 'bg-success-main' },
};
const Status = ({ status }) => {
  const s = TRAINER_STATUS[status] ?? TRAINER_STATUS.upcoming;
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-text">
      <span className={cn('size-1.5 shrink-0 rounded-full', s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  );
};

/** What the trainer owes on a project: open requests + to-dos across its programs */
const asks = (p) => p.programs.filter((g) => g.me.state === 'asked').length;
const todos = (p) => p.programs.reduce((n, g) => n + g.todo, 0);

const PILLS = {
  all: () => true,
  action: (p) => todos(p) > 0,
  live: (p) => p.programs.some((g) => g.status !== 'completed'),
  delivered: (p) => p.programs.every((g) => g.status === 'completed'),
};

const matches = (p, q) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [p.name, p.client.name, p.code, ...p.programs.map((g) => g.program)].some((x) => x?.toLowerCase().includes(s));
};

/** "Your to-do" cell: requests to answer first, then other to-dos, else all set */
function TodoCell({ project: p }) {
  const a = asks(p);
  const t = todos(p);
  if (!t) return <span className="text-[13px] text-text-muted">All set</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-text">
      <span className="size-1.5 shrink-0 rounded-full bg-warning-main" aria-hidden="true" />
      {a ? `${a} request${a === 1 ? '' : 's'} to answer` : `${t} to-do${t === 1 ? '' : 's'}`}
    </span>
  );
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Project',
    primary: true,
    sortable: true,
    hideable: false,
    wrap: true,
    cell: (p) => (
      <div className="relative flex min-w-[16rem] items-center gap-3">
        {/* Row hover as on the Training Partner's lists: a slim accent bar grows on the left edge and the name turns blue */}
        <span className="pointer-events-none absolute -inset-y-4 -left-5 w-[3px] origin-center scale-y-0 rounded-r-full bg-primary transition-transform duration-300 ease-out row-hover:scale-y-75 sm:-left-6" aria-hidden="true" />
        <ClientLogo client={p.client} size="md" />
        <div className="min-w-0">
          <p className="max-w-[20rem] text-sm font-semibold leading-snug text-text transition-colors row-hover:text-primary-text">{p.name}</p>
          <p className="text-xs text-text-muted">
            {p.client.name} · {p.code}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: 'programs',
    header: 'Your programs',
    wrap: true,
    accessor: (p) => p.programs.length,
    cell: (p) => (
      <div className="max-w-[18rem]">
        <p className="text-[13px] leading-snug text-text">{p.programs.map((g) => g.program).join(', ')}</p>
      </div>
    ),
  },
  { key: 'start', header: 'Dates', sortable: true, accessor: (p) => new Date(p.start), cell: (p) => <span className="text-[13px] tabular-nums text-text">{rangeLabel(p.start, p.end)}</span> },
  { key: 'status', header: 'Status', sortable: true, hideBelow: 'lg', accessor: (p) => p.status, cell: (p) => <Status status={p.status} /> },
  { key: 'todo', header: 'Your to-do', sortable: true, accessor: (p) => -todos(p), cell: (p) => <TodoCell project={p} /> },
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

/** The project's programs you're on, in a side drawer (like the Training Partner's project drawer) */
function ProjectPrograms({ project: p, onClose, onOpen }) {
  return (
    <Drawer open={Boolean(p)} onClose={onClose} title={p?.name} description={p ? `${p.client.name} · ${p.code}` : undefined} icon={FolderKanban}>
      {p && (
        <ul className="flex flex-col gap-2">
          {p.programs.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => onOpen(g)}
                className="group flex w-full items-center gap-3 rounded-xl border border-border px-4 py-3 text-left transition-colors hover:border-primary/30 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-text group-hover:text-primary-text">{g.program}</p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {rangeLabel(g.start, g.end, true)} · {g.cohort} · {g.me.state === 'asked' ? 'Asked to facilitate' : g.me.role}
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Status status={g.status} />
                    {g.todo > 0 && (
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-text">
                        <span className="size-1.5 rounded-full bg-warning-main" aria-hidden="true" />
                        {g.me.state === 'asked' ? 'Your answer is needed' : `${g.todo} to-do${g.todo === 1 ? '' : 's'}`}
                      </span>
                    )}
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

/**
 * Facilitator › Projects (home): the same projects as the Training Partner's list, narrowed to the ones this trainer is
 * on (or has been asked to). Pills: All / Need you / Live / Delivered. A row opens its programs in a drawer; a program
 * opens its workspace — the Training Partner's, from the trainer's side.
 */
export default function TrainerProjects() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => trainerApi.projects(), []);
  // Order: the demo program with everything filled in first, then whatever needs the trainer, then soonest first
  const all = useMemo(
    () => [...(data ?? [])].sort((a, b) => Number(b.featured) - Number(a.featured) || todos(b) - todos(a) || new Date(a.start) - new Date(b.start)),
    [data],
  );
  const [pill, setPill] = useState('all');
  const [search, setSearch] = useState('');
  const [openProject, setOpenProject] = useState(null);
  const q = useDebounce(search, 150);
  const rows = useMemo(() => all.filter(PILLS[pill]).filter((p) => matches(p, q)), [all, pill, q]);
  const counts = useMemo(() => Object.fromEntries(Object.keys(PILLS).map((k) => [k, all.filter(PILLS[k]).length])), [all]);
  const filtered = pill !== 'all' || q.trim() !== '';
  const clearAll = () => {
    setPill('all');
    setSearch('');
  };
  const openProgram = (p, g) => navigate(`/projects/${p.id}/programs/${g.id}`);

  const emptyState =
    all.length === 0 ? (
      <EmptyState compact icon={FolderKanban} title="No projects yet" description="Projects you’re asked to facilitate will appear here." />
    ) : (
      <EmptyState
        compact
        icon={SearchX}
        title="No projects match"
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
                ariaLabel="Project summary"
                loading={loading}
                value={pill}
                onChange={setPill}
                className={className}
                items={[
                  { key: 'all', label: 'All projects', value: counts.all, tone: 'blue', title: 'Every project you’re on', filterable: true },
                  { key: 'action', label: 'Need you', value: counts.action, tone: 'amber', title: 'Something for you to do', filterable: true, attention: true },
                  { key: 'live', label: 'Live', value: counts.live, tone: 'violet', title: 'Coming up or running', filterable: true },
                  { key: 'delivered', label: 'Delivered', value: counts.delivered, tone: 'green', title: 'All delivered', filterable: true },
                ]}
              />
            )}
            summaryOnPhones
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search projects…"
            searchLabel="Search projects"
            filtered={!loading && !error && filtered}
            result={{ shown: rows.length, total: all.length, noun: 'projects' }}
            onClearAll={clearAll}
          />
        </div>
        <DataTable
          embedded
          stickyHeader
          columns={COLUMNS}
          onRowClick={(p) => (p.programs.length === 1 ? openProgram(p, p.programs[0]) : setOpenProject(p))}
          data={rows}
          loading={loading}
          error={error}
          onRetry={reload}
          pagination={{ pageSize: 10, pageSizeOptions: [10, 20, 50, 'all'] }}
          emptyState={emptyState}
          mobileCards
          mobileFacts={(p) => (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              <div className="col-span-2 text-[13px] text-text">{p.programs.map((g) => g.program).join(', ')}</div>
              <div>
                <dt className="text-[11px] text-text-muted">{rangeLabel(p.start, p.end)}</dt>
                <dd>
                  <Status status={p.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-text-muted">Your to-do</dt>
                <dd>
                  <TodoCell project={p} />
                </dd>
              </div>
            </dl>
          )}
          caption="Projects"
        />
      </div>
      <ProjectPrograms project={openProject} onClose={() => setOpenProject(null)} onOpen={(g) => openProgram(openProject, g)} />
    </div>
  );
}
