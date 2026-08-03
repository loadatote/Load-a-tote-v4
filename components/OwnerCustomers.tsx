'use client';

import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { money } from '@/lib/products';
import type { CustomerSummary } from '@/lib/types';
import { useAuth } from './AuthProvider';

export function OwnerCustomers() {
  const { accessToken } = useAuth();
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!accessToken) return;
    fetchJson<{ customers: CustomerSummary[] }>('/api/owner/customers', {}, accessToken)
      .then((result) => setCustomers(result.customers))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load customers.'));
  }, [accessToken]);

  return (
    <div className="space-y-6">
      <section className="panel"><p className="eyebrow">Customer history</p><h1 className="page-title">Customers</h1><p className="page-description">This list is built from submitted orders.</p></section>
      {error ? <div className="notice notice-error">{error}</div> : null}
      <section className="panel overflow-hidden p-0"><div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Total</th><th>Last order</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.email}><td className="font-semibold">{customer.customerName}</td><td><div>{customer.email}</div><div className="text-xs text-white/45">{customer.phone || 'No phone'}</div></td><td>{customer.orderCount}</td><td>{money(customer.totalSpent)}</td><td>{new Date(customer.lastOrderAt).toLocaleString()}</td></tr>)}{!customers.length && !error ? <tr><td colSpan={5}>No customer orders yet.</td></tr> : null}</tbody></table></div></section>
    </div>
  );
}
