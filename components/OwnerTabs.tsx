'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/owner', label: 'Dashboard' },
  { href: '/owner/orders', label: 'Orders' },
  { href: '/owner/products', label: 'Products' },
  { href: '/owner/customers', label: 'Customers' },
  { href: '/owner/reports', label: 'Reports' }
];

export function OwnerTabs() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 rounded-3xl border border-white/10 bg-black/80 p-3 shadow-soft" aria-label="Owner navigation">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.href === '/owner' ? pathname === '/owner' : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={[
                'rounded-2xl px-5 py-4 text-center text-base font-extrabold uppercase tracking-wide transition sm:text-lg',
                active ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20' : 'bg-white/5 text-white hover:bg-white/10 hover:text-amber-300'
              ].join(' ')}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
