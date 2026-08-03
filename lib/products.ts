import type { PricingWindow, ProductDatabaseRow, ToteProduct } from './types';

export const products: ToteProduct[] = [
  {
    id: '12gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '12 GAL',
    description: 'Compact tote for books, tools, pantry items, and smaller rooms.',
    image: '/12gal.png',
    daily: 3,
    threeDay: 7,
    sevenDay: 9,
    fourteenDay: 14,
    thirtyDay: 20,
    sixtyDay: 28,
    isOutOfStock: false
  },
  {
    id: '17gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '17 GAL',
    description: 'A versatile size for kitchens, offices, and everyday household goods.',
    image: '/17gal.png',
    daily: 4,
    threeDay: 8,
    sevenDay: 10,
    fourteenDay: 16,
    thirtyDay: 22,
    sixtyDay: 30,
    isOutOfStock: false
  },
  {
    id: '27gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '27 GAL',
    description: 'The standard moving size for clothing, decor, dishes, and general packing.',
    image: '/27gal.png',
    daily: 5,
    threeDay: 10,
    sevenDay: 12,
    fourteenDay: 18,
    thirtyDay: 26,
    sixtyDay: 34,
    isOutOfStock: false
  },
  {
    id: '35gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '35 GAL',
    description: 'Extra room for bedding, toys, seasonal items, and bulkier loads.',
    image: '/35gal.png',
    daily: 6,
    threeDay: 12,
    sevenDay: 14,
    fourteenDay: 20,
    thirtyDay: 28,
    sixtyDay: 38,
    isOutOfStock: false
  },
  {
    id: '45gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '45 GAL',
    description: 'Large-capacity tote for heavy household loads and longer moves.',
    image: '/45gal.png',
    daily: 7,
    threeDay: 14,
    sevenDay: 16,
    fourteenDay: 24,
    thirtyDay: 34,
    sixtyDay: 46,
    isOutOfStock: false
  },
  {
    id: '65gal',
    name: 'Load A Tote Tough Storage Tote',
    size: '65 GAL',
    description: 'Oversized tote for large, lightweight items and storage overflow.',
    image: '/65gal.png',
    daily: 8,
    threeDay: 16,
    sevenDay: 18,
    fourteenDay: 26,
    thirtyDay: 36,
    sixtyDay: 48,
    isOutOfStock: false
  }
];

export const pricingLabels: Record<PricingWindow, string> = {
  '1d': '1 Day',
  '3d': '3 Days',
  '7d': '1 Week',
  '14d': '2 Weeks',
  '30d': '1 Month',
  '60d': '2 Months'
};

export function rowToProduct(row: ProductDatabaseRow): ToteProduct {
  return {
    id: row.id,
    name: row.name,
    size: row.size,
    description: row.description,
    image: row.image || row.image_url || `/${row.id}.png`,
    daily: Number(row.daily),
    threeDay: Number(row.three_day),
    sevenDay: Number(row.seven_day),
    fourteenDay: Number(row.fourteen_day),
    thirtyDay: Number(row.thirty_day),
    sixtyDay: Number(row.sixty_day),
    isOutOfStock: Boolean(row.is_out_of_stock)
  };
}

export function productToRow(product: ToteProduct): Omit<ProductDatabaseRow, 'created_at'> {
  return {
    id: product.id,
    name: product.name,
    size: product.size,
    description: product.description,
    image: product.image,
    daily: product.daily,
    three_day: product.threeDay,
    seven_day: product.sevenDay,
    fourteen_day: product.fourteenDay,
    thirty_day: product.thirtyDay,
    sixty_day: product.sixtyDay,
    is_out_of_stock: product.isOutOfStock,
    updated_at: new Date().toISOString()
  };
}

export function getPrice(product: ToteProduct, window: PricingWindow): number {
  switch (window) {
    case '1d': return product.daily;
    case '3d': return product.threeDay;
    case '7d': return product.sevenDay;
    case '14d': return product.fourteenDay;
    case '30d': return product.thirtyDay;
    case '60d': return product.sixtyDay;
  }
}

export function money(value: number | string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(Number(value) || 0);
}

export function shortOrderId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
