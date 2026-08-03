'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import type { ToteProduct } from '@/lib/types';
import { useAuth } from './AuthProvider';
import { useCatalog } from './CatalogProvider';

export function OwnerProducts() {
  const { accessToken } = useAuth();
  const { refresh: refreshCatalog } = useCatalog();
  const [products, setProducts] = useState<ToteProduct[]>([]);
  const [saving, setSaving] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    async function loadProducts() {
      setLoading(true);
      try {
        const result = await fetchJson<{ products: ToteProduct[] }>('/api/owner/products', {}, accessToken);
        if (active) {
          setProducts(result.products);
          setMessage('');
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : 'Unable to load products.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProducts();
    return () => { active = false; };
  }, [accessToken]);

  function change(id: string, patch: Partial<ToteProduct>) {
    setProducts((current) => current.map((product) => product.id === id ? { ...product, ...patch } : product));
  }

  async function save(product: ToteProduct) {
    if (!accessToken) return;
    setSaving(product.id);
    setMessage('');
    try {
      const result = await fetchJson<{ product: ToteProduct }>(`/api/owner/products/${product.id}`, { method: 'PATCH', body: JSON.stringify(product) }, accessToken);
      setProducts((current) => current.map((item) => item.id === product.id ? result.product : item));
      await refreshCatalog();
      setMessage(`${product.size} was updated.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save product.');
    } finally {
      setSaving('');
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel"><p className="eyebrow">Inventory and pricing</p><h1 className="page-title">Products</h1><p className="page-description">Change rental prices and mark sizes out of stock. Saved changes appear in the public catalog.</p></section>
      {message ? <div className="notice">{message}</div> : null}
      <section className="space-y-5">
        {products.map((product) => (
          <article key={product.id} className="panel">
            <div className="grid gap-6 xl:grid-cols-[180px_1fr]">
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-white"><Image src={product.image} alt={`${product.size} tote`} fill unoptimized sizes="180px" className="object-contain" /></div>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-black">{product.size}</h2><p className="text-sm text-white/55">{product.name}</p></div><label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold"><input type="checkbox" className="h-5 w-5 accent-amber-400" checked={product.isOutOfStock} onChange={(event) => change(product.id, { isOutOfStock: event.target.checked })} />Out of stock</label></div>
                <label className="field-label mt-4">Description<textarea className="field-control mt-1 min-h-24" value={product.description} onChange={(event) => change(product.id, { description: event.target.value })} /></label>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  {([['daily', '1 Day'], ['threeDay', '3 Days'], ['sevenDay', '1 Week'], ['fourteenDay', '2 Weeks'], ['thirtyDay', '1 Month'], ['sixtyDay', '2 Months']] as const).map(([field, label]) => <label key={field} className="field-label">{label}<input className="field-control mt-1" type="number" min={0} step="0.01" value={product[field]} onChange={(event) => change(product.id, { [field]: Math.max(0, Number(event.target.value) || 0) })} /></label>)}
                </div>
                <button className="primary-button mt-5" type="button" disabled={saving === product.id} onClick={() => save(product)}>{saving === product.id ? 'Saving…' : `Save ${product.size}`}</button>
              </div>
            </div>
          </article>
        ))}
        {loading ? <div className="panel">Loading products…</div> : null}
        {!loading && !products.length && !message ? <div className="notice notice-error">No products were found. Run the complete Supabase schema file, then reload this page.</div> : null}
      </section>
    </div>
  );
}
