import { Badge } from '@/components/ui/Badge';

type Variant = 'default' | 'success' | 'warning' | 'error' | 'info';

const variants: Record<string, Variant> = {
  // approval / application / requirement
  pending: 'warning', approved: 'success', rejected: 'error', none: 'default',
  accepted: 'info', deal_confirmed: 'info', completed: 'success', cancelled: 'default',
  // viewing
  requested: 'warning', scheduled: 'info',
  // deal
  negotiation: 'warning', confirmed: 'info',
};

const labels: Record<string, string> = { deal_confirmed: 'Deal confirmed' };

/** One consistent coloured pill for every workflow status (approval, application, requirement, viewing, deal). */
export function StatusPill({ status }: { status: string }) {
  return <Badge variant={variants[status] ?? 'default'} className="capitalize">{labels[status] ?? status.replace(/_/g, ' ')}</Badge>;
}
