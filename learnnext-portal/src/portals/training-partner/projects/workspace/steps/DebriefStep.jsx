import { useRef, useState } from 'react';
import { CalendarCheck, Camera, CircleCheck, ClipboardCheck, MessageSquareText, PencilLine } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button, FormField, Modal, Switch, Textarea } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { STEP_TYPES } from '../workspaceMeta';
import { Panel } from './Panel';
import { Note, NotNeeded, StepBody, first, useStepSave } from './stepKit';

/** The trainer's three questions (the Facilitator portal asks the same ones) */
export const DEBRIEF_QUESTIONS = ['What challenge is the client facing that came up in the room?', 'Did anyone show interest in other BYLD programs or services?', 'Who should Sales follow up with, and why?'];

/** Enter (or edit) the facilitator's debrief — e.g. given on a call */
function DebriefModal({ open, name, answers, busy, onClose, onSave }) {
  const [v, setV] = useState(() => answers ?? ['', '', '']);
  const [tried, setTried] = useState(false);
  const empty = v.every((x) => !x.trim());
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={MessageSquareText}
      title={`${name}’s debrief`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={() => {
              setTried(true);
              if (!empty) onSave(v.map((x) => x.trim()));
            }}
          >
            Save debrief
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {DEBRIEF_QUESTIONS.map((q, i) => (
          <FormField key={q} label={q} error={tried && empty && i === 0 ? 'Answer at least one question' : undefined}>
            <Textarea rows={2} value={v[i]} onChange={(e) => setV((s) => s.map((x, k) => (k === i ? e.target.value : x)))} />
          </FormField>
        ))}
      </div>
    </Modal>
  );
}

/**
 * After delivery › Attendance and debrief: opens once the program is live — attendance per session, the facilitator's
 * debrief (sent to CRM as leads), testimonials, and closing the program after the last session.
 */
export function DebriefStep({ ws, onChange }) {
  const { update, nudge, busy } = useStepSave(ws, onChange);
  const fileRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const d = ws.debrief;
  const fac = ws.facilitators.trainers.find((x) => x.state === 'confirmed')?.person;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sessions = ws.journey.filter((s) => s.type !== 'assessment' && s.type !== 'feedback');
  const lastDay = sessions.at(-1)?.date ?? ws.program.end;
  const over = new Date(lastDay) < today;
  const people = ws.participants.list.length || ws.basics.seats;

  if (!ws.launched) {
    return <NotNeeded icon={ClipboardCheck} title="Opens once the program is live" description="Attendance and the debrief appear here." />;
  }

  const addMedia = (e) => {
    const n = [...(e.target.files ?? [])].filter((f) => /^(image|video)\//.test(f.type)).length;
    e.target.value = '';
    if (n) update('debrief', { media: d.media + n }, `${n} file${n === 1 ? '' : 's'} added to testimonials`);
  };

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        {d.closed && (
          <Note tone="good" icon={CircleCheck}>
            Program closed · reports open for {ws.basics.accessMonths} months
          </Note>
        )}

        <Panel icon={CalendarCheck} title="Sessions" bodyClassName="divide-y divide-border py-0">
          {sessions.map((s, i) => {
            const past = new Date(s.date) < today;
            const attended = Math.max(0, people - ((i * 3 + 1) % 4));
            return (
              <div key={s.id} className="flex items-center gap-3 py-3">
                <span className={cn('size-2 shrink-0 rounded-full', past ? 'bg-success-main' : 'bg-info-main')} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-text">{s.name}</p>
                  <p className="text-xs text-text-muted">
                    {shortDate(s.date)} · {STEP_TYPES[s.type].short}
                  </p>
                </div>
                <span className={cn('text-xs font-medium', past ? 'text-text' : 'text-text-muted')}>{past ? `${attended} of ${people} attended` : 'Upcoming'}</span>
              </div>
            );
          })}
        </Panel>

        {fac && (
          <Panel
            icon={MessageSquareText}
            title={`${first(fac.name)}’s debrief`}
            extra={<span className={cn('text-xs font-semibold', d.answers ? 'text-success' : 'text-info')}>{d.answers ? 'Done' : 'Waiting'}</span>}
            action={
              <>
                {!d.answers && (
                  <Button size="sm" variant="ghost" onClick={() => nudge(first(fac.name))}>
                    Nudge
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={PencilLine}
                  onClick={() => {
                    setEditKey((k) => k + 1);
                    setEditing(true);
                  }}
                >
                  {d.answers ? 'Edit' : 'Add answers'}
                </Button>
              </>
            }
          >
            <ol className="flex flex-col gap-3">
              {DEBRIEF_QUESTIONS.map((q, i) => (
                <li key={q}>
                  <p className="text-xs font-medium text-text-secondary">{q}</p>
                  <p className={cn('mt-0.5 text-[13px]', d.answers?.[i] ? 'text-text' : 'italic text-text-muted')}>{d.answers?.[i] || 'Not answered yet'}</p>
                </li>
              ))}
            </ol>
            <div className="mt-4 border-t border-border pt-3">
              <Switch size="sm" label={`Send to CRM as leads (${ws.basics.bdOwner})`} checked={d.toCrm} onChange={(v) => update('debrief', { toCrm: v })} />
            </div>
          </Panel>
        )}

        <Panel icon={Camera} title="Testimonials">
          <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={addMedia} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-text-secondary">{d.media ? `${d.media} photos or videos` : 'None yet'}</p>
            <Button size="sm" variant="secondary" leftIcon={Camera} onClick={() => fileRef.current?.click()}>
              Add photos or videos
            </Button>
          </div>
        </Panel>
      </StepBody>

      {!d.closed && (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 sm:px-6">
          <span className="text-[13px] text-text-muted">{!over ? 'Closes after the last session' : fac && !d.answers ? 'Debrief still pending' : 'Ready to close'}</span>
          <Button size="sm" leftIcon={CircleCheck} disabled={!over || busy} onClick={() => update('debrief', { closed: true }, ['Program completed', { description: `Reports stay open for ${ws.basics.accessMonths} months.` }])}>
            Mark program completed
          </Button>
        </div>
      )}

      {fac && (
        <DebriefModal
          key={editKey}
          open={editing}
          name={first(fac.name)}
          answers={d.answers}
          busy={busy}
          onClose={() => setEditing(false)}
          onSave={async (answers) => {
            await update('debrief', { answers }, d.toCrm ? `Debrief saved and sent to ${ws.basics.bdOwner} in CRM` : 'Debrief saved');
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}
