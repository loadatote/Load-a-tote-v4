'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { money, pricingLabels } from '@/lib/products';
import type { OrderDetail, OrderStatus } from '@/lib/types';
import { ORDER_STATUSES } from '@/lib/types';
import { useAuth } from './AuthProvider';
import { OrderStatusBadge } from './OrderStatusBadge';

const statusLabels: Record<OrderStatus, string> = {
  new: 'New',
  processing: 'Processing',
  ready: 'Ready',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export function BillOfSale({ orderId, publicToken, ownerMode = false }: { orderId: string; publicToken?: string; ownerMode?: boolean }) {
  const { accessToken } = useAuth();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [status, setStatus] = useState<OrderStatus>('new');
  const [ownerNote, setOwnerNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async (showLoading: boolean) => {
    if (ownerMode && !accessToken) return;
    if (showLoading) setLoading(true);

    try {
      const url = ownerMode
        ? `/api/owner/orders/${orderId}`
        : `/api/orders/${orderId}?token=${encodeURIComponent(publicToken || '')}`;
      const result = await fetchJson<OrderDetail>(url, {}, ownerMode ? accessToken : null);
      setDetail(result);
      setStatus(result.order.status);
      setOwnerNote(result.order.owner_note || '');
      if (showLoading) setMessage('');
    } catch (error) {
      if (showLoading) setMessage(error instanceof Error ? error.message : 'Unable to load the order.');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [accessToken, orderId, ownerMode, publicToken]);

  useEffect(() => {
    void load(true);
    if (ownerMode) return;

    const timer = window.setInterval(() => { void load(false); }, 30000);
    return () => window.clearInterval(timer);
  }, [load, ownerMode]);

  const subtotal = useMemo(
    () => detail?.items.reduce((sum, item) => sum + Number(item.line_total), 0) || 0,
    [detail]
  );

  async function updateOrder() {
    if (!accessToken || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const result = await fetchJson<OrderDetail>(
        `/api/owner/orders/${orderId}`,
        { method: 'PATCH', body: JSON.stringify({ status, ownerNote }) },
        accessToken
      );
      setDetail(result);
      setStatus(result.order.status);
      setOwnerNote(result.order.owner_note || '');
      setMessage('Order updated successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update the order.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="panel">Loading bill of sale…</div>;
  if (!detail) return <div className="notice notice-error">{message || 'Order not found.'}</div>;

  const { order, items } = detail;

  return (
    <div className="space-y-6">
      <section className="panel print-card">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="eyebrow">Bill of sale</p>
            <h1 className="page-title">Order #{order.order_number}</h1>
            <p className="mt-2 text-sm text-white/50">Created {new Date(order.created_at).toLocaleString()}</p>
            <p className="mt-1 text-xs text-white/40">Last updated {new Date(order.updated_at).toLocaleString()}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <OrderStatusBadge status={order.status} />
            {ownerMode ? <Link className="secondary-button print-hidden" href={`/orders/${order.id}?token=${encodeURIComponent(order.public_token)}`} target="_blank" rel="noopener noreferrer">Customer view</Link> : null}
            <button className="secondary-button print-hidden" type="button" onClick={() => window.print()}>Print</button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="detail-card">
            <h2 className="detail-title">Customer</h2>
            <dl className="detail-list">
              <div><dt>Name</dt><dd>{order.customer_name}</dd></div>
              <div><dt>Email</dt><dd>{order.email}</dd></div>
              <div><dt>Phone</dt><dd>{order.phone || 'Not provided'}</dd></div>
              <div><dt>Ready notification</dt><dd className="capitalize">{order.notify_method}</dd></div>
            </dl>
          </div>

          <div className="detail-card">
            <h2 className="detail-title">Billing and delivery</h2>
            <dl className="detail-list">
              <div><dt>Billing name</dt><dd>{order.billing_name}</dd></div>
              <div><dt>Address</dt><dd>{order.billing_address}, {order.billing_city}, {order.billing_state} {order.billing_zip}</dd></div>
              <div><dt>Payment</dt><dd>{order.payment_method === 'pay_on_delivery' ? 'Pay on delivery' : 'Invoice'}</dd></div>
              <div><dt>Instructions</dt><dd>{order.delivery_instructions || 'None provided'}</dd></div>
            </dl>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
          <table className="data-table">
            <thead><tr><th>Item</th><th>Rental</th><th>Quantity</th><th>Unit price</th><th>Total</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td><div className="font-semibold">{item.product_size}</div><div className="text-xs text-white/45">{item.product_name}</div></td>
                  <td>{pricingLabels[order.rental_window]}</td>
                  <td>{item.quantity}</td>
                  <td>{money(item.unit_price)}</td>
                  <td>{money(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto mt-6 max-w-sm rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex justify-between text-white/60"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-xl font-black"><span>Total</span><span>{money(order.total_amount)}</span></div>
        </div>
      </section>

      {ownerMode ? (
        <section className="panel print-hidden">
          <h2 className="text-2xl font-black">Update order</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <label className="field-label">Status<select className="field-control mt-1" value={status} onChange={(event) => setStatus(event.target.value as OrderStatus)}>{ORDER_STATUSES.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></label>
            <label className="field-label">Owner note<textarea className="field-control mt-1 min-h-28" value={ownerNote} onChange={(event) => setOwnerNote(event.target.value)} placeholder="Internal note, delivery update, or fulfillment details" /></label>
          </div>
          <button className="primary-button mt-5" type="button" onClick={updateOrder} disabled={saving}>{saving ? 'Saving…' : 'Save order update'}</button>
          {message ? <div className="notice mt-4">{message}</div> : null}
        </section>
      ) : (
        <div className="notice">This bill of sale checks for status updates automatically every 30 seconds. Save this page or use Print for a paper copy.</div>
      )}
    </div>
  );
}
