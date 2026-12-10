import { MessageSquareHeart } from 'lucide-react';
import { SegmentedControl, Select, Switch } from '@/components/ui';
import { Panel } from './Panel';
import { DoneBar, SettingRow, StepBody, first, useStepSave } from './stepKit';

const SCALES = ['1 to 5', '1 to 7', '1 to 10'].map((v) => ({ value: v, label: v }));

/**
 * Communication › Feedback: the feedback form after each live session — which form, which facilitators are rated,
 * written comments, and an optional client form. (The certificate is its own step, see CertificateStep.)
 */
export function FeedbackStep({ ws, onChange }) {
  const { update, busy } = useStepSave(ws, onChange);
  const f = ws.feedback;
  const trainers = ws.facilitators.trainers.filter((x) => x.state === 'confirmed');
  const set = (patch) => update('feedback', patch);

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <Panel icon={MessageSquareHeart} title="After each live session" bodyClassName="divide-y divide-border">
          <SettingRow label="Feedback form">
            <SegmentedControl
              tabs={[
                { value: 'byld', label: 'BYLD standard' },
                { value: 'client', label: 'Client’s own' },
              ]}
              value={f.form}
              onChange={(v) => set({ form: v })}
              ariaLabel="Feedback form"
              fullWidth
            />
          </SettingRow>
          <SettingRow label="Facilitators rated">
            {trainers.length ? (
              <div className="flex flex-wrap gap-2 sm:justify-end">
                {trainers.map((x) => (
                  <span key={x.id} className="inline-flex h-7 items-center rounded-full border border-primary/40 bg-primary-soft px-2.5 text-xs font-medium text-primary-text">
                    {first(x.person.name)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted sm:text-right">None confirmed yet</p>
            )}
          </SettingRow>
          <SettingRow label="Written comments">
            <div className="flex sm:justify-end">
              <Switch checked={f.comments} onChange={(v) => set({ comments: v })} aria-label="Ask for written comments" />
            </div>
          </SettingRow>
          <SettingRow label="Client feedback">
            <div className="flex sm:justify-end">
              <Switch checked={f.client} onChange={(v) => set({ client: v })} aria-label="Ask the client contact for feedback too" />
            </div>
          </SettingRow>
          {f.client && (
            <SettingRow label="Client rating scale">
              <Select options={SCALES} value={f.scale} onChange={(e) => set({ scale: e.target.value })} aria-label="Client rating scale" />
            </SettingRow>
          )}
        </Panel>
      </StepBody>

      <DoneBar
        done={f.done}
        label="The feedback form is set"
        busy={busy}
        onMark={() => update('feedback', { done: true }, 'Feedback marked done')}
        onReopen={() => update('feedback', { done: false })}
      />
    </div>
  );
}
