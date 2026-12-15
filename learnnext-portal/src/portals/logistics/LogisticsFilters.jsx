import { useEffect, useMemo, useState } from 'react';
import { Building2, Calendar, CircleCheck, ListChecks, MapPin, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button, Drawer, MultiSelect } from '@/components/ui';
import { FilterSection as Section } from '@/portals/training-partner/clients/components/FilterSection';
import { AREAS } from './logisticsMeta';

/**
 * Logistics › Programs filters (the same right-hand drawer as the other lists): Upcoming / Completed (the old portal's
 * Logistics Status), when it runs, what's still to do, client and city
 */
export const EMPTY_FILTERS = { when: 'upcoming', within: null, todo: [], clients: [], cities: [] };

const WITHIN = [
  { key: null, label: 'Any time' },
  { key: 7, label: 'Within 7 days' },
  { key: 30, label: 'Within 30 days' },
];
const WHEN = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

const DAY = 86400000;
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
/** Days between today and the program (its start if upcoming, its end if completed) */
const distance = (p, when) => Math.abs(Math.round((new Date(when === 'completed' ? p.end : p.start) - today()) / DAY));

/** Applies the filters (not `when` — that picks which list is loaded) */
export function filterPrograms(list, f) {
  return list.filter(
    (p) =>
      (f.within == null || distance(p, f.when) <= f.within) &&
      (!f.todo.length || f.todo.some((k) => p.areas[k].tone === 'todo')) &&
      (!f.clients.length || f.clients.includes(p.client.id)) &&
      (!f.cities.length || f.cities.includes(p.city)),
  );
}

/** The chips under the toolbar for what's filtered (Upcoming is the default, so it has no chip) */
export function activeChips(f, lists) {
  const all = [...lists.upcoming, ...lists.completed];
  const clientName = (id) => all.find((p) => p.client.id === id)?.client.name ?? 'Client';
  return [
    f.when === 'completed' && { key: 'when', label: 'Completed' },
    f.within != null && { key: 'within', label: WITHIN.find((w) => w.key === f.within).label },
    ...f.todo.map((k) => ({ key: `todo:${k}`, label: `${AREAS.find((a) => a.key === k).label} to do` })),
    ...f.clients.map((id) => ({ key: `client:${id}`, label: clientName(id) })),
    ...f.cities.map((c) => ({ key: `city:${c}`, label: c })),
  ].filter(Boolean);
}

export function clearFilter(f, key) {
  const [kind, v] = key.split(':');
  if (kind === 'when') return { ...f, when: 'upcoming' };
  if (kind === 'within') return { ...f, within: null };
  if (kind === 'todo') return { ...f, todo: f.todo.filter((x) => x !== v) };
  if (kind === 'client') return { ...f, clients: f.clients.filter((x) => x !== v) };
  if (kind === 'city') return { ...f, cities: f.cities.filter((x) => x !== v) };
  return f;
}

const chip = (selected) =>
  cn(
    'inline-flex h-8 items-center rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
    selected ? 'border-primary/40 bg-primary-soft text-primary-text' : 'border-border-strong text-text-secondary hover:border-text-muted/40 hover:text-text',
  );
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/**
 * Edits a draft; nothing changes until "Show N programs", which counts live over the matching list (upcoming or
 * completed) after the pills and search (`narrow`)
 */
export function LogisticsFiltersDrawer({ open, onClose, filters, onApply, lists, narrow }) {
  const [draft, setDraft] = useState(filters);
  useEffect(() => {
    if (open) setDraft(filters);
  }, [open, filters]);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const base = lists[draft.when];
  const count = filterPrograms(narrow(base), draft).length;

  const both = useMemo(() => [...lists.upcoming, ...lists.completed], [lists]);
  const clients = useMemo(() => [...new Map(both.map((p) => [p.client.id, p.client.name]))].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)), [both]);
  const cities = useMemo(() => [...new Set(both.map((p) => p.city).filter(Boolean))].sort().map((c) => ({ value: c, label: c })), [both]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Filter programs"
      description="By status, dates, client or city"
      icon={SlidersHorizontal}
      bodyClassName="bg-surface-sunken/60 dark:bg-surface-sunken/30"
      footer={
        <>
          <Button variant="ghost" onClick={() => setDraft(EMPTY_FILTERS)}>
            Reset
          </Button>
          <Button
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            disabled={count === 0}
          >
            {count === 0 ? 'No matching programs' : `Show ${count} program${count === 1 ? '' : 's'}`}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Section icon={CircleCheck} tone="green" title="Programs" onClear={draft.when !== 'upcoming' ? () => set({ when: 'upcoming' }) : undefined}>
          <div className="flex flex-wrap gap-2">
            {WHEN.map((w) => (
              <button key={w.key} type="button" aria-pressed={draft.when === w.key} onClick={() => set({ when: w.key })} className={chip(draft.when === w.key)}>
                {w.label}
                <span className="ml-1.5 tabular-nums text-text-muted">{lists[w.key].length}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Calendar} tone="blue" title={draft.when === 'completed' ? 'Ended' : 'Starts'} onClear={draft.within != null ? () => set({ within: null }) : undefined}>
          <div className="flex flex-wrap gap-2">
            {WITHIN.map((w) => (
              <button key={w.key ?? 'any'} type="button" aria-pressed={draft.within === w.key} onClick={() => set({ within: w.key })} className={chip(draft.within === w.key)}>
                {w.label}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={ListChecks} tone="amber" title="Still to do" onClear={draft.todo.length ? () => set({ todo: [] }) : undefined}>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <button key={a.key} type="button" aria-pressed={draft.todo.includes(a.key)} onClick={() => set({ todo: toggle(draft.todo, a.key) })} className={chip(draft.todo.includes(a.key))}>
                {a.label}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Building2} tone="violet" title="Client" onClear={draft.clients.length ? () => set({ clients: [] }) : undefined}>
          <MultiSelect options={clients} value={draft.clients} onChange={(v) => set({ clients: v })} placeholder="Any client" searchPlaceholder="Search clients…" />
        </Section>

        <Section icon={MapPin} tone="blue" title="City" onClear={draft.cities.length ? () => set({ cities: [] }) : undefined}>
          <MultiSelect options={cities} value={draft.cities} onChange={(v) => set({ cities: v })} placeholder="Any city" searchPlaceholder="Search cities…" />
        </Section>
      </div>
    </Drawer>
  );
}
