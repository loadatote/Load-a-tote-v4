'use client';

import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/components/CartProvider';
import { useCatalog } from '@/components/CatalogProvider';
import { pricingLabels } from '@/lib/products';
import { PRICING_WINDOWS, type PricingWindow } from '@/lib/types';

export default function ProductsPage() {
  const { products, loading, warning } = useCatalog();
  const { rentalWindow, setRentalWindow } = useCart();

  return (
    <div className="space-y-6">
      <section className="hero-panel">
        <p className="eyebrow">Moving tote rentals</p>
        <h1 className="page-title">Choose the right tote for your move</h1>
        <p className="page-description">Select the rental period for the order, then add any combination of tote sizes and quantities to the cart.</p>
        <label className="field-label mt-6 max-w-xs">
          Rental period for this order
          <select className="field-control mt-1" value={rentalWindow} onChange={(event) => setRentalWindow(event.target.value as PricingWindow)}>
            {PRICING_WINDOWS.map((window) => <option key={window} value={window}>{pricingLabels[window]}</option>)}
          </select>
        </label>
      </section>

      {warning ? <div className="notice">{warning}</div> : null}
      {loading ? <div className="notice">Refreshing product pricing and stock…</div> : null}

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </section>
    </div>
  );
}
