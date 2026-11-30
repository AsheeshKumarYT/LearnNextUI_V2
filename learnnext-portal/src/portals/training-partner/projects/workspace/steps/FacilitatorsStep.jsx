import { useMemo, useState } from 'react';
import { ChevronDown, CircleCheck, CircleDashed, CircleX, MessageSquareText, Plane, Search, Send, SlidersHorizontal, Star, UserRoundCheck, Users } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Avatar, Button, Checkbox, Dropdown, Select, Switch, Textarea } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { LIVE_TYPES } from '../workspaceMeta';
import { Panel } from './Panel';
import { ChipToggles, Note, NotNeeded, Question, SettingRow, StepBody, first, useStepSave } from './stepKit';

const WHO = [
  { value: 'byld', label: 'A BYLD facilitator', note: 'From the BYLD pool' },
  { value: 'client', label: 'The client’s own trainer', note: 'No travel or fees' },
  { value: 'none', label: 'No facilitator', note: 'Self-paced' },
];
const SHOWS = ['Personal details', 'Score', 'Reviews', 'Industry', 'Experience'];
const KIND = { free: 'Likely free', partial: 'Partly free', busy: 'Busy', unknown: 'No info yet' };
const KIND_TEXT = { free: 'text-success', partial: 'text-warning', busy: 'text-danger', unknown: 'text-text-muted' };
const ORDER = { free: 0, partial: 1, unknown: 2, busy: 3 };

/** What a facilitator said about each live day */
function dayChips(kind, days, seed) {
  return days.map((d, i) => {
    if (kind === 'free') return { d, v: 'Free' };
    if (kind === 'busy') return { d, v: i === 0 ? 'Busy' : 'Maybe' };
    if (kind === 'partial') return { d, v: i === seed % days.length ? 'Busy' : 'Free' };
    return { d, v: 'No info' };
  });
}
const CHIP = { Free: 'bg-success-soft text-success', Busy: 'bg-danger-soft text-danger', Maybe: 'bg-warning-soft text-warning', 'No info': 'bg-surface-sunken text-text-muted' };

const metaOf = (p) => [p.industry, p.experience ? `${p.experience} yrs` : null, p.rating ? `rated ${p.rating} of 5` : null, `based in ${p.city}`].filter(Boolean).join(' · ');

/**
 * People › Facilitators: who delivers (a BYLD facilitator, the client's trainer, or no one), what you need, who's free
 * on your live days, the requests you've sent (waiting / said yes / can do part / not available), the confirmed
 * facilitator(s) and their brief. Asking several at once: the first yes gets a 48-hour hold.
 */
