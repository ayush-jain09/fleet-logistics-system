import { Badge } from '@/components/ui/badge';

const statusStyles: Record<string, string> = {
  'Available': 'bg-status-available/15 text-status-available border-status-available/30',
  'On Trip': 'bg-status-on-trip/15 text-status-on-trip border-status-on-trip/30',
  'In Shop': 'bg-status-in-shop/15 text-status-in-shop border-status-in-shop/30',
  'Retired': 'bg-status-retired/15 text-status-retired border-status-retired/30',
  'On Duty': 'bg-status-on-duty/15 text-status-on-duty border-status-on-duty/30',
  'Off Duty': 'bg-status-off-duty/15 text-status-off-duty border-status-off-duty/30',
  'Suspended': 'bg-status-suspended/15 text-status-suspended border-status-suspended/30',
  'Draft': 'bg-status-off-duty/15 text-status-off-duty border-status-off-duty/30',
  'Dispatched': 'bg-status-on-trip/15 text-status-on-trip border-status-on-trip/30',
  'Completed': 'bg-status-available/15 text-status-available border-status-available/30',
  'Cancelled': 'bg-status-retired/15 text-status-retired border-status-retired/30',
};

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge variant="outline" className={`font-medium ${statusStyles[status] || ''}`}>
    {status}
  </Badge>
);
