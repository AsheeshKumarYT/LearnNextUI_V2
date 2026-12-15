import { useMemo, useState } from 'react';
import { useHref, useSearchParams } from 'react-router-dom';
import { Activity, BriefcaseBusiness, Building2, Check, Copy, Eye, KeyRound, Laptop, Mail, Smartphone, ShieldCheck, FileSignature, FileUser, GraduationCap, Landmark, Pencil, Save, Share2, UserRound } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';
import { useAsync } from '@/hooks/useAsync';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/hooks/useAuth';
import { AvatarButton } from '@/pages/profile/components/ProfileHero';
import { AvatarPickerModal } from '@/pages/profile/components/AvatarPickerModal';
import { ChangePasswordModal } from '@/pages/profile/components/ChangePasswordModal';
import { ActivityTimeline } from '@/components/activity/ActivityTimeline';
import { useTickets } from '@/portals/training-partner/support/supportStore';
import { facilitatorsApi, trainerApi } from '@/services/api';
import { Avatar, Button, Card, IconButton, Input, Modal, TabPanel } from '@/components/ui';
import { Skeleton } from '@/components/feedback';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { DocUpload } from '@/shared/clients/components/clientFormFields';
import { HeroMobileActions, SectionTabs } from '@/shared/clients/detail/ClientHero';
import { TabHeader } from '@/shared/clients/detail/TabHeader';
import { CodeChip } from '@/shared/clients/components/clientColumns';
import { PortfolioButton } from '@/portals/training-partner/facilitators/FacilitatorDetail';
import { TYPE_LABEL } from '@/portals/training-partner/facilitators/components/facilitatorMeta';
import { Doc, Field, Fields, SubTitle, renderSection } from '@/portals/training-partner/facilitators/components/kycSections';
import { buildPayload, emptyAddress, initialForm, validateStep } from './kyc/kycRules';
import { AddressStep, BankStep, ExperienceStep, FirmStep, PersonalStep, ProgramsStep, QualificationsStep, SocialStep, TaxStep } from './kyc/KycSteps';

/*
 * Facilitator › Account details (/account?tab=…) — laid out exactly like the Training Partner's Facilitator details
 * (hero card, section tabs on its bottom edge, one card per tab), holding the old portal's "My Account Details": its
 * 13 sections and their data, grouped into the tabs —
 *   Personal & address  1 Personal Detail · 2 Address · 9 Social Media
 *   Tax & bank          3 Tax Detail · 4 Bank Detail
 *   Qualifications      5 Qualification & Certification Detail · 7 BYLD Program Certification / Authorization
 *   Experience          6 Experience Detail
 *   Partner firm        11 Partner Firm Details
 *   Agreement           10 Agreement Detail · 12 Agreement Signature
 *   Portfolio           8 My Portfolio · 13 Coach Profile
 * The old page's edit icons sit beside the same sections: each opens that part of the KYC form, filled in (rows are
 * added / removed there). Data: approved KYC (facilitatorsApi.kyc) + agreement and coach profile (trainerApi.account).
 */
const TABS = [
  { value: 'personal', label: 'Personal & address', icon: UserRound },
  { value: 'bank', label: 'Tax & bank', icon: Landmark },
  { value: 'qualifications', label: 'Qualifications', icon: GraduationCap },
  { value: 'experience', label: 'Experience', icon: BriefcaseBusiness },
  { value: 'firm', label: 'Partner firm', icon: Building2 },
  { value: 'agreement', label: 'Agreement', icon: FileSignature },
  { value: 'portfolio', label: 'Portfolio', icon: FileUser },
  // Account details is the trainer's only profile page (no separate My Profile) — so the password change lives here
  { value: 'security', label: 'Security', icon: ShieldCheck },
  // …and their activity (My Profile's feed, but the trainer's own: programs, travel, account, tickets, sign-ins)
  { value: 'activity', label: 'Activity', icon: Activity },
];
const ACTIVITY_MODULES = {
  programs: { label: 'Programs', tone: 'blue' },
  travel: { label: 'Travel', tone: 'cyan' },
  account: { label: 'Account', tone: 'amber' },
  support: { label: 'Support', tone: 'violet' },
  security: { label: 'Security', tone: 'green' },
};

