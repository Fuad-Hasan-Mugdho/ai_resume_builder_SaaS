'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button, Field, Input } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="animate-fade-up text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success/10 text-success"><MailCheck className="h-7 w-7" /></div>
        <h1 className="mt-6 text-2xl font-bold">Check your inbox</h1>
        <p className="mt-2 text-muted-foreground">If an account exists for <b className="text-foreground">{email}</b>, we’ve sent a link to reset your password. It expires in 60 minutes.</p>
        <p className="mt-6 text-sm text-muted-foreground">Didn’t get it? Check spam, or <button className="font-semibold text-primary hover:underline" onClick={() => setSent(false)}>try again</button>.</p>
        <Link href="/auth/login" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> Back to login</Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <Link href="/auth/login" className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to login</Link>
      <h1 className="text-3xl font-bold">Forgot your password?</h1>
      <p className="mt-2 text-muted-foreground">Enter your email and we’ll send you a secure reset link.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4">
        <Field label="Email" htmlFor="email"><Input id="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></Field>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Send reset link</Button>
      </form>
    </div>
  );
}
