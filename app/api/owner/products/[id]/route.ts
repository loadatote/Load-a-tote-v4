import { type NextRequest, NextResponse } from 'next/server';
import { productToRow, rowToProduct } from '@/lib/products';
import { ApiError, badRequest, errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import type { ProductDatabaseRow, ToteProduct } from '@/lib/types';

export const dynamic = 'force-dynamic';

function nonnegative(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) badRequest('Every rental price must be zero or greater.');
  return Math.round(number * 100) / 100;
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireOwner(request);
    let body: Partial<ToteProduct>;
    try {
      body = (await request.json()) as Partial<ToteProduct>;
    } catch {
      badRequest('The product update is not valid JSON.');
    }

    const product: ToteProduct = {
      id: params.id,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 200) : 'Load A Tote Tough Storage Tote',
      size: typeof body.size === 'string' && body.size.trim() ? body.size.trim().slice(0, 80) : params.id.toUpperCase(),
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : '',
      image: typeof body.image === 'string' && body.image.startsWith('/') ? body.image : `/${params.id}.svg`,
      daily: nonnegative(body.daily),
      threeDay: nonnegative(body.threeDay),
      sevenDay: nonnegative(body.sevenDay),
      fourteenDay: nonnegative(body.fourteenDay),
      thirtyDay: nonnegative(body.thirtyDay),
      sixtyDay: nonnegative(body.sixtyDay),
      isOutOfStock: Boolean(body.isOutOfStock)
    };

    const row = productToRow(product);
    const { data, error } = await getSupabaseServerClient().from('products').update({
      name: row.name,
      size: row.size,
      description: row.description,
      image: row.image,
      image_url: row.image,
      daily: row.daily,
      three_day: row.three_day,
      seven_day: row.seven_day,
      fourteen_day: row.fourteen_day,
      thirty_day: row.thirty_day,
      sixty_day: row.sixty_day,
      is_out_of_stock: row.is_out_of_stock
    }).eq('id', params.id).select('*').single();
    if (error || !data) throw new ApiError(error?.code === 'PGRST116' ? 404 : 500, error?.message || 'Product not found.');
    return NextResponse.json({ product: rowToProduct(data as ProductDatabaseRow) });
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
