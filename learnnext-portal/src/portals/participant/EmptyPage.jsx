import { useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { usePortal } from '@/hooks/usePortal';
import { Card } from '@/components/ui';
import { EmptyState } from '@/components/feedback';

/** The Participant's pages are empty for now — name and icon come from its portal (Dashboard, My Learnings). */
export default function EmptyPage() {
  const { pathname } = useLocation();
  const meta = usePortal().routeMeta(pathname) ?? { title: 'This page' };

  return (
    <Card className="flex flex-col justify-center lg:flex-1">
      <EmptyState icon={meta.icon ?? Construction} title="Nothing here yet" description={`${meta.title} is on its way.`} />
    </Card>
  );
}
