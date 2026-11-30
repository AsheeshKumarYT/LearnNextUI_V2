import { useState } from 'react';
import { BookCopy, PackageCheck, Send, Truck } from 'lucide-react';
import { LOGISTICS_DESK } from '@/services/api';
import { Button, Input, SegmentedControl } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { Panel } from './Panel';
import { LockedView, Note, NotNeeded, Question, SettingRow, StepBody, WaitNote, first, useStepSave } from './stepKit';
import { stepOf } from './VenueStep';

const DAY = 86400000;

/**
 * Logistics › Workbooks (unlocks with the agreement): printed or not; if printed, where they go, how many (participants
 * + spares), the dispatch request to Logistics and what happens to leftovers.
 */
export function WorkbooksStep({ ws, onChange, onOpen }) {
  const { update, nudge, busy } = useStepSave(ws, onChange);
  const w = ws.workbooks;
  const [spares, setSpares] = useState(String(w.spares));
  if (stepOf(ws, 'workbooks').state === 'locked') return <LockedView what="Printing" onOpen={onOpen} />;

  if (w.need === 'no') {
    return (
      <NotNeeded
        icon={BookCopy}
        title="No printed workbooks"
        description="Digital only"
        action={
          <Button size="sm" variant="secondary" onClick={() => update('workbooks', { need: null })} disabled={busy}>
            Change answer
          </Button>
        }
      />
    );
  }

  const day = ws.journey.find((s) => s.type === 'inperson');
  const fac = ws.facilitators.trainers.find((x) => x.state === 'confirmed')?.person;
  const count = ws.participants.list.length + (Number(spares) || 0);
  const neededBy = day ? new Date(new Date(day.date).getTime() - DAY) : null;
  const where = w.deliverTo === 'venue' ? ws.venue.details?.name ?? 'the venue' : fac ? `${first(fac.name)}’s address on file` : 'the facilitator’s address on file';

  return (
    <StepBody>
      <Question
        title="Does this program need printed workbooks?"
        value={w.need}
        onChange={(v) => update('workbooks', { need: v }, v === 'no' ? 'Workbooks marked not needed' : undefined)}
        options={[
          { value: 'yes', label: 'Yes, print them', note: 'Logistics prints and ships' },
          { value: 'no', label: 'No', note: 'Digital only' },
        ]}
      />

      {w.need === 'yes' && (
        <>
          <Panel icon={Truck} title="Dispatch" bodyClassName="divide-y divide-border">
            <SettingRow label="Deliver to">
              <SegmentedControl
                tabs={[
                  { value: 'venue', label: 'Venue' },
                  { value: 'facilitator', label: 'Facilitator' },
                ]}
                value={w.deliverTo}
                onChange={(v) => update('workbooks', { deliverTo: v })}
                ariaLabel="Deliver to"
                fullWidth
              />
            </SettingRow>
            <SettingRow label="Spare copies">
              <Input
                type="number"
                min={0}
                max={50}
                value={spares}
                onChange={(e) => setSpares(e.target.value)}
                onBlur={() => {
                  const n = Math.max(0, Math.min(50, Number(spares) || 0));
                  setSpares(String(n));
                  if (n !== w.spares) update('workbooks', { spares: n });
                }}
                aria-label="Spare copies"
              />
            </SettingRow>
            <SettingRow label="Total workbooks">
              <p className="flex h-9 items-center rounded-control bg-surface-sunken px-3 text-[13px] font-medium text-text">{count}</p>
            </SettingRow>
            <div className="pt-3.5">
              <p className="mb-3 text-xs text-text-secondary">
                Needed by {neededBy ? shortDate(neededBy) : 'the first in-person day'} · {where}
              </p>
              {w.status === 'todo' && (
                <Button size="sm" leftIcon={Send} disabled={busy} onClick={() => update('workbooks', { status: 'waiting' }, 'Request sent to Logistics')}>
                  Request dispatch from Logistics
                </Button>
              )}
              {w.status === 'waiting' && (
                <WaitNote
                  who={`${LOGISTICS_DESK} (Logistics)`}
                  nudgeLabel="Nudge Logistics"
                  onNudge={() => nudge(`${LOGISTICS_DESK} (Logistics)`)}
                  action="Mark dispatched"
                  onAction={() => update('workbooks', { status: 'done' }, 'Workbooks dispatched')}
                >
                  Dispatch requested
                </WaitNote>
              )}
              {w.status === 'done' && (
                <Note tone="good" icon={PackageCheck}>
                  Dispatched · tracking BD 7712 3409 88 · expected {neededBy ? shortDate(new Date(neededBy.getTime() - 2 * DAY)) : 'before the session'}
                </Note>
              )}
            </div>
          </Panel>

          <Panel icon={BookCopy} title="Leftover copies" bodyClassName="divide-y divide-border">
            <SettingRow label="Send leftovers to">
              <SegmentedControl
                tabs={[
                  { value: 'office', label: 'BYLD office' },
                  { value: 'client', label: 'Keep with client' },
                ]}
                value={w.leftovers}
                onChange={(v) => update('workbooks', { leftovers: v })}
                ariaLabel="Send leftovers to"
                fullWidth
              />
            </SettingRow>
            {w.leftovers === 'office' && (
              <SettingRow label="Who handles the return">
                <SegmentedControl
                  tabs={[
                    { value: 'facilitator', label: 'Facilitator carries' },
                    { value: 'logistics', label: 'Logistics collects' },
                  ]}
                  value={w.returns}
                  onChange={(v) => update('workbooks', { returns: v })}
                  ariaLabel="Who handles the return"
                  fullWidth
                />
              </SettingRow>
            )}
          </Panel>
        </>
      )}
    </StepBody>
  );
}
