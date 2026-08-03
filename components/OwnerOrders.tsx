'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { money } from '@/lib/products';
import type { OrderRecord, OrderStatus } from '@/lib/types';
import { ORDER_STATUSES } from '@/lib/types';
import { useAuth } from './AuthProvider';
import { OrderStatusBadge } from './OrderStatusBadge';

export function OwnerOrders() {
  const { accessToken } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    async function loadOrders() {
      try {
        const result = await fetchJson<{ orders: OrderRecord[] }>('/api/owner/orders', {}, accessToken);
        if (active) {
          setOrders(result.orders);
          setError('');
        }
      } catch (error) {
        if (active) setError(error instanceof Error ? error.message : 'Unable to load orders.');
      }
    }

    void loadOrders();
    const timer = window.setInterval(() => { void loadOrders(); }, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [accessToken]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== 'all' && order.status !== filter) return false;
      if (!term) return true;
      return [String(order.order_number), order.customer_name, order.email, order.phone || ''].some((value) => value.toLowerCase().includes(term));
    });
  }, [filter, orders, search]);

  return (
    <div className="space-y-6">
      <section className="panel"><p className="eyebrow">Order management</p><h1 className="page-title">Orders</h1><div className="mt-5 grid gap-3 md:grid-cols-[1fr_240px]"><input className="field-control" placeholder="Search order, customer, email, or phone" value={search} onChange={(event) => setSearch(event.target.value)} /><select className="field-control" value={filter} onChange={(event) => setFilter(event.target.value as 'all' | OrderStatus)}><option value="all">All statuses</option>{ORDER_STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>)}</select></div></section>
      {error ? <div className="notice notice-error">{error}</div> : null}
      <section className="panel overflow-hidden p-0"><div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th>Total</th><th></th></tr></thead><tbody>{filtered.map((order) => <tr key={order.id}><td className="font-bold">#{order.order_number}</td><td><div className="font-semibold">{order.customer_name}</div><div className="text-xs text-white/45">{order.email}</div></td><td>{new Date(order.created_at).toLocaleString()}</td><td><OrderStatusBadge status={order.status} /></td><td>{money(order.total_amount)}</td><td><Link className="table-link" href={`/owner/orders/${order.id}`}>Bill of sale</Link></td></tr>)}{!filtered.length ? <tr><td colSpan={6}>No orders match the current filters.</td></tr> : null}</tbody></table></div></section>
    </div>
  );
}
