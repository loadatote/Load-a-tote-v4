import { AuthPanel } from '@/components/AuthPanel';

export default function LoginPage({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  const rawNext = searchParams?.next;
  return <AuthPanel nextPath={typeof rawNext === 'string' ? rawNext : ''} />;
}
