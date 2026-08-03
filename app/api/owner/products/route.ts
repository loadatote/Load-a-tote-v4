import { NextRequest, NextResponse } from 'next/server';
import { rowToProduct } from '@/lib/products';
import { errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import type { ProductDatabaseRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireOwner(request);
    const { data, error } = await getSupabaseServerClient().from('products').select('*').order('sort_order', { ascending: true });
    if (error) throw new Error(error.message);
    return NextResponse.json({ products: ((data || []) as ProductDatabaseRow[]).map(rowToProduct) });
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
