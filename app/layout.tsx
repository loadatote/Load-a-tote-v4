import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { CartProvider } from '@/components/CartProvider';
import { CatalogProvider } from '@/components/CatalogProvider';
import { TopBar } from '@/components/TopBar';

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Load A Tote Moving Solutions';

export const metadata: Metadata = {
  title: siteName,
  description: 'Order durable moving totes, choose flexible rental periods, and track fulfillment online.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <CatalogProvider>
            <CartProvider>
              <TopBar />
              <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-5 sm:py-10">{children}</main>
              <footer className="border-t border-white/10 bg-black/80 py-6 text-center text-sm text-white/45">{siteName}</footer>
            </CartProvider>
          </CatalogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
