import { Bed, Car, Check, Plane, Send, Users } from 'lucide-react';
import { cn } from '@/utils/cn';
import { LOGISTICS_DESK } from '@/services/api';
import { Avatar, Button, DatePicker, FormField, Select, Switch, TimePicker } from '@/components/ui';
import { longDate, shortDate } from '../../components/projectMeta';
import { LockedView, Note, NotNeeded, StepBody, WaitNote, first, useStepSave } from './stepKit';
import { stepOf } from './VenueStep';

const STAGES = ['Brief', 'Preferences', 'Booking', 'Your review', 'Shared'];
const BUDGETS = ['₹2,000 to ₹5,000 a night', '₹5,000 to ₹8,000 a night', '₹8,000 to ₹10,000 a night'].map((v) => ({ value: v, label: v }));
const BOOKERS = ['BYLD books everything', 'Facilitator books, BYLD reimburses'].map((v) => ({ value: v, label: v }));
const STATUS = ['Brief to send', 'Waiting on the facilitator', 'With Logistics', 'Ready for your review', 'Shared'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T00:00:00`;

/** The trip's five stages as a small line of steps */
function Stages({ stage }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {STAGES.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={cn('inline-flex size-5 items-center justify-center rounded-full text-[10px] font-semibold', i < stage ? 'bg-success-soft text-success' : i === stage ? 'bg-primary text-white' : 'bg-surface-sunken text-text-muted')}>
            {i < stage ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : i + 1}
          </span>
          <span className={cn('text-xs', i === stage ? 'font-semibold text-text' : 'text-text-muted')}>{s}</span>
          {i < STAGES.length - 1 && <span className="h-px w-4 bg-border-strong" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

/** One travelling facilitator's trip */
function Trip({ ws, person, trip, save, nudge }) {
  const set = (patch, msg) => save(person.id, patch, msg);
  const name = first(person.name);
  const day = ws.journey.find((s) => s.type === 'inperson');
  const summary = (
    <dl className="grid grid-cols-3 gap-3 text-xs">
      <div>
        <dt className="text-text-muted">Arrive</dt>
        <dd className="font-medium text-text">{shortDate(trip.arrive)}</dd>
      </div>
      <div>
        <dt className="text-text-muted">Return</dt>
        <dd className="font-medium text-text">{shortDate(trip.ret)}</dd>
      </div>
      <div>
        <dt className="text-text-muted">Hotel</dt>
        <dd className="font-medium text-text">{trip.hotel ? trip.budget.replace(' a night', '') : 'Not needed'}</dd>
      </div>
    </dl>
  );

  return (
    <section className="rounded-xl border border-border-strong bg-surface/70 dark:bg-surface-sunken/40">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <Avatar name={person.name} src={person.photo} size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-text">{person.name}</p>
          <p className="text-xs text-text-muted">
            Travelling from {person.city} to {ws.venueCity}
          </p>
        </div>
        <span className={cn('text-xs font-semibold', trip.stage === 4 ? 'text-success' : trip.stage === 1 || trip.stage === 2 ? 'text-info' : 'text-warning')}>{STATUS[trip.stage]}</span>
        <div className="w-full">
          <Stages stage={trip.stage} />
        </div>
      </div>

      <div className="flex flex-col gap-4 px-4 py-4">
        {trip.stage === 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Arrive by" helper={day ? `Day before ${day.name}` : undefined}>
                <DatePicker value={new Date(trip.arrive)} onChange={(d) => d && set({ arrive: iso(d) })} clearable={false} />
              </FormField>
              <FormField label="Return on">
                <DatePicker value={new Date(trip.ret)} onChange={(d) => d && set({ ret: iso(d) })} clearable={false} />
              </FormField>
            </div>
            <Switch label="Hotel needed" checked={trip.hotel} onChange={(x) => set({ hotel: x })} />
            {trip.hotel && (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Hotel budget">
                  <Select options={BUDGETS} value={trip.budget} onChange={(e) => set({ budget: e.target.value })} />
                </FormField>
                <FormField label="Cancellation paid by">
                  <Select
                    options={[
                      { value: 'BYLD', label: 'BYLD' },
                      { value: 'Facilitator', label: 'Facilitator' },
                    ]}
                    value={trip.cancel}
                    onChange={(e) => set({ cancel: e.target.value })}
                  />
                </FormField>
                <FormField label="Check-in time">
                  <TimePicker value={trip.checkIn} onChange={(x) => set({ checkIn: x })} />
                </FormField>
                <FormField label="Check-out time">
                  <TimePicker value={trip.checkOut} onChange={(x) => set({ checkOut: x })} />
                </FormField>
              </div>
            )}
            <FormField label="Who books">
              <Select options={BOOKERS} value={trip.booker} onChange={(e) => set({ booker: e.target.value })} />
            </FormField>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button size="sm" leftIcon={Send} onClick={() => set({ stage: 1, askedAt: new Date().toISOString() }, `Brief sent to ${name}`)}>
                Send brief to {name}
              </Button>
            </div>
          </>
        )}

        {trip.stage === 1 && (
          <>
            <WaitNote
              who={person.name}
              onNudge={() => nudge(name)}
              action="Preferences received"
              onAction={() => set({ stage: 2, prefs: true }, [`${name}’s preferences are in`, { description: 'Logistics has been asked to book.' }])}
            >
              For travel preferences · asked {shortDate(trip.askedAt ?? new Date())}
            </WaitNote>
            {summary}
          </>
        )}

        {trip.stage === 2 && (
          <>
            <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              {[
                ['Flight', 'Morning, IndiGo or Vistara'],
                ['Seat', 'Aisle'],
                ['Meal', 'Vegetarian'],
                ['Return', 'Evening flight'],
                ['Hotel', trip.hotel ? 'Close to the venue' : 'Not needed'],
                ['Ground travel', 'Cab from the airport'],
              ].map(([k, val]) => (
                <div key={k}>
                  <dt className="text-text-muted">{k}</dt>
                  <dd className="font-medium text-text">{val}</dd>
                </div>
              ))}
            </dl>
            <WaitNote
              who={`${LOGISTICS_DESK} (Logistics)`}
              nudgeLabel="Nudge Logistics"
              onNudge={() => nudge(`${LOGISTICS_DESK} (Logistics)`)}
              action="Bookings received"
              onAction={() => set({ stage: 3, booking: true }, ['Bookings received', { description: 'Review and share them.' }])}
            >
              Booking within one working day
            </WaitNote>
          </>
        )}

        {(trip.stage === 3 || trip.stage === 4) && (
          <>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {[
                [Plane, `Flight to ${ws.venueCity}`, `${longDate(trip.arrive)} · 07:10`, 'E-ticket'],
                [Car, 'Airport cab to the hotel', `${shortDate(trip.arrive)} · on arrival`, 'Voucher'],
                ...(trip.hotel ? [[Bed, `Hotel near ${ws.venue.details?.name ?? 'the venue'}`, `Check-in ${trip.checkIn} · check-out ${trip.checkOut}`, 'Voucher']] : []),
                [Plane, `Return to ${person.city}`, `${longDate(trip.ret)} · 19:40`, 'E-ticket'],
              ].map(([Icon, title, when, tag]) => (
                <li key={title} className="flex items-center gap-3 px-3 py-2.5">
                  <Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-text">{title}</p>
                    <p className="text-xs text-text-muted">{when}</p>
                  </div>
                  <span className="text-[11px] font-medium text-text-muted">{tag}</span>
                </li>
              ))}
            </ul>
            {trip.stage === 3 ? (
              <div className="flex flex-wrap justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => set({ stage: 2, booking: null }, 'Sent back to Logistics')}>
                  Request changes
                </Button>
                <Button size="sm" leftIcon={Check} onClick={() => set({ stage: 4 }, 'Itinerary shared')}>
                  Approve and share
                </Button>
              </div>
            ) : (
              <Note tone="good">
                Shared with {name}, Logistics and the client
              </Note>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/**
 * Logistics › Trainer travel and stay (unlocks with the agreement): for each confirmed facilitator based outside the
 * venue city — you send a brief, they add preferences, Logistics books, you review and share the itinerary.
 */
export function TravelStep({ ws, onChange, onOpen }) {
  const { trip, nudge } = useStepSave(ws, onChange);
  if (stepOf(ws, 'travel').state === 'locked') return <LockedView what="Booking travel and stay" onOpen={onOpen} />;
  if (ws.travelSkip) return <NotNeeded icon={Plane} title="Nothing to book" description={ws.travelSkip} />;
  if (!ws.travel.length) {
    return (
      <NotNeeded
        icon={Users}
        title="Starts when a facilitator confirms"
        description="Confirm a facilitator first."
        action={
          <Button size="sm" variant="secondary" onClick={() => onOpen('people', 'facilitators')}>
            Go to Facilitators
          </Button>
        }
      />
    );
  }
  return (
    <StepBody>
      {ws.travel.map(({ person, trip: t }) => (
        <Trip key={person.id} ws={ws} person={person} trip={t} save={trip} nudge={nudge} />
      ))}
    </StepBody>
  );
}
