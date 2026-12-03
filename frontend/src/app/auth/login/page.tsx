'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button, Field, Input } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { GoogleButton } from '../google-button';
import { PasswordInput } from '../password-input';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (params.get('error') === 'google') setError('Google sign-in failed. Please try again or use email.'); }, [params]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', { email, password });
      setUser(response.data.user);
      toast.success(`Welcome back, ${response.data.user.name.split(' ')[0]}!`);
      const next = params.get('next');
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : response.data.user.role === 'ADMIN' ? '/admin' : '/dashboard');
      router.refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Log in to continue building your resume.</p>
      <div className="mt-8"><GoogleButton /></div>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Email" htmlFor="email"><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></Field>
        <Field label={<span className="flex w-full justify-between">Password</span>} htmlFor="password">
          <PasswordInput id="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" />
        </Field>
        <div className="-mt-1 text-right"><Link href="/auth/forgot-password" className="text-sm font-medium text-primary hover:underline">Forgot password?</Link></div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Log in</Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">New to ResumeAI? <Link href={`/auth/register${params.get('next') ? `?next=${encodeURIComponent(params.get('next')!)}` : ''}`} className="font-semibold text-primary hover:underline">Create a free account</Link></p>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
