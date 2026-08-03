import { BillOfSale } from '@/components/BillOfSale';
export default function OwnerOrderPage({ params }: { params: { id: string } }) { return <BillOfSale orderId={params.id} ownerMode />; }
