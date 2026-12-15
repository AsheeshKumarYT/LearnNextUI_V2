/**
 * The Logistics portal, as the app's shell sees it (read through usePortal): Programs (home — every upcoming program
 * with an in-person day, and what's left to arrange: venue, travel, stay, workbooks, extra charges), Trips (every
 * travelling trainer's trip in one table) and This week (the next 7 days as an agenda), + My Profile from the user menu.
 * No notifications, no sidebar footer card, no extra "More" tiles. Privacy and Cookie Policy are in the page footer.
 */
import { CalendarDays, LayoutDashboard, Plane, Truck } from 'lucide-react';
import { SidebarFooter } from './SidebarFooter';

// Dashboard (empty for now), then in work order (user's choice): Programs (home), Trips, This week
const MENU = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Programs', to: '/programs', icon: Truck },
  { label: 'Trips', to: '/trips', icon: Plane },
  { label: 'This week', to: '/this-week', icon: CalendarDays },
];

/** Breadcrumb / tab-title names for Logistics' pages */
function routeMeta(pathname) {
  if (pathname === '/dashboard') return { title: 'Dashboard', icon: LayoutDashboard };
  if (pathname === '/this-week') return { title: 'This week', icon: CalendarDays };
  if (pathname === '/programs') return { title: 'Programs', icon: Truck };
  if (pathname === '/trips') return { title: 'Trips', icon: Plane };
  if (/^\/programs\/[^/]+\/[^/]+$/.test(pathname)) return { title: 'Program', section: 'Programs', sectionTo: '/programs' };
  if (pathname === '/profile') return { title: 'My Profile' };
  return undefined;
}

const PAGES = [
  { id: '/dashboard', label: 'Dashboard', to: '/dashboard', section: null },
  { id: '/programs', label: 'Programs', to: '/programs', section: null },
  { id: '/trips', label: 'Trips', to: '/trips', section: null },
  { id: '/this-week', label: 'This week', to: '/this-week', section: null },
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

export const logisticsPortal = {
  nav: MENU,
  links: MENU,
  tabs: MENU,
  routeMeta,
  notifications: false,
  searchSources,
  // "Need help?" card: email the Training Partner team or BYLD support (Logistics gets help; it doesn't run a desk)
  SidebarFooter,
  useMoreItems: () => [],
};
