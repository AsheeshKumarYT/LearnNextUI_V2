import { useState } from 'react';
import { Building, MapPin, MonitorSpeaker, Save, Send } from 'lucide-react';
import { Button, FormField, Input, Switch, TimePicker } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { timeLabel } from '../workspaceMeta';
import { Panel } from './Panel';
import { LockedView, Note, NotNeeded, Question, StepBody, WaitNote, first, useStepSave } from './stepKit';

export const stepOf = (ws, key) => ws.chapters.flatMap((c) => c.steps).find((s) => s.key === key);

const SETUP = [
  ['projector', 'Projector with HDMI'],
  ['sound', 'Sound system or speakers'],
  ['screen', '8 to 10 ft screen'],
  ['mic', 'Lapel microphone'],
  ['tables', 'Round tables for 5 to 6 people'],
  ['flipcharts', 'Two flip charts with markers'],
];
const EMPTY = { name: '', room: '', address: '', city: '', pin: '', phone: '', contact: '', readyBy: '' };

/**
 * Logistics › Venue and room (unlocks once the agreement is approved): who arranges it — the client (we send their
 * contact a short form and remind them) or BYLD (Logistics books it) — then the venue details and the room setup.
 * Steps aside when every session is virtual or self-paced.
 */
export function VenueStep({ ws, onChange, onOpen }) {
  const { update, nudge, busy, toast } = useStepSave(ws, onChange);
  const v = ws.venue;
  const day = ws.journey.find((s) => s.type === 'inperson');
  const contact = ws.contacts.find((c) => c.main);
  const [manual, setManual] = useState(false);
  const [form, setForm] = useState(() => ({ ...EMPTY, city: ws.venueCity, ...(v.details ?? {}) }));
  const [tried, setTried] = useState(false);
  const set = (k, x) => setForm((s) => ({ ...s, [k]: x }));

  if (stepOf(ws, 'venue').state === 'locked') return <LockedView what="Booking the venue" onOpen={onOpen} />;
  if (!day) {
    return <NotNeeded icon={MapPin} title="No venue to arrange" description="Every session is virtual or self-paced." />;
  }

  const saveVenue = () => {
    setTried(true);
    if (!form.name.trim()) return toast.error('Add the venue name to save');
    update('venue', { details: { ...form, name: form.name.trim() } }, v.details ? 'Saved and shared with the facilitator and Logistics' : 'Venue saved and shared');
    setManual(false);
  };

  const showForm = v.details || v.arranger === 'byld' || manual;

  return (
    <StepBody>
      <Question
        title={`Who arranges the venue for ${day.name}, ${shortDate(day.date)}?`}
        value={v.arranger}
        onChange={(a) => update('venue', { arranger: a })}
        options={[
          { value: 'client', label: 'The client', note: 'Their office or training room' },
          { value: 'byld', label: 'BYLD', note: 'Logistics books it' },
        ]}
      />

      {v.arranger === 'client' && !v.details && !manual && (
        <>
          {v.askedAt ? (
            <WaitNote
              who={contact?.name ?? 'the client'}
              onNudge={() => nudge(contact?.name ?? 'the client')}
              action="Enter details"
              onAction={() => setManual(true)}
            >
              Asked {shortDate(v.askedAt)} · reminded daily
            </WaitNote>
          ) : (
            <Note
              action={
                <Button size="sm" leftIcon={Send} disabled={!contact || busy} onClick={() => update('venue', { askedAt: new Date().toISOString() }, `Request sent to ${contact.name}`)}>
                  Ask {contact ? first(contact.name) : 'the client'} for details
                </Button>
              }
            >
              {contact ? `${contact.name} fills in a short venue form.` : 'Add a client contact first.'}
            </Note>
          )}
        </>
      )}

      {showForm && (
        <Panel icon={Building} title="Venue details">
          {v.details && <div className="mb-4"><Note tone="good">Shared with the facilitator and Logistics</Note></div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Venue name" required error={tried && !form.name.trim() ? 'Add the venue name' : undefined}>
              <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Demo International, Tower B" />
            </FormField>
            <FormField label="Room">
              <Input value={form.room} onChange={(e) => set('room', e.target.value)} placeholder="e.g. Training room 4" />
            </FormField>
            <FormField label="Address" className="sm:col-span-2">
              <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Building, street and area" />
            </FormField>
            <FormField label="City">
              <Input value={form.city} onChange={(e) => set('city', e.target.value)} />
            </FormField>
            <FormField label="Pincode">
              <Input value={form.pin} onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" />
            </FormField>
            <FormField label="Venue phone">
              <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
            </FormField>
            <FormField label="On-site contact">
              <Input value={form.contact} onChange={(e) => set('contact', e.target.value)} placeholder="e.g. Reception, Tower B" />
            </FormField>
            <FormField label="Room ready by" helper={day.time ? `Starts ${timeLabel(day.time)}` : undefined}>
              <TimePicker value={form.readyBy || null} onChange={(x) => set('readyBy', x)} step={15} min="06:00" max="12:00" />
            </FormField>
          </div>
          <div className="mt-4 flex justify-end">
            <Button size="sm" leftIcon={Save} onClick={saveVenue} loading={busy}>
              Save venue
            </Button>
          </div>
        </Panel>
      )}

      <Panel icon={MonitorSpeaker} title="Room setup" bodyClassName="grid gap-x-6 sm:grid-cols-2 py-1">
        {SETUP.map(([k, label]) => (
          <Switch key={k} className="py-2.5" size="sm" label={label} checked={Boolean(v.setup[k])} onChange={(x) => update('venue', { setup: { ...v.setup, [k]: x } })} />
        ))}
      </Panel>
    </StepBody>
  );
}
