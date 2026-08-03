import { type NextRequest, NextResponse } from 'next/server';
import { notifyOrderStatus } from '@/lib/notifications';
import { ApiError, badRequest, errorMessage, errorStatus, notFound, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { ORDER_STATUSES, type OrderDetail, type OrderItemRecord, type OrderRecord, type OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function loadOrder(id: string): Promise<OrderDetail> {
  const supabase = getSupabaseServerClient();
  const { data: order, error } = await supabase.from('orders').select('*').eq('id', id).single();
  if (error || !order) notFound('Order not found.');

  const { data: items, error: itemError } = await supabase.from('order_items').select('*').eq('order_id', id).order('created_at');
  if (itemError) throw new ApiError(500, itemError.message);
  return { order: order as OrderRecord, items: (items || []) as OrderItemRecord[] };
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireOwner(request);
    return NextResponse.json(await loadOrder(params.id));
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const owner = await requireOwner(request);
    let body: { status?: unknown; ownerNote?: unknown };
    try {
      body = (await request.json()) as { status?: unknown; ownerNote?: unknown };
    } catch {
      badRequest('The order update is not valid JSON.');
    }

    if (typeof body.status !== 'string' || !ORDER_STATUSES.includes(body.status as OrderStatus)) badRequest('Choose a valid order status.');
    const status = body.status as OrderStatus;
    const ownerNote = typeof body.ownerNote === 'string' ? body.ownerNote.trim().slice(0, 5000) : '';

    const before = await loadOrder(params.id);
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from('orders').update({ status, owner_note: ownerNote || null }).eq('id', params.id);
    if (error) throw new ApiError(500, error.message);

    if (before.order.status !== status) {
      await Promise.allSettled([
        supabase.from('order_status_history').insert({ order_id: params.id, status, changed_by: owner.id, note: ownerNote || `Status changed to ${status}.` }),
        supabase.from('notifications').insert({
          order_id: params.id,
          recipient_type: 'customer',
          recipient_email: before.order.email,
          recipient_phone: before.order.phone,
          channel: 'in_app',
          subject: `Order #${before.order.order_number} update`,
          message: `Your order is now ${status.replace(/_/g, ' ')}.`,
          delivery_status: 'stored'
        }),
        notifyOrderStatus({ ...before.order, status, owner_note: ownerNote || null }, status)
      ]);
    }

    return NextResponse.json(await loadOrder(params.id));
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
