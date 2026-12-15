import { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, FileText, Film, Image as ImageIcon, Lock, MapPin, Phone, Mail, Plane, PlaneLanding, Hotel, Send, Upload, Video, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast } from '@/hooks/useToast';
import { trainerApi } from '@/services/api';
import { Avatar, Button, ConfirmDialog, FormField, IconButton, Select, Textarea } from '@/components/ui';
import { DEBRIEF_QUESTIONS } from '@/portals/training-partner/projects/workspace/steps/DebriefStep';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { longDate, shortDate } from '@/portals/training-partner/projects/components/projectMeta';
import { STEP_TYPES, LIVE_TYPES, lengthLabel, timeLabel } from '@/portals/training-partner/projects/workspace/workspaceMeta';

/*
 * The Facilitator's screens for each workspace step — the same steps as the Training Partner's program workspace, from
 * the trainer's side: what they need to know (read-only) and the few things they do (answer the request, share
 * travel preferences, send the debrief). Everything reads and writes the same workspace (trainerApi).
 */

/* ------------------------------------------------------------------ shared bits */

const Body = ({ children, className }) => <div className={cn('flex flex-col gap-5 px-5 py-5 sm:px-6', className)}>{children}</div>;
const Label = ({ children }) => <p className="text-xs font-medium text-text-muted">{children}</p>;
const Quiet = ({ children }) => <p className="text-[13px] leading-relaxed text-text-secondary">{children}</p>;

