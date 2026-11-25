import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CircleCheck, Clock, Link2Off, ShieldCheck, TriangleAlert } from 'lucide-react';
import { facilitatorsApi } from '@/services/api';
import { useAsync } from '@/hooks/useAsync';
import { useToast } from '@/hooks/useToast';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/navigation/ThemeToggle';
import { Button, Card, CardHeader, Stepper } from '@/components/ui';
import { EmptyState, LoadingState } from '@/components/feedback';
import { buildPayload, initialForm, stepsFor, validateStep } from './kycRules';
import { KycWelcome } from './KycWelcome';
import { AddressStep, BankStep, ExperienceStep, FirmStep, PersonalStep, ProgramsStep, QualificationsStep, ReviewStep, SocialStep, TaxStep } from './KycSteps';

/*
 * The facilitator's KYC form — a public page (/kyc/:id) opened from the link their Training Partner emails them; no
 * sign-in. One step at a time (step list on the left on desktop, a progress line on phones); errors show once Save &
 * continue is pressed. Sending it puts the KYC in the Training Partner's "Approval pending" list (Verify KYC).
 * Copied from the reference build — docs/facilitator-kyc-spec.md.
 */
const BODIES = {
  personal: PersonalStep,
  address: AddressStep,
  tax: TaxStep,
  bank: BankStep,
  qualifications: QualificationsStep,
  experience: ExperienceStep,
  programs: ProgramsStep,
  firm: FirmStep,
  social: SocialStep,
  review: ReviewStep,
};

const SECTION_NAMES = { personal: 'personal', address: 'address', tax: 'tax', bank: 'bank', qualifications: 'qualifications', experience: 'experience', programs: 'BYLD certification', firm: 'partner firm', social: 'social media' };
/** A Training Partner's "change this" note, or a plain line naming the section */
const issueText = (issue) => issue.note || `Check your ${SECTION_NAMES[issue.section] ?? issue.section} details`;

export default function FacilitatorKyc() {
  const { id } = useParams();
  const { data: invite, loading } = useAsync(() => facilitatorsApi.kycInvite(id), [id]);
  const [sent, setSent] = useState(false);

  return (
    <div className="relative isolate min-h-dvh bg-background">
      <Backdrop />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
            <ShieldCheck className="size-4 text-success" aria-hidden="true" />
            Secure KYC form
          </span>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {loading ? (
          <LoadingState />
        ) : !invite ? (
          <Notice icon={Link2Off} title="This link isn’t valid" description="It may have expired. Ask your Training Partner to send the KYC link again." />
        ) : sent || invite.state === 'submitted' ? (
          <Notice
            icon={CircleCheck}
            title={sent ? 'Thanks — your KYC is sent for approval' : 'Your KYC is already sent for approval'}
            description="Your Training Partner will review it. You’ll get an email once it’s approved, or if anything needs a change."
          />
        ) : invite.state === 'done' ? (
          <Notice icon={ShieldCheck} title="Your KYC is approved" description="There’s nothing more to fill in here." />
        ) : (
          <KycForm invite={invite} onSent={() => setSent(true)} />
        )}
      </main>
    </div>
  );
}

/* Mask for the dots: they show in the corners and fade away before reaching the content in the middle */
const CORNER_MASK = 'radial-gradient(ellipse 55% 60% at 50% 45%, transparent 55%, #000 100%)';

/**
 * Fills the empty page sides (picked from previews: "Glows + dot grid"). Two pale glows drift in opposite corners
 * over a faint dot grid, echoing the welcome card's navy panel. Fixed, so it stays put while the long form scrolls.
 */
function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-45 dark:opacity-30"
        style={{
          backgroundImage: 'radial-gradient(color-mix(in srgb, var(--ln-primary) 38%, transparent) 1.3px, transparent 1.3px)',
          backgroundSize: '22px 22px',
          WebkitMaskImage: CORNER_MASK,
          maskImage: CORNER_MASK,
        }}
      />
      <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-[var(--ln-primary)] opacity-[0.12] blur-[110px] motion-safe:animate-drift-a dark:opacity-[0.1]" />
      <div className="absolute -bottom-48 -right-40 size-[520px] rounded-full bg-[#2bb3a3] opacity-[0.1] blur-[110px] motion-safe:animate-drift-c dark:opacity-[0.07]" />
    </div>
  );
}

