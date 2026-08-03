import { NextRequest, NextResponse } from 'next/server';
import { errorMessage, errorStatus, requireOwner } from '@/lib/serverAuth';
import { getSupabaseServerClient } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireOwner(request);
    const { data, error } = await getSupabaseServerClient().from('orders').select('*').order('created_at', { ascending: false }).limit(1000);
    if (error) throw new Error(error.message);
    return NextResponse.json({ orders: data || [] });
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
