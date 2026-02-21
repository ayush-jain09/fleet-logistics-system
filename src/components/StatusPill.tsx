import React from 'react';
import clsx from 'clsx';

type Props = { status: string };

const styleMap: Record<string, string> = {
  'Available': 'bg-status-available/20 text-status-available',
  'On Trip': 'bg-status-on-trip/20 text-status-on-trip',
  'In Shop': 'bg-status-in-shop/20 text-status-in-shop',
  'Retired': 'bg-status-retired/20 text-status-retired',
  'On Duty': 'bg-status-on-duty/20 text-status-on-duty',
  'Off Duty': 'bg-status-off-duty/20 text-status-off-duty',
  'Suspended': 'bg-status-suspended/20 text-status-suspended',
  'Draft': 'bg-status-off-duty/20 text-status-off-duty',
  'Dispatched': 'bg-status-on-trip/20 text-status-on-trip',
  'Completed': 'bg-status-available/20 text-status-available',
  'Cancelled': 'bg-status-retired/20 text-status-retired',
};

export const StatusPill: React.FC<Props> = ({ status }) => {
  const classes = clsx('inline-flex items-center px-2 py-0.5 rounded-full text-sm font-medium', styleMap[status] || 'bg-muted/10 text-muted-foreground');
  return <span className={classes}>{status}</span>;
};

export default StatusPill;