// The sections the edit icon opens (KYC form steps), with the old page's names
const EDITABLE = {
  personal: 'Personal Detail',
  address: 'Address',
  social: 'Social Media',
  tax: 'Tax Detail',
  bank: 'Bank Detail',
  qualifications: 'Qualification & Certification Detail',
  programs: 'BYLD Program Certification / Authorization Details',
  experience: 'Experience Detail',
  firm: 'Partner Firm Details',
};
const STEP_BODIES = { personal: PersonalStep, address: AddressStep, tax: TaxStep, bank: BankStep, qualifications: QualificationsStep, experience: ExperienceStep, programs: ProgramsStep, firm: FirmStep, social: SocialStep };

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const mobileOf = (m) => (m ? `+91 ${m}` : null);

// As on Facilitator details: a soft gradient wash in the card's colour (amber and green a step lighter)
const tintOf = (tone) => ({ tint: tone, softTint: tone !== 'warning' && tone !== 'success', subtleTint: tone === 'warning' || tone === 'success' });
function TabCard({ icon, tone, title, description, children }) {
  return (
    <Card {...tintOf(tone)} padding="none" className="overflow-hidden">
      <TabHeader icon={icon} tone={tone} title={title} description={description} hideTitleOnMobile className="border-b border-border" />
      <div className="divide-y divide-border">{children}</div>
    </Card>
  );
}
/** One of the old page's sections inside a tab card: its title (+ the edit icon, where the old page had one), then its details */
function Block({ title, onEdit, children }) {
  return (
    <div className="px-5 py-5 sm:px-6">
      <div className="mb-2 flex min-h-7 items-center justify-between gap-3 [&_h3]:mb-0">
        <SubTitle>{title}</SubTitle>
        {onEdit && <IconButton icon={Pencil} label={`Edit ${title}`} size="sm" onClick={onEdit} />}
      </div>
      {children}
    </div>
  );
}
const Dot = ({ className }) => (
  <span className={cn('text-text-muted/60', className)} aria-hidden="true">
    ·
  </span>
);

