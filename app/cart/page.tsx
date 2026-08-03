'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';
import { useCart } from '@/components/CartProvider';
import { useCatalog } from '@/components/CatalogProvider';
import { getPrice, money, pricingLabels } from '@/lib/products';
import { PRICING_WINDOWS, type PricingWindow } from '@/lib/types';

export default function CartPage() {
  const { items, count, rentalWindow, setRentalWindow, setQuantity, removeItem, clearCart } = useCart();
  const { products, loading } = useCatalog();

  const lines = useMemo(() => items.flatMap((item) => {
    const product = products.find((row) => row.id === item.productId);
    if (!product) return [];
    const unitPrice = getPrice(product, rentalWindow);
    return [{ item, product, unitPrice, lineTotal: unitPrice * item.quantity }];
  }), [items, products, rentalWindow]);

  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const missingProductCount = Math.max(0, items.length - lines.length);
  const hasOutOfStock = lines.some((line) => line.product.isOutOfStock);
  const canCheckout = !loading && !hasOutOfStock && missingProductCount === 0 && lines.length > 0;

  if (!items.length) {
    return <section className="panel text-center"><h1 className="page-title">Your cart is empty</h1><p className="page-description mx-auto">Choose tote sizes from the product catalog.</p><Link className="primary-button mt-6 inline-flex" href="/products">Browse products</Link></section>;
  }

  return (
    <div className="space-y-6">
      <section className="panel">
        <p className="eyebrow">Review before checkout</p>
        <h1 className="page-title">Shopping Cart</h1>
        <label className="field-label mt-5 max-w-xs">Rental period<select className="field-control mt-1" value={rentalWindow} onChange={(event) => setRentalWindow(event.target.value as PricingWindow)}>{PRICING_WINDOWS.map((window) => <option key={window} value={window}>{pricingLabels[window]}</option>)}</select></label>
      </section>

      {missingProductCount ? (
        <div className="notice notice-error flex flex-wrap items-center justify-between gap-3">
          <span>One or more saved cart items are no longer in the catalog. Clear the cart, then rebuild the order from Products.</span>
          <button className="secondary-button" type="button" onClick={clearCart}>Clear cart</button>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="space-y-4">
          {lines.map(({ item, product, unitPrice, lineTotal }) => (
            <article key={item.productId} className="panel">
              <div className="grid gap-5 sm:grid-cols-[150px_1fr]">
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-white"><Image src={product.image} alt={`${product.size} tote`} fill unoptimized sizes="150px" className="object-contain" /></div>
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-black">{product.size} {product.name}</h2><p className="mt-1 text-sm text-white/55">{pricingLabels[rentalWindow]} · {money(unitPrice)} each</p></div><button className="text-sm font-bold text-red-300 hover:text-red-200" type="button" onClick={() => removeItem(item.productId)}>Remove</button></div>
                  {product.isOutOfStock ? <div className="notice notice-error mt-3">This size is currently out of stock. Remove it before checkout.</div> : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4"><label className="field-label max-w-32">Quantity<input className="field-control mt-1" type="number" min={1} max={200} value={item.quantity} onChange={(event) => setQuantity(item.productId, Number(event.target.value) || 1)} /></label><p className="text-2xl font-black text-amber-300">{money(lineTotal)}</p></div>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="panel h-fit xl:sticky xl:top-6">
          <h2 className="text-2xl font-black">Order Summary</h2>
          <div className="mt-5 space-y-3"><div className="flex justify-between text-white/65"><span>Total items</span><span>{count}</span></div><div className="flex justify-between text-white/65"><span>Rental period</span><span>{pricingLabels[rentalWindow]}</span></div><div className="flex justify-between border-t border-white/10 pt-4 text-2xl font-black"><span>Total</span><span>{money(total)}</span></div></div>
          {canCheckout ? <Link className="primary-button mt-6 flex w-full justify-center" href="/checkout">Continue to checkout</Link> : <button className="primary-button mt-6 w-full" type="button" disabled>Resolve cart issues to continue</button>}
          <Link className="secondary-button mt-3 flex w-full justify-center" href="/products">Add more totes</Link>
        </aside>
      </div>
    </div>
  );
}
