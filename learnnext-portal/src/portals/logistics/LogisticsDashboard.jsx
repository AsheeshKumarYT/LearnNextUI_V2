import { LayoutDashboard } from 'lucide-react';
import { EmptyState } from '@/components/feedback';

/**
 * Logistics › Dashboard: a placeholder for now (the user asked for the menu item with an empty page) — one quiet
 * empty state in the same card as the other Logistics pages, no made-up numbers or charts.
 */
export default function LogisticsDashboard() {
  return (
    <div className="flex flex-col gap-6 lg:flex-1">
      <div className="ln-flat-mobile flex min-h-[22rem] items-center justify-center overflow-clip rounded-card border border-glass-border shadow-card glass lg:flex-1">
        <EmptyState icon={LayoutDashboard} title="Dashboard" description="Nothing here yet — the Logistics dashboard is coming soon." />
      </div>
    </div>
  );
}
