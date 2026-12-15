import { Cookie, ShieldCheck } from 'lucide-react';

/**
 * Legal pages every role can open (Training Partner, Super Admin, Participant…). They're small links in the page
 * footer, next to the copyright — not menu items. Each page is empty ("on its way") until the real text is added.
 */
export const LEGAL_PAGES = [
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheck },
  { label: 'Cookie Policy', to: '/cookies', icon: Cookie },
];

/** Is `pathname` one of the legal pages? */
export const isLegalPath = (pathname) => LEGAL_PAGES.some((p) => p.to === pathname);

/** Breadcrumb / tab-title name for a legal page (undefined for anything else) */
export function legalMeta(pathname) {
  const page = LEGAL_PAGES.find((p) => p.to === pathname);
  return page ? { title: page.label, icon: page.icon } : undefined;
}
