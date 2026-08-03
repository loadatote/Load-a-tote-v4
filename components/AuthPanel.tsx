'use client';

import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchJson } from '@/lib/clientApi';
import { getSupabaseBrowserClient } from '@/lib/supabaseBrowser';
import { useAuth } from './AuthProvider';

function safeNextPath(value: string): string {
  return value.startsWith('/') && !value.startsWith('//') ? value : '';
}

export function AuthPanel({ nextPath = '' }: { nextPath?: string }) {
  const router = useRouter();
  const { configured, refresh } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function routeAfterAuthentication(accessToken: string): Promise<void> {
    const role = await fetchJson<{ isOwner: boolean }>('/api/auth/owner', {}, accessToken);
    if (role.isOwner) {
      router.push('/owner');
      return;
    }

    const requestedPath = safeNextPath(nextPath);
    router.push(requestedPath.startsWith('/owner') ? '/account' : requestedPath || '/account');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    try {
      if (!configured) {
        setMessage('Supabase login is not configured. Add the Supabase URL and public key in Render.');
        return;
      }

      const supabase = getSupabaseBrowserClient();

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) {
          setMessage(error.message);
          return;
        }
        if (!data.session) {
          setMessage('Account created. Check your email to confirm it, then return here and log in.');
          setMode('signin');
          return;
        }

        await refresh();
        await routeAfterAuthentication(data.session.access_token);
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error || !data.session) {
        setMessage(error?.message || 'Login failed.');
        return;
      }

      await refresh();
      await routeAfterAuthentication(data.session.access_token);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Login could not be completed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-black/80 p-6 shadow-soft sm:p-8">
      <div className="flex rounded-2xl bg-white/5 p-1">
        <button type="button" className={`flex-1 rounded-xl px-4 py-3 font-semibold ${mode === 'signin' ? 'bg-amber-400 text-black' : 'text-white/70'}`} onClick={() => { setMode('signin'); setMessage(''); }}>Login</button>
        <button type="button" className={`flex-1 rounded-xl px-4 py-3 font-semibold ${mode === 'signup' ? 'bg-amber-400 text-black' : 'text-white/70'}`} onClick={() => { setMode('signup'); setMessage(''); }}>Create account</button>
      </div>

      <div className="mt-6">
        <h1 className="text-3xl font-black text-white">{mode === 'signin' ? 'Login' : 'Create your account'}</h1>
        <p className="mt-2 text-sm text-white/60">Owners must manually log in before the dashboard is available. Products, cart, and checkout remain public.</p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="field-label">Email address<input className="field-control mt-1" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="field-label">Password<input className="field-control mt-1" type="password" minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="primary-button w-full" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Login' : 'Create account'}</button>
      </form>
      {message ? <div className="notice mt-4">{message}</div> : null}
    </section>
  );
}
