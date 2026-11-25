import { Plus, Star, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';
import { Button, Checkbox, DatePicker, FormField, IconButton, Input, SearchableSelect, SegmentedControl, Select, Textarea } from '@/components/ui';
import { DocUpload } from '@/shared/clients/components/clientFormFields';
import {
  ACCREDITATION_LEVELS,
  DOB_MAX,
  EDUCATION_TYPES,
  MAX_BANKS,
  YEARS,
  emptyBank,
  emptyCertification,
  emptyExperience,
  emptyQualification,
} from './kycRules';

/*
 * The KYC form's step bodies. Each gets { f, set, setF, err, invite, lookups }:
 *   set(section, patch)         merge into an object section (personal, tax, firm…)
 *   set(list, index, patch)     merge into one item of a list (banks, qualifications…)
 *   setF(fn)                    any other change to the whole form (add / remove items)
 *   err(path)                   the field's error, once Save & continue has been pressed
 * Repeatable items (bank accounts, qualifications…) are divided sections in the one card, not boxes in boxes.
 */
const GRID = 'grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2';

const digits = (v) => v.replace(/\D/g, '');
const code = (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Native select for short lists, searchable one for long lists — both take (value) => … */
function Choice({ options, value, onChange, placeholder, search, disabled }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  if (search) return <SearchableSelect options={opts} value={value} onChange={(v) => onChange(v ?? '')} placeholder={placeholder} disabled={disabled} />;
  return <Select options={opts} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />;
}

/** Small uppercase label over a group of fields */
function GroupLabel({ children }) {
  return <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">{children}</p>;
}

/** One repeatable item: a title row (+ optional extra and Remove) over its fields; items after the first get a divider */
function Item({ title, extra, onRemove, children }) {
  return (
    <section className="border-border pt-5 first:pt-0 [&:not(:first-child)]:border-t">
      <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
        <p className="flex items-center gap-3 text-sm font-semibold text-text">
          {title}
          {extra}
        </p>
        {onRemove && <IconButton icon={Trash2} label={`Remove ${title.toLowerCase()}`} size="sm" onClick={onRemove} className="hover:bg-danger-soft hover:text-danger" />}
      </div>
      {children}
    </section>
  );
}

function AddButton({ children, onClick }) {
  return (
    <Button variant="outline" leftIcon={Plus} onClick={onClick} className="w-full border-dashed">
      {children}
    </Button>
  );
}

/** Address line 1 / 2, country → state → city, PIN */
function AddressFields({ a, at, onChange, err, geo }) {
  const states = Object.keys(geo[a.country] ?? {});
  const cities = geo[a.country]?.[a.state] ?? [];
  return (
    <div className={GRID}>
      <FormField label="Address line 1" required error={err(`${at}.line1`)}>
        <Input placeholder="House / flat no., street" maxLength={120} value={a.line1} onChange={(e) => onChange({ line1: e.target.value })} />
      </FormField>
      <FormField label="Address line 2" optional>
        <Input placeholder="Area, landmark" maxLength={120} value={a.line2} onChange={(e) => onChange({ line2: e.target.value })} />
      </FormField>
      <FormField label="Country" required error={err(`${at}.country`)}>
        <Choice search options={Object.keys(geo)} value={a.country} onChange={(v) => onChange({ country: v, state: '', city: '' })} placeholder="Select country" />
      </FormField>
      <FormField label="State" required error={err(`${at}.state`)}>
        <Choice search options={states} value={a.state} onChange={(v) => onChange({ state: v, city: '' })} placeholder={a.country ? 'Select state' : 'Pick a country first'} disabled={!a.country} />
      </FormField>
      <FormField label="City" required error={err(`${at}.city`)}>
        <Choice search options={cities} value={a.city} onChange={(v) => onChange({ city: v })} placeholder={a.state ? 'Select city' : 'Pick a state first'} disabled={!a.state} />
      </FormField>
      <FormField label="PIN code" required error={err(`${at}.pin`)}>
        <Input inputMode="numeric" maxLength={6} placeholder="e.g. 110001" value={a.pin} onChange={(e) => onChange({ pin: digits(e.target.value) })} />
      </FormField>
    </div>
  );
}

/* ------------------------------------------------------------------ 1 · Personal */
export function PersonalStep({ f, set, err, invite, lookups }) {
  const p = f.personal;
  return (
    <div className={GRID}>
      <FormField label="Facilitator code" helper="Given to you by your Training Partner">
        <Input value={invite.code} disabled />
      </FormField>
      <FormField label="Name">
        <Input value={invite.name} disabled />
      </FormField>
      <FormField label="Date of birth" required error={err('personal.dob')}>
        <DatePicker value={p.dob ? new Date(p.dob) : null} onChange={(d) => set('personal', { dob: d ? d.toISOString() : '' })} maxDate={DOB_MAX} pickMonthYear placeholder="DD-MM-YYYY" />
      </FormField>
      <FormField label="Country" required>
        <Choice search options={Object.keys(lookups.geo)} value={p.country} onChange={(v) => set('personal', { country: v })} />
      </FormField>
      <FormField label="Mobile number" required error={err('personal.mobile')}>
        <Input inputMode="numeric" maxLength={10} value={p.mobile} onChange={(e) => set('personal', { mobile: digits(e.target.value) })} />
      </FormField>
      <FormField label="Alternate mobile number" optional error={err('personal.altMobile')}>
        <Input inputMode="numeric" maxLength={10} placeholder="Another number we can reach you on" value={p.altMobile} onChange={(e) => set('personal', { altMobile: digits(e.target.value) })} />
      </FormField>
      <FormField label="Email address">
        <Input value={invite.email} disabled />
      </FormField>
      <FormField label="Alternate email address" optional error={err('personal.altEmail')}>
        <Input type="email" placeholder="you@example.com" maxLength={120} value={p.altEmail} onChange={(e) => set('personal', { altEmail: e.target.value.trim() })} />
      </FormField>
      <FormField label="Signature" required helper="A photo or scan of your signature" className="sm:col-span-2">
        <DocUpload label="your signature" imagesOnly maxMb={2} value={p.signature} onChange={(v) => set('personal', { signature: v })} error={err('personal.signature')} />
      </FormField>
    </div>
  );
}

/* ------------------------------------------------------------------ 2 · Address */
export function AddressStep({ f, set, err, lookups }) {
  const a = f.address;
  return (
    <div className="flex flex-col gap-6">
      <section>
        <GroupLabel>Current address</GroupLabel>
        <AddressFields a={a.current} at="address.current" err={err} geo={lookups.geo} onChange={(patch) => set('address', { current: { ...a.current, ...patch } })} />
      </section>
      <Checkbox checked={a.same} onChange={(e) => set('address', { same: e.target.checked })} label="My permanent address is the same as my current address" />
      {!a.same && (
        <section className="motion-safe:animate-fade-in">
          <GroupLabel>Permanent address</GroupLabel>
          <AddressFields a={a.permanent} at="address.permanent" err={err} geo={lookups.geo} onChange={(patch) => set('address', { permanent: { ...a.permanent, ...patch } })} />
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ 3 · Tax */
export function TaxStep({ f, set, err, invite }) {
  const t = f.tax;
  const firm = invite.type !== 'facilitator';
  return (
    <div className={GRID}>
      <FormField label="PAN number" required error={err('tax.pan')}>
        <Input placeholder="e.g. ABCDE1234F" maxLength={10} value={t.pan} onChange={(e) => set('tax', { pan: code(e.target.value) })} />
      </FormField>
      <FormField label="PAN card" required>
        <DocUpload label="PAN card" value={t.panDoc} onChange={(v) => set('tax', { panDoc: v })} error={err('tax.panDoc')} />
      </FormField>
      <FormField label="GST number" optional helper="Only if you’re registered for GST" error={err('tax.gst')}>
        <Input placeholder="e.g. 07ABCDE1234F1Z5" maxLength={15} value={t.gst} onChange={(e) => set('tax', { gst: code(e.target.value) })} />
      </FormField>
      <FormField label="GST certificate" required={Boolean(t.gst)} optional={!t.gst}>
        <DocUpload label="GST certificate" value={t.gstDoc} onChange={(v) => set('tax', { gstDoc: v })} error={err('tax.gstDoc')} disabled={!t.gst} disabledHint="Enter your GST number first" />
      </FormField>
      <FormField
        label="CIN number"
        required={firm}
        optional={!firm}
        helper={firm ? 'Your firm’s Corporate Identification Number' : 'Only for registered companies'}
        error={err('tax.cin')}
      >
        <Input placeholder="e.g. U80100DL2015PTC123456" maxLength={21} value={t.cin} onChange={(e) => set('tax', { cin: code(e.target.value) })} />
      </FormField>
      <FormField label="Certificate of incorporation" required={Boolean(t.cin)} optional={!t.cin}>
        <DocUpload label="certificate" value={t.cinDoc} onChange={(v) => set('tax', { cinDoc: v })} error={err('tax.cinDoc')} disabled={!t.cin} disabledHint="Enter your CIN first" />
      </FormField>
    </div>
  );
}

/* ------------------------------------------------------------------ 4 · Bank */
export function BankStep({ f, set, setF, err, lookups }) {
  const makePrimary = (i) => setF((x) => ({ ...x, banks: x.banks.map((b, j) => ({ ...b, primary: j === i })) }));
  const remove = (i) =>
    setF((x) => {
      const rest = x.banks.filter((_, j) => j !== i);
      // Removing the primary account makes the first one left primary
      return { ...x, banks: rest.some((b) => b.primary) ? rest : rest.map((b, j) => ({ ...b, primary: j === 0 })) };
    });
  return (
    <div className="flex flex-col gap-5">
      {f.banks.map((b, i) => {
        const at = `banks.${i}`;
        return (
          <Item
            key={i}
            title={f.banks.length > 1 ? `Account ${i + 1}` : 'Bank account'}
            extra={
              b.primary ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-text">
                  <Star className="size-3.5 fill-current" aria-hidden="true" />
                  Primary
                </span>
              ) : (
                <Button variant="link" size="xs" onClick={() => makePrimary(i)} className="text-xs">
                  Make primary
                </Button>
              )
            }
            onRemove={f.banks.length > 1 ? () => remove(i) : undefined}
          >
            <div className={GRID}>
              <FormField label="Bank name" required error={err(`${at}.bank`)}>
                <Choice search options={lookups.banks} value={b.bank} onChange={(v) => set('banks', i, { bank: v })} placeholder="Select bank name" />
              </FormField>
              <FormField label="Account holder name" required error={err(`${at}.holder`)}>
                <Input maxLength={120} value={b.holder} onChange={(e) => set('banks', i, { holder: e.target.value })} />
              </FormField>
              <FormField label="Bank account no." required error={err(`${at}.account`)}>
                <Input inputMode="numeric" maxLength={18} value={b.account} onChange={(e) => set('banks', i, { account: digits(e.target.value) })} />
              </FormField>
              <FormField label="Confirm account no." required error={err(`${at}.account2`)}>
                {/* Typed again, not pasted — so a typo in the first one gets caught */}
                <Input inputMode="numeric" maxLength={18} value={b.account2} onChange={(e) => set('banks', i, { account2: digits(e.target.value) })} onPaste={(e) => e.preventDefault()} />
              </FormField>
              <FormField label="IFSC code" required error={err(`${at}.ifsc`)}>
                <Input placeholder="e.g. HDFC0000572" maxLength={11} value={b.ifsc} onChange={(e) => set('banks', i, { ifsc: code(e.target.value) })} />
              </FormField>
              <FormField label="Branch code" optional>
                <Input maxLength={20} value={b.branchCode} onChange={(e) => set('banks', i, { branchCode: e.target.value.toUpperCase() })} />
              </FormField>
              <FormField label="Branch name" optional className="sm:col-span-2">
                <Input placeholder="e.g. Sector 44, Gurugram" maxLength={120} value={b.branchName} onChange={(e) => set('banks', i, { branchName: e.target.value })} />
              </FormField>
              <FormField label="Proof of account" required className="sm:col-span-2">
                <div className="flex flex-col gap-1">
                  <SegmentedControl
                    size="sm"
                    ariaLabel="Proof of account"
                    tabs={[
                      { value: 'cheque', label: 'Cancelled cheque photo' },
                      { value: 'passbook', label: 'Passbook photo' },
                    ]}
                    value={b.proof}
                    onChange={(v) => set('banks', i, { proof: v })}
                    className="self-start"
                  />
                  <DocUpload label={b.proof === 'cheque' ? 'cancelled cheque' : 'passbook photo'} value={b.file} onChange={(v) => set('banks', i, { file: v })} error={err(`${at}.file`)} />
                </div>
              </FormField>
            </div>
          </Item>
        );
      })}
      {f.banks.length < MAX_BANKS && <AddButton onClick={() => setF((x) => ({ ...x, banks: [...x.banks, emptyBank(false)] }))}>Add another bank account</AddButton>}
    </div>
  );
}

/* ------------------------------------------------------------------ 5 · Qualifications */
export function QualificationsStep({ f, set, setF, err }) {
  return (
    <div className="flex flex-col gap-5">
      {f.qualifications.map((q, i) => {
        const at = `qualifications.${i}`;
        return (
          <Item
            key={i}
            title={`Qualification ${i + 1}`}
            onRemove={f.qualifications.length > 1 ? () => setF((x) => ({ ...x, qualifications: x.qualifications.filter((_, j) => j !== i) })) : undefined}
          >
            <div className={GRID}>
              <FormField label="Education type" required error={err(`${at}.type`)}>
                <Choice options={EDUCATION_TYPES} value={q.type} onChange={(v) => set('qualifications', i, { type: v, level: '' })} placeholder="Education type" />
              </FormField>
              {q.type === 'Accreditation' ? (
                <FormField label="Accreditation level" required error={err(`${at}.level`)}>
                  <Choice options={ACCREDITATION_LEVELS} value={q.level} onChange={(v) => set('qualifications', i, { level: v })} placeholder="Choose level" />
                </FormField>
              ) : (
                <span className="max-sm:hidden" />
              )}
              <FormField label="Course name" required error={err(`${at}.course`)}>
                <Input placeholder="e.g. MBA, ICF Coaching" maxLength={120} value={q.course} onChange={(e) => set('qualifications', i, { course: e.target.value })} />
              </FormField>
              <FormField label="College / institute" required error={err(`${at}.college`)}>
                <Input maxLength={120} value={q.college} onChange={(e) => set('qualifications', i, { college: e.target.value })} />
              </FormField>
              <FormField label="Course start year" required error={err(`${at}.start`)}>
                <Choice options={YEARS} value={q.start} onChange={(v) => set('qualifications', i, { start: v })} placeholder="Choose start year" />
              </FormField>
              <FormField label="Course end year" required error={err(`${at}.end`)}>
                <Choice options={YEARS} value={q.end} onChange={(v) => set('qualifications', i, { end: v })} placeholder="Choose end year" />
              </FormField>
              <FormField label="Supporting document" optional className="sm:col-span-2">
                <DocUpload label="certificate or marksheet" value={q.file} onChange={(v) => set('qualifications', i, { file: v })} />
              </FormField>
            </div>
          </Item>
        );
      })}
      <AddButton onClick={() => setF((x) => ({ ...x, qualifications: [...x.qualifications, emptyQualification()] }))}>Add another qualification</AddButton>
    </div>
  );
}

/* ------------------------------------------------------------------ 6 · Experience */
const YEAR_OPTIONS = Array.from({ length: 41 }, (_, n) => ({ value: String(n), label: `${n} ${n === 1 ? 'year' : 'years'}` }));
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, n) => ({ value: String(n), label: `${n} ${n === 1 ? 'month' : 'months'}` }));

export function ExperienceStep({ f, set, setF, err, lookups }) {
  return (
    <div className="flex flex-col gap-5">
      {f.experience.map((x, i) => {
        const at = `experience.${i}`;
        return (
          <Item key={i} title={`Industry ${i + 1}`} onRemove={f.experience.length > 1 ? () => setF((y) => ({ ...y, experience: y.experience.filter((_, j) => j !== i) })) : undefined}>
            <div className={GRID}>
              <FormField label="Industry type" required error={err(`${at}.industry`)}>
                <Choice search options={lookups.industries} value={x.industry} onChange={(v) => set('experience', i, { industry: v })} placeholder="Select industry type" />
              </FormField>
              <FormField label="Experience type" required error={err(`${at}.type`)}>
                <Choice options={['Fresher', 'Experienced']} value={x.type} onChange={(v) => set('experience', i, { type: v })} placeholder="Select experience type" />
              </FormField>
              {x.type === 'Experienced' && (
                <FormField label="How long" required error={err(`${at}.years`)} className="sm:col-span-2">
                  <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                    <Choice options={YEAR_OPTIONS} value={x.years} onChange={(v) => set('experience', i, { years: v })} placeholder="Years" />
                    <Choice options={MONTH_OPTIONS} value={x.months} onChange={(v) => set('experience', i, { months: v })} placeholder="Months" />
                  </div>
                </FormField>
              )}
            </div>
          </Item>
        );
      })}
      <AddButton onClick={() => setF((y) => ({ ...y, experience: [...y.experience, emptyExperience()] }))}>Add another industry</AddButton>
    </div>
  );
}

/* ------------------------------------------------------------------ 7 · BYLD certifications */
export function ProgramsStep({ f, set, setF, err, lookups }) {
  return (
    <div className="flex flex-col gap-5">
      {f.certifications.length === 0 && (
        <p className="rounded-xl border border-dashed border-border-strong px-4 py-5 text-center text-sm text-text-secondary">
          Certified or authorised to run a BYLD program? Add it here. You can skip this if not.
        </p>
      )}
      {f.certifications.map((c, i) => {
        const at = `certifications.${i}`;
        const subs = lookups.subEntities.filter((s) => s.entity === c.entityId).map((s) => ({ value: s.id, label: s.name }));
        const programs = lookups.programs.filter((p) => p.entity === c.entityId).map((p) => ({ value: p.id, label: p.name }));
        return (
          <Item key={i} title={`Certification ${i + 1}`} onRemove={() => setF((x) => ({ ...x, certifications: x.certifications.filter((_, j) => j !== i) }))}>
            <div className={GRID}>
              <FormField label="Entity" required error={err(`${at}.entityId`)}>
                <Choice
                  search
                  options={lookups.entities.map((e) => ({ value: e.id, label: e.name }))}
                  value={c.entityId}
                  onChange={(v) => set('certifications', i, { entityId: v, subEntityId: '', programId: '' })}
                  placeholder="Select entity"
                />
              </FormField>
              <FormField label="Sub-entity" required error={err(`${at}.subEntityId`)}>
                <Choice search options={subs} value={c.subEntityId} onChange={(v) => set('certifications', i, { subEntityId: v })} placeholder={c.entityId ? 'Select sub-entity' : 'Pick an entity first'} disabled={!c.entityId} />
              </FormField>
              <FormField label="Program" required error={err(`${at}.programId`)} className="sm:col-span-2">
                <Choice
                  search
                  options={programs}
                  value={c.programId}
                  onChange={(v) => set('certifications', i, { programId: v })}
                  placeholder={!c.entityId ? 'Pick an entity first' : programs.length ? 'Select program' : 'No programs for this entity yet'}
                  disabled={!c.entityId || !programs.length}
                />
              </FormField>
              <FormField label="Certificate" optional className="sm:col-span-2">
                <DocUpload label="certificate" value={c.file} onChange={(v) => set('certifications', i, { file: v })} />
              </FormField>
            </div>
          </Item>
        );
      })}
      <AddButton onClick={() => setF((x) => ({ ...x, certifications: [...x.certifications, emptyCertification()] }))}>Add a BYLD certification</AddButton>
    </div>
  );
}

/* ------------------------------------------------------------------ Partner firm (channel partners only) */
export function FirmStep({ f, set, err, lookups }) {
  const m = f.firm;
  return (
    <div className="flex flex-col gap-6">
      <div className={GRID}>
        <FormField label="Firm name" required error={err('firm.name')}>
          <Input maxLength={120} value={m.name} onChange={(e) => set('firm', { name: e.target.value })} />
        </FormField>
        <FormField label="Email (head office)" required error={err('firm.email')}>
          <Input type="email" maxLength={120} value={m.email} onChange={(e) => set('firm', { email: e.target.value.trim() })} />
        </FormField>
        <FormField label="Mobile no." required error={err('firm.mobile')}>
          <Input inputMode="numeric" maxLength={10} value={m.mobile} onChange={(e) => set('firm', { mobile: digits(e.target.value) })} />
        </FormField>
        <FormField label="Website" optional error={err('firm.website')}>
          <Input placeholder="www.yourfirm.com" maxLength={120} value={m.website} onChange={(e) => set('firm', { website: e.target.value.trim() })} />
        </FormField>
        <FormField label="Logo" required className="sm:col-span-2">
          <DocUpload label="your firm’s logo" imagesOnly maxMb={2} value={m.logo} onChange={(v) => set('firm', { logo: v })} error={err('firm.logo')} />
        </FormField>
      </div>
      <section>
        <GroupLabel>Firm address</GroupLabel>
        <AddressFields a={m.address} at="firm.address" err={err} geo={lookups.geo} onChange={(patch) => set('firm', { address: { ...m.address, ...patch } })} />
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ Social */
const SOCIAL = [
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/…'],
  ['facebook', 'Facebook', 'https://www.facebook.com/…'],
  ['twitter', 'X / Twitter', 'https://x.com/…'],
];

export function SocialStep({ f, set, err }) {
  return (
    <div className="flex flex-col gap-5 sm:max-w-xl">
      {SOCIAL.map(([key, label, placeholder]) => (
        <FormField key={key} label={label} optional error={err(`social.${key}`)}>
          <Input placeholder={placeholder} maxLength={200} value={f.social[key]} onChange={(e) => set('social', { [key]: e.target.value.trim() })} />
        </FormField>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Review & send */
const addressLine = (a) => [a.line1, a.line2, a.city, a.state, a.pin, a.country].filter(Boolean).join(', ');
const nameOf = (list, id) => list.find((x) => x.id === id)?.name ?? '—';

export function ReviewStep({ f, set, err, invite, steps, onEdit, lookups }) {
  const indexOf = (key) => steps.findIndex((s) => s.key === key);
  const primary = f.banks.find((b) => b.primary) ?? f.banks[0];
  const groups = [
    {
      key: 'personal',
      rows: [
        ['Name', invite.name],
        ['Date of birth', f.personal.dob ? formatDate(f.personal.dob) : '—'],
        ['Mobile', `+91 ${f.personal.mobile}`],
        ['Email', invite.email],
        ['Signature', f.personal.signature?.name ?? '—'],
      ],
    },
    {
      key: 'address',
      rows: [
        ['Current', addressLine(f.address.current)],
        ['Permanent', f.address.same ? 'Same as current' : addressLine(f.address.permanent)],
      ],
    },
    {
      key: 'tax',
      rows: [
        ['PAN', f.tax.pan],
        ['GST', f.tax.gst || 'Not registered'],
        ['CIN', f.tax.cin || '—'],
      ],
    },
    {
      key: 'bank',
      rows: [
        ['Primary', `${primary.bank} · ${primary.account} · ${primary.ifsc}`],
        ['Accounts', String(f.banks.length)],
      ],
    },
    { key: 'qualifications', rows: f.qualifications.map((q) => [q.type === 'Accreditation' ? `Accreditation (${q.level})` : q.type, `${q.course}, ${q.college} (${q.start}–${q.end})`]) },
    { key: 'experience', rows: f.experience.map((x) => [x.industry, x.type === 'Fresher' ? 'Fresher' : `${x.years || 0} yrs ${x.months || 0} mos`]) },
    {
      key: 'programs',
      rows: f.certifications.length ? f.certifications.map((c) => [nameOf(lookups.entities, c.entityId), nameOf(lookups.programs, c.programId)]) : [['BYLD programs', 'None added']],
    },
    ...(indexOf('firm') >= 0
      ? [
          {
            key: 'firm',
            rows: [
              ['Firm', f.firm.name],
              ['Contact', `${f.firm.email} · +91 ${f.firm.mobile}`],
            ],
          },
        ]
      : []),
    {
      key: 'social',
      rows: [
        ['LinkedIn', f.social.linkedin || '—'],
        ['Facebook', f.social.facebook || '—'],
        ['X / Twitter', f.social.twitter || '—'],
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* What they filled in, step by step — divided sections in two columns, each with Edit to jump back */}
      <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
        {groups.map((g) => {
          const step = steps[indexOf(g.key)];
          return (
            <section key={g.key} className="border-b border-border py-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-text">
                  <step.icon className="size-4 text-text-muted" aria-hidden="true" />
                  {step.label}
                </p>
                <Button variant="link" size="xs" onClick={() => onEdit(indexOf(g.key))} className="text-xs">
                  Edit
                </Button>
              </div>
              <dl className="flex flex-col gap-1.5">
                {g.rows.map(([label, value], n) => (
                  <div key={n} className="flex gap-3 text-xs">
                    <dt className="w-24 shrink-0 text-text-muted">{label}</dt>
                    <dd className="min-w-0 break-words text-text">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
      <FormField label="Comment" required error={err('comment')} helper="A note for your Training Partner — e.g. anything they should know while reviewing">
        <Textarea rows={3} maxLength={500} showCount value={f.comment} onChange={(e) => set('comment', e.target.value)} />
      </FormField>
      <div className={cn('rounded-xl border p-4', err('agree') ? 'border-danger/40 bg-danger-soft/30' : 'border-border-strong/60')}>
        <Checkbox checked={f.agree} onChange={(e) => set('agree', e.target.checked)} label={`I, ${invite.name}, confirm these details are correct and the documents are mine.`} />
        {err('agree') && (
          <p className="mt-2 text-xs text-danger" role="alert">
            {err('agree')}
          </p>
        )}
      </div>
    </div>
  );
}
