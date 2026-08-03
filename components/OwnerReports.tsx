'use client';

import { useEffect, useState } from 'react';
import { fetchJson } from '@/lib/clientApi';
import { money } from '@/lib/products';
import type { ReportData } from '@/lib/types';
import { useAuth } from './AuthProvider';

export function OwnerReports() {
  const { accessToken } = useAuth();
  const [report, setReport] = useState<ReportData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!accessToken) return;
    fetchJson<ReportData>('/api/owner/reports', {}, accessToken)
      .then(setReport)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load reports.'));
  }, [accessToken]);

  if (error) return <div className="notice notice-error">{error}</div>;
  if (!report) return <div className="panel">Loading reports…</div>;

  return (
    <div className="space-y-6">
      <section className="panel"><p className="eyebrow">Business overview</p><h1 className="page-title">Reports</h1></section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><div className="metric-card"><p className="text-white/55">Total orders</p><p className="metric-value">{report.totalOrders}</p></div><div className="metric-card"><p className="text-white/55">Total revenue</p><p className="metric-value">{money(report.totalRevenue)}</p></div><div className="metric-card"><p className="text-white/55">Average order</p><p className="metric-value">{money(report.averageOrder)}</p></div><div className="metric-card"><p className="text-white/55">Orders this month</p><p className="metric-value">{report.ordersThisMonth}</p></div><div className="metric-card"><p className="text-white/55">Revenue this month</p><p className="metric-value">{money(report.revenueThisMonth)}</p></div></section>
      <section className="panel"><h2 className="text-xl font-bold">Orders by status</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(report.byStatus).map(([status, count]) => <div key={status} className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-sm capitalize text-white/55">{status.replace(/_/g, ' ')}</p><p className="mt-1 text-3xl font-black">{count}</p></div>)}</div></section>
    </div>
  );
}
