import { useState } from 'react';
import { Ban, ChevronRight, ClipboardList, Plus, Trash2 } from 'lucide-react';
import { useRetained } from '@/hooks/useRetained';
import { programWorkspaceApi } from '@/services/api';
import { Button, ConfirmDialog, Dropdown, IconButton } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { STEP_TYPES } from '../workspaceMeta';
import { Panel } from './Panel';
import { StepModal } from './SessionsStep';
import { DoneBar, NotNeeded, Question, StepBody, useStepSave } from './stepKit';

const KINDS = ['assessment', 'feedback'];

/**
 * Learning journey › Assessments and check-ins: first "Will participants take any?" (No = the step steps aside), then
 * the tests and 360s on the path — before or after the program — each opening the same editor as Sessions.
 */
export function AssessmentsStep({ ws, onChange, onOpen }) {
  const { update, busy, toast } = useStepSave(ws, onChange);
  const [draft, setDraft] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const shownRemoving = useRetained(removing);
  const [formKey, setFormKey] = useState(0);
  const shown = useRetained(draft);
  const a = ws.assess;
  const items = ws.journey.filter((s) => KINDS.includes(s.type));
  const pre = ws.modules[0]?.id;
  const post = ws.modules[ws.modules.length - 1]?.id;
  const modName = (id) => ws.modules.find((m) => m.id === id)?.name ?? '';

  const open = (d) => {
    setFormKey((k) => k + 1);
    setDraft(d);
  };

  const addMenu = (
    <Dropdown
      items={[
        { label: 'Assessment before the program', icon: STEP_TYPES.assessment.icon, onSelect: () => open({ type: 'assessment', module: pre }) },
        { label: 'Assessment after the program', icon: STEP_TYPES.assessment.icon, onSelect: () => open({ type: 'assessment', module: post }) },
        { label: '360 feedback after the program', icon: STEP_TYPES.feedback.icon, onSelect: () => open({ type: 'feedback', module: post }) },
      ]}
      trigger={
        <Button size="sm" variant="secondary" leftIcon={Plus}>
          Add
        </Button>
      }
    />
  );

  if (!a.answer) {
    return (
      <StepBody>
        <Question
          title="Will participants take any assessments or check-ins?"
          value={null}
          onChange={(v) => update('assess', { answer: v, done: false }, v === 'none' ? 'Assessments marked not needed' : undefined)}
          options={[
            { value: 'none', label: 'No', note: 'Not for this program' },
            { value: 'yes', label: 'Yes', note: 'Tests, 360s or surveys' },
          ]}
        />
      </StepBody>
    );
  }

  if (a.answer === 'none') {
    return (
      <NotNeeded
        icon={ClipboardList}
        title="No assessments"
        description="Not needed for this program."
        action={
          <Button size="sm" variant="secondary" onClick={() => update('assess', { answer: 'yes' })} disabled={busy}>
            Add some
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <Panel
          icon={ClipboardList}
          title="On the path"
          extra={<span className="text-xs text-text-muted">{items.length}</span>}
          action={
            <>
              <Button size="sm" variant="ghost" leftIcon={Ban} onClick={() => update('assess', { answer: 'none', done: false }, 'Assessments marked not needed')} disabled={busy}>
                Not needed
              </Button>
              {addMenu}
            </>
          }
          bodyClassName="p-0"
        >
          {items.length === 0 ? (
            <p className="px-4 py-4 text-[13px] text-text-muted">No assessments yet</p>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((s) => {
                const T = STEP_TYPES[s.type];
                const as = s.assessment;
                const meta =
                  s.type === 'feedback'
                    ? `Raters get ${s.closesAfter ?? 7} days to respond`
                    : [`${as?.timeLimit ?? s.minutes} min`, as?.passScore ? `pass at ${as.passScore}%` : null, as?.attempts ? `${as.attempts} attempt${as.attempts === 1 ? '' : 's'}` : null].filter(Boolean).join(' · ');
                return (
                  <li key={s.id} className="flex items-center gap-1 pr-3 transition-colors hover:bg-primary/[0.04]">
                    <button
                      type="button"
                      onClick={() => open(s)}
                      className="group flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
                    >
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                        <T.icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-text group-hover:text-primary-text">{s.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-text-muted">
                          {modName(s.module)} · {shortDate(s.date)} · {meta}
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>
                    <IconButton icon={Trash2} label={`Remove ${s.name}`} size="sm" variant="ghost" className="text-text-muted hover:bg-danger-soft hover:text-danger" onClick={() => setRemoving(s)} />
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </StepBody>

      <DoneBar
        done={a.done}
        label="Assessments are set"
        busy={busy}
        onMark={() => update('assess', { done: true }, 'Assessments marked done')}
        onReopen={() => update('assess', { done: false })}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`Remove ${shownRemoving?.name ?? 'this assessment'}?`}
        description="It comes off the participants’ path."
        confirmLabel="Remove"
        loading={removeBusy}
        onConfirm={async () => {
          setRemoveBusy(true);
          try {
            onChange(await programWorkspaceApi.removeJourneyStep(ws.project.id, ws.program.id, removing.id));
            toast.success('Assessment removed', { description: removing.name });
            setRemoving(null);
          } catch (e) {
            toast.error('Couldn’t remove it', { description: e.message });
          } finally {
            setRemoveBusy(false);
          }
        }}
      />

      <StepModal
        key={formKey}
        open={draft !== null}
        draft={shown}
        ws={ws}
        onClose={() => setDraft(null)}
        onOpen={onOpen}
        onSaved={(next) => {
          onChange(next);
          setDraft(null);
        }}
      />
    </div>
  );
}
