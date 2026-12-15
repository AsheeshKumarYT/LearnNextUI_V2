import { Building2, ClipboardCheck, Crown, GraduationCap, Presentation, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { isLegalPath } from './legal';

/**
 * The roles a person can sign in as. One email + password can carry several (e.g. Training Partner and Super Admin);
 * after signing in they pick one on /choose-role (listed in the order of the account's `roles`). `ready` = that role's
 * portal exists — the rest land on the "on its way" screen (/coming-soon) until it's built.
 *
 * Here: who a role is and what it may open —
 *   label     its name (role picker, the line under the logo)
 *   home      where it starts after picking the role
 *   allow     path prefixes it may open (a "limited" portal); anything else sends it to `home`. No list = everything.
 * What its shell shows (menu, tabs, page names, search…) lives in src/portals/<role>/portal.js.
 * tint = icon tile colours (soft, as everywhere else).
 */
export const PORTAL_ROLES = {
  admin: {
    label: 'Training Partner',
    slug: 'training-partner',
    description: 'Clients and content', // short: shown on one line in a half-width role tile
    icon: ShieldCheck,
    tint: 'bg-primary-soft text-primary-text',
    ready: true,
    home: '/dashboard',
  },
  'super-admin': {
    label: 'Super Admin',
    slug: 'super-admin',
    description: 'Manage clients',
    icon: Crown,
    tint: 'bg-warning-soft text-warning',
    ready: true,
    home: '/clients',
    allow: ['/clients', '/profile'],
  },
  facilitator: {
    label: 'Facilitator',
    slug: 'facilitator',
    description: 'Run your sessions',
    icon: Presentation,
    tint: 'bg-success-soft text-success',
    ready: true,
    home: '/projects',
    // Dashboard (empty for now), Projects (+ each program's workspace, the trainer's side), Program kit, Account details
    // (+ their own portfolio page), My Tickets, My Profile
    allow: ['/dashboard', '/projects', '/program-kit', '/account', /^\/facilitators\/[^/]+\/portfolio$/, '/tickets', '/profile'],
  },
  participant: {
    label: 'Participant',
    slug: 'participant',
    description: 'Your learning journey',
    icon: GraduationCap,
    tint: 'bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]',
    ready: true,
    home: '/dashboard',
    // + their facilitator's portfolio (opened from a program's header) — only that page, not the Facilitators list
    allow: ['/dashboard', '/my-learnings', '/events', '/certificates', '/manual', '/faqs', '/tickets', '/profile', /^\/facilitators\/[^/]+\/portfolio$/],
  },
  // The client's own people (their SPOCs) — named just "Client" in the role picker
  spoc: {
    label: 'Client',
    slug: 'client',
    description: 'Your company’s programs',
    icon: Building2,
    tint: 'bg-[#e8f4f1] text-[#2f7f72] dark:bg-[#2f7f72]/20 dark:text-[#9fd8cc]',
    ready: false,
    coming: 'Your company’s projects, participants and reports at a glance.',
  },
  finance: {
    label: 'Finance',
    slug: 'finance',
    description: 'Invoices and payments',
    icon: Wallet,
    tint: 'bg-[#eaf3de] text-[#3b6d11] dark:bg-[#3b6d11]/20 dark:text-[#c0dd97]',
    ready: false,
    coming: 'Invoices, facilitator payments and expenses — all in one place.',
  },
  audit: {
    label: 'Audit',
    slug: 'audit',
    description: 'Review records',
    icon: ClipboardCheck,
    tint: 'bg-[#fbeaf0] text-[#993556] dark:bg-[#993556]/20 dark:text-[#f4c0d1]',
    ready: false,
    coming: 'Read-only access to projects, payments and activity for review.',
  },
  logistics: {
    label: 'Logistics',
    slug: 'logistics',
    description: 'Venues, travel and kits',
    icon: Truck,
    tint: 'bg-[#faeeda] text-[#854f0b] dark:bg-[#854f0b]/20 dark:text-[#fac775]',
    ready: true,
    home: '/programs',
    // Dashboard (empty for now), Programs (list + each program's venue, travel, stay, workbooks, charges), Trips,
    // This week (agenda) and My Profile
    allow: ['/dashboard', '/programs', '/trips', '/this-week', '/profile'],
  },
};

/** The user's roles (known ones only); accounts without a list are Training Partners */
export const rolesOf = (user) => (user?.roles?.length ? user.roles : ['admin']).filter((r) => PORTAL_ROLES[r]);

/** May this role open `path`? (no `allow` list = everything; an entry is a path prefix or a RegExp for one page) */
export function roleCanOpen(role, path) {
  const allow = PORTAL_ROLES[role]?.allow;
  if (!allow) return true;
  const p = path.split(/[?#]/)[0];
  if (isLegalPath(p)) return true; // Privacy / Cookie Policy: open to every role
  return allow.some((a) => (a instanceof RegExp ? a.test(p) : p === a || p.startsWith(`${a}/`)));
}
