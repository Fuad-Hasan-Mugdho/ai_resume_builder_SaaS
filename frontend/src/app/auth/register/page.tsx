'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { toast } from 'sonner';
import { Button, Field, Input } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { GoogleButton } from '../google-button';
import { PasswordInput, StrengthMeter } from '../password-input';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(form.password)) return setError('Password must contain at least one letter and one number.');
    if (!agree) return setError('Please accept the terms to continue.');
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/register', form);
      setUser(response.data.user);
      toast.success('Account created! Let’s build your first resume.');
      const next = params.get('next');
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard?welcome=1');
      router.refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-bold">Create your free account</h1>
      <p className="mt-2 text-muted-foreground">Build, check and perfect your CV — no card needed.</p>
      <div className="mt-8"><GoogleButton label="Sign up with Google" /></div>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Full name" htmlFor="name"><Input id="name" autoComplete="name" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Nusrat Jahan" /></Field>
        <Field label="Email" htmlFor="email"><Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters with a letter and a number.">
          <PasswordInput id="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Create a password" />
          <StrengthMeter value={form.password} />
        </Field>
        <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
          <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-0.5 h-4 w-4 rounded accent-[rgb(var(--primary))]" />
          <span>I agree to the <Link href="/terms" className="font-medium text-foreground underline-offset-2 hover:underline">Terms</Link> and <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">Privacy Policy</Link>.</span>
        </label>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Create account</Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">Already have an account? <Link href="/auth/login" className="font-semibold text-primary hover:underline">Log in</Link></p>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>;
}
