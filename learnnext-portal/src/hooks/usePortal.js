import { useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PORTAL_ROLES, roleCanOpen } from '@/config/roles';
import { portalFor } from '@/portals';
import { legalMeta } from '@/config/legal';

/**
 * The signed-in role's portal, for the app's shell (sidebar, phone menus, header, search, tab title): its shell
 * definition (src/portals/<role>/portal.js — menu, tabs, page names, search, footer card…) plus the role's label
 * (the line under the logo), home page and what it may open (src/config/roles.js). `limited` = a role that may open
 * only some pages (Super Admin).
 */
export function usePortal() {
  const { role } = useAuth();
  return useMemo(() => {
    const r = PORTAL_ROLES[role] ?? PORTAL_ROLES.admin;
    const portal = portalFor(role);
    return {
      ...portal,
      // The legal pages (footer links) are named the same in every portal
      routeMeta: (pathname) => legalMeta(pathname) ?? portal.routeMeta(pathname),
      role,
      label: r.label,
      home: r.home ?? '/dashboard',
      limited: Boolean(r.allow),
      can: (path) => roleCanOpen(role, path),
    };
  }, [role]);
}
