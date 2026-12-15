import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle, Ticket } from 'lucide-react';
import { cn } from '@/utils/cn';
import { SidebarItem } from '@/components/navigation/SidebarItem';

/**
 * Participant's sidebar footer: My Tickets at the bottom, like the Training Partner's Support desk (its own copy — the
 * Training Partner card shows who's waiting on the admin side, which a participant has no use for). Expanded sidebar: a
 * chat-bubble card in the same soft brand wash (picked from previews: "Chat bubble") — "My Tickets" with three typing
 * dots, then a speech-bubble icon, "Ask the team" and the round arrow. Collapsed rail: a compact icon item. Both open
 * My Tickets.
 */
export function SidebarFooter({ collapsed, onNavigate }) {
  const navigate = useNavigate();
  const here = useLocation().pathname.startsWith('/tickets');
  const openTickets = () => {
    navigate('/tickets');
    onNavigate?.();
  };
  return (
    <div className={cn('relative shrink-0 p-3 pt-4', collapsed && 'flex flex-col items-center gap-1')}>
      {/* Soft fading divider instead of a hard rule */}
      <span
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-border-strong to-transparent"
        aria-hidden="true"
      />
      {!collapsed ? (
        <button
          type="button"
          onClick={openTickets}
          aria-current={here ? 'page' : undefined}
          className={cn(
            'group relative block w-full rounded-2xl rounded-bl-[5px] border bg-gradient-to-br from-primary/[0.07] to-chart-2/[0.12] p-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-primary/30 hover:shadow-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-focus',
            here ? 'border-primary/30 shadow-sm' : 'border-primary/15',
          )}
        >
          {/* Title with three soft "typing" dots, like the Training Partner's Support desk card */}
          <span className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-text">My Tickets</span>
            <span className="flex gap-[3px]" aria-hidden="true">
              <span className="size-1 rounded-full bg-primary/70" />
              <span className="size-1 rounded-full bg-primary/45" />
              <span className="size-1 rounded-full bg-primary/25" />
            </span>
          </span>
          <span className="mt-2.5 flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-text-secondary">
              <MessageCircle className="size-4 shrink-0 text-primary-text" aria-hidden="true" />
              Ask the team
            </span>
            <span
              className={cn(
                'inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-primary-text shadow-xs ring-1 transition-[box-shadow] duration-200 dark:bg-surface-secondary',
                here ? 'ring-primary/45' : 'ring-primary/20 group-hover:ring-primary/45',
              )}
              aria-hidden="true"
            >
              {here ? (
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
                  <span className="relative size-2 rounded-full bg-primary" />
                </span>
              ) : (
                <ArrowRight className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-[3px]" />
              )}
            </span>
          </span>
        </button>
      ) : (
        <ul className="flex w-full flex-col gap-0.5">
          <SidebarItem icon={Ticket} label="My Tickets" to="/tickets" collapsed={collapsed} onClick={onNavigate} />
        </ul>
      )}
    </div>
  );
}
