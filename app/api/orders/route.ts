import { type NextRequest, NextResponse } from 'next/server';
import { notifyNewOrder } from '@/lib/notifications';
import { getPrice, rowToProduct } from '@/lib/products';
import { ApiError, badRequest, errorMessage, errorStatus, optionalAuthenticatedUser, serviceUnavailable } from '@/lib/serverAuth';
import { getSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabaseServer';
import { PRICING_WINDOWS, type CheckoutPayload, type OrderRecord, type ProductDatabaseRow } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parsePayload(value: unknown): CheckoutPayload {
  if (!value || typeof value !== 'object') badRequest('Order information is missing.');
  const raw = value as Record<string, unknown>;
  const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
  const items = itemsRaw.map((item) => {
    if (!item || typeof item !== 'object') badRequest('The cart contains an invalid item.');
    const row = item as Record<string, unknown>;
    const productId = clean(row.productId);
    const quantity = Number(row.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 200) badRequest('The cart contains an invalid quantity.');
    return { productId, quantity };
  });

  const rentalWindow = clean(raw.rentalWindow) as CheckoutPayload['rentalWindow'];
  if (!PRICING_WINDOWS.includes(rentalWindow)) badRequest('Choose a valid rental period.');

  const payload: CheckoutPayload = {
    customerName: clean(raw.customerName),
    email: clean(raw.email).toLowerCase(),
    phone: clean(raw.phone),
    notifyMethod: raw.notifyMethod === 'sms' ? 'sms' : 'email',
    billingName: clean(raw.billingName),
    billingAddress: clean(raw.billingAddress),
    billingCity: clean(raw.billingCity),
    billingState: clean(raw.billingState),
    billingZip: clean(raw.billingZip),
    deliveryInstructions: clean(raw.deliveryInstructions),
    rentalWindow,
    paymentMethod: raw.paymentMethod === 'pay_on_delivery' ? 'pay_on_delivery' : 'invoice',
    items
  };

  if (!payload.customerName || !payload.email || !payload.billingName || !payload.billingAddress || !payload.billingCity || !payload.billingState || !payload.billingZip) {
    badRequest('Complete all required customer and billing fields.');
  }
  if (!/^\S+@\S+\.\S+$/.test(payload.email)) badRequest('Enter a valid email address.');
  if (payload.notifyMethod === 'sms' && !payload.phone) badRequest('A phone number is required for SMS updates.');
  if (!payload.items.length) badRequest('The cart is empty.');
  return payload;
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseServerConfigured()) {
      serviceUnavailable('Supabase server settings are missing. Add the project URL and service-role key in Render.');
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      badRequest('The submitted order is not valid JSON.');
    }

    const payload = parsePayload(rawBody);
    const supabase = getSupabaseServerClient();
    const productIds = [...new Set(payload.items.map((item) => item.productId))];
    const { data: rows, error: productError } = await supabase.from('products').select('*').in('id', productIds);
    if (productError) throw new ApiError(500, productError.message);

    const catalog = ((rows || []) as ProductDatabaseRow[]).map(rowToProduct);
    if (catalog.length !== productIds.length) badRequest('One or more cart products are no longer available.');

    const itemRows = payload.items.map((item) => {
      const product = catalog.find((row) => row.id === item.productId);
      if (!product) badRequest('A product could not be found.');
      if (product.isOutOfStock) badRequest(`${product.size} is currently out of stock.`);
      const unitPrice = getPrice(product, payload.rentalWindow);
      return {
        product_id: product.id,
        product_name: product.name,
        product_size: product.size,
        quantity: item.quantity,
        unit_price: unitPrice,
        line_total: unitPrice * item.quantity
      };
    });

    const totalAmount = itemRows.reduce((sum, item) => sum + item.line_total, 0);
    const user = await optionalAuthenticatedUser(request);
    const { data: inserted, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_user_id: user?.id || null,
        customer_name: payload.customerName,
        email: payload.email,
        phone: payload.phone || null,
        notify_method: payload.notifyMethod,
        billing_name: payload.billingName,
        billing_address: payload.billingAddress,
        billing_city: payload.billingCity,
        billing_state: payload.billingState,
        billing_zip: payload.billingZip,
        delivery_instructions: payload.deliveryInstructions || null,
        rental_window: payload.rentalWindow,
        payment_method: payload.paymentMethod,
        status: 'new',
        total_amount: totalAmount
      })
      .select('*')
      .single();
    if (orderError || !inserted) throw new ApiError(500, orderError?.message || 'The order could not be created.');

    const order = inserted as OrderRecord;
    const { error: itemError } = await supabase.from('order_items').insert(itemRows.map((item) => ({ ...item, order_id: order.id })));
    if (itemError) {
      await supabase.from('orders').delete().eq('id', order.id);
      throw new ApiError(500, itemError.message);
    }

    await Promise.allSettled([
      supabase.from('order_status_history').insert({ order_id: order.id, status: 'new', note: 'Order created by customer.' }),
      supabase.from('notifications').insert([
        {
          order_id: order.id,
          recipient_type: 'owner',
          recipient_email: null,
          recipient_phone: null,
          channel: 'in_app',
          subject: `New order #${order.order_number}`,
          message: `${order.customer_name} placed an order totaling $${Number(order.total_amount).toFixed(2)}.`,
          delivery_status: 'stored'
        },
        {
          order_id: order.id,
          recipient_type: 'customer',
          recipient_email: order.email,
          recipient_phone: order.phone,
          channel: 'in_app',
          subject: `Order #${order.order_number} received`,
          message: 'Your order was received and is waiting for owner confirmation.',
          delivery_status: 'stored'
        }
      ]),
      notifyNewOrder(order)
    ]);

    return NextResponse.json({ orderId: order.id, orderNumber: order.order_number, publicToken: order.public_token }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: errorMessage(error) }, { status: errorStatus(error) });
  }
}
