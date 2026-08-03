import { NextRequest, NextResponse } from 'next/server';
import { errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import type { NotificationRecord, OrderRecord, OwnerDashboardData } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireOwner(request);
    const supabase = getSupabaseServerClient();
    const [ordersResult, notificationResult] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(1000),
      supabase.from('notifications').select('*').eq('recipient_type', 'owner').order('created_at', { ascending: false }).limit(8)
    ]);
    if (ordersResult.error) throw new Error(ordersResult.error.message);
    if (notificationResult.error) throw new Error(notificationResult.error.message);

    const orders = (ordersResult.data || []) as OrderRecord[];
    const result: OwnerDashboardData = {
      totals: {
        all: orders.length,
        new: orders.filter((order) => order.status === 'new').length,
        processing: orders.filter((order) => order.status === 'processing').length,
        ready: orders.filter((order) => order.status === 'ready').length,
        outForDelivery: orders.filter((order) => order.status === 'out_for_delivery').length,
        completed: orders.filter((order) => order.status === 'completed').length,
        cancelled: orders.filter((order) => order.status === 'cancelled').length,
        revenue: orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total_amount), 0)
      },
      recentOrders: orders.slice(0, 8),
      notifications: (notificationResult.data || []) as NotificationRecord[]
    };
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
