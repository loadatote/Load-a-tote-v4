'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { money } from '@/lib/products';
import type { OwnerDashboardData } from '@/lib/types';
import { useAuth } from './AuthProvider';
import { OrderStatusBadge } from './OrderStatusBadge';

export function OwnerDashboard() {
  const { accessToken } = useAuth();
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    async function loadDashboard() {
      try {
        const result = await fetchJson<OwnerDashboardData>('/api/owner/summary', {}, accessToken);
        if (active) {
          setData(result);
          setError('');
        }
      } catch (error) {
        if (active) setError(error instanceof Error ? error.message : 'Unable to load dashboard.');
      }
    }

    void loadDashboard();
    const timer = window.setInterval(() => { void loadDashboard(); }, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [accessToken]);

  if (error) return <div className="notice notice-error">{error}</div>;
  if (!data) return <div className="panel">Loading dashboard…</div>;

  const cards: Array<{ label: string; value: string | number }> = [
    { label: 'Total Orders', value: data.totals.all },
    { label: 'New', value: data.totals.new },
    { label: 'Processing', value: data.totals.processing },
    { label: 'Ready', value: data.totals.ready },
    { label: 'Out for Delivery', value: data.totals.outForDelivery },
    { label: 'Completed', value: data.totals.completed },
    { label: 'Cancelled', value: data.totals.cancelled },
    { label: 'Revenue', value: money(data.totals.revenue) }
  ];

  return (
    <div className="space-y-6">
      <section className="panel">
        <p className="eyebrow">Owner controls</p>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">Review new orders, fulfillment status, customer notifications, inventory, and business totals.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link className="secondary-button" href="/owner/orders">Manage orders</Link>
          <Link className="secondary-button" href="/owner/products">Manage products</Link>
          <Link className="secondary-button" href="/owner/customers">View customers</Link>
          <Link className="secondary-button" href="/owner/reports">Open reports</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value }) => <div key={label} className="metric-card"><p className="text-sm text-white/55">{label}</p><p className="metric-value">{value}</p></div>)}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
        <div className="panel overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5"><h2 className="text-xl font-bold">Recent Orders</h2><Link className="secondary-button" href="/owner/orders">View all</Link></div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th><th></th></tr></thead>
              <tbody>
                {data.recentOrders.map((order) => <tr key={order.id}><td>#{order.order_number}</td><td><div className="font-semibold">{order.customer_name}</div><div className="text-xs text-white/45">{order.email}</div></td><td><OrderStatusBadge status={order.status} /></td><td>{money(order.total_amount)}</td><td><Link className="table-link" href={`/owner/orders/${order.id}`}>View</Link></td></tr>)}
                {!data.recentOrders.length ? <tr><td colSpan={5}>No orders have been placed yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="panel">
          <h2 className="text-xl font-bold">Notifications</h2>
          <div className="mt-4 space-y-3">
            {data.notifications.map((notification) => <div key={notification.id} className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-sm font-semibold">{notification.subject || 'Order update'}</p><p className="mt-1 text-sm text-white/60">{notification.message}</p><p className="mt-2 text-xs text-white/35">{new Date(notification.created_at).toLocaleString()}</p></div>)}
            {!data.notifications.length ? <p className="text-sm text-white/50">No notifications yet.</p> : null}
          </div>
        </aside>
      </section>
    </div>
  );
}
