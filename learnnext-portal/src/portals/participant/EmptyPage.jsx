import { useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { usePortal } from '@/hooks/usePortal';
import { Card } from '@/components/ui';
import { EmptyState } from '@/components/feedback';

/** Pages still empty for now — the Participant's (all but My Learnings, Events and My Profile) and every role's legal pages; name and icon come from the portal. */
export default function EmptyPage() {
  const { pathname } = useLocation();
  const meta = usePortal().routeMeta(pathname) ?? { title: 'This page' };

  return (
    <Card className="flex flex-col justify-center lg:flex-1">
      <EmptyState icon={meta.icon ?? Construction} title="Nothing here yet" description={`${meta.title} is on its way.`} />
    </Card>
  );
}