export function FacilitatorsStep({ ws, onChange, onOpen }) {
  const { update, nudge, busy } = useStepSave(ws, onChange);
  const f = ws.facilitators;
  const need = Number(f.count) + (f.co ? 1 : 0);
  const confirmed = f.trainers.filter((x) => x.state === 'confirmed');
  const open = f.trainers.filter((x) => ['asked', 'yes', 'partial'].includes(x.state));
  const closed = f.trainers.filter((x) => ['no', 'released'].includes(x.state));
  const asked = new Set(f.trainers.map((x) => x.id));
  const liveDays = [...new Set(ws.journey.filter((s) => LIVE_TYPES.includes(s.type)).map((s) => s.date))];
  const inPerson = ws.journey.some((s) => s.type === 'inperson');

  const [picked, setPicked] = useState([]);
  const [showBusy, setShowBusy] = useState(false);
  const [finder, setFinder] = useState(false);
  const [brief, setBrief] = useState(f.brief);
  const [showClosed, setShowClosed] = useState(false);

  const pool = useMemo(
    () =>
      f.pool
        .filter((p) => !f.certifiedOnly || p.certified)
        .sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || (b.rating ?? 0) - (a.rating ?? 0)),
    [f.pool, f.certifiedOnly],
  );
  const counts = pool.reduce((c, p) => ({ ...c, [p.kind]: (c[p.kind] ?? 0) + 1 }), {});
  const shownPool = pool.filter((p) => showBusy || p.kind !== 'busy');

  const setTrainers = (trainers, message) => update('facilitators', { trainers }, message);
  const setState = (id, state, message) => setTrainers(f.trainers.map((x) => (x.id === id ? { ...x, state, at: new Date().toISOString() } : x)).map(({ person, ...rest }) => rest), message);
  const plain = () => f.trainers.map(({ person, ...rest }) => rest);

  const ask = () => {
    const people = pool.filter((p) => picked.includes(p.id));
    const names = people.map((p) => first(p.name));
    setTrainers([...plain(), ...people.map((p) => ({ id: p.id, state: 'asked', at: new Date().toISOString() }))], [
      `Asked ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]}`,
      { description: 'The first yes gets a 48-hour hold.' },
    ]);
    setPicked([]);
    setFinder(false);
  };

  const confirm = (x) => {
    const nowConfirmed = confirmed.length + 1;
    const full = nowConfirmed >= need;
    const released = full ? open.filter((o) => o.id !== x.id) : [];
    const next = plain().map((t) => (t.id === x.id ? { ...t, state: 'confirmed' } : released.some((r) => r.id === t.id) ? { ...t, state: 'released' } : t));
    const travels = inPerson && x.person.city !== ws.venueCity;
    setTrainers(next, [
      `${x.person.name} confirmed`,
      { description: [released.length ? `${released.length} other${released.length === 1 ? ' was' : 's were'} told the slot is filled.` : null, travels ? 'Travel and stay is ready to set up.' : null].filter(Boolean).join(' ') || undefined },
    ]);
  };

  if (!f.who || f.who !== 'byld') {
    if (f.who === 'client' || f.who === 'none') {
      return (
        <NotNeeded
          icon={Users}
          title="Nothing to arrange"
          description={f.who === 'client' ? 'The client’s trainer delivers it.' : 'Self-paced program.'}
          action={
            <Button size="sm" variant="secondary" onClick={() => update('facilitators', { who: null })} disabled={busy}>
              Change who delivers it
            </Button>
          }
        />
      );
    }
    return (
      <StepBody>
        <Question
          title="Who delivers this program?"
          options={WHO}
          value={f.who}
          onChange={(v) => update('facilitators', v === 'byld' ? { who: v } : { who: v, trainers: [] }, v === 'byld' ? undefined : 'Saved')}
        />
      </StepBody>
    );
  }

  const short = confirmed.length < need;
  const showFinder = (short && open.length === 0) || finder;

  return (
    <StepBody>
      {/* Confirmed */}
      {confirmed.length > 0 && (
        <Panel icon={UserRoundCheck} title={confirmed.length > 1 ? 'Facilitators for this program' : 'Facilitator for this program'} bodyClassName="divide-y divide-border py-0">
          {confirmed.map((x, i) => (
            <div key={x.id} className="py-3">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={x.person.name} src={x.person.photo} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-text">
                    {x.person.name}
                    {i >= Number(f.count) && <span className="ml-2 text-xs font-medium text-text-muted">Co-facilitator</span>}
                  </p>
                  <p className="truncate text-xs text-text-muted">{metaOf(x.person)}</p>
                </div>
                <span className="text-xs font-semibold text-success">Confirmed</span>
                <Button size="sm" variant="ghost" onClick={() => setState(x.id, 'released', [`${first(x.person.name)} released and thanked`, { description: 'Choose someone else below.' }])}>
                  Change
                </Button>
              </div>
              {inPerson && x.person.city !== ws.venueCity && (
                <div className="mt-3">
                  <Note
                    icon={Plane}
                    action={
                      <Button size="xs" variant="secondary" onClick={() => onOpen('logistics', 'travel')}>
                        Go to travel
                      </Button>
                    }
                  >
                    Based in {x.person.city}, so travel is set up in Logistics.
                  </Note>
                </div>
              )}
            </div>
          ))}
          {short && (
            <div className="py-3">
              <Button size="sm" variant="secondary" leftIcon={Search} onClick={() => setFinder(true)}>
                {confirmed.length ? 'Find a co-facilitator' : 'Find another'}
              </Button>
            </div>
          )}
        </Panel>
      )}

      {/* Requests */}
      {(open.length > 0 || closed.length > 0) && (
        <Panel icon={Send} title="Requests" extra={<span className="text-xs text-text-muted">{open.length ? `${open.length} open` : 'All answered'}</span>} bodyClassName="divide-y divide-border py-0">
          {open.map((x) => (
            <div key={x.id} className="flex flex-wrap items-center gap-3 py-3">
              <Avatar name={x.person.name} src={x.person.photo} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-text">{x.person.name}</p>
                <p className="text-xs text-text-secondary">
                  {x.state === 'asked' && (
                    <>
                      <span className="font-medium text-info">Waiting for a reply</span> · asked {shortDate(x.at)}
                    </>
                  )}
                  {x.state === 'yes' && (
                    <>
                      <span className="font-medium text-success">Said yes</span> · dates held for 48 hours
                    </>
                  )}
                  {x.state === 'partial' && (
                    <>
                      <span className="font-medium text-warning">
                        Can do {liveDays.length - 1} of {liveDays.length} days
                      </span>{' '}
                      · not free {shortDate(liveDays[0])}
                    </>
                  )}
                </p>
              </div>
              {/* One set of actions per state, on the right */}
              <div className="flex items-center gap-2">
                {x.state === 'asked' && (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => nudge(first(x.person.name))}>
                      Nudge
                    </Button>
                    {/* Their reply arrives from the trainer portal; this records one given by phone or message */}
                    <Dropdown
                      items={[
                        { label: 'Said yes', icon: CircleCheck, onSelect: () => setState(x.id, 'yes', `${first(x.person.name)} said yes`) },
                        ...(liveDays.length > 1 ? [{ label: 'Can do some days', icon: CircleDashed, onSelect: () => setState(x.id, 'partial', `${first(x.person.name)} can do some days`) }] : []),
                        { label: 'Not available', icon: CircleX, onSelect: () => setState(x.id, 'no', `${first(x.person.name)} isn’t available`) },
                      ]}
                      trigger={
                        <Button size="sm" variant="secondary" rightIcon={ChevronDown}>
                          Mark reply
                        </Button>
                      }
                    />
                  </>
                )}
                {x.state === 'yes' && (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => setState(x.id, 'released', `${first(x.person.name)} released`)}>
                      Release
                    </Button>
                    <Button size="sm" onClick={() => confirm(x)}>
                      Confirm
                    </Button>
                  </>
                )}
                {x.state === 'partial' && (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setState(x.id, 'released', `${first(x.person.name)} released`);
                        setFinder(true);
                      }}
                    >
                      Ask someone else
                    </Button>
                    <Button size="sm" onClick={() => confirm(x)}>
                      Confirm anyway
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
          {closed.length > 0 && (
            <div className="py-2.5">
              <button type="button" className="text-xs font-medium text-text-secondary hover:text-text" onClick={() => setShowClosed((s) => !s)} aria-expanded={showClosed}>
                {showClosed ? 'Hide' : 'Show'} answered and released ({closed.length})
              </button>
              {showClosed && (
                <ul className="mt-2 flex flex-col gap-2">
                  {closed.map((x) => (
                    <li key={x.id} className="flex items-center gap-2.5 text-xs text-text-secondary">
                      <Avatar name={x.person.name} src={x.person.photo} size="xs" />
                      <span className="font-medium text-text">{x.person.name}</span>
                      <span>{x.state === 'no' ? 'Not available' : 'Released'}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Panel>
      )}

      {/* Finder */}
      {showFinder && (
        <Panel
          icon={Search}
          title="Who’s free for your dates"
          action={
            <Switch size="sm" label="Show busy" checked={showBusy} onChange={setShowBusy} />
          }
          bodyClassName="p-0"
        >
          <div className="border-b border-border px-4 py-3">
            {liveDays.length ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-text-muted">Live days</span>
                {liveDays.map((d) => (
                  <span key={d} className="rounded-md bg-surface-sunken px-2 py-0.5 text-xs font-medium text-text-secondary">
                    {new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-secondary">Add live sessions on the Learning journey first.</p>
            )}
            <p className="mt-2 text-xs leading-5 text-text-muted">
              {counts.free ?? 0} free · {counts.partial ?? 0} partly free · {counts.unknown ?? 0} unknown · {counts.busy ?? 0} busy
            </p>
          </div>
          {shownPool.length === 0 ? (
            <p className="px-4 py-4 text-[13px] text-text-muted">No one matches</p>
          ) : (
            <ul className="max-h-[420px] divide-y divide-border overflow-y-auto">
              {shownPool.map((p, i) => {
                const disabled = p.kind === 'busy' || asked.has(p.id);
                return (
                  <li key={p.id} className={cn('flex items-start gap-3 px-4 py-3', disabled && 'opacity-60')}>
                    <Checkbox
                      aria-label={`Ask ${p.name}`}
                      checked={picked.includes(p.id)}
                      disabled={disabled}
                      onChange={(e) => setPicked((s) => (e.target.checked ? [...s, p.id] : s.filter((x) => x !== p.id)))}
                      className="mt-1"
                    />
                    <Avatar name={p.name} src={p.photo} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 text-[13px] font-semibold text-text">
                        {p.name}
                        {p.certified && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-text-muted">
                            <Star className="size-3" aria-hidden="true" />
                            Certified
                          </span>
                        )}
                        <span className={cn('text-xs font-medium', KIND_TEXT[p.kind])}>{asked.has(p.id) ? 'Asked' : KIND[p.kind]}</span>
                      </p>
                      <p className="truncate text-xs text-text-muted">{metaOf(p)}</p>
                      <p className="mt-0.5 text-[11px] text-text-muted">
                        {p.source}
                      </p>
                      {liveDays.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {dayChips(p.kind, liveDays, i).map(({ d, v }) => (
                            <span key={d} className={cn('rounded px-1.5 py-px text-[11px] font-medium', CHIP[v])}>
                              {shortDate(d)} · {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur dark:bg-surface-secondary/95">
            <span className="text-xs text-text-secondary">{picked.length ? `${picked.length} selected` : 'Pick facilitators to ask'}</span>
            <div className="flex gap-2">
              {finder && (
                <Button size="sm" variant="ghost" onClick={() => setFinder(false)}>
                  Close
                </Button>
              )}
              <Button size="sm" leftIcon={Send} disabled={!picked.length || busy} onClick={ask}>
                {picked.length ? `Ask ${picked.length} by WhatsApp and email` : 'Ask by WhatsApp and email'}
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {/* What you need */}
      <Panel icon={SlidersHorizontal} title="What you need" bodyClassName="divide-y divide-border">
        <SettingRow label="Facilitators needed">
          <Select
            options={[
              { value: '1', label: '1 facilitator' },
              { value: '2', label: '2 facilitators' },
            ]}
            value={String(f.count)}
            onChange={(e) => update('facilitators', { count: Number(e.target.value) })}
            aria-label="Facilitators for this program"
          />
        </SettingRow>
        <SettingRow label="Co-facilitator">
          <div className="flex sm:justify-end">
            <Switch checked={f.co} onChange={(v) => update('facilitators', { co: v })} aria-label="Add a co-facilitator" />
          </div>
        </SettingRow>
        <SettingRow label="Certified only">
          <div className="flex sm:justify-end">
            <Switch checked={f.certifiedOnly} onChange={(v) => update('facilitators', { certifiedOnly: v })} aria-label="Show certified facilitators only" />
          </div>
        </SettingRow>
        <SettingRow label="Profile shown to the client" wide>
          <ChipToggles options={SHOWS} value={f.shows} onChange={(v) => update('facilitators', { shows: v })} label="Profile sections the client sees" />
        </SettingRow>
        <SettingRow label="Who delivers it">
          <Select options={WHO.map((w) => ({ value: w.value, label: w.label }))} value={f.who} onChange={(e) => update('facilitators', e.target.value === 'byld' ? { who: 'byld' } : { who: e.target.value, trainers: [] }, e.target.value === 'byld' ? undefined : 'Saved')} aria-label="Who delivers this program" />
        </SettingRow>
      </Panel>

      {/* Brief */}
      <Panel icon={MessageSquareText} title="Brief for the facilitator" extra={!f.brief && <span className="text-xs font-medium text-warning">Recommended</span>}>
        <Textarea rows={3} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="What the client wants from this program" />
        {brief.trim() !== f.brief && (
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setBrief(f.brief)}>
              Discard
            </Button>
            <Button size="sm" onClick={() => update('facilitators', { brief: brief.trim() }, confirmed.length ? 'Brief saved and shared with the facilitator' : 'Brief saved. It’s shared when someone accepts.')}>
              Save brief
            </Button>
          </div>
        )}
      </Panel>

    </StepBody>
  );
}
