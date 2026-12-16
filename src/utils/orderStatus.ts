import type { OrderStatus } from '../types';

export function getOrderStatusBadgeClass(status: OrderStatus): string {
  if (status === 'Delivered') return 'bg-emerald-100 text-emerald-800';
  if (status === 'Cancelled') return 'bg-red-100 text-red-800';
  return 'bg-amber-100 text-amber-900';
}
