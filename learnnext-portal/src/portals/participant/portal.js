/**
 * The Participant portal, as the app's shell sees it (read through usePortal): Dashboard, My Learnings, Events (the
 * calendar), Certificates, and a Help submenu — Participant Manual, FAQs (+ My Profile from the user menu). Privacy and
 * Cookie Policy are links in every role's page footer (src/config/legal.js). My Tickets sits at the bottom of the sidebar like the Training Partner's Support desk (on phones
 * it's a tile in the "More" sheet). My Learnings: your projects → their programs → sessions (Before / During / After) →
 * content; every other page is empty for now. No notifications.
 */
import { Award, BookOpen, CalendarDays, CircleHelp, GraduationCap, LayoutDashboard, LifeBuoy, Ticket } from 'lucide-react';
import { SidebarFooter } from './SidebarFooter';

const MENU = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Learnings', to: '/my-learnings', icon: GraduationCap },
  { label: 'Events', to: '/events', icon: CalendarDays },
  { label: 'Certificates', to: '/certificates', icon: Award },
  // Less-used help pages, folded under one "Help" item (same submenu as the Training Partner's Finance)
  {
    label: 'Help',
    icon: LifeBuoy,
    children: [
      { label: 'Participant Manual', to: '/manual', icon: BookOpen },
      { label: 'FAQs', to: '/faqs', icon: CircleHelp },
    ],
  },
];

const HELP = MENU.find((m) => m.children);

/** My Tickets isn't in the menu (it's the card at the sidebar's bottom) but is still a page with a name */
const TICKETS = { label: 'My Tickets', to: '/tickets', icon: Ticket };

/** Every page you can land on, in menu order (the Help submenu's pages included) */
const LINKS = [...MENU.flatMap((m) => m.children ?? [m]), TICKETS];

/** Breadcrumb / tab-title names for the Participant's pages */
function routeMeta(pathname) {
  const help = HELP.children.find((c) => c.to === pathname);
  if (help) return { title: help.label, icon: help.icon, section: 'Help', sectionTo: HELP.children[0].to };
  const item = LINKS.find((m) => m.to === pathname);
  if (item) return { title: item.label, icon: item.icon };
  if (pathname === '/profile') return { title: 'My Profile' };
  // My Learnings › a project › one of its programs
  const prog = pathname.match(/^\/my-learnings\/([^/]+)\/[^/]+$/);
  if (prog) return { title: 'Program', section: 'My Learnings', sectionTo: '/my-learnings' };
  if (/^\/my-learnings\/[^/]+$/.test(pathname)) return { title: 'Project', section: 'My Learnings', sectionTo: '/my-learnings' };
  return undefined;
}

const PAGES = [
  ...LINKS.map((m) => ({ id: m.to, label: m.label, to: m.to, section: HELP.children.includes(m) ? 'Help' : null })),
  { id: '/profile', label: 'My Profile', to: '/profile', section: 'Account' },
];

const searchSources = [
  {
    key: 'pages',
    label: 'Pages',
    icon: 'pages',
    fields: ['label', 'section'],
    items: () => PAGES,
    toResult: (p) => ({ id: p.id, title: p.label, subtitle: p.section ?? 'Page', to: p.to }),
  },
];

export const participantPortal = {
  nav: MENU,
  links: LINKS,
  tabs: [
    { label: 'Home', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Learnings', to: '/my-learnings', icon: GraduationCap },
  ],
  routeMeta,
  notifications: false,
  searchSources,
  SidebarFooter,
  // Phones: My Tickets as an extra tile in the "More" sheet (the other pages come from the menu)
  useMoreItems: () => [TICKETS],
};
