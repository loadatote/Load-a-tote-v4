import { NextRequest, NextResponse } from 'next/server';
import { errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { ORDER_STATUSES, type OrderRecord, type OrderStatus, type ReportData } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireOwner(request);
    const { data, error } = await getSupabaseServerClient().from('orders').select('*').order('created_at', { ascending: false }).limit(5000);
    if (error) throw new Error(error.message);

    const orders = (data || []) as OrderRecord[];
    const validOrders = orders.filter((order) => order.status !== 'cancelled');
    const now = new Date();
    const monthOrders = validOrders.filter((order) => {
      const date = new Date(order.created_at);
      return date.getUTCFullYear() === now.getUTCFullYear() && date.getUTCMonth() === now.getUTCMonth();
    });
    const byStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<OrderStatus, number>;
    for (const order of orders) {
      if (ORDER_STATUSES.includes(order.status)) byStatus[order.status] += 1;
    }
    const totalRevenue = validOrders.reduce((sum, order) => sum + Number(order.total_amount), 0);

    const result: ReportData = {
      totalOrders: orders.length,
      totalRevenue,
      averageOrder: validOrders.length ? totalRevenue / validOrders.length : 0,
      byStatus,
      ordersThisMonth: monthOrders.length,
      revenueThisMonth: monthOrders.reduce((sum, order) => sum + Number(order.total_amount), 0)
    };
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
