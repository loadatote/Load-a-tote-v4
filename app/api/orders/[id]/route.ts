import { type NextRequest, NextResponse } from 'next/server';
import { ApiError, errorMessage, errorStatus, notFound, serviceUnavailable } from '@/lib/serverAuth';
import { getSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabaseServer';
import type { OrderDetail, OrderItemRecord, OrderRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.nextUrl.searchParams.get('token')?.trim();
    if (!token) throw new ApiError(401, 'The bill-of-sale access token is missing.');
    if (!isSupabaseServerConfigured()) serviceUnavailable('Supabase server settings are missing.');

    const supabase = getSupabaseServerClient();
    const { data: order, error } = await supabase.from('orders').select('*').eq('id', params.id).eq('public_token', token).single();
    if (error || !order) notFound('Order not found or the access link is invalid.');

    const { data: items, error: itemError } = await supabase.from('order_items').select('*').eq('order_id', params.id).order('created_at');
    if (itemError) throw new ApiError(500, itemError.message);

    const result: OrderDetail = { order: order as OrderRecord, items: (items || []) as OrderItemRecord[] };
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