/** Label / value pairs in a soft grid */
function Facts({ items, cols = 'sm:grid-cols-3' }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-x-6 gap-y-4', cols)}>
      {items.filter(Boolean).map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs text-text-muted">{k}</dt>
          <dd className="mt-0.5 text-[13.5px] font-medium leading-snug text-text">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A quiet note: waiting on someone, or done */
function Note({ tone = 'wait', icon: Icon = tone === 'done' ? Check : Clock, children }) {
  return (
    <p className={cn('flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed text-text-secondary', tone === 'done' ? 'bg-success-main/[0.07]' : 'bg-text-muted/[0.07]')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', tone === 'done' ? 'text-success' : 'text-text-muted')} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Saves through trainerApi, then hands the new workspace to the page and toasts */
function useSave(onChange) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (fn, msg, desc) => {
    setBusy(true);
    try {
      const next = await fn();
      if (next) onChange(next);
      toast.success(msg, desc ? { description: desc } : undefined);
    } catch (e) {
      toast.error('Couldn’t save', { description: e.message });
    } finally {
      setBusy(false);
    }
  };
  return [run, busy];
}

/* ------------------------------------------------------------------ Foundation */

/** Program basics: the brief the trainer works from */
function BasicsStep({ ws }) {
  const pg = ws.program;
  return (
    <Body>
      <Facts
        items={[
          ['Program', pg.program],
          ['Type', pg.type],
          ['Cohort', pg.cohort],
          ['Starts', longDate(pg.start)],
          ['Ends', longDate(pg.end)],
          ['Seats', ws.basics.seats],
          ['Client', ws.project.client.name],
          ['Delivered by', pg.subEntity],
          ['Client SPOC', ws.basics.spoc],
        ]}
      />
      {ws.facilitators.brief && (
        <div>
          <Label>Brief from the Training Partner</Label>
          <p className="mt-1.5 rounded-xl bg-primary/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-text">{ws.facilitators.brief}</p>
        </div>
      )}
    </Body>
  );
}

/** The client's people, so the trainer knows who to speak to on the day */
function ContactsStep({ ws }) {
  if (!ws.contacts.length) return <Body><Note>The Training Partner hasn’t added the client’s contacts yet.</Note></Body>;
  return (
    <Body>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {ws.contacts.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
            <Avatar name={c.name} size="sm" />
            <div className="min-w-[10rem] flex-1">
              <p className="text-[13.5px] font-semibold text-text">
                {c.name}
                {c.main && <span className="ml-2 text-xs font-normal text-text-muted">Main contact</span>}
              </p>
              <p className="text-xs text-text-muted">{[c.designation, c.department].filter(Boolean).join(' · ') || 'Client contact'}</p>
            </div>
            <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-primary-text">
              <Mail className="size-3.5" aria-hidden="true" />
              {c.email}
            </a>
            {c.mobile && (
              <a href={`tel:${c.mobile}`} className="inline-flex items-center gap-1.5 text-[13px] tabular-nums text-text-secondary hover:text-primary-text">
                <Phone className="size-3.5" aria-hidden="true" />
                {c.mobile}
              </a>
            )}
          </li>
        ))}
      </ul>
    </Body>
  );
}

const APPROVAL_STATE = {
  approved: { label: 'Approved', dot: 'bg-success-main' },
  'sent-back': { label: 'Sent back', dot: 'bg-warning-main' },
  waiting: { label: 'Waiting', dot: 'bg-text-muted/60' },
};

/**
 * Agreement and approval: whether the program is approved, the purchase order's number and validity, and who approved
 * it when (picked from previews: facts + approval trail). No fees or amounts — the money side stays with the Training Partner.
 */
function AgreementStep({ ws }) {
  const ag = ws.agreement;
  const approved = ag.approvals.every((a) => a.status === 'approved');
  return (
    <Body>
      {approved ? <Note tone="done">The program is approved — it’s going ahead.</Note> : <Note>Waiting for the client’s purchase order and approval. You’ll see it here once it’s through.</Note>}
      <Facts
        items={[
          ['Purchase order', ag.file ? ag.po : null],
          ['Valid from', ag.file ? longDate(ag.validFrom) : null],
          ['Valid till', ag.file ? longDate(ag.validTo) : null],
        ]}
      />
      <div>
        <Label>Approvals</Label>
        <ul className="mt-1.5 divide-y divide-border border-t border-border">
          {ag.approvals.map((a) => {
            const s = APPROVAL_STATE[a.status] ?? APPROVAL_STATE.waiting;
            return (
              <li key={a.name} className="flex items-center gap-3 py-2.5">
                <Avatar name={a.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-text">{a.name}</p>
                  <p className="text-xs text-text-muted">{a.role}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary">
                  <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden="true" />
                  {s.label}
                </span>
                <span className="w-16 text-right text-xs tabular-nums text-text-muted">{a.status !== 'waiting' && a.at ? shortDate(a.at) : '—'}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Body>
  );
}

/* ------------------------------------------------------------------ Learning journey */

/** The sessions, in order, with when and where */
function SessionsStep({ ws }) {
  return (
    <Body>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {ws.journey.map((s) => {
          const t = STEP_TYPES[s.type];
          const Icon = t.icon;
          const live = LIVE_TYPES.includes(s.type);
          return (
            <li key={s.id} className="flex items-center gap-3.5 px-4 py-3">
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', live ? 'bg-primary/10 text-primary-text' : 'bg-text-muted/[0.08] text-text-secondary')} aria-hidden="true">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-text">{s.name}</p>
                <p className="text-xs text-text-muted">{[longDate(s.date), live && (timeLabel(s.time) ?? 'time to be set'), lengthLabel(s.minutes), t.short].filter(Boolean).join(' · ')}</p>
              </div>
              {s.type === 'inperson' && <span className="text-xs text-text-secondary max-sm:hidden">{ws.venue.details?.name ?? 'Venue to be added'}</span>}
              {s.type === 'virtual' && (s.link ? (
                <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-text hover:underline">
                  <Video className="size-3.5" aria-hidden="true" />
                  {s.platform}
                </a>
              ) : (
                <span className="text-xs text-text-muted">Link to come</span>
              ))}
            </li>
          );
        })}
      </ul>
    </Body>
  );
}

/** Content and kits: per session, the trainer kit (for you) and what participants get */
function ContentStep({ ws }) {
  const [file, setFile] = useState(null);
  const all = Object.values(ws.library?.stages ?? {}).flat();
  const byId = new Map(all.map((e) => [e.id, e]));
  const rows = ws.journey.filter((s) => s.items.length || s.ekit.length);
  if (!ws.library || !rows.length) return <Body><Note>No content has been set up for this program yet.</Note></Body>;
  const Files = ({ ids }) => (
    <ul className="flex flex-col">
      {ids
        .map((id) => byId.get(id))
        .filter(Boolean)
        .flatMap((e) => e.files ?? [])
        .map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => setFile(f)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] text-text hover:bg-primary/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              <FileText className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1">{f.name}</span>
              <span className="text-xs text-text-muted">Open</span>
            </button>
          </li>
        ))}
    </ul>
  );
  return (
    <Body>
      {rows.map((s) => (
        <section key={s.id} className="rounded-xl border border-border">
          <p className="border-b border-border px-4 py-2.5 text-[13px] font-semibold text-text">
            {s.name}
            <span className="ml-2 font-normal text-text-muted">{shortDate(s.date)}</span>
          </p>
          <div className="grid gap-x-6 gap-y-3 px-2 py-2.5 md:grid-cols-2">
            <div>
              <p className="px-2 pb-1 text-xs font-medium text-text-muted">Your trainer kit</p>
              {s.ekit.length ? <Files ids={s.ekit} /> : <p className="px-2 py-1.5 text-[13px] text-text-muted">Nothing extra for this session</p>}
            </div>
            <div>
              <p className="px-2 pb-1 text-xs font-medium text-text-muted">What participants get</p>
              {s.items.length ? <Files ids={s.items} /> : <p className="px-2 py-1.5 text-[13px] text-text-muted">Nothing for this session</p>}
            </div>
          </div>
        </section>
      ))}
      <FilePreviewModal file={file} onClose={() => setFile(null)} missingText="This file can’t be previewed here yet. Ask the Training Partner for a copy." />
    </Body>
  );
}

/** Assessments: what participants take and its rules */
function AssessmentsStep({ ws }) {
  const list = ws.journey.filter((s) => s.type === 'assessment' || s.type === 'feedback');
  if (!list.length || ws.assess.answer === 'no') return <Body><Note>No assessments in this program.</Note></Body>;
  return (
    <Body>
      {list.map((s) => (
        <div key={s.id} className="rounded-xl border border-border px-4 py-3">
          <p className="text-[13.5px] font-semibold text-text">{s.name}</p>
          <p className="mt-0.5 text-xs text-text-muted">
            {s.assessment
              ? `${longDate(s.date)} · ${s.assessment.timeLimit} min · pass mark ${s.assessment.passScore}% · ${s.assessment.attempts} attempts`
              : `${longDate(s.date)} · open ${s.closesAfter ?? 7} days`}
          </p>
        </div>
      ))}
    </Body>
  );
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const atMidnight = (v) => {
  const d = new Date(v);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/**
 * Program calendar (the old portal's month calendar, "My Trainings / Other Trainings"): this program's sessions in
 * blue, your other programs' days in grey, and the month's entries listed under the grid — each other program once,
 * with its dates.
 */
function CalendarStep({ ws }) {
  const [month, setMonth] = useState(() => {
    const d = new Date(ws.program.start);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const mine = ws.journey
    .filter((s) => s.date)
    .map((s) => ({ id: s.id, day: atMidnight(s.date), name: s.name, meta: [STEP_TYPES[s.type]?.short, LIVE_TYPES.includes(s.type) && timeLabel(s.time)].filter(Boolean).join(' · ') }));
  const ownDays = new Set(mine.map((e) => dayKey(e.day)));
  const otherDays = new Set();
  ws.otherTrainings.forEach((g) => {
    for (let d = atMidnight(g.start); d <= atMidnight(g.end); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) otherDays.add(dayKey(d));
  });
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const lead = (month.getDay() + 6) % 7;
  const days = Array.from({ length: Math.ceil((lead + monthEnd.getDate()) / 7) * 7 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - lead + i));
  const today = dayKey(new Date());
  const listed = [
    ...mine.filter((e) => e.day >= month && e.day <= monthEnd).map((e) => ({ ...e, own: true, from: e.day, to: e.day })),
    ...ws.otherTrainings
      .filter((g) => atMidnight(g.start) <= monthEnd && atMidnight(g.end) >= month)
      .map((g) => ({ id: g.id, name: g.name, meta: g.client, own: false, from: atMidnight(g.start), to: atMidnight(g.end) })),
  ].sort((a, b) => a.from - b.from || Number(b.own) - Number(a.own));
  const shift = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <Body>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="flex-1 text-[15px] font-semibold text-text" aria-live="polite">
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </h3>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          This program
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
          <span className="size-2 rounded-full bg-text-muted/50" aria-hidden="true" />
          Your other programs
        </span>
        <div className="flex items-center gap-1">
          <IconButton icon={ChevronLeft} label="Previous month" size="sm" onClick={() => shift(-1)} />
          <IconButton icon={ChevronRight} label="Next month" size="sm" onClick={() => shift(1)} />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-border">
        <div className="grid grid-cols-7 border-b border-border bg-surface-sunken/60">
          {WEEKDAYS.map((w) => (
            <span key={w} className="py-2 text-center text-xs font-medium text-text-muted">
              {w}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d, i) => {
            const k = dayKey(d);
            const own = ownDays.has(k);
            const out = d.getMonth() !== month.getMonth();
            return (
              <div key={k} className={cn('flex h-14 flex-col items-center justify-center gap-1 border-border', i % 7 && 'border-l', i >= 7 && 'border-t', own && 'bg-primary/[0.06]')}>
                <span
                  className={cn(
                    'inline-flex size-6 items-center justify-center rounded-full text-[13px] tabular-nums',
                    out ? 'text-text-muted/60' : own ? 'font-semibold text-primary-text' : 'text-text',
                    k === today && 'ring-1 ring-primary/50',
                  )}
                >
                  {d.getDate()}
                </span>
                <span className="flex h-1.5 gap-[3px]" aria-hidden="true">
                  {own && <span className="size-1.5 rounded-full bg-primary" />}
                  {otherDays.has(k) && <span className="size-1.5 rounded-full bg-text-muted/50" />}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {listed.length ? (
        <ul className="divide-y divide-border border-y border-border">
          {listed.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2.5">
              <span className={cn('size-2 shrink-0 rounded-full', e.own ? 'bg-primary' : 'bg-text-muted/50')} aria-hidden="true" />
              <span className="w-28 shrink-0 text-xs tabular-nums text-text-muted">{e.from.getTime() === e.to.getTime() ? shortDate(e.from) : `${shortDate(e.from)} – ${shortDate(e.to)}`}</span>
              <span className="min-w-0 flex-1 text-[13px] text-text">
                <span className="font-medium">{e.name}</span>
                {e.meta && <span className="text-text-muted"> · {e.meta}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-text-muted">No trainings this month.</p>
      )}
    </Body>
  );
}

/**
 * Check-in sessions (the old portal's "Check-In Session List"): one row per live session — how participants check in,
 * when, for how long, who runs it, and the join link for virtual ones.
 */
function CheckinStep({ ws }) {
  const live = ws.journey.filter((s) => LIVE_TYPES.includes(s.type));
  if (!live.length) return <Body><Note>No live sessions in this program, so there’s nothing to check in to.</Note></Body>;
  const trainers = ws.facilitators.trainers.filter((x) => x.state === 'confirmed' && x.person).map((x) => x.person.name).join(', ') || '—';
  return (
    <Body>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[46rem]">
          <thead className="border-b border-border bg-surface-sunken/60">
            <tr>
              <th className={TH}>Session</th>
              <th className={TH}>Check-in via</th>
              <th className={TH}>Date and time</th>
              <th className={TH}>Duration</th>
              <th className={TH}>Trainer</th>
              <th className={TH}>Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {live.map((s) => (
              <tr key={s.id}>
                <td className={cn(TD, 'font-medium text-text')}>{s.name}</td>
                <td className={TD}>{s.type === 'virtual' ? s.platform || 'Virtual' : 'In person'}</td>
                <td className={cn(TD, 'whitespace-nowrap tabular-nums')}>
                  {shortDate(s.date)}
                  {s.time ? ` · ${timeLabel(s.time)}` : ''}
                </td>
                <td className={cn(TD, 'whitespace-nowrap')}>{lengthLabel(s.minutes)}</td>
                <td className={TD}>{trainers}</td>
                <td className={TD}>
                  {s.type !== 'virtual' ? (
                    '—'
                  ) : s.link ? (
                    <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary-text hover:underline">
                      <Video className="size-3.5" aria-hidden="true" />
                      Join
                    </a>
                  ) : (
                    <span className="text-text-muted">To come</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Body>
  );
}

/* ------------------------------------------------------------------ People */

/** Facilitators: answer the request (accept / decline), or who you're delivering with */
function FacilitatorsStep({ ws, onChange }) {
  const [run, busy] = useSave(onChange);
  const [ask, setAsk] = useState(null); // 'accept' | 'decline' while its confirmation is open
  const confirmed = ws.facilitators.trainers.filter((x) => x.state === 'confirmed' && x.person);
  return (
    <Body>
      {ws.me.state === 'asked' ? (
        <div className="rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-4">
          <p className="text-[14px] font-semibold text-text">You’ve been asked to facilitate this program</p>
          {/* The old portal's invitation "Program Details": client, brand, program, project, start and end dates */}
          <div className="mt-4">
            <Facts
              items={[
                ['Client', ws.project.client.name],
                ['Brand name', ws.program.subEntity ?? ws.program.entity],
                ['Program name', ws.program.program],
                ['Project name', ws.project.name],
                ['Start date', longDate(ws.program.start)],
                ['End date', longDate(ws.program.end)],
              ]}
            />
          </div>
          <p className="mt-4 border-t border-primary/15 pt-3 text-[13px] text-text-secondary">
            <span className="font-medium text-text">Note:</span> Payment terms are set up only once you accept the invitation.
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Button leftIcon={Check} disabled={busy} onClick={() => setAsk('accept')}>
              Accept
            </Button>
            <Button variant="secondary" leftIcon={X} disabled={busy} onClick={() => setAsk('decline')}>
              Decline
            </Button>
          </div>
          {/* Asks before answering — the answer goes straight to the Training Partner */}
          <ConfirmDialog
            open={!!ask}
            onClose={() => setAsk(null)}
            loading={busy}
            tone={ask === 'decline' ? 'danger' : 'primary'}
            icon={ask === 'decline' ? X : Check}
            title={ask === 'decline' ? 'Decline this program?' : 'Accept this program?'}
            description={
              ask === 'decline'
                ? `You won’t facilitate ${ws.program.program} for ${ws.project.client.name} (${longDate(ws.program.start)} – ${longDate(ws.program.end)}). The Training Partner will ask someone else.`
                : `You’ll facilitate ${ws.program.program} for ${ws.project.client.name} from ${longDate(ws.program.start)} to ${longDate(ws.program.end)}. The Training Partner sees you as confirmed and sets up your payment terms.`
            }
            confirmLabel={ask === 'decline' ? 'Yes, decline' : 'Yes, accept'}
            onConfirm={async () => {
              const accept = ask === 'accept';
              await run(() => trainerApi.answer(ws.project.id, ws.program.id, accept), accept ? 'You’ve accepted' : 'You’ve declined', accept ? 'The Training Partner sees you as confirmed.' : 'The Training Partner will ask someone else.');
              setAsk(null);
            }}
          />
        </div>
      ) : (
        <Note tone="done">{ws.me.role === 'Co-trainer' ? 'You’re confirmed as the co-trainer.' : 'You’re confirmed as the trainer.'}</Note>
      )}
      {confirmed.length > 0 && (
        <div>
          <Label>Delivering this program</Label>
          <ul className="mt-2 flex flex-col gap-2">
            {confirmed.map((x, i) => (
              <li key={x.id} className="flex items-center gap-3">
                <Avatar name={x.person.name} src={x.person.photo} size="sm" />
                <span className="text-[13.5px] font-medium text-text">{x.person.name}</span>
                <span className="text-xs text-text-muted">{i === 0 ? 'Trainer' : 'Co-trainer'}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Body>
  );
}

const TH = 'px-4 py-2.5 text-left text-xs font-medium text-text-muted';
const TD = 'px-4 py-2.5 text-[13px] text-text-secondary';

/** Participants: who's in the room (read-only) — the old portal's columns: name, email, phone, department, designation */
function ParticipantsStep({ ws }) {
  const list = ws.participants.list;
  if (!list.length) return <Body><Note>Participants haven’t been added yet.</Note></Body>;
  return (
    <Body>
      <p className="text-[13px] text-text-secondary">
        {list.length} participant{list.length === 1 ? '' : 's'}
        {!ws.participants.complete && ' so far — the list isn’t final yet'}
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[42rem]">
          <thead className="border-b border-border bg-surface-sunken/60">
            <tr>
              <th className={TH}>Name</th>
              <th className={TH}>Email</th>
              <th className={TH}>Phone</th>
              <th className={TH}>Department</th>
              <th className={TH}>Designation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((p) => (
              <tr key={p.id}>
                <td className={cn(TD, 'font-medium text-text')}>{p.name}</td>
                <td className={TD}>{p.email || '—'}</td>
                <td className={cn(TD, 'whitespace-nowrap tabular-nums')}>{p.mobile || '—'}</td>
                <td className={TD}>{p.department || '—'}</td>
                <td className={TD}>{p.designation || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Body>
  );
}

/* ------------------------------------------------------------------ Logistics */

/** Venue and room: where to be, and when the room is ready */
function VenueStep({ ws }) {
  const d = ws.venue.details;
  if (!ws.journey.some((s) => s.type === 'inperson')) return <Body><Note>Every session is virtual or self-paced — no venue.</Note></Body>;
  if (!d) return <Body><Note>The venue isn’t confirmed yet. You’ll see it here once it’s added.</Note></Body>;
  const address = [d.address, d.city, d.pin].filter(Boolean).join(', ');
  return (
    <Body>
      <div>
        <p className="text-[15px] font-semibold text-text">{d.name}</p>
        <p className="mt-1 text-[13px] text-text-secondary">{[d.room, address].filter(Boolean).join(' · ')}</p>
      </div>
      <Facts items={[['Room ready by', d.readyBy && timeLabel(d.readyBy)], ['Ask for', d.contact], ['Venue phone', d.phone]]} />
      <div>
        <Button as="a" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([d.name, address].join(', '))}`} target="_blank" rel="noreferrer" variant="secondary" size="sm" leftIcon={MapPin}>
          Directions
        </Button>
      </div>
    </Body>
  );
}

const PREF_FIELDS = [
  ['going', 'Flight there', ['Morning', 'Afternoon', 'Evening']],
  ['back', 'Flight back', ['Evening', 'Afternoon', 'Morning']],
  ['airline', 'Airline', ['IndiGo or Vistara', 'Any airline', 'Air India', 'IndiGo']],
  ['seat', 'Seat', ['Aisle', 'Window', 'No preference']],
  ['meal', 'Meal', ['Vegetarian', 'Non-vegetarian', 'Jain', 'No preference']],
  ['arrival', 'On arrival', ['Cab from the airport', 'I’ll make my own way']],
  ['departure', 'To the airport', ['Cab to the airport', 'I’ll make my own way']],
  ['hotel', 'Hotel', ['Close to the venue', 'Close to the airport', 'No preference']],
];

/** Trainer travel and stay: share preferences (when asked), then see the bookings Logistics made */
function TravelStep({ ws, onChange }) {
  const [run, busy] = useSave(onChange);
  const mine = ws.travel.find((t) => t.person.id === ws.meId);
  const trip = mine?.trip;
  const [form, setForm] = useState(() => Object.fromEntries(PREF_FIELDS.map(([k, , opts]) => [k, (trip?.prefs && typeof trip.prefs === 'object' && trip.prefs[k]) || opts[0]])));
  if (ws.travelSkip) return <Body><Note tone="done">{ws.travelSkip.replace('The facilitator is', 'You’re')}</Note></Body>;
  if (!trip) return <Body><Note>You’re not travelling for this program.</Note></Body>;
  if (trip.stage === 0) return <Body><Note>The Training Partner hasn’t sent your travel brief yet.</Note></Body>;
  const hotelNeeded = trip.hotel;
  const charges = ws.charges.filter((c) => c.trainerId === mine.person.id);
  const booked = [
    ['Going', Plane, trip.arrive, trip.travelBooked?.ref],
    ['Return', PlaneLanding, trip.ret, trip.returnBooked?.ref],
    ...(hotelNeeded ? [['Hotel', Hotel, trip.arrive, trip.stayBooked?.ref]] : []),
  ];
  return (
    <Body>
      <Facts items={[['Arrive by', longDate(trip.arrive)], ['Return on', longDate(trip.ret)], ['Hotel', hotelNeeded ? `${trip.budget} · check-in ${trip.checkIn}` : 'Not needed'], ['Who books', trip.booker]]} cols="sm:grid-cols-2 lg:grid-cols-4" />
      {trip.stage === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => trainerApi.sharePrefs(ws.project.id, ws.program.id, form), 'Preferences shared', 'Logistics will book your travel and stay.');
          }}
          className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-primary/[0.03] p-4"
        >
          <p className="text-[14px] font-semibold text-text">Your travel preferences</p>
          {/* Two per row until there's real room — four squeezed the answers ("IndiGo or Vistar…") */}
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {PREF_FIELDS.filter(([k]) => hotelNeeded || k !== 'hotel').map(([k, label, opts]) => (
              <FormField key={k} label={label}>
                <Select options={opts.map((o) => ({ value: o, label: o }))} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
              </FormField>
            ))}
          </div>
          <div>
            <Button type="submit" leftIcon={Send} loading={busy}>
              Share with Logistics
            </Button>
          </div>
        </form>
      ) : (
        <div>
          <Label>Your bookings</Label>
          <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
            {booked.map(([k, Icon, date, ref]) => (
              <li key={k} className="flex items-center gap-3 px-4 py-2.5">
                <Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <span className="w-16 text-[13px] font-medium text-text">{k}</span>
                <span className="text-xs text-text-muted">{shortDate(date)}</span>
                <span className={cn('ml-auto text-[13px]', ref ? 'text-text' : 'text-text-muted')}>{ref ?? (trip.stage >= 3 ? 'Booked' : 'Being booked')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {charges.length > 0 && (
        <div>
          <Label>Extra charges logged for you · reimbursed by {ws.chargesMeta[mine.person.id]?.reimburseBy ?? 'BYLD'}</Label>
          <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
            {charges.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-4 py-2.5 text-[13px]">
                <span className="text-text">{c.what}</span>
                <span className="tabular-nums text-text">₹{Number(c.amount).toLocaleString('en-IN')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Body>
  );
}

/** Workbooks: how many, where they go, whether they've left */
function WorkbooksStep({ ws }) {
  const w = ws.workbooks;
  if (w.need === 'no') return <Body><Note tone="done">Digital only — no printed workbooks.</Note></Body>;
  if (!w.need) return <Body><Note>The Training Partner hasn’t decided on printed workbooks yet.</Note></Body>;
  return (
    <Body>
      <Facts items={[['Copies', `${ws.participants.list.length + (w.spares ?? 0)} (incl. ${w.spares ?? 0} spare)`], ['Deliver to', w.deliverTo === 'venue' ? ws.venue.details?.name ?? 'The venue' : 'You'], ['Leftovers', w.leftovers === 'client' ? 'Stay with the client' : w.returns === 'logistics' ? 'Logistics collects them' : 'You bring them back']]} />
      {w.status === 'done' ? <Note tone="done">Dispatched{w.tracking ? ` · tracking ${w.tracking}` : ''}.</Note> : <Note>Not dispatched yet.</Note>}
    </Body>
  );
}

/* ------------------------------------------------------------------ Communication / Go live */

const InvitesStep = ({ ws }) => (
  <Body>{ws.invites.done ? <Note tone="done">Invites and reminders are set up for participants.</Note> : <Note>The Training Partner is still setting up the invites.</Note>}</Body>
);
const FeedbackStep = ({ ws }) => (
  <Body>
    {ws.feedback.done ? <Note tone="done">Participants get a feedback form after each session{ws.feedback.rateFacs ? ' — including a rating for you' : ''}.</Note> : <Note>The feedback form isn’t set up yet.</Note>}
  </Body>
);
const CertificateStep = ({ ws }) => (
  <Body>{ws.certificate.done ? <Note tone="done">Certificates go to participants {ws.certificate.afterAll ? 'after the last session' : 'after each session'}.</Note> : <Note>The certificate isn’t set up yet.</Note>}</Body>
);
const ReadinessStep = ({ ws }) => (
  <Body>
    {ws.launched ? <Note tone="done">The program is live.</Note> : <Note>{ws.launch.left ? `${ws.launch.left} item${ws.launch.left === 1 ? '' : 's'} left before the Training Partner launches it.` : 'Ready to launch.'}</Note>}
  </Body>
);

/* ------------------------------------------------------------------ After delivery */

/** The old portal's examples under its three questions (the questions are the Training Partner's, so answers line up) */
const DEBRIEF_EXAMPLES = [
  'New training needs, process improvement, digital transformation, leadership development, etc.',
  'Coaching, consulting, assessments, certifications, leadership programs, etc.',
  'Proposal request, meeting, demo, pilot program, or renewal discussion — with the contact person and timeline.',
];

/** Attendance and debrief: the trainer's three answers after delivery */
function DebriefStep({ ws, onChange }) {
  const [run, busy] = useSave(onChange);
  const sent = ws.debrief?.answers;
  const [answers, setAnswers] = useState(() => DEBRIEF_QUESTIONS.map((_, i) => sent?.[i] ?? ''));
  if (ws.program.status !== 'completed') return <Body><Note icon={Lock}>Opens after the program is delivered.</Note></Body>;
  if (sent?.length)
    return (
      <Body>
        <Note tone="done">Debrief sent to the Training Partner.</Note>
        {DEBRIEF_QUESTIONS.map((q, i) => (
          <div key={q}>
            <Label>{q}</Label>
            <p className="mt-1 text-[13.5px] leading-relaxed text-text">{sent[i] || '—'}</p>
          </div>
        ))}
      </Body>
    );
  const ok = answers.some((a) => a.trim());
  return (
    <Body>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) run(() => trainerApi.saveDebrief(ws.project.id, ws.program.id, answers.map((a) => a.trim())), 'Debrief sent', 'The Training Partner sees it in the program.');
        }}
        className="flex flex-col gap-4"
      >
        {DEBRIEF_QUESTIONS.map((q, i) => (
          <FormField key={q} label={q} helper={`For example: ${DEBRIEF_EXAMPLES[i]}`}>
            <Textarea rows={3} value={answers[i]} onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
          </FormField>
        ))}
        <div>
          <Button type="submit" leftIcon={Send} loading={busy} disabled={!ok}>
            Send debrief
          </Button>
        </div>
      </form>
    </Body>
  );
}

const TESTIMONIAL_KINDS = [
  { kind: 'images', label: 'Photos', icon: ImageIcon, accept: 'image/*', maxMb: 10 },
  { kind: 'videos', label: 'Videos', icon: Film, accept: 'video/*', maxMb: 200 },
];
const MAX_SHOTS = 5;

/** One kind's row: icon, name and count, its thumbnails (each removable), and Add (picked from previews: "Two rows, button each") */
function ShotRow({ k, files, onSave, onView }) {
  const input = useRef(null);
  const Icon = k.icon;
  const left = MAX_SHOTS - files.length;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5">
      <Icon className="size-[18px] shrink-0 text-text-muted" aria-hidden="true" />
      <div className="min-w-[9rem] flex-1">
        <p className="text-[13.5px] font-semibold text-text">{k.label}</p>
        <p className="text-xs text-text-muted">
          {files.length} of {MAX_SHOTS} · {k.maxMb} MB each
        </p>
      </div>
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((f) => (
            <li key={f.id} className="group relative">
              {/* Square, the Add button's height (32px); opens the full photo / plays the video */}
              <button
                type="button"
                onClick={() => onView(f)}
                aria-label={`View ${f.name}`}
                title={f.name}
                className="relative flex size-8 items-center justify-center overflow-hidden rounded-md bg-white text-text-secondary ring-1 ring-inset ring-border-strong transition-shadow hover:ring-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus dark:bg-surface-secondary"
              >
                {f.url && k.kind === 'images' ? <img src={f.url} alt="" className="size-full object-cover" /> : <Icon className="size-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => onSave(files.filter((x) => x.id !== f.id))}
                aria-label={`Remove ${f.name}`}
                className="absolute -right-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-surface text-text-secondary opacity-0 shadow-sm ring-1 ring-border transition-opacity hover:text-danger focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-hover:opacity-100 max-sm:opacity-100"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {left > 0 && (
        <>
          <Button variant="secondary" size="sm" leftIcon={Upload} onClick={() => input.current?.click()}>
            Add
          </Button>
          <input
            ref={input}
            type="file"
            accept={k.accept}
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const picked = [...e.target.files];
              e.target.value = '';
              onSave([...files, ...picked.map((file) => ({ file, id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type }))]);
            }}
          />
        </>
      )}
    </li>
  );
}

/** Training testimonial (the old portal's Upload Image / Upload Video, 5 of each) — saved as you add or remove them */
function TestimonialsStep({ ws, onChange }) {
  const toast = useToast();
  const [viewing, setViewing] = useState(null);
  const save = async (k, files) => {
    const big = files.filter((f) => f.file && f.size > k.maxMb * 1024 * 1024);
    const fresh = files.filter((f) => !big.includes(f));
    if (big.length) toast.error(`${big.length === 1 ? 'A file was' : 'Some files were'} over ${k.maxMb} MB`, { description: 'They weren’t added.' });
    if (fresh.length > MAX_SHOTS) toast.info(`Only ${MAX_SHOTS} ${k.label.toLowerCase()} can be added`, { description: 'The rest were left out.' });
    const clean = fresh.slice(0, MAX_SHOTS).map(({ file, id, name, size, type, url }) => ({ id, name, size, type, url: url ?? (file ? URL.createObjectURL(file) : undefined) }));
    try {
      onChange(await trainerApi.saveTestimonials(ws.project.id, ws.program.id, { [k.kind]: clean }));
      toast.success('Saved');
    } catch (e) {
      toast.error('Couldn’t save', { description: e.message });
    }
  };
  return (
    <Body className="gap-2">
      <Quiet>Add photos and videos from the training to use as testimonials.</Quiet>
      <ul className="divide-y divide-border">
        {TESTIMONIAL_KINDS.map((k) => (
          <ShotRow key={k.kind} k={k} files={ws.testimonials[k.kind]} onSave={(files) => save(k, files)} onView={setViewing} />
        ))}
      </ul>
      <FilePreviewModal file={viewing} onClose={() => setViewing(null)} missingText="This file can’t be previewed here." />
    </Body>
  );
}

/** Every step's trainer screen, by step key (ChapterTab `bodies`) */
export const TRAINER_BODIES = {
  basics: BasicsStep,
  contacts: ContactsStep,
  agreement: AgreementStep,
  sessions: SessionsStep,
  content: ContentStep,
  assessments: AssessmentsStep,
  facilitators: FacilitatorsStep,
  participants: ParticipantsStep,
  venue: VenueStep,
  travel: TravelStep,
  workbooks: WorkbooksStep,
  invites: InvitesStep,
  feedback: FeedbackStep,
  certificate: CertificateStep,
  readiness: ReadinessStep,
  debrief: DebriefStep,
  // Trainer-only steps from the old trainer portal (trainerApi slots them in)
  calendar: CalendarStep,
  checkin: CheckinStep,
  testimonials: TestimonialsStep,
};