function Notice({ icon, title, description }) {
  return (
    <Card className="mx-auto max-w-2xl motion-safe:animate-fade-in">
      <EmptyState icon={icon} title={title} description={description} />
    </Card>
  );
}

function KycForm({ invite, onSent }) {
  const toast = useToast();
  const lookups = useMemo(() => facilitatorsApi.kycLookups(), []);
  const steps = useMemo(() => stepsFor(invite.type), [invite.type]);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [tried, setTried] = useState(false); // Save & continue pressed on this step → show its errors
  const [sending, setSending] = useState(false);
  const [f, setF] = useState(() => initialForm(invite));
  const [started, setStarted] = useState(false); // the welcome page comes first

  const current = steps[step];
  const last = step === steps.length - 1;
  const errors = validateStep(current.key, f, invite);
  const err = (path) => (tried ? errors[path] : undefined);

  /** set('personal', patch) · set('banks', 2, patch) · set('comment', value) */
  const set = (section, a, b) =>
    setF((x) => {
      const cur = x[section];
      if (typeof a === 'number') return { ...x, [section]: cur.map((item, i) => (i === a ? { ...item, ...b } : item)) };
      if (cur && typeof cur === 'object' && !Array.isArray(cur)) return { ...x, [section]: { ...cur, ...a } };
      return { ...x, [section]: a };
    });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const go = (i) => {
    setTried(false);
    setStep(i);
  };

  const next = async () => {
    setTried(true);
    if (Object.keys(errors).length) return;
    if (!last) {
      go(step + 1);
      setReached((r) => Math.max(r, step + 1));
      return;
    }
    setSending(true);
    try {
      await facilitatorsApi.submitKyc(invite.id, buildPayload(f, invite, lookups));
      onSent();
    } catch (e) {
      toast.error('Couldn’t send your KYC', { description: e.message });
    } finally {
      setSending(false);
    }
  };

  const Body = BODIES[current.key];

  if (!started) {
    return (
      <KycWelcome
        invite={invite}
        steps={steps.length}
        issueText={issueText}
        onStart={() => {
          window.scrollTo({ top: 0 });
          setStarted(true);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 motion-safe:animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold text-text sm:text-2xl">Hi {invite.name.split(' ')[0]}, let’s complete your profile</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-text-secondary">
          <Clock className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
          Takes about 10 minutes. Keep your PAN card, a cancelled cheque and your certificates handy.
        </p>
      </div>

      {/* Sent back by the Training Partner: what to change */}
      {invite.returned && (
        <div className="flex gap-3 rounded-xl border border-warning/30 bg-warning-soft/60 p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold text-text">Your Training Partner asked for a few changes</p>
            <ul className="mt-1 list-disc pl-4 text-text-secondary">
              {invite.returned.issues.map((issue) => (
                <li key={issue.section}>{issueText(issue)}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Desktop: the steps down the side (done ones can be revisited) */}
        <Card padding="md" className="max-lg:hidden lg:sticky lg:top-6">
          <Stepper orientation="vertical" steps={steps.map(({ label }) => ({ label }))} current={step} reachable={reached} onStepClick={go} />
        </Card>

        {/* Phones: where they are + a thin progress line */}
        <div className="lg:hidden">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-text-secondary">
            <span>
              Step {step + 1} of {steps.length}
            </span>
            {!last && <span className="text-text-muted">Next: {steps[step + 1].label}</span>}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-sunken">
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>
        </div>

        {/* Each step has its own colour (icon tile + the card's soft wash), as on the Verify KYC page */}
        <Card padding="none" tint={current.tone} subtleTint>
          <CardHeader divided icon={current.icon} iconTone={current.tone} title={current.label} description={current.description} />
          <div key={current.key} className="px-5 pb-6 motion-safe:animate-fade-in sm:px-6">
            <Body f={f} set={set} setF={setF} err={err} invite={invite} lookups={lookups} steps={steps} onEdit={go} />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
            {step > 0 ? (
              <Button variant="ghost" leftIcon={ArrowLeft} onClick={() => go(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={next} loading={sending} rightIcon={last ? undefined : ArrowRight} leftIcon={last ? ShieldCheck : undefined}>
              {last ? 'Send for approval' : 'Save & continue'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
