import { LayoutDashboard } from 'lucide-react';
import { EmptyState } from '@/components/feedback';

/** Facilitator › Dashboard: empty for now (like Logistics') — no made-up numbers or charts */
export default function TrainerDashboard() {
  return (
    <div className="flex flex-col gap-6 lg:flex-1">
      <div className="ln-flat-mobile flex min-h-[22rem] items-center justify-center overflow-clip rounded-card border border-glass-border shadow-card glass lg:flex-1">
        <EmptyState icon={LayoutDashboard} title="Dashboard" description="Nothing here yet — the facilitator dashboard is coming soon." />
      </div>
    </div>
  );
}