export default function AccountDetails() {
  const [params, setParams] = useSearchParams();
  const [version, setVersion] = useState(0);
  const { data: acc, loading } = useAsync(() => trainerApi.account(), [version]);
  const [editing, setEditing] = useState(null); // the KYC form step being edited (in a modal)
  const [coachEditing, setCoachEditing] = useState(false);
  const [portfolioInBar, setPortfolioInBar] = useState(true); // the tab bar says whether View portfolio fits at its end
  const [preview, setPreview] = useState(null);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const toast = useToast();
  // Their photo is the signed-in persona's (so a change here also shows in the header and on My Profile)
  const { user, updateUser } = useAuth();
  // Activity: their own feed + the tickets they raised (those live in the support store, so they update live)
  const allTickets = useTickets();
  const myTickets = useMemo(() => {
    const name = trainerApi.me()?.name;
    return allTickets
      .filter((t) => t.from === 'facilitator' && t.name === name)
      .map((t) => ({ id: `tk-${t.id}`, module: 'support', kind: 'create', verb: 'Raised a ticket', entity: t.subject, detail: `${t.number} · ${t.category}`, at: t.createdAt }));
  }, [allTickets]);
  const onActivity = params.get('tab') === 'activity'; // loaded only when the tab is open
  const activity = useAsync(() => (onActivity ? trainerApi.activity(myTickets) : Promise.resolve(null)), [onActivity, myTickets, version]);
  const portfolioHref = useHref(`/facilitators/${acc?.id ?? 'me'}/portfolio`);
  const openPortfolio = () => window.open(portfolioHref, '_blank', 'noopener');
  const reload = () => setVersion((v) => v + 1);

  if (loading && !acc)
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading">
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="h-80 rounded-card" />
      </div>
    );
  if (!acc) return null;

  const photo = user?.avatar ?? acc.photo;
  const k = acc.kyc;
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'personal';
  const openTab = (value) => setParams(value === 'personal' ? {} : { tab: value }, { replace: true });
  const section = (key) => renderSection(key, k, acc, setPreview);
  const editOf = (step) => () => setEditing(step);

  return (
    <div className="flex flex-col lg:flex-1">
      {/* Hero — as on Facilitator details: who they are, the section tabs joined to its bottom edge */}
      <Card tint="primary" padding="none" className="overflow-hidden rounded-b-none border-b-0">
        <div className="flex flex-col gap-5 px-5 py-6 sm:px-7 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4 sm:items-center">
            {/* As on My Profile: the turning ring, click to see the photo large → Change photo (the same avatar picker) */}
            <AvatarButton
              user={{ name: acc.name, avatar: photo }}
              onClick={() => setAvatarOpen(true)}
              size="xl"
              className="m-1"
              avatarClassName="[&>*]:size-14 [&>*]:text-lg sm:[&>*]:size-16"
            />
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-6 text-text max-sm:pr-8 sm:text-2xl sm:leading-8">{acc.name}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-text-secondary">
                <CodeChip code={k.code} />
                <span className="hidden sm:inline">{TYPE_LABEL[acc.type]}</span>
                <Dot className="hidden sm:inline" />
                {acc.address.city}
                <Dot />
                <span className="inline-flex items-center gap-1.5 font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success-main" aria-hidden="true" />
                  Active
                </span>
              </p>
            </div>
          </div>
          <HeroMobileActions actions={[{ icon: FileUser, label: 'View portfolio', onClick: openPortfolio }]} />
          {!portfolioInBar && (
            <div className="flex shrink-0 max-sm:hidden">
              <PortfolioButton onClick={openPortfolio} />
            </div>
          )}
        </div>
      </Card>
      <SectionTabs tabs={TABS} value={tab} onChange={openTab} ariaLabel="Account sections" idBase="account" onEndFit={setPortfolioInBar} end={<PortfolioButton size="sm" onClick={openPortfolio} />} />

      <TabPanel value={tab} idBase="account" key={tab} className="mt-6 min-w-0 max-sm:mt-4 lg:flex lg:flex-1 lg:flex-col lg:[&>*]:flex-1">
        {tab === 'personal' && (
          <TabCard icon={UserRound} tone="primary" title="Personal & address" description="Who you are and where you live, from your KYC.">
            <Block title="Personal detail" onEdit={editOf('personal')}>
              {section('personal')}
            </Block>
            <Block title="Address" onEdit={editOf('address')}>
              {section('address')}
            </Block>
            <Block title="Social media" onEdit={editOf('social')}>
              {section('social')}
            </Block>
          </TabCard>
        )}
        {tab === 'bank' && (
          <TabCard icon={Landmark} tone="success" title="Tax & bank" description="Where your fees are paid, and your tax details.">
            <Block title="Tax detail" onEdit={editOf('tax')}>
              {section('tax')}
            </Block>
            <Block title="Bank detail" onEdit={editOf('bank')}>
              {section('bank')}
            </Block>
          </TabCard>
        )}
        {tab === 'qualifications' && (
          <TabCard icon={GraduationCap} tone="violet" title="Qualifications" description="Your education, certifications and the programs you’re certified for.">
            <Block title="Qualification & certification detail" onEdit={editOf('qualifications')}>
              {section('qualifications')}
            </Block>
            <Block title="BYLD program certification / authorization" onEdit={editOf('programs')}>
              {k.certifications.length ? section('programs') : <Empty>No BYLD program certifications yet</Empty>}
            </Block>
          </TabCard>
        )}
        {tab === 'experience' && (
          <TabCard icon={BriefcaseBusiness} tone="info" title="Experience" description="The industries you’ve worked in, and for how long.">
            <Block title="Experience detail" onEdit={editOf('experience')}>
              {section('experience')}
            </Block>
          </TabCard>
        )}
        {tab === 'firm' && (
          <TabCard icon={Building2} tone="warning" title="Partner firm" description="The firm you work through as a channel partner.">
            <Block title="Partner firm details" onEdit={editOf('firm')}>
              {k.firm ? section('firm') : <NoFirm />}
            </Block>
          </TabCard>
        )}
        {tab === 'agreement' && (
          <TabCard icon={FileSignature} tone="primary" title="Agreement" description="The terms of your facilitator agreement, set by your Training Partner.">
            <Block title="Agreement detail">
              <Agreement a={acc.agreement} />
            </Block>
            <Block title="Agreement signature">
              <Doc onOpen={setPreview} file={acc.agreement.file} />
            </Block>
          </TabCard>
        )}
        {tab === 'portfolio' && (
          <TabCard icon={FileUser} tone="violet" title="Portfolio" description="Your shareable facilitator profile, and your coach profile.">
            <Block title="My portfolio">
              <Portfolio acc={{ ...acc, photo }} href={portfolioHref} />
            </Block>
            <Block title="Coach profile" onEdit={acc.coachProfile && !coachEditing ? () => setCoachEditing(true) : undefined}>
              <CoachProfile
                key={acc.coachProfile?.name ?? 'none'}
                file={acc.coachProfile}
                editing={coachEditing || !acc.coachProfile}
                onView={setPreview}
                onSaved={() => {
                  setCoachEditing(false);
                  reload();
                }}
                onCancel={acc.coachProfile ? () => setCoachEditing(false) : undefined}
              />
            </Block>
          </TabCard>
        )}
        {tab === 'security' && (
          // The wrapper takes the panel's height, so the card itself fits its two rows (it stretched into empty space)
          <div>
            <TabCard icon={ShieldCheck} tone="success" title="Security" description="Your password and where you’re signed in.">
              <SecurityRows changedAt={user?.passwordChangedAt} signIns={trainerApi.recentSignIns()} onChange={() => setPasswordOpen(true)} />
            </TabCard>
          </div>
        )}
        {tab === 'activity' && (
          <ActivityTimeline
            data={activity.data}
            loading={activity.loading || !activity.data}
            error={activity.error}
            onRetry={activity.reload}
            modules={ACTIVITY_MODULES}
            title="Activity"
            description="Everything you’ve done on LearnNext, newest first."
            count={activity.data?.entries.length}
            // The period summary (last 30 days + counts by type), as on My Profile — no heatmap / streak
            showHeatmap={false}
            // Pins below the sticky section tab bar (top bar + tab bar), with a gap — as on the client's Activity tab
            summaryStickyClassName="lg:top-[calc(var(--app-header-h)+6rem)]"
            lightTint
          />
        )}
      </TabPanel>

      <ChangePasswordModal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        onChanged={(next) => {
          // Only the date — the rest of what comes back is the sign-in account's profile, not the trainer's
          updateUser({ passwordChangedAt: next?.passwordChangedAt ?? new Date().toISOString() });
          trainerApi.log({ module: 'security', kind: 'password', verb: 'Changed your password', entity: '', detail: 'Verified with a one-time code' });
          toast.success('Password changed');
        }}
      />
      {editing && (
        <EditSection
          step={editing}
          acc={acc}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
      <AvatarPickerModal
        open={avatarOpen}
        onClose={() => setAvatarOpen(false)}
        user={{ ...user, name: acc.name, avatar: photo }}
        onSave={(avatar) => {
          updateUser({ avatar });
          trainerApi.log({ module: 'account', kind: 'avatar', verb: avatar ? 'Changed your' : 'Removed your', entity: 'profile picture', detail: 'Visible across LearnNext' });
          toast.success(avatar ? 'Profile picture updated' : 'Profile picture removed');
        }}
      />
    </div>
  );
}

const agoText = (ms) => {
  const min = Math.round(ms / 60e3);
  if (min < 60) return `${Math.max(1, min)} minute${min === 1 ? '' : 's'} ago`;
  const days = Math.floor(ms / 864e5);
  if (days < 1) return `${Math.round(min / 60)} hours ago`;
  if (days < 2) return 'yesterday';
  return days < 31 ? `${days} days ago` : `${Math.round(days / 30)} months ago`;
};

/**
 * Security: the password (last changed, due every 90 days as on My Profile, the OTP-verified change) and the last
 * sign-ins (device, place, when)
 */
function SecurityRows({ changedAt, signIns, onChange }) {
  const days = changedAt ? Math.floor((Date.now() - new Date(changedAt).getTime()) / 864e5) : null;
  const due = days == null || days >= 90;
  return (
    <>
      {/* Password — a section like Recent sign-ins (label, then one line), not a second icon tile under the card's
          header tile ("looks too similar") */}
      <div className="px-5 py-4 sm:px-6">
        <SubTitle>Password</SubTitle>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex min-w-0 items-center gap-3 text-[13px] text-text-secondary">
            <KeyRound className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <span>
              <span className="font-medium text-text">{days == null ? 'Never changed' : `Last changed ${agoText(Date.now() - new Date(changedAt).getTime())}`}</span>
              <span className="text-text-muted" aria-hidden="true">
                {' · '}
              </span>
              {due ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                  <span className="size-1.5 rounded-full bg-warning-main" aria-hidden="true" />
                  Change due now
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-success">
                  <span className="size-1.5 rounded-full bg-success-main" aria-hidden="true" />
                  Next change in {90 - days} days
                </span>
              )}
            </span>
          </p>
          <Button variant="secondary" size="sm" leftIcon={KeyRound} onClick={onChange} aria-haspopup="dialog" title="We’ll verify it’s you with a one-time code" className="self-start sm:self-auto">
            Change password
          </Button>
        </div>
      </div>
      {/* Recent sign-ins (picked from previews: "Password + recent sign-ins" — a lone "Last sign-in" row looked empty) */}
      {signIns?.length > 0 && (
        <div className="px-5 pb-3 pt-4 sm:px-6">
          <SubTitle>Recent sign-ins</SubTitle>
          <ul className="divide-y divide-border">
            {signIns.map((s) => {
              const Icon = s.kind === 'phone' ? Smartphone : Laptop;
              const ms = Date.now() - new Date(s.at).getTime();
              return (
                <li key={s.at} className="flex items-center gap-3 py-2.5">
                  <Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <p className="min-w-0 flex-1 text-[13px] text-text-secondary">
                    <span className="font-medium text-text">{s.device}</span>
                    {s.place && ` · ${s.place}`}
                  </p>
                  <p className="shrink-0 text-xs text-text-muted">
                    {ms < 864e5 ? agoText(ms) : formatDate(s.at, { weekday: 'short', year: new Date(s.at).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })}
                    {s.current && (
                      <span className="ml-2 inline-flex items-center gap-1.5 font-medium text-success">
                        <span className="size-1.5 rounded-full bg-success-main" aria-hidden="true" />
                        This device
                      </span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}

function Empty({ children }) {
  return <p className="rounded-xl border border-dashed border-border-strong px-4 py-4 text-center text-[13px] text-text-muted">{children}</p>;
}

/** Partner firm when they haven't added one — the old page's fields, empty */
function NoFirm() {
  return (
    <div className="flex flex-col gap-5">
      <Fields>
        {['Firm name', 'Email ID', 'Mobile no.', 'Website', 'Logo'].map((l) => (
          <Field key={l} label={l} />
        ))}
      </Fields>
      <Fields>
        {['Address line 1', 'Address line 2', 'Country', 'State', 'City', 'PIN code'].map((l) => (
          <Field key={l} label={l} />
        ))}
      </Fields>
    </div>
  );
}

/** 8 · My Portfolio — photo, name, View / Share, and the basic info it's made from */
function Portfolio({ acc, href }) {
  const [sharing, setSharing] = useState(false);
  const share = () => setSharing(true);
  // Plain facts (picked from previews, "A"): a small profile line with View / Share, then the details it's made from
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={acc.name} src={acc.photo} size="md" className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text">{acc.name}</p>
          <p className="text-xs text-text-secondary">{TYPE_LABEL[acc.type]}</p>
        </div>
        <IconButton icon={Eye} label="View portfolio" size="sm" onClick={() => window.open(href, '_blank', 'noopener')} />
        <IconButton icon={Share2} label="Share portfolio" size="sm" onClick={share} />
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Email" value={acc.email} />
        <Field label="Mobile" value={mobileOf(acc.mobile)} />
        <Field label="Industry" value={acc.industries.join(', ')} />
        <Field label="Experience" value={acc.experience != null ? `${acc.experience} yrs` : null} />
        <Field label="Rating" value={`${acc.rating ? acc.rating.score.toFixed(1) : 0}/5`} />
      </dl>
      <p className="text-xs text-text-muted">Your portfolio is made automatically from your industry experience, participant feedback and more.</p>
      <ShareModal open={sharing} onClose={() => setSharing(false)} acc={acc} url={new URL(href, window.location.origin).href} />
    </div>
  );
}

// The apps' own logos (lucide has no brand icons) — 24×24 paths
const WHATSAPP =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';
const BrandIcon = ({ path }) => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true">
    <path d={path} />
  </svg>
);

/**
 * Share › the portfolio: a preview of what people will see, the link with Copy (turns into "Copied"), and quick ways
 * to send it — email, WhatsApp, LinkedIn (each opens that app / site with the link filled in).
 */
function ShareModal({ open, onClose, acc, url }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const text = `${acc.name} — facilitator portfolio`;
  const done = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      done();
    } catch {
      // Some browsers block the clipboard API (no focus / permission) — fall back to copying the selected link
      const field = document.getElementById('portfolio-share-link');
      field?.select();
      if (field && document.execCommand('copy')) done();
      else toast.error('Couldn’t copy the link', { description: 'Select the link and copy it yourself.' });
    }
  };
  const ways = [
    { label: 'Email', icon: <Mail className="size-4" aria-hidden="true" />, tone: 'bg-chart-1/10 text-chart-1', href: `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`${text}:\n${url}`)}` },
    { label: 'WhatsApp', icon: <BrandIcon path={WHATSAPP} />, tone: 'bg-[#25D366]/12 text-[#1fa855]', href: `https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}` },
    { label: 'LinkedIn', icon: <BrandIcon path={LINKEDIN} />, tone: 'bg-[#0A66C2]/10 text-[#0A66C2] dark:text-[#5b9fe6]', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  ];
  return (
    <Modal open={open} onClose={onClose} title="Share your portfolio" description="Anyone with the link can view it." icon={Share2}>
      <div className="flex flex-col gap-5">
        {/* What they'll see */}
        <div className="flex items-center gap-3.5 rounded-xl bg-gradient-to-br from-primary/[0.07] to-chart-4/[0.05] p-4 ring-1 ring-inset ring-primary/10">
          <Avatar name={acc.name} src={acc.photo} size="lg" className="shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text">{acc.name}</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              {[TYPE_LABEL[acc.type], acc.experience != null && `${acc.experience} yrs experience`, acc.rating && `${acc.rating.score.toFixed(1)}/5 rating`].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-0.5 truncate text-xs text-text-muted">{acc.industries.join(', ')}</p>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-text">Portfolio link</p>
          <div className="flex gap-2">
            <Input id="portfolio-share-link" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Portfolio link" className="min-w-0 flex-1 text-text-secondary" />
            <IconButton
              icon={copied ? Check : Copy}
              label={copied ? 'Link copied' : 'Copy link'}
              variant="primary"
              onClick={copy}
              className={cn('shrink-0', copied && 'bg-success-main hover:bg-success-main')}
            />
            <span className="sr-only" aria-live="polite">
              {copied ? 'Link copied' : ''}
            </span>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-text-secondary">Or share by</p>
          <div className="grid grid-cols-3 gap-2">
            {ways.map((w) => (
              <a
                key={w.label}
                href={w.href}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-surface px-3 py-3 text-xs font-medium text-text transition-colors hover:border-primary/30 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus dark:bg-surface-secondary"
              >
                <span className={cn('inline-flex size-9 items-center justify-center rounded-full transition-transform group-hover:scale-105', w.tone)}>{w.icon}</span>
                {w.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/**
 * 10 · Agreement Detail — the terms the Training Partner set, as plain facts like the other tabs (picked from previews,
 * "A · Plain facts"; the boxed table + checklists read congested). Only the flight classes / hotels allowed are listed.
 */
function Agreement({ a }) {
  const days = a.end ? Math.ceil((new Date(a.end) - Date.now()) / 864e5) : null;
  const allowed = (list) => list.filter((o) => o.allowed).map((o) => o.label).join(', ');
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
      <Field label="Effective date" value={a.start ? formatDate(a.start) : null} />
      <Field label="Day-wise fee" value={<span className="tabular-nums">{inr(a.dayFee)}</span>} />
      <Field label="Feedback incentive" value={a.incentive && `${a.incentive.range} · ${a.incentive.bonus} of the day fee`} />
      <Field
        label="Days to expire"
        value={days == null ? null : <span className={cn('tabular-nums', days < 0 ? 'text-danger' : days <= 30 && 'text-warning')}>{days < 0 ? `Expired ${-days} days ago` : days}</span>}
      />
      <div className="sm:col-span-2">
        <Field label="Flights allowed" value={allowed(a.flights)} />
      </div>
      <div className="sm:col-span-2">
        <Field label="Hotels allowed" value={allowed(a.hotels)} />
      </div>
    </dl>
  );
}

/** 13 · Coach Profile — upload a PDF (max 10 MB) and Save; once saved it shows the file (edit icon to replace it) */
function CoachProfile({ file, editing, onView, onSaved, onCancel }) {
  const toast = useToast();
  const [value, setValue] = useState(file);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  if (!editing) return <Doc onOpen={onView} file={file} />;
  const save = async () => {
    setTried(true);
    if (!value) return;
    setSaving(true);
    await trainerApi.saveCoachProfile(value);
    setSaving(false);
    toast.success('Coach profile saved');
    onSaved();
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-md">
        <p className="mb-1.5 text-sm font-medium text-text">
          Upload PDF <span className="text-danger">*</span>
        </p>
        <DocUpload label="your coach profile" pdfOnly maxMb={10} value={value} onChange={setValue} error={tried && !value ? 'Upload your coach profile' : undefined} />
      </div>
      <div className="flex gap-2">
        <Button leftIcon={Save} loading={saving} onClick={save}>
          Save
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- editing a section */

/** The approved KYC (kyc() shape) → the KYC form's values, so a section opens filled in */
function toForm(k, acc, lookups) {
  const base = initialForm({ mobile: acc.mobile, address: acc.address, name: acc.name });
  const same = JSON.stringify(k.address.current) === JSON.stringify(k.address.permanent);
  const bankIn = (b, primary) => ({
    bank: b.bank,
    holder: b.holder,
    account: b.account,
    account2: b.account,
    ifsc: b.ifsc,
    branchCode: b.branchCode ?? '',
    branchName: b.branchName ?? '',
    proof: b.cheque || !b.passbook ? 'cheque' : 'passbook',
    file: b.cheque ?? b.passbook ?? null,
    primary,
  });
  const entityId = (c) => c.entityId ?? lookups.entities.find((e) => e.name === c.entity)?.id ?? '';
  return {
    ...base,
    personal: {
      dob: k.personal.dob,
      country: k.personal.country ?? 'India',
      mobile: k.personal.mobile,
      altMobile: k.personal.altMobile ?? '',
      altEmail: k.personal.altEmail ?? '',
      // The demo KYC has the signature as a picture of their name — stands in for the uploaded image
      signature: k.personal.signatureDoc ?? { name: 'Signature.png', size: 18_400, type: 'image/png', url: '/samples/sample-document.pdf' },
    },
    address: { current: { ...emptyAddress(), ...k.address.current }, same, permanent: same ? emptyAddress() : { ...emptyAddress(), ...k.address.permanent } },
    tax: { pan: k.tax.pan ?? '', panDoc: k.tax.panDoc, gst: k.tax.gst ?? '', gstDoc: k.tax.gstDoc, cin: k.tax.cin ?? '', cinDoc: k.tax.cinDoc },
    banks: [bankIn(k.banks.primary, true), ...k.banks.secondary.map((b) => bankIn(b, false))],
    qualifications: k.qualifications.map((q) => {
      const level = /^Accreditation \((.+)\)$/.exec(q.type);
      return { type: level ? 'Accreditation' : q.type, level: level?.[1] ?? '', course: q.course, college: q.college, start: String(q.start), end: String(q.end), file: q.doc ?? null };
    }),
    experience: k.experience.map((x) => ({ industry: x.industry, type: x.type, years: String(Math.floor(x.years)), months: String(Math.round((x.years % 1) * 12)) })),
    certifications: k.certifications.map((c) => {
      const eid = entityId(c);
      return {
        entityId: eid,
        subEntityId: lookups.subEntities.find((s) => s.entity === eid && s.name === c.subEntity)?.id ?? '',
        programId: lookups.programs.find((p) => p.name === c.program)?.id ?? '',
        file: c.certificate ?? null,
      };
    }),
    firm: k.firm ? { ...k.firm, website: k.firm.website ?? '', logo: k.firm.logo ?? null, address: { ...emptyAddress(), ...k.firm.address } } : base.firm,
    social: { linkedin: k.social.linkedin ?? '', facebook: k.social.facebook ?? '', twitter: k.social.twitter ?? '' },
  };
}

/** The edited section, in the kyc() shape, to save */
function patchFor(step, form, invite, lookups) {
  const out = buildPayload({ ...form, comment: '' }, invite, lookups);
  const m = form.firm;
  return {
    personal: { personal: out.personal },
    address: { address: out.address },
    tax: { tax: out.tax },
    bank: { banks: out.banks },
    qualifications: { qualifications: out.qualifications },
    experience: { experience: out.experience },
    programs: { certifications: out.certifications },
    firm: { firm: { name: m.name.trim(), email: m.email, mobile: m.mobile, website: m.website || null, logo: m.logo, address: m.address } },
    social: { social: out.social },
  }[step];
}

/** A section's edit icon: that part of the KYC form, filled in, in a modal — Save checks it as the KYC form does */
function EditSection({ step, acc, onClose, onSaved }) {
  const toast = useToast();
  const lookups = useMemo(() => facilitatorsApi.kycLookups(), []);
  const invite = { code: acc.kyc.code, name: acc.name, email: acc.email, mobile: acc.mobile, type: acc.type };
  const [form, setForm] = useState(() => toForm(acc.kyc, acc, lookups));
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const errors = validateStep(step, form, invite);
  const err = (path) => (tried ? errors[path] : undefined);
  /** set('personal', patch) · set('banks', 2, patch) — as on the KYC form */
  const set = (key, a, b) =>
    setForm((x) => {
      const cur = x[key];
      if (typeof a === 'number') return { ...x, [key]: cur.map((item, i) => (i === a ? { ...item, ...b } : item)) };
      return { ...x, [key]: { ...cur, ...a } };
    });
  const save = async () => {
    setTried(true);
    if (Object.keys(errors).length) return;
    setSaving(true);
    try {
      await trainerApi.saveKyc(patchFor(step, form, invite, lookups));
      toast.success(`${EDITABLE[step]} saved`);
      onSaved();
    } catch (e) {
      toast.error('Couldn’t save', { description: e.message });
      setSaving(false);
    }
  };
  const Body = STEP_BODIES[step];
  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      title={`Edit ${EDITABLE[step]}`}
      icon={Pencil}
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button leftIcon={Save} loading={saving} onClick={save}>
            Save
          </Button>
        </>
      }
    >
      <Body f={form} set={set} setF={setForm} err={err} invite={invite} lookups={lookups} />
    </Modal>
  );
}
