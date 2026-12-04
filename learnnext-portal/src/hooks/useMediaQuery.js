import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Breakpoints mirror Tailwind defaults */
export const useIsMobile = () => !useMediaQuery('(min-width: 768px)');
/** Phone layout (bottom tab bar, bottom-sheet menus): below Tailwind's sm, 640px */
export const useIsPhone = () => !useMediaQuery('(min-width: 640px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
