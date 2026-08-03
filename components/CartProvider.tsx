'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearStoredCart, emptyCart, loadCart, saveCart } from '@/lib/cart';
import type { CartState, PricingWindow } from '@/lib/types';

type CartContextValue = CartState & {
  count: number;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  setRentalWindow: (window: PricingWindow) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(loadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveCart(cart);
  }, [cart, hydrated]);

  const value = useMemo<CartContextValue>(() => ({
    ...cart,
    count: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    addItem(productId, quantity = 1) {
      const normalizedId = productId.trim();
      if (!normalizedId) return;
      const normalizedQuantity = Math.max(1, Math.min(200, Math.floor(Number(quantity) || 1)));
      setCart((current) => {
        const existing = current.items.find((item) => item.productId === normalizedId);
        const items = existing
          ? current.items.map((item) => item.productId === normalizedId
              ? { ...item, quantity: Math.min(200, item.quantity + normalizedQuantity) }
              : item)
          : [...current.items, { productId: normalizedId, quantity: normalizedQuantity }];
        return { ...current, items };
      });
    },
    setQuantity(productId, quantity) {
      setCart((current) => ({
        ...current,
        items: current.items
          .map((item) => item.productId === productId
            ? { ...item, quantity: Math.max(0, Math.min(200, Math.floor(quantity))) }
            : item)
          .filter((item) => item.quantity > 0)
      }));
    },
    removeItem(productId) {
      setCart((current) => ({ ...current, items: current.items.filter((item) => item.productId !== productId) }));
    },
    setRentalWindow(rentalWindow) {
      setCart((current) => ({ ...current, rentalWindow }));
    },
    clearCart() {
      setCart(emptyCart);
      clearStoredCart();
    }
  }), [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider.');
  return context;
}
