/**
 * The Facilitator (trainer) portal, as the app's shell sees it (read through usePortal). Same flow and data as the
 * Training Partner's: Projects → a program's workspace (same hero, tabs and steps, from the trainer's side), plus
 * Program kit (what they're certified for and deliver) and My Tickets (sidebar card; reaches the Support desk).
 * Dashboard is empty for now. Privacy and Cookie Policy are in the page footer like every role's.
 */
import { BookOpenCheck, FolderKanban, IdCard, LayoutDashboard, Ticket } from 'lucide-react';
import { SidebarFooter } from './SidebarFooter';

const MENU = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Program kit', to: '/program-kit', icon: BookOpenCheck },
  { label: 'Account details', to: '/account', icon: IdCard },
];

/** Breadcrumb / tab-title names for the trainer's pages */
function routeMeta(pathname) {
  if (pathname === '/dashboard') return { title: 'Dashboard', icon: LayoutDashboard };
  if (pathname === '/projects') return { title: 'Projects', icon: FolderKanban };
  if (/^\/projects\/[^/]+\/programs\/[^/]+$/.test(pathname)) return { title: 'Program', section: 'Projects', sectionTo: '/projects' };
  if (pathname === '/program-kit') return { title: 'Program kit', icon: BookOpenCheck };
  if (pathname === '/account') return { title: 'Account details', icon: IdCard };
  if (pathname === '/tickets') return { title: 'My Tickets', icon: Ticket };
  return undefined;
}

const PAGES = [
  { id: '/dashboard', label: 'Dashboard', to: '/dashboard', section: null },
  { id: '/projects', label: 'Projects', to: '/projects', section: null },
  { id: '/program-kit', label: 'Program kit', to: '/program-kit', section: null },
  { id: '/account', label: 'Account details', to: '/account', section: 'Account' },
  { id: '/tickets', label: 'My Tickets', to: '/tickets', section: 'Help' },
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

export const facilitatorPortal = {
  nav: MENU,
  links: [...MENU, { label: 'My Tickets', to: '/tickets', icon: Ticket }],
  tabs: MENU,
  routeMeta,
  notifications: false,
  // The user menu's / phone menu's "you" link: Account details is the trainer's profile (no separate My Profile)
  profile: { label: 'Account details', to: '/account', icon: IdCard },
  searchSources,
  SidebarFooter,
  // Phones: My Tickets as a tile in "More" (the sidebar card isn't there)
  useMoreItems: () => [{ label: 'My Tickets', to: '/tickets', icon: Ticket }],
};
