'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { products as fallbackProducts } from '@/lib/products';
import type { ToteProduct } from '@/lib/types';

type CatalogContextValue = {
  products: ToteProduct[];
  loading: boolean;
  warning: string;
  refresh: () => Promise<void>;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ToteProduct[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchJson<{ products: ToteProduct[]; warning?: string }>('/api/catalog');
      if (result.products.length) setProducts(result.products);
      setWarning(result.warning || '');
    } catch {
      setProducts(fallbackProducts);
      setWarning('Showing the built-in catalog. Connect Supabase to use owner-edited pricing and stock.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const value = useMemo(() => ({ products, loading, warning, refresh }), [loading, products, refresh, warning]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used inside CatalogProvider.');
  return context;
}
