'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { useCart } from '@/components/CartProvider';
import { useCatalog } from '@/components/CatalogProvider';
import { fetchJson } from '@/lib/clientApi';
import { getPrice, money, pricingLabels } from '@/lib/products';
import type { NotifyMethod, PaymentMethod } from '@/lib/types';

type CheckoutForm = {
  customerName: string;
  email: string;
  phone: string;
  notifyMethod: NotifyMethod;
  billingName: string;
  billingAddress: string;
  billingCity: string;
  billingState: string;
  billingZip: string;
  deliveryInstructions: string;
  paymentMethod: PaymentMethod;
};

const initialForm: CheckoutForm = {
  customerName: '',
  email: '',
  phone: '',
  notifyMethod: 'email',
  billingName: '',
  billingAddress: '',
  billingCity: '',
  billingState: '',
  billingZip: '',
  deliveryInstructions: '',
  paymentMethod: 'invoice'
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const { items, rentalWindow, clearCart } = useCart();
  const { products, loading: catalogLoading } = useCatalog();
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user?.email) return;
    setForm((current) => current.email ? current : { ...current, email: user.email || '' });
  }, [user]);

  const lines = useMemo(() => items.flatMap((item) => {
    const product = products.find((row) => row.id === item.productId);
    if (!product) return [];
    const unitPrice = getPrice(product, rentalWindow);
    return [{ item, product, lineTotal: unitPrice * item.quantity }];
  }), [items, products, rentalWindow]);

  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const missingProductCount = Math.max(0, items.length - lines.length);
  const hasOutOfStock = lines.some((line) => line.product.isOutOfStock);
  const cannotSubmit = busy || catalogLoading || hasOutOfStock || missingProductCount > 0 || (form.notifyMethod === 'sms' && !form.phone.trim());

  function update<K extends keyof CheckoutForm>(name: K, value: CheckoutForm[K]) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cannotSubmit) return;
    setBusy(true);
    setMessage('');

    try {
      const result = await fetchJson<{ orderId: string; orderNumber: number; publicToken: string }>(
        '/api/orders',
        { method: 'POST', body: JSON.stringify({ ...form, rentalWindow, items }) },
        accessToken
      );
      clearCart();
      router.push(`/orders/${result.orderId}?token=${encodeURIComponent(result.publicToken)}`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The order could not be created.');
      setBusy(false);
    }
  }

  if (!items.length) {
    return <section className="panel text-center"><h1 className="page-title">There is nothing to check out</h1><Link className="primary-button mt-6 inline-flex" href="/products">Browse products</Link></section>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
      <form className="panel" onSubmit={submit}>
        <p className="eyebrow">Customer and delivery information</p>
        <h1 className="page-title">Checkout</h1>
        <p className="mt-3 text-sm text-white/55">Card numbers are not collected here. Use invoice or pay-on-delivery until a hosted payment provider such as Stripe is connected.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="field-label">Customer name *<input className="field-control mt-1" required value={form.customerName} onChange={(event) => update('customerName', event.target.value)} /></label>
          <label className="field-label">Email *<input className="field-control mt-1" type="email" required value={form.email} onChange={(event) => update('email', event.target.value)} /></label>
          <label className="field-label">Phone<input className="field-control mt-1" type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
          <label className="field-label">Ready notification<select className="field-control mt-1" value={form.notifyMethod} onChange={(event) => update('notifyMethod', event.target.value as NotifyMethod)}><option value="email">Email</option><option value="sms">SMS text message</option></select></label>
        </div>

        <h2 className="mt-8 text-xl font-black">Billing information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="field-label">Billing name *<input className="field-control mt-1" required value={form.billingName} onChange={(event) => update('billingName', event.target.value)} /></label>
          <label className="field-label sm:col-span-2">Street address *<input className="field-control mt-1" required value={form.billingAddress} onChange={(event) => update('billingAddress', event.target.value)} /></label>
          <label className="field-label">City *<input className="field-control mt-1" required value={form.billingCity} onChange={(event) => update('billingCity', event.target.value)} /></label>
          <label className="field-label">State *<input className="field-control mt-1" required value={form.billingState} onChange={(event) => update('billingState', event.target.value)} /></label>
          <label className="field-label">ZIP code *<input className="field-control mt-1" required value={form.billingZip} onChange={(event) => update('billingZip', event.target.value)} /></label>
          <label className="field-label">Payment method<select className="field-control mt-1" value={form.paymentMethod} onChange={(event) => update('paymentMethod', event.target.value as PaymentMethod)}><option value="invoice">Invoice</option><option value="pay_on_delivery">Pay on delivery</option></select></label>
        </div>

        <label className="field-label mt-4">Delivery instructions<textarea className="field-control mt-1 min-h-32" value={form.deliveryInstructions} onChange={(event) => update('deliveryInstructions', event.target.value)} placeholder="Gate code, delivery location, preferred time, stairs, or other notes" /></label>
        {form.notifyMethod === 'sms' && !form.phone.trim() ? <div className="notice notice-error mt-5">Enter a phone number to receive SMS updates.</div> : null}
        {hasOutOfStock ? <div className="notice notice-error mt-5">Remove out-of-stock items before placing the order.</div> : null}
        {missingProductCount ? <div className="notice notice-error mt-5">One or more cart items are no longer available. Return to the cart and remove them.</div> : null}
        {message ? <div className="notice notice-error mt-5">{message}</div> : null}
        <button className="primary-button mt-6 w-full" type="submit" disabled={cannotSubmit}>{busy ? 'Creating order…' : catalogLoading ? 'Loading current catalog…' : 'Place order and create bill of sale'}</button>
      </form>

      <aside className="panel h-fit xl:sticky xl:top-6">
        <h2 className="text-2xl font-black">Order Review</h2>
        <p className="mt-2 text-sm text-amber-300">{pricingLabels[rentalWindow]}</p>
        <div className="mt-5 space-y-4">{lines.map(({ item, product, lineTotal }) => <div key={item.productId} className="flex justify-between gap-4 border-b border-white/10 pb-4"><div><p className="font-semibold">{product.size}</p><p className="text-sm text-white/50">Qty {item.quantity}</p></div><p className="font-bold">{money(lineTotal)}</p></div>)}<div className="flex justify-between text-2xl font-black"><span>Total</span><span>{money(total)}</span></div></div>
      </aside>
    </div>
  );
}
