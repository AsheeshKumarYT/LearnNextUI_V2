import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { trainerApi } from '@/services/api';
import { Button, Card, TabPanel } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { ProgramHero } from '@/portals/training-partner/projects/workspace/ProgramHero';
import { OverviewTab } from '@/portals/training-partner/projects/workspace/OverviewTab';
import { ChapterTab } from '@/portals/training-partner/projects/workspace/ChapterTab';
import { CHAPTER_ICONS, OVERVIEW_TAB, firstOpenStep } from '@/portals/training-partner/projects/workspace/workspaceMeta';
import { TRAINER_BODIES } from './workspace/trainerSteps';

/** The hero's status words from the trainer's side ("In setup" is the Training Partner's) */
const TRAINER_HERO_STATUS = {
  upcoming: { label: 'Coming up', dot: 'bg-info', text: 'text-info' },
  'in-progress': { label: 'Running', dot: 'bg-chart-1', text: 'text-primary-text' },
  completed: { label: 'Delivered', dot: 'bg-success-main', text: 'text-success' },
};

/**
 * A program from the trainer's side (/projects/:projectId/programs/:programId?tab=…&step=…): the SAME workspace as the
 * Training Partner's — hero, section tabs (Overview + the seven chapters), steps list and step screen — over the same
 * data, with the trainer's own screens per step (TRAINER_BODIES) and the trainer's own states (what they have to do;
 * everything else reads "With the Training Partner"). "Continue" jumps to their next to-do.
 */
export default function TrainerProgram() {
  const { projectId, programId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: ws, loading, error, reload, setData } = useAsync(() => trainerApi.program(projectId, programId), [projectId, programId]);

  if (loading && !ws)
    return (
      <div className="flex flex-col gap-5 lg:flex-1" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-12 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card lg:flex-1" />
      </div>
    );
  if (error)
    return (
      <Card>
        <ErrorState title="Couldn’t load this program" description={error.message} onRetry={reload} />
      </Card>
    );
  if (!ws)
    return (
      <Card>
        <EmptyState
          icon={SearchX}
          title="Program not found"
          description="You may not be on this program, or the link is out of date."
          action={
            <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => navigate('/projects')}>
              My projects
            </Button>
          }
        />
      </Card>
    );

  const chapter = ws.chapters.find((c) => c.key === params.get('tab'));
  const tab = chapter ? chapter.key : 'overview';
  const stepKey = chapter ? (chapter.steps.some((s) => s.key === params.get('step')) ? params.get('step') : firstOpenStep(chapter)) : null;
  const open = (key, step) => {
    if (key === 'overview') setParams({}, { replace: true });
    else {
      const c = ws.chapters.find((x) => x.key === key);
      setParams({ tab: key, step: step ?? firstOpenStep(c) }, { replace: true });
    }
  };
  const tabs = [
    OVERVIEW_TAB,
    ...ws.chapters.map((c) => ({
      value: c.key,
      label: c.label,
      icon: CHAPTER_ICONS[c.key],
      // A dot only where the trainer has something to do
      dot: c.steps.some((s) => s.mine && s.state !== 'done') ? 'Something here is for you' : undefined,
    })),
  ];

  return (
    <div className="flex flex-col lg:flex-1">
      <ProgramHero
        ws={ws}
        tabs={tabs}
        tab={tab}
        onTab={(v) => open(v)}
        onBack={() => navigate('/projects')}
        backLabel="My projects"
        onContinue={ws.next ? () => open(ws.next.chapter.key, ws.next.key) : undefined}
        continueLabel="Your next to-do"
        statuses={TRAINER_HERO_STATUS}
      />
      <TabPanel value={tab} idBase="program" key={tab} className="mt-5 min-w-0 lg:flex lg:flex-1 lg:flex-col lg:[&>*]:flex-1">
        {tab === 'overview' ? <OverviewTab ws={ws} onOpen={open} nothingNext="Nothing for you to do right now — the Training Partner has the rest." /> : <ChapterTab ws={ws} chapterKey={tab} stepKey={stepKey} onOpen={open} onChange={setData} bodies={TRAINER_BODIES} />}
      </TabPanel>
    </div>
  );
}
