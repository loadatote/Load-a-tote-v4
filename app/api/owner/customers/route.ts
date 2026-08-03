import { NextRequest, NextResponse } from 'next/server';
import { errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import type { CustomerSummary, OrderRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireOwner(request);
    const { data, error } = await getSupabaseServerClient().from('orders').select('*').order('created_at', { ascending: false }).limit(5000);
    if (error) throw new Error(error.message);

    const map = new Map<string, CustomerSummary>();
    for (const order of (data || []) as OrderRecord[]) {
      const key = order.email.toLowerCase();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          email: order.email,
          customerName: order.customer_name,
          phone: order.phone,
          orderCount: 1,
          totalSpent: order.status === 'cancelled' ? 0 : Number(order.total_amount),
          lastOrderAt: order.created_at
        });
      } else {
        existing.orderCount += 1;
        if (order.status !== 'cancelled') existing.totalSpent += Number(order.total_amount);
        if (new Date(order.created_at) > new Date(existing.lastOrderAt)) {
          existing.lastOrderAt = order.created_at;
          existing.customerName = order.customer_name;
          existing.phone = order.phone;
        }
      }
    }
    return NextResponse.json({ customers: [...map.values()] });
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
