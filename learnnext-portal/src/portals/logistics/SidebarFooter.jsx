import { LifeBuoy, Mail, MessageCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

/** Who Logistics can ask: the Training Partner team (they own the programs) and BYLD support (the app itself) */
const HELP = [
  { label: 'Email the Training Partner', href: 'mailto:admin@learnnext.io?subject=Logistics%20question', icon: MessageCircle },
  { label: 'Email BYLD support', href: 'mailto:support@learnnext.io?subject=Logistics%20help', icon: Mail },
];

const LINK =
  'flex items-center gap-1.5 rounded-md px-1 py-1 text-xs text-text-secondary transition-colors hover:bg-primary/[0.06] hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

/**
 * Logistics' sidebar footer: "Need help?" (the user agreed: a help card, not a support desk — Logistics gets help, it
 * doesn't give it). Same chat-bubble card as the other roles' footers, with two plain email links: the Training
 * Partner team and BYLD support. Collapsed rail: one help icon that emails BYLD support.
 */
export function SidebarFooter({ collapsed }) {
  return (
    <div className={cn('relative shrink-0 p-3 pt-4', collapsed && 'flex flex-col items-center')}>
      {/* Soft fading divider instead of a hard rule */}
      <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-border-strong to-transparent" aria-hidden="true" />
      {!collapsed ? (
        <div className="rounded-2xl rounded-bl-[5px] border border-primary/15 bg-gradient-to-br from-primary/[0.07] to-chart-2/[0.12] p-3">
          {/* Title with three soft "typing" dots, like the other roles' footer cards */}
          <p className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-text">Need help?</span>
            <span className="flex gap-[3px]" aria-hidden="true">
              <span className="size-1 rounded-full bg-primary/70" />
              <span className="size-1 rounded-full bg-primary/45" />
              <span className="size-1 rounded-full bg-primary/25" />
            </span>
          </p>
          <ul className="-mx-1 mt-1.5 flex flex-col">
            {HELP.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} className={LINK}>
                  <Icon className="size-3.5 shrink-0 text-primary-text" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <a
          href={HELP[1].href}
          title="Need help? Email BYLD support"
          aria-label="Need help? Email BYLD support"
          className="flex size-10 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-primary/[0.08] hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <LifeBuoy className="size-[18px]" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
