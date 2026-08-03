import { BillOfSale } from '@/components/BillOfSale';

export default function PublicOrderPage({ params, searchParams }: { params: { id: string }; searchParams?: Record<string, string | string[] | undefined> }) {
  const rawToken = searchParams?.token;
  return <BillOfSale orderId={params.id} publicToken={typeof rawToken === 'string' ? rawToken : ''} />;
}
