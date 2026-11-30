import { ArrowRight, CircleCheck, Hourglass, Lock, Rocket, Send } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui';
import { stateLine } from '../workspaceMeta';
import { Panel } from './Panel';
import { Note, StepBody, useStepSave } from './stepKit';

const DOT = { done: 'bg-success-main', overdue: 'bg-danger-main', due: 'bg-warning-main', locked: 'bg-text-muted/30', todo: 'bg-info-main' };

/**
 * Go live › Readiness check: everything that still stands between you and launch (each with Go), the client's sign-off
 * when it's asked for, a couple of recommendations, then Launch. After launch: what changing things means now.
 */
export function ReadinessStep({ ws, onChange, onOpen }) {
  const { update, busy } = useStepSave(ws, onChange);
  const { blockers, signOffNeeded, left } = ws.launch;
  const contact = ws.contacts.find((c) => c.main);
  const fac = ws.facilitators;

  if (ws.launched) {
    return (
      <StepBody>
        <Note tone="good" icon={Rocket}>
          Live · invitations and reminders run on schedule
        </Note>
      </StepBody>
    );
  }

  const recommended = [
    fac.who === 'byld' && !fac.brief && { label: 'Write a brief for the facilitator', go: () => onOpen('people', 'facilitators') },
    !ws.assess.answer && { label: 'Decide on assessments', go: () => onOpen('journey', 'assessments') },
  ].filter(Boolean);

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <Panel icon={Rocket} title={left ? `${left} thing${left === 1 ? '' : 's'} before you can launch` : 'Everything is ready'} bodyClassName="divide-y divide-border py-0">
          {blockers.length === 0 && !signOffNeeded && <p className="py-3.5 text-[13px] text-text-secondary">All steps are done</p>}
          {blockers.map((s) => (
            <div key={s.key} className="flex items-center gap-3 py-3">
              <span className={cn('size-2 shrink-0 rounded-full', DOT[s.state])} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-text">{s.label}</p>
                <p className={cn('flex items-center gap-1 text-xs', s.state === 'overdue' ? 'text-danger' : s.state === 'due' ? 'text-warning' : 'text-text-muted')}>
                  {s.state === 'locked' && <Lock className="size-3" aria-hidden="true" />}
                  {s.waiting && <Hourglass className="size-3" aria-hidden="true" />}
                  {s.state === 'todo' && !s.waiting ? 'Not started' : stateLine(s)}
                </p>
              </div>
              <Button size="xs" variant="secondary" rightIcon={ArrowRight} onClick={() => onOpen(s.chapter, s.key)}>
                Go
              </Button>
            </div>
          ))}
          {ws.basics.signOff && (
            <div className="flex flex-wrap items-center gap-3 py-3">
              <span className={cn('size-2 shrink-0 rounded-full', ws.signOff === 'done' ? 'bg-success-main' : ws.signOff === 'requested' ? 'bg-info-main' : 'bg-warning-main')} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-text">Client sign-off on the learning journey</p>
                <p className="text-xs text-text-muted">
                  {ws.signOff === 'done'
                    ? `Signed off by ${contact?.name ?? 'the client'}`
                    : ws.signOff === 'requested'
                      ? `Waiting on ${contact?.name ?? 'the client'}`
                      : 'Not sent yet'}
                </p>
              </div>
              {ws.signOff === 'requested' && (
                <Button size="xs" variant="secondary" disabled={busy} onClick={() => update('signOff', 'done', 'Client signed off the learning journey')}>
                  Mark signed off
                </Button>
              )}
              {ws.signOff === 'none' && (
                <Button size="xs" leftIcon={Send} disabled={busy} onClick={() => update('signOff', 'requested', 'Sent for sign-off')}>
                  Send for sign-off
                </Button>
              )}
            </div>
          )}
        </Panel>

        {recommended.length > 0 && (
          <Panel icon={CircleCheck} title="Recommended" bodyClassName="divide-y divide-border py-0">
            {recommended.map((r) => (
              <div key={r.label} className="flex items-center gap-3 py-3">
                <p className="min-w-0 flex-1 text-[13px] text-text">{r.label}</p>
                <Button size="xs" variant="ghost" rightIcon={ArrowRight} onClick={r.go}>
                  Go
                </Button>
              </div>
            ))}
          </Panel>
        )}
      </StepBody>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 sm:px-6">
        <span className="text-[13px] text-text-muted">{left ? 'Finish the items above to launch' : 'Ready to go live'}</span>
        <Button size="sm" leftIcon={Rocket} disabled={left > 0 || busy} onClick={() => update('launched', true, [`${ws.program.program} is live`, { description: 'Invitations go out on schedule. Nicely done.' }])}>
          Launch program
        </Button>
      </div>
    </div>
  );
}
