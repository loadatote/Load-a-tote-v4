'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export function OwnerGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isOwner, loading, configured } = useAuth();

  useEffect(() => {
    if (!loading && configured && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [configured, loading, pathname, router, user]);

  if (!configured) return <div className="panel">Supabase login is not configured yet.</div>;
  if (loading || !user) return <div className="panel">Checking owner login…</div>;
  if (!isOwner) return <div className="panel"><h1 className="page-title">Owner access required</h1><p className="mt-3 text-white/65">This account is logged in but is not listed in the OWNER_EMAILS setting.</p></div>;
  return <>{children}</>;
}
