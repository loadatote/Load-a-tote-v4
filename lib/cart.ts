import { PRICING_WINDOWS, type CartState, type PricingWindow } from './types';

const KEY = 'load-a-tote-cart-v3';
const DEFAULT_WINDOW: PricingWindow = '7d';

export const emptyCart: CartState = { items: [], rentalWindow: DEFAULT_WINDOW };

export function loadCart(): CartState {
  if (typeof window === 'undefined') return emptyCart;

  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyCart;

    const parsed = JSON.parse(raw) as Partial<CartState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.flatMap((item) => {
          if (!item || typeof item.productId !== 'string') return [];
          const productId = item.productId.trim();
          if (!productId) return [];
          const quantity = Math.floor(Number(item.quantity));
          if (!Number.isFinite(quantity) || quantity < 1) return [];
          return [{ productId, quantity: Math.min(200, quantity) }];
        })
      : [];

    const candidateWindow = String(parsed.rentalWindow || '');
    const rentalWindow = PRICING_WINDOWS.includes(candidateWindow as PricingWindow)
      ? (candidateWindow as PricingWindow)
      : DEFAULT_WINDOW;

    return { items, rentalWindow };
  } catch {
    return emptyCart;
  }
}

export function saveCart(state: CartState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearStoredCart(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(KEY);
}
