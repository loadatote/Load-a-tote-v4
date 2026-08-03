import type { OrderStatus } from '@/lib/types';

const labels: Record<OrderStatus, string> = {
  new: 'New',
  processing: 'Processing',
  ready: 'Ready',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

const classes: Record<OrderStatus, string> = {
  new: 'border-amber-400/30 bg-amber-400/15 text-amber-200',
  processing: 'border-violet-400/30 bg-violet-400/15 text-violet-200',
  ready: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-200',
  out_for_delivery: 'border-cyan-400/30 bg-cyan-400/15 text-cyan-200',
  completed: 'border-green-400/30 bg-green-400/15 text-green-200',
  cancelled: 'border-red-400/30 bg-red-400/15 text-red-200'
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${classes[status]}`}>{labels[status]}</span>;
}
