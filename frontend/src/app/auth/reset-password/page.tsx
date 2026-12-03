'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, ButtonLink, Field } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { PasswordInput, StrengthMeter } from '../password-input';

function ResetForm() {
  const token = useSearchParams().get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password !== confirm) return setError('Passwords do not match.');
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setDone(true);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  if (!token) return <div className="text-center"><h1 className="text-2xl font-bold">Invalid reset link</h1><p className="mt-2 text-muted-foreground">Please request a new password reset email.</p><ButtonLink href="/auth/forgot-password" className="mt-6">Request new link</ButtonLink></div>;
  if (done) {
    return (
      <div className="animate-fade-up text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success/10 text-success"><CheckCircle2 className="h-7 w-7" /></div>
        <h1 className="mt-6 text-2xl font-bold">Password updated</h1>
        <p className="mt-2 text-muted-foreground">For your security, you’ve been signed out of other devices.</p>
        <ButtonLink href="/auth/login" size="lg" className="mt-8 w-full">Log in</ButtonLink>
      </div>
    );
  }
  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      <p className="mt-2 text-muted-foreground">Make it at least 8 characters with a letter and a number.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4">
        <Field label="New password" htmlFor="password"><PasswordInput id="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /><StrengthMeter value={password} /></Field>
        <Field label="Confirm password" htmlFor="confirm"><PasswordInput id="confirm" required minLength={8} autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} /></Field>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">{error} {error.includes('expired') && <Link className="underline" href="/auth/forgot-password">Request a new link</Link>}</p>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Update password</Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetForm /></Suspense>;
}
