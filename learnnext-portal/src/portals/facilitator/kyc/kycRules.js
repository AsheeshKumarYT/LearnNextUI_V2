/**
 * The facilitator's KYC form (/kyc/:id): its steps, empty values, per-step checks and what gets sent.
 * Copied from the reference build — see docs/facilitator-kyc-spec.md.
 */
import { Award, BriefcaseBusiness, Building2, GraduationCap, Landmark, MapPin, ReceiptText, Share2, ShieldCheck, UserRound } from 'lucide-react';

export const KYC_STEPS = [
  { key: 'personal', tone: 'primary', label: 'Personal details', icon: UserRound, description: 'Who you are and how to reach you' },
  { key: 'address', tone: 'info', label: 'Address', icon: MapPin, description: 'Current and permanent address' },
  { key: 'tax', tone: 'warning', label: 'Tax details', icon: ReceiptText, description: 'PAN, GST and CIN with their documents' },
  { key: 'bank', tone: 'success', label: 'Bank details', icon: Landmark, description: 'Where your payments go — one primary account' },
  { key: 'qualifications', tone: 'violet', label: 'Qualifications', icon: GraduationCap, description: 'Degrees, certifications and accreditations' },
  { key: 'experience', tone: 'info', label: 'Experience', icon: BriefcaseBusiness, description: 'Industries you’ve worked in' },
  { key: 'programs', tone: 'violet', label: 'BYLD certifications', icon: Award, description: 'BYLD programs you’re certified or authorised for' },
  { key: 'firm', tone: 'warning', label: 'Partner firm', icon: Building2, description: 'Your firm’s details', partnerOnly: true },
  { key: 'social', tone: 'primary', label: 'Social media', icon: Share2, description: 'Where people can find you' },
  { key: 'review', tone: 'success', label: 'Review & send', icon: ShieldCheck, description: 'Check everything and send for approval' },
];

/** The steps for this invite: Partner firm only for channel partners (not individual facilitators) */
export const stepsFor = (type) => KYC_STEPS.filter((s) => !s.partnerOnly || type !== 'facilitator');

const PAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const GST = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;
const CIN = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const MOBILE = /^[6-9][0-9]{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK = /^https?:\/\/\S+\.\S+/i;
const WEBSITE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i;

/** Latest date of birth allowed: 18 years ago */
export const DOB_MAX = new Date(new Date().setFullYear(new Date().getFullYear() - 18));
const THIS_YEAR = new Date().getFullYear();
/** Course years: this year back to 1960 */
export const YEARS = Array.from({ length: THIS_YEAR - 1959 }, (_, i) => String(THIS_YEAR - i));
export const EDUCATION_TYPES = ['Graduation', 'Post Graduation', 'Certification', 'Doctorate', 'Accreditation'];
export const ACCREDITATION_LEVELS = ['ACC', 'PCC', 'MCC', 'Level 1', 'Level 2'];
export const MAX_BANKS = 4;

export const emptyAddress = () => ({ line1: '', line2: '', country: 'India', state: '', city: '', pin: '' });
export const emptyBank = (primary = false) => ({ bank: '', holder: '', account: '', account2: '', ifsc: '', branchCode: '', branchName: '', proof: 'cheque', file: null, primary });
export const emptyQualification = () => ({ type: '', level: '', course: '', college: '', start: '', end: '', file: null });
export const emptyExperience = () => ({ industry: '', type: '', years: '', months: '' });
export const emptyCertification = () => ({ entityId: '', subEntityId: '', programId: '', file: null });

/** A new form, filled in from the invite where it can be (mobile, address, account holder) */
export function initialForm(invite) {
  const a = invite.address ?? {};
  return {
    personal: { dob: '', country: 'India', mobile: invite.mobile ?? '', altMobile: '', altEmail: '', signature: null },
    address: { current: { ...emptyAddress(), line1: a.line1 ?? '', line2: a.line2 ?? '', state: a.state ?? '', city: a.city ?? '' }, same: true, permanent: emptyAddress() },
    tax: { pan: '', panDoc: null, gst: '', gstDoc: null, cin: '', cinDoc: null },
    banks: [{ ...emptyBank(true), holder: invite.name }],
    qualifications: [emptyQualification()],
    experience: [emptyExperience()],
    certifications: [],
    firm: { name: '', email: '', mobile: '', website: '', logo: null, address: emptyAddress() },
    social: { linkedin: '', facebook: '', twitter: '' },
    comment: '',
    agree: false,
  };
}

function checkAddress(a, at, e) {
  if (!a.line1.trim()) e[`${at}.line1`] = 'Enter the address';
  if (!a.country) e[`${at}.country`] = 'Choose the country';
  if (!a.state) e[`${at}.state`] = 'Choose the state';
  if (!a.city) e[`${at}.city`] = 'Choose the city';
  if (!/^[0-9]{5,6}$/.test(a.pin)) e[`${at}.pin`] = 'Enter the PIN code';
}

/** One step's problems: { 'path.to.field': message } — empty when the step is fine */
export function validateStep(key, f, invite) {
  const e = {};
  if (key === 'personal') {
    const p = f.personal;
    if (!p.dob) e['personal.dob'] = 'Pick your date of birth';
    if (!MOBILE.test(p.mobile)) e['personal.mobile'] = 'Enter a 10-digit mobile number';
    if (p.altMobile && !MOBILE.test(p.altMobile)) e['personal.altMobile'] = 'Enter a 10-digit mobile number';
    if (p.altEmail && !EMAIL.test(p.altEmail)) e['personal.altEmail'] = 'Enter a valid email';
    else if (p.altEmail && p.altEmail.toLowerCase() === invite.email.toLowerCase()) e['personal.altEmail'] = 'Use a different email from your main one';
    if (!p.signature) e['personal.signature'] = 'Upload an image of your signature';
  }
  if (key === 'address') {
    checkAddress(f.address.current, 'address.current', e);
    if (!f.address.same) checkAddress(f.address.permanent, 'address.permanent', e);
  }
  if (key === 'tax') {
    const t = f.tax;
    if (!PAN.test(t.pan)) e['tax.pan'] = 'PAN is 10 characters, like ABCDE1234F';
    if (!t.panDoc) e['tax.panDoc'] = 'Upload your PAN card';
    if (t.gst && !GST.test(t.gst)) e['tax.gst'] = 'GSTIN is 15 characters, like 07ABCDE1234F1Z5';
    if (t.gst && !t.gstDoc) e['tax.gstDoc'] = 'Upload your GST certificate';
    if (invite.type !== 'facilitator' && !t.cin) e['tax.cin'] = 'Enter your firm’s CIN';
    if (t.cin && !CIN.test(t.cin)) e['tax.cin'] = 'CIN is 21 characters, like U80100DL2015PTC123456';
    if (t.cin && !t.cinDoc) e['tax.cinDoc'] = 'Upload the certificate of incorporation';
  }
  if (key === 'bank') {
    f.banks.forEach((b, i) => {
      const at = `banks.${i}`;
      if (!b.bank) e[`${at}.bank`] = 'Choose the bank';
      if (!b.holder.trim()) e[`${at}.holder`] = 'Enter the name on the account';
      if (!/^[0-9]{9,18}$/.test(b.account)) e[`${at}.account`] = 'Account numbers have 9 to 18 digits';
      else if (b.account !== b.account2) e[`${at}.account2`] = 'The account numbers don’t match';
      if (!IFSC.test(b.ifsc)) e[`${at}.ifsc`] = 'IFSC is 11 characters, like HDFC0000572';
      if (!b.file) e[`${at}.file`] = `Upload the ${b.proof === 'cheque' ? 'cancelled cheque' : 'passbook'} photo`;
    });
  }
  if (key === 'qualifications') {
    f.qualifications.forEach((q, i) => {
      const at = `qualifications.${i}`;
      if (!q.type) e[`${at}.type`] = 'Choose the education type';
      if (q.type === 'Accreditation' && !q.level) e[`${at}.level`] = 'Choose the level';
      if (!q.course.trim()) e[`${at}.course`] = 'Enter the course name';
      if (!q.college.trim()) e[`${at}.college`] = 'Enter the college or institute';
      if (!q.start) e[`${at}.start`] = 'Choose the start year';
      if (!q.end) e[`${at}.end`] = 'Choose the end year';
      else if (q.start && Number(q.end) < Number(q.start)) e[`${at}.end`] = 'Can’t be before the start year';
    });
  }
  if (key === 'experience') {
    f.experience.forEach((x, i) => {
      const at = `experience.${i}`;
      if (!x.industry) e[`${at}.industry`] = 'Choose the industry';
      else if (f.experience.findIndex((y) => y.industry === x.industry) !== i) e[`${at}.industry`] = 'You’ve added this industry already';
      if (!x.type) e[`${at}.type`] = 'Choose the experience type';
      if (x.type === 'Experienced' && !Number(x.years) && !Number(x.months)) e[`${at}.years`] = 'Enter how long';
    });
  }
  if (key === 'programs') {
    f.certifications.forEach((c, i) => {
      const at = `certifications.${i}`;
      if (!c.entityId) e[`${at}.entityId`] = 'Choose the entity';
      if (!c.subEntityId) e[`${at}.subEntityId`] = 'Choose the sub-entity';
      if (!c.programId) e[`${at}.programId`] = 'Choose the program';
    });
  }
  if (key === 'firm') {
    const m = f.firm;
    if (!m.name.trim()) e['firm.name'] = 'Enter the firm name';
    if (!EMAIL.test(m.email)) e['firm.email'] = 'Enter the head-office email';
    if (!MOBILE.test(m.mobile)) e['firm.mobile'] = 'Enter a 10-digit mobile number';
    if (m.website && !WEBSITE.test(m.website)) e['firm.website'] = 'Enter a valid website';
    if (!m.logo) e['firm.logo'] = 'Upload the firm’s logo';
    checkAddress(m.address, 'firm.address', e);
  }
  if (key === 'social') {
    ['linkedin', 'facebook', 'twitter'].forEach((k) => {
      if (f.social[k] && !LINK.test(f.social[k])) e[`social.${k}`] = 'Paste the full link, starting with https://';
    });
  }
  if (key === 'review') {
    if (!f.comment.trim()) e.comment = 'Add a short comment for your Training Partner';
    if (!f.agree) e.agree = 'Please confirm the details are correct';
  }
  return e;
}

const nameOf = (list, id) => list.find((x) => x.id === id)?.name ?? '—';
const bankOut = (b) => ({
  bank: b.bank,
  account: b.account,
  ifsc: b.ifsc,
  holder: b.holder.trim(),
  branchCode: b.branchCode.trim() || null,
  branchName: b.branchName.trim(),
  cheque: b.proof === 'cheque' ? b.file : null,
  passbook: b.proof === 'passbook' ? b.file : null,
});

/** What's sent for approval (the same shape the Verify KYC page reads) */
export function buildPayload(f, invite, lookups) {
  const primary = f.banks.find((b) => b.primary) ?? f.banks[0];
  return {
    comment: f.comment.trim(),
    personal: {
      dob: f.personal.dob,
      country: f.personal.country,
      mobile: f.personal.mobile,
      altMobile: f.personal.altMobile || null,
      email: invite.email,
      altEmail: f.personal.altEmail || null,
      signatureDoc: f.personal.signature,
    },
    address: { current: f.address.current, permanent: f.address.same ? f.address.current : f.address.permanent },
    tax: {
      pan: f.tax.pan,
      panDoc: f.tax.panDoc,
      gst: f.tax.gst || null,
      gstDoc: f.tax.gst ? f.tax.gstDoc : null,
      cin: f.tax.cin || null,
      cinDoc: f.tax.cin ? f.tax.cinDoc : null,
    },
    banks: { primary: bankOut(primary), secondary: f.banks.filter((b) => b !== primary).map(bankOut) },
    qualifications: f.qualifications.map((q) => ({
      type: q.type === 'Accreditation' ? `Accreditation (${q.level})` : q.type,
      course: q.course.trim(),
      start: Number(q.start),
      end: Number(q.end),
      college: q.college.trim(),
      doc: q.file,
    })),
    experience: f.experience.map((x) => ({
      industry: x.industry,
      type: x.type,
      years: x.type === 'Fresher' ? 0 : Number((Number(x.years || 0) + Number(x.months || 0) / 12).toFixed(1)),
    })),
    certifications: f.certifications.map((c) => ({
      entityId: c.entityId,
      entity: nameOf(lookups.entities, c.entityId),
      subEntity: nameOf(lookups.subEntities, c.subEntityId),
      program: nameOf(lookups.programs, c.programId),
      certificate: c.file,
    })),
    firm:
      invite.type === 'facilitator'
        ? null
        : { name: f.firm.name.trim(), email: f.firm.email, mobile: f.firm.mobile, website: f.firm.website || null, logo: f.firm.logo, address: f.firm.address },
    social: { linkedin: f.social.linkedin || null, facebook: f.social.facebook || null, twitter: f.social.twitter || null },
  };
}
