'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export function AccountPanel() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  async function logout() {
    await signOut();
    router.push('/products');
    router.refresh();
  }

  if (loading) return <div className="panel">Loading account…</div>;
  if (!user) {
    return (
      <div className="panel text-center">
        <h1 className="page-title">You are not logged in</h1>
        <Link className="primary-button mt-6 inline-flex" href="/login">Go to login</Link>
      </div>
    );
  }

  return (
    <section className="panel">
      <p className="eyebrow">Customer account</p>
      <h1 className="page-title">Account</h1>
      <p className="mt-4 text-white/70">Logged in as <strong>{user.email}</strong>.</p>
      <p className="mt-2 text-sm text-white/50">Login is stored only for this browser tab session. Owners must log in again after closing the browser session.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="primary-button" href="/products">Shop products</Link>
        <button className="secondary-button" type="button" onClick={logout}>Logout</button>
      </div>
    </section>
  );
}
