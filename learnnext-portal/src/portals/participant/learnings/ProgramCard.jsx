import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Avatar, Card } from '@/components/ui';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';
import { rangeLabel } from '@/portals/training-partner/projects/components/projectMeta';
import { STATUS_DOT, moduleLabel, nextLine } from './learnerMeta';
/** Before / During / After as three short bars, each filled as far as you've got in that stage */
export function StageMeter({ modules, bare }) {
  return (
    <div className="flex gap-1.5" aria-label="Progress by stage">
      {modules.map((m) => {
        const done = m.steps.filter((s) => s.state === 'done').length;
        const pct = m.steps.length ? (done / m.steps.length) * 100 : 0;
        return (
          <div key={m.id} className="min-w-0 flex-1" title={`${moduleLabel(m.name)}: ${done} of ${m.steps.length} done`}>
            <div className="h-1.5 overflow-hidden rounded-full bg-border-strong">
              <div className={cn('h-full rounded-full', pct === 100 ? 'bg-success-main/70' : 'bg-primary/60')} style={{ width: `${pct}%` }} />
            </div>
            {!bare && <p className="mt-1 truncate text-[11px] text-text-muted">{m.name}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** A program in the project: logo, name, dates, facilitator, the stage meter and what's next */
export function ProgramCard({ projectId, g }) {
  return (
    <Link to={`/my-learnings/${projectId}/${g.id}`} className="group block rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2">
      <Card padding="none" interactive className="flex h-full flex-col gap-4 p-5 max-sm:p-4">
        <div className="flex items-start gap-3.5">
          <ProgramLogo program={g.brand} size="lg" className="transition-transform duration-300 group-hover:scale-[1.04]" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold leading-snug text-text transition-colors group-hover:text-primary-text">{g.name}</p>
            <p className="mt-0.5 text-xs text-text-muted">
              {g.type} · {rangeLabel(g.start, g.end)}
            </p>
            {g.facilitator && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-text-secondary">
                <Avatar src={g.facilitator.photo} name={g.facilitator.name} size="xs" />
                {g.facilitator.name}
              </p>
            )}
          </div>
        </div>
        <StageMeter modules={g.modules} />
        <div className="mt-auto flex items-center gap-3 border-t border-dashed border-border-strong pt-3.5">
          <p className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] text-text-secondary">
            <span className={cn('size-1.5 shrink-0 rounded-full', STATUS_DOT[g.status])} aria-hidden="true" />
            <span className="truncate">{nextLine(g.status, g.start, g.next, g.end)}</span>
          </p>
          <span className="text-xs font-semibold tabular-nums text-text-secondary">{g.progress.pct}%</span>
        </div>
      </Card>
    </Link>
  );
}
