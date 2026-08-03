'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { useCart } from './CartProvider';

export function TopBar() {
  const router = useRouter();
  const { count } = useCart();
  const { user, isOwner, loading, signOut } = useAuth();

  async function logout() {
    await signOut();
    router.push('/products');
    router.refresh();
  }

  return (
    <header className="border-b border-white/10 bg-black/90 shadow-soft">
      <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-5">
        <div className="relative aspect-[1766/515] overflow-hidden rounded-3xl border border-amber-400/20 bg-black">
          <Image
            src="/banner-top.png"
            alt="Load A Tote Moving Solutions"
            fill
            sizes="(max-width: 1280px) 100vw, 1240px"
            priority
            className="object-cover object-center"
          />
          <Link
            href="/products"
            aria-label="Go to the product catalog"
            className="absolute left-3 top-3 grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-black/70 p-0.5 shadow-xl transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-300/50 sm:left-5 sm:top-5 sm:h-24 sm:w-24"
          >
            <Image
              src="/logo.png"
              alt="Load A Tote home"
              width={110}
              height={100}
              className="h-full w-full object-contain"
            />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <p className="text-lg font-extrabold uppercase tracking-wide text-white">Load A Tote</p>
            <p className="truncate text-xs text-amber-300">Smarter moves. Stronger solutions.</p>
          </div>

          <nav className="flex flex-wrap items-center justify-end gap-2" aria-label="Main navigation">
            <Link className="nav-button" href="/products">Products</Link>
            <Link className="nav-button" href="/cart">Cart ({count})</Link>
            {!loading && !user ? <Link className="nav-button" href="/login">Login</Link> : null}
            {!loading && user && !isOwner ? <Link className="nav-button" href="/account">Account</Link> : null}
            {!loading && isOwner ? <Link className="nav-button nav-button-primary" href="/owner">Owner Dashboard</Link> : null}
            {!loading && user ? <button className="nav-button" type="button" onClick={logout}>Logout</button> : null}
          </nav>
        </div>
      </div>
    </header>
  );
}
