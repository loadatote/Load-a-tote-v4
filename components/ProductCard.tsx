'use client';

import Image from 'next/image';
import { useState } from 'react';
import { getPrice, money, pricingLabels } from '@/lib/products';
import type { PricingWindow, ToteProduct } from '@/lib/types';
import { useCart } from './CartProvider';

export function ProductCard({ product }: { product: ToteProduct }) {
  const { rentalWindow, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function add() {
    if (product.isOutOfStock) return;
    addItem(product.id, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  const priceRows: [PricingWindow, number][] = [
    ['1d', product.daily],
    ['3d', product.threeDay],
    ['7d', product.sevenDay],
    ['14d', product.fourteenDay],
    ['30d', product.thirtyDay],
    ['60d', product.sixtyDay]
  ];

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/75 shadow-soft backdrop-blur">
      <div className="relative aspect-[3/2] overflow-hidden bg-white">
        <Image src={product.image} alt={`${product.name} ${product.size}`} fill unoptimized sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-contain" />
        <div className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-black">{product.size}</div>
        {product.isOutOfStock ? <div className="absolute inset-0 grid place-items-center bg-black/70"><span className="rounded-2xl border border-red-400 bg-red-950/90 px-5 py-3 text-lg font-bold text-red-100">Out of stock</span></div> : null}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div><h2 className="text-xl font-bold text-white">{product.name}</h2><p className="mt-1 text-sm text-white/65">{product.description}</p></div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {priceRows.map(([window, price]) => <div key={window} className="flex justify-between gap-2 rounded-xl bg-white/5 px-3 py-2"><span className="text-white/55">{pricingLabels[window]}</span><span className="font-semibold">{money(price)}</span></div>)}
        </div>
        <div className="mt-auto grid gap-3 sm:grid-cols-[1fr_100px]">
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"><p className="text-xs text-white/45">Selected rental</p><p className="font-bold text-amber-300">{pricingLabels[rentalWindow]} · {money(getPrice(product, rentalWindow))}</p></div>
          <label className="field-label">Quantity<input className="field-control mt-1" type="number" min={1} max={200} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(200, Math.floor(Number(event.target.value) || 1))))} disabled={product.isOutOfStock} /></label>
        </div>
        <button className="primary-button w-full" type="button" onClick={add} disabled={product.isOutOfStock}>{added ? 'Added to cart' : `Add to cart · ${money(getPrice(product, rentalWindow) * quantity)}`}</button>
      </div>
    </article>
  );
}
