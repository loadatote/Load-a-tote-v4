import { NextResponse } from 'next/server';
import { products, rowToProduct } from '@/lib/products';
import { getSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabaseServer';
import type { ProductDatabaseRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ products, warning: 'Showing the built-in catalog until Supabase server settings are added.' });
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.from('products').select('*').order('sort_order', { ascending: true });
    if (error || !data?.length) {
      return NextResponse.json({ products, warning: error ? `Supabase catalog unavailable: ${error.message}` : 'No products were found in Supabase. Run supabase/schema.sql.' });
    }
    return NextResponse.json({ products: (data as ProductDatabaseRow[]).map(rowToProduct) });
  } catch (error) {
    return NextResponse.json({ products, warning: error instanceof Error ? error.message : 'The Supabase catalog could not be loaded.' });
  }
}
