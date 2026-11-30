import { useEffect, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { PORTAL_ROLES } from '@/config/roles';

/*
 * Every portal page's address starts with the portal it belongs to — /training-partner/dashboard,
 * /participant/my-learnings, /super-admin/clients — so a link always says whose page it is.
 *
 * Done with the router's `basename`: pages keep writing plain paths ('/clients', navigate('/dashboard')) and the
 * router adds / strips the portal part for them. Pages that aren't inside a portal (sign-in, the role picker, the
 * facilitator's KYC link, system pages) keep their plain address.
 *
 * The base follows the signed-in role; another role (or signing out) remounts the router with the new base.
 * Addresses that arrive with the wrong prefix (typed, bookmarked, an old link, another portal's link) are corrected
 * in place before the router reads them.
 */
const SLUGS = new Set(Object.values(PORTAL_ROLES).map((r) => r.slug));

/** First path parts that are never inside a portal */
const OUTSIDE = new Set(['login', 'forgot-password', 'reset-password', 'reset-success', 'choose-role', 'coming-soon', 'kyc', 'error', 'maintenance', 'session-expired']);

const firstPart = (path) => path.split('/')[1] ?? '';
const slugOf = (role) => (PORTAL_ROLES[role]?.ready ? PORTAL_ROLES[role].slug : null);

/** Where an address should be: { path, base } — the plain page path, and the portal prefix it belongs under */
function placeOf(role, pathname) {
  let path = pathname;
  // Drop any portal prefix (ours is added back below; another portal's / a stale one just goes)
  if (SLUGS.has(firstPart(path))) path = path.slice(firstPart(path).length + 1) || '/';
  const slug = slugOf(role);
  if (!slug || OUTSIDE.has(firstPart(path))) return { path, base: '' };
  return { path, base: `/${slug}` };
}

/** The router base for this role, fixing the address bar first when its prefix is wrong */
function resolveBase(role) {
  const { pathname, search, hash } = window.location;
  const { path, base } = placeOf(role, pathname);
  const want = base ? `${base}${path === '/' ? '' : path}` : path;
  if (want !== pathname) window.history.replaceState(window.history.state, '', `${want}${search}${hash}`);
  return base;
}

/** Inside the router: a navigation that belongs under another base (e.g. to /choose-role) → recompute it */
function BaseWatch({ base, role, onChange }) {
  const location = useLocation();
  useEffect(() => {
    if (placeOf(role, window.location.pathname).base !== base) onChange();
  }, [location, base, role, onChange]);
  return null;
}

export function RoleRouter({ children }) {
  const { role } = useAuth();
  const [, setTick] = useState(0);
  const [refresh] = useState(() => () => setTick((t) => t + 1));

  // Back / forward can step outside the router's base (e.g. from a portal page back to the role picker)
  useEffect(() => {
    window.addEventListener('popstate', refresh);
    return () => window.removeEventListener('popstate', refresh);
  }, [refresh]);

  const base = resolveBase(role);
  return (
    <BrowserRouter key={base} basename={base}>
      <BaseWatch base={base} role={role} onChange={refresh} />
      {children}
    </BrowserRouter>
  );
}
