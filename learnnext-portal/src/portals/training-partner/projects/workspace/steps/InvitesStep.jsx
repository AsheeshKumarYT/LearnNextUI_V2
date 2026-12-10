import { useRef, useState } from 'react';
import { BellRing, CalendarClock, Mail, PauseCircle, Pencil, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';
import { ALERT_EVENTS, ALERT_ROLES, COMMS } from '@/services/api';
import { Button, FormField, Input, Switch, Textarea } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { Panel } from './Panel';
import { ChipToggles, DoneBar, Note, StepBody, useStepSave } from './stepKit';

const DAY = 86400000;
const shift = (d, n) => new Date(new Date(d).getTime() + n * DAY);

/** A merge field in the email preview */
const Field = ({ children }) => <span className="rounded bg-primary-soft px-1 font-medium text-primary-text">{children}</span>;

// Merge fields, written {Like this} in the body; each email fills them in for its participant
const MERGE_FIELDS = ['Participant name', 'Program', 'Start date', 'Username', 'Activation link'];
const DEFAULT_BODY = `Hi {Participant name},

You’re enrolled in {Program}, starting {Start date}. Your pre-work opens that day in LearnNext.

Username: {Username}
Set your password: {Activation link}

See you there,
The BYLD team`;

/** The body as the email will read: paragraphs, line breaks, merge fields as chips (the program shows its own name) */
function EmailBody({ body, program }) {
  return body
    .trim()
    .split(/\n\s*\n/)
    .map((para, i) => (
      <p key={i} className={i ? 'mt-2' : undefined}>
        {para.split('\n').map((line, j) => (
          <span key={j}>
            {j > 0 && <br />}
            {line.split(/(\{[^{}]+\})/).map((part, k) => {
              const name = part.startsWith('{') && part.endsWith('}') ? part.slice(1, -1) : null;
              if (name === 'Program') return <span key={k} className="font-semibold text-text">{program}</span>;
              if (name && MERGE_FIELDS.includes(name)) return <Field key={k}>{name}</Field>;
              return part;
            })}
          </span>
        ))}
      </p>
    ));
}

/**
 * Communication › Invites and reminders: the automatic messages participants get (dates follow the sessions), the
 * welcome email, who's alerted about what, and a "pause all emails" switch.
 */
export function InvitesStep({ ws, onChange }) {
  const { update, busy } = useStepSave(ws, onChange);
  const c = ws.invites;
  const [subject, setSubject] = useState(c.subject);
  // Welcome email body: shown as it'll read; Edit swaps in a text box (draft) with merge-field chips to insert
  const body = c.body ?? DEFAULT_BODY;
  const [draft, setDraft] = useState(null);
  const [saveTried, setSaveTried] = useState(false);
  const draftError = saveTried && draft !== null && !draft.trim() ? 'Write the message' : undefined;
  const bodyRef = useRef(null);
  const insertField = (name) => {
    const el = bodyRef.current;
    const token = `{${name}}`;
    const at = el ? el.selectionStart : draft.length;
    const end = el ? el.selectionEnd : draft.length;
    setDraft(draft.slice(0, at) + token + draft.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + token.length, at + token.length);
    });
  };
  const saveBody = async () => {
    setSaveTried(true);
    if (!draft.trim()) return;
    const next = draft.trim();
    if (next !== body.trim()) await update('invites', { body: next }, 'Welcome email saved');
    setDraft(null);
    setSaveTried(false);
  };
  const live = ws.journey.filter((s) => s.type !== 'assessment' && s.type !== 'feedback');
  const firstDay = live[0]?.date ?? ws.program.start;
  const lastDay = live.at(-1)?.date ?? ws.program.end;
  const inPerson = ws.journey.find((s) => s.type === 'inperson');
  const virtual = ws.journey.find((s) => s.type === 'virtual');
  const toSpoc = ws.participants.inviteTo === 'spoc';

  const rows = COMMS.map(([key, label]) => {
    if (key === 'welcome') return { key, label, when: shortDate(shift(firstDay, -1)), who: toSpoc ? 'Client contact' : 'Participants' };
    if (key === 'prework') return { key, label, when: shortDate(shift(firstDay, 2)), who: 'Participants who haven’t started' };
    if (key === 'venue') return inPerson && { key, label: `${label} for ${inPerson.name}`, when: shortDate(shift(inPerson.date, -1)), who: 'Participants and facilitator' };
    if (key === 'link') return virtual && { key, label: `${label} for ${virtual.name}`, when: shortDate(shift(virtual.date, -1)), who: 'Participants and facilitator' };
    if (key === 'feedback') return { key, label, when: 'Auto', who: 'After each live session' };
    return { key, label, when: shortDate(shift(lastDay, 7)), who: 'Participants who complete' };
  }).filter(Boolean);

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <section className="rounded-xl border border-border-strong bg-surface/70 px-4 py-3 dark:bg-surface-sunken/40">
          <Switch
            label="Pause all emails"
            checked={c.paused}
            onChange={(x) => update('invites', { paused: x }, x ? 'All emails paused' : 'Emails resumed')}
          />
          {c.paused && (
            <div className="mt-3">
              <Note tone="warn" icon={PauseCircle}>
                Scheduled messages wait until you resume
              </Note>
            </div>
          )}
        </section>

        <Panel icon={CalendarClock} title="Messages" bodyClassName="p-0">
          <ul className={cn('divide-y divide-border', c.paused && 'opacity-60')}>
            {rows.map((r) => (
              <li key={r.key} className="flex items-center gap-3 px-4 py-3">
                <span className="w-14 shrink-0 text-xs font-semibold tabular-nums text-text-secondary">{r.when}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-text">{r.label}</p>
                  <p className="truncate text-xs text-text-muted">{r.who}</p>
                </div>
                <Switch size="sm" checked={c.comms[r.key]} onChange={(x) => update('invites', { comms: { ...c.comms, [r.key]: x } })} aria-label={r.label} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          icon={Mail}
          title="Welcome email"
          action={
            !draft && (
              <Button variant="ghost" size="sm" leftIcon={Pencil} onClick={() => setDraft(body)}>
                Edit
              </Button>
            )
          }
        >
          <FormField label="Subject">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} onBlur={() => subject.trim() && subject.trim() !== c.subject && update('invites', { subject: subject.trim() }, 'Subject saved')} />
          </FormField>
          {draft === null ? (
            <div className="mt-3 rounded-lg border border-border bg-surface px-4 py-3.5 text-[13px] leading-6 text-text-secondary dark:bg-surface-secondary">
              <EmailBody body={body} program={ws.program.program} />
            </div>
          ) : (
            <div className="mt-3">
              <FormField label="Message" error={draftError}>
                <Textarea ref={bodyRef} value={draft} onChange={(e) => setDraft(e.target.value)} rows={10} className="text-[13px] leading-6" />
              </FormField>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-text-muted">Insert</span>
                {MERGE_FIELDS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => insertField(f)}
                    className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-1.5 py-0.5 text-xs font-medium text-primary-text transition-colors hover:bg-primary-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Plus className="size-3" aria-hidden="true" />
                    {f}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={saveBody} loading={busy}>
                  Save message
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                {draft !== DEFAULT_BODY && (
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setDraft(DEFAULT_BODY)}>
                    Reset to default
                  </Button>
                )}
              </div>
            </div>
          )}
        </Panel>

        <Panel icon={BellRing} title="Alerts" bodyClassName="divide-y divide-border py-0">
          {ALERT_EVENTS.map(([event]) => (
            <div key={event} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] font-medium text-text">{event}</p>
              <ChipToggles options={ALERT_ROLES} value={c.alerts[event] ?? []} onChange={(v) => update('invites', { alerts: { ...c.alerts, [event]: v } })} label={`Who is alerted: ${event}`} />
            </div>
          ))}
        </Panel>
      </StepBody>

      <DoneBar
        done={c.done}
        label="Messages and alerts look right"
        busy={busy}
        onMark={() => update('invites', { done: true }, 'Invites and reminders marked done')}
        onReopen={() => update('invites', { done: false })}
      />
    </div>
  );
}
