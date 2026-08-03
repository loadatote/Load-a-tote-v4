import { OwnerGuard } from '@/components/OwnerGuard';
import { OwnerTabs } from '@/components/OwnerTabs';

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <OwnerGuard><OwnerTabs />{children}</OwnerGuard>;
}
