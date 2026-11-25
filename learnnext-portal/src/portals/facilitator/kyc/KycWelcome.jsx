import { ArrowRight, Clock, FileSignature, GraduationCap, IdCard, Landmark, ListChecks, LockKeyhole, ReceiptText, Send, TriangleAlert, UserRound } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui';

/*
 * The KYC form's welcome page (picked from previews: "Split welcome") — shown first, before the steps. A navy story
 * panel (who invited them, how long it takes, that it's private — the same navy, grid and drifting glows as the
 * sign-in page) beside "Keep these handy" and the Start button. Sent back for changes → what to change + "Continue KYC".
 * Stacks on phones (navy on top).
 */
const NEEDS = [
  { icon: IdCard, label: 'PAN card', note: 'A photo or scan', tint: 'bg-warning-soft text-warning' },
  { icon: Landmark, label: 'Cancelled cheque or passbook', note: 'For the account you’re paid into', tint: 'bg-success-soft text-success' },
  { icon: GraduationCap, label: 'Your certificates', note: 'Degrees, coaching accreditations', tint: 'bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]' },
  { icon: FileSignature, label: 'Your signature', note: 'A photo on white paper works', tint: 'bg-primary-soft text-primary-text' },
];

const delay = (ms) => ({ animationDelay: `${ms}ms` });

const STAGES = [
  { icon: UserRound, label: 'About you', note: 'Personal, address' },
  { icon: ReceiptText, label: 'Tax and bank', note: 'PAN, account' },
  { icon: GraduationCap, label: 'Your expertise', note: 'Degrees, industries' },
  { icon: Send, label: 'Review and send', note: 'For approval' },
];

/** The four stages, joined by a dashed line; hidden on phones (the panel stays short there) */
function Route() {
  return (
    <div className="relative my-auto hidden py-10 sm:block" aria-hidden="true">
      <div className="absolute inset-x-[12%] top-[calc(2.5rem+1.375rem)] border-t border-dashed border-white/25" />
      <ol className="relative grid grid-cols-4 gap-3">
        {STAGES.map(({ icon: Icon, label, note }, i) => (
          <li key={label} className="flex flex-col items-center text-center motion-safe:animate-rise" style={delay(260 + i * 90)}>
            <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/[0.08] text-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)] backdrop-blur-md">
              <Icon className="size-5" />
            </span>
            <span className="mt-3 text-[13px] font-medium text-white/90">{label}</span>
            <span className="mt-0.5 text-[11px] text-white/50">{note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function KycWelcome({ invite, steps, issueText, onStart }) {
  const first = invite.name.split(' ')[0];
  const returned = invite.returned;
  const facts = [
    { icon: Clock, text: 'About 10 minutes' },
    { icon: ListChecks, text: `${steps} short steps — go back to any of them before sending` },
    { icon: LockKeyhole, text: 'Private — only your Training Partner sees it' },
  ];

  return (
    // Fills the screen under the header on desktop (no empty band below), capped so it doesn't stretch on tall screens
    <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-30px_rgb(30_58_138/0.35)] motion-safe:animate-rise lg:min-h-[min(calc(100dvh-8rem),760px)] lg:grid-cols-[1.1fr_1fr] dark:bg-surface-secondary">
      {/* The story: navy, like the sign-in page */}
      <div className="relative overflow-hidden bg-brand-navy p-7 text-white sm:p-10">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute -right-28 -top-28 size-[380px] rounded-full bg-[var(--ln-primary)] opacity-40 blur-[110px] motion-safe:animate-drift-a" />
          <div className="absolute -bottom-36 -left-24 size-[320px] rounded-full bg-[#2bb3a3] opacity-[0.18] blur-[110px] motion-safe:animate-drift-c" />
        </div>
        <div className="relative flex h-full flex-col">
          {invite.invitedBy && (
            <p className="motion-safe:animate-rise text-xs font-medium text-white/60" style={delay(80)}>
              Invited by {invite.invitedBy}
            </p>
          )}
          <h1 className="mt-2 motion-safe:animate-rise text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[34px]" style={delay(140)}>
            {returned ? `Welcome back, ${first}` : `Welcome aboard, ${first}`}
          </h1>
          <p className="mt-3 max-w-sm motion-safe:animate-rise text-[15px] leading-7 text-white/70" style={delay(200)}>
            {returned ? 'Your Training Partner asked for a few changes. Fix them and send your KYC again.' : 'A few details and you’re ready to run sessions with us.'}
          </p>

          {/* The form's four stages as a little route of glass tiles — fills the panel's middle */}
          <Route />

          <ul className="mt-8 flex flex-col gap-3.5 lg:mt-0">
            {facts.map(({ icon: Icon, text }, i) => (
              <li key={text} className="flex items-center gap-3 motion-safe:animate-rise text-sm text-white/80" style={delay(280 + i * 70)}>
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.07]">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <p className="mt-6 motion-safe:animate-rise text-xs text-white/50" style={delay(500)}>
            Facilitator code <span className="font-mono font-semibold tracking-wide text-white/80">{invite.code}</span>
          </p>
        </div>
      </div>

      {/* What to keep handy, then start */}
      <div className="flex flex-col p-7 sm:p-10 lg:justify-center lg:px-14">
        {returned ? (
          <div className="motion-safe:animate-rise" style={delay(200)}>
            <p className="flex items-center gap-2 text-sm font-semibold text-text">
              <TriangleAlert className="size-4 text-warning" aria-hidden="true" />
              What to change
            </p>
            <ul className="mt-3 flex flex-col divide-y divide-border border-y border-border">
              {returned.issues.map((issue) => (
                <li key={issue.section} className="py-3 text-sm text-text-secondary">
                  {issueText(issue)}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <p className="motion-safe:animate-rise text-base font-semibold text-text" style={delay(200)}>
              Keep these handy
            </p>
            <ul className="mt-5 flex flex-col gap-5">
              {NEEDS.map(({ icon: Icon, label, note, tint }, i) => (
                <li key={label} className="flex items-center gap-3.5 motion-safe:animate-rise" style={delay(260 + i * 70)}>
                  <span className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-xl', tint)}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-text">{label}</span>
                    <span className="block text-[13px] text-text-muted">{note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-8 motion-safe:animate-rise lg:mt-10" style={delay(560)}>
          <Button size="lg" rightIcon={ArrowRight} onClick={onStart} className="group w-full sm:w-auto [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5">
            {returned ? 'Continue KYC' : 'Start KYC'}
          </Button>
          <p className="mt-3 text-xs text-text-muted">We’ll email you once your Training Partner has reviewed it.</p>
        </div>
      </div>
    </div>
  );
}
