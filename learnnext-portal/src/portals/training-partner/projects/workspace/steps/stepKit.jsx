import { useState } from 'react';
import { Check, CircleCheck, Hourglass, Info, Lock } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast } from '@/hooks/useToast';
import { programWorkspaceApi } from '@/services/api';
import { Avatar, Button } from '@/components/ui';
import { EmptyState } from '@/components/feedback';

/*
 * Pieces shared by the later setup steps (Assessments → Attendance and debrief), so every step reads the same way:
 * a question card when the step depends on a choice, setting rows, "waiting on someone" notes with Nudge, and a
 * "Mark done" bar at the bottom. Spec: docs/program-workspace-reimagined-spec.md.
 */

export const first = (name = '') => name.split(' ')[0];

/** Saving a step: update(section, patch, toast?) and trip(facilitatorId, patch, toast?) — both refresh the workspace */
export function useStepSave(ws, onChange) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (call, message) => {
    setBusy(true);
    try {
      onChange(await call());
      if (message) toast.success(...(Array.isArray(message) ? message : [message]));
    } catch (e) {
      toast.error('Couldn’t save that', { description: e.message });
    } finally {
      setBusy(false);
    }
  };
  return {
    busy,
    toast,
    update: (section, patch, message) => run(() => programWorkspaceApi.update(ws.project.id, ws.program.id, section, patch), message),
    trip: (id, patch, message) => run(() => programWorkspaceApi.updateTrip(ws.project.id, ws.program.id, id, patch), message),
    nudge: (who) => toast.success(`Reminder sent to ${who}`, { description: 'By WhatsApp and email' }),
  };
}

/** The step's body wrapper (same padding as the built steps) */
export function StepBody({ children, className }) {
  // Phones: 12px sides, so the step's panels line up with the steps card above them and the page edge
  return <div className={cn('flex flex-1 flex-col gap-4 px-3 py-5 sm:px-6', className)}>{children}</div>;
}

/** A decision the step hangs on: title, why, and 2–3 option tiles */
export function Question({ title, help, options, value, onChange, footer }) {
  return (
    <section className="rounded-xl border border-border-strong bg-surface/70 p-4 dark:bg-surface-sunken/40">
      <h3 className="text-sm font-semibold text-text">{title}</h3>
      {help && <p className="mt-0.5 text-xs leading-5 text-text-secondary">{help}</p>}
      <div className={cn('mt-3 grid gap-2.5', options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')} role="radiogroup" aria-label={title}>
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={cn(
                'flex items-start gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                on ? 'border-primary/60 bg-primary-soft/60' : 'border-border-strong bg-surface hover:border-primary/40 dark:bg-surface-secondary',
              )}
            >
              <span className={cn('mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border', on ? 'border-primary bg-primary text-white' : 'border-border-strong')}>
                {on && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className={cn('block text-[13px] font-semibold', on ? 'text-primary-text' : 'text-text')}>{o.label}</span>
                {o.note && <span className="mt-0.5 block text-xs text-text-secondary">{o.note}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {footer && <div className="mt-3">{footer}</div>}
    </section>
  );
}

/** A setting: label (+ help) on the left, its control on the right */
export function SettingRow({ label, help, children, wide }) {
  return (
    <div className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-text">{label}</p>
        {help && <p className="mt-0.5 text-xs text-text-muted">{help}</p>}
      </div>
      {/* Wide = chips: as wide as they need (up to ~2/3 of the row), right-aligned like the other controls */}
      <div className={cn('w-full', wide ? 'sm:w-auto sm:max-w-[68%] sm:[&>[role=group]]:justify-end' : 'shrink-0 sm:w-60')}>{children}</div>
    </div>
  );
}

/** A soft note line: info (blue), good (green), warn (amber) */
export function Note({ tone = 'info', icon: Icon = tone === 'good' ? CircleCheck : Info, children, action }) {
  const tones = {
    info: 'border-info/20 bg-info-soft/50 text-info',
    good: 'border-success/25 bg-success-soft/50 text-success',
    warn: 'border-warning/30 bg-warning-soft/60 text-warning',
  };
  return (
    <div className={cn('flex min-h-12 flex-wrap items-center gap-3 rounded-lg border px-3.5 py-2.5', tones[tone])}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-xs leading-5 text-text-secondary">{children}</p>
      {action}
    </div>
  );
}

/**
 * Someone else holds it: who, since when, then on the right Nudge and (optional) the action that records their answer
 * when it comes in another way (e.g. "Mark dispatched", "Enter details").
 */
export function WaitNote({ who, children, onNudge, nudgeLabel = 'Nudge', action, onAction }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border-strong bg-surface px-3.5 py-3 dark:bg-surface-secondary">
      <Avatar name={who} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          <Hourglass className="size-3.5 text-info" aria-hidden="true" />
          Waiting on {who}
        </p>
        <p className="mt-0.5 text-xs text-text-secondary">{children}</p>
      </div>
      <div className="flex items-center gap-2">
        {onNudge && (
          <Button size="sm" variant="ghost" onClick={onNudge}>
            {nudgeLabel}
          </Button>
        )}
        {action && (
          <Button size="sm" variant="secondary" onClick={onAction}>
            {action}
          </Button>
        )}
      </div>
    </div>
  );
}

/** "Mark done" at the bottom of a step (or "Marked done … Reopen" once it is) */
export function DoneBar({ done, label, hint = 'All set here?', onMark, onReopen, busy }) {
  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 sm:px-6">
      {done ? (
        <>
          <span className="flex items-center gap-2 text-[13px] text-text-secondary">
            <CircleCheck className="size-4 text-success" aria-hidden="true" />
            Marked done
          </span>
          <Button size="sm" variant="ghost" onClick={onReopen} disabled={busy}>
            Reopen
          </Button>
        </>
      ) : (
        <>
          <span className="text-[13px] text-text-muted">{hint}</span>
          <Button size="sm" leftIcon={Check} onClick={onMark} loading={busy}>
            {label}
          </Button>
        </>
      )}
    </div>
  );
}

/** Venue, travel and workbooks before the agreement is approved */
export function LockedView({ what, onOpen }) {
  return (
    <div className="flex flex-1 items-center justify-center px-5 py-10">
      <EmptyState
        icon={Lock}
        title="Locked"
        description={`${what} unlocks once Finance and Audit approve the agreement.`}
        action={
          <Button size="sm" variant="secondary" onClick={() => onOpen('foundation', 'agreement')}>
            Go to the agreement
          </Button>
        }
      />
    </div>
  );
}

/** A step that doesn't apply to this program */
export function NotNeeded({ icon, title, description, action }) {
  return (
    <div className="flex flex-1 items-center justify-center px-5 py-10">
      <EmptyState icon={icon} title={title} description={description} action={action} />
    </div>
  );
}

/** Toggle chips (multi-select): what's printed, who's notified, which sections show */
export function ChipToggles({ options, value, onChange, label }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={cn(
              'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
              on ? 'border-primary/40 bg-primary-soft text-primary-text' : 'border-border-strong text-text-secondary hover:border-primary/40',
            )}
          >
            {on && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}
