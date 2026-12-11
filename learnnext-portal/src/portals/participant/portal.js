/**
 * The Participant portal, as the app's shell sees it (read through usePortal): Dashboard and My Learnings
 * (+ My Profile from the user menu). My Learnings: your projects → their programs → sessions (Before / During / After) → content; the Dashboard is empty for now. No notifications, no sidebar footer card,
 * no extra "More" tiles.
 */
import { GraduationCap, LayoutDashboard } from 'lucide-react';

const MENU = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Learnings', to: '/my-learnings', icon: GraduationCap },
];

/** Breadcrumb / tab-title names for the Participant's pages */
function routeMeta(pathname) {
  const item = MENU.find((m) => m.to === pathname);
  if (item) return { title: item.label, icon: item.icon };
  if (pathname === '/profile') return { title: 'My Profile' };
  // My Learnings › a project › one of its programs
  const prog = pathname.match(/^\/my-learnings\/([^/]+)\/[^/]+$/);
  if (prog) return { title: 'Program', section: 'My Learnings', sectionTo: '/my-learnings' };
  if (/^\/my-learnings\/[^/]+$/.test(pathname)) return { title: 'Project', section: 'My Learnings', sectionTo: '/my-learnings' };
  return undefined;
}

const PAGES = [...MENU.map((m) => ({ id: m.to, label: m.label, to: m.to, section: null })), { id: '/profile', label: 'My Profile', to: '/profile', section: 'Account' }];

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
  links: MENU,
  tabs: [
    { label: 'Home', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Learnings', to: '/my-learnings', icon: GraduationCap },
  ],
  routeMeta,
  notifications: false,
  searchSources,
  SidebarFooter: null,
  useMoreItems: () => [],
};
