import { ownerAlertEmails } from './owner';
import type { OrderRecord, OrderStatus } from './types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function sendEmail(to: string[], subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFICATION_FROM_EMAIL;
  if (!apiKey || !from || !to.length) return false;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, html })
  });
  return response.ok;
}

async function sendSms(to: string, body: string): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;
  if (!accountSid || !authToken || !from || !to) return false;

  const params = new URLSearchParams({ To: to, From: from, Body: body });
  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });
  return response.ok;
}

export async function notifyNewOrder(order: OrderRecord): Promise<void> {
  const total = Number(order.total_amount).toFixed(2);
  const ownerMessage = `New order #${order.order_number} from ${order.customer_name}. Total: $${total}.`;
  const tasks: Promise<boolean>[] = [
    sendEmail(
      ownerAlertEmails(),
      `New Load A Tote order #${order.order_number}`,
      `<h2>New order received</h2><p>${escapeHtml(ownerMessage)}</p>`
    )
  ];

  if (order.notify_method === 'email') {
    tasks.push(sendEmail([order.email], `Order #${order.order_number} received`, '<p>Your Load A Tote order was received.</p>'));
  } else if (order.phone) {
    tasks.push(sendSms(order.phone, `Load A Tote received order #${order.order_number}. We will notify you when it is ready.`));
  }

  await Promise.allSettled(tasks);
}

export async function notifyOrderStatus(order: OrderRecord, status: OrderStatus): Promise<void> {
  const label = status.replace(/_/g, ' ');
  const message = `Your Load A Tote order #${order.order_number} is now ${label}.`;
  const tasks: Promise<boolean>[] = [];
  if (order.notify_method === 'email') tasks.push(sendEmail([order.email], 'Load A Tote order update', `<p>${escapeHtml(message)}</p>`));
  if (order.notify_method === 'sms' && order.phone) tasks.push(sendSms(order.phone, message));
  await Promise.allSettled(tasks);
}
