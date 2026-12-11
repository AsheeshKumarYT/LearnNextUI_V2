import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, SearchX } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { learnerApi } from '@/services/api';
import { Button, Card } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { ClientLogo } from '@/shared/clients/components/ClientLogo';
import { rangeLabel } from '@/portals/training-partner/projects/components/projectMeta';
import { ProgressLine, toneOf } from './learnerMeta';
import { ProgramCard } from './ProgramCard';

/** The project at the top: a soft cover with the client, the project's name, its dates and your overall progress */
function ProjectHero({ p }) {
  const tone = toneOf(p.id);
  return (
    <Card padding="none" className="relative overflow-hidden">
      <div className={cn('pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent', tone.cover)} aria-hidden="true" />
      <span className={cn('pointer-events-none absolute -right-10 -top-16 size-48 rounded-full', tone.blob)} aria-hidden="true" />
      <div className="relative flex items-center gap-4 px-5 py-5 max-sm:flex-wrap max-sm:px-4 sm:px-6">
        <ClientLogo client={p.client} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-text-secondary">{p.client.name}</p>
          <h1 className="text-lg font-semibold text-text sm:text-xl">{p.name}</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {p.start ? rangeLabel(p.start, p.end, true) : 'Dates to be shared'} · {p.programs.length} program{p.programs.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="w-52 shrink-0 max-sm:w-full">
          <p className="mb-1.5 text-xs text-text-secondary">
            {p.progress.done} of {p.progress.total} sessions done
          </p>
          <ProgressLine pct={p.progress.pct} bar={tone.bar} />
        </div>
      </div>
    </Card>
  );
}

/** Participant › a project: its cover, then each of its programs as a card */
export default function LearnerProject() {
  const { projectId } = useParams();
  const { data: p, loading, error, reload } = useAsync(() => learnerApi.project(projectId), [projectId]);

  if (error) return <ErrorState title="Couldn’t load this project" description={error.message} onRetry={reload} />;
  if (loading && !p)
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[104px] rounded-card" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-56 rounded-card" />
          ))}
        </div>
      </div>
    );
  if (!p)
    return (
      <Card className="flex flex-col justify-center lg:flex-1">
        <EmptyState
          icon={SearchX}
          title="Project not found"
          description="It isn’t one of your projects."
          action={
            <Button as={Link} to="/my-learnings" variant="secondary" leftIcon={ArrowLeft}>
              My Learnings
            </Button>
          }
        />
      </Card>
    );

  return (
    <div className="flex flex-col gap-5">
      <ProjectHero p={p} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Programs in this project">
        {p.programs.map((g) => (
          <li key={g.id}>
            <ProgramCard projectId={p.id} g={g} />
          </li>
        ))}
      </ul>
    </div>
  );
}
