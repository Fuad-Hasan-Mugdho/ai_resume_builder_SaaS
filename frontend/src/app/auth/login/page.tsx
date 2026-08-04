'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { api, getApiErrorMessage } from '@/lib/api';
import { Button, Card, Input } from '@/components/ui';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showReset, setShowReset] = useState(false);

  async function run(action: () => Promise<void>) {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await action();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    await run(async () => {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('resumeai-user', JSON.stringify(res.data.user));
      window.dispatchEvent(new Event('resumeai:auth-changed'));
      router.replace(res.data.user.role === 'ADMIN' ? '/admin' : '/dashboard');
    });
  }

  async function onForgot() {
    await run(async () => {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
        setShowReset(true);
      }
    });
  }

  async function onReset(e: FormEvent) {
    e.preventDefault();
    await run(async () => {
      const res = await api.post('/auth/reset-password', { token: resetToken, newPassword });
      setMessage(res.data.message);
      setShowReset(false);
      setPassword('');
      setNewPassword('');
      setResetToken('');
    });
  }

  return (
    <div className="mx-auto grid min-h-[640px] max-w-5xl overflow-hidden rounded-[2rem] border bg-white shadow-2xl shadow-slate-900/10 lg:grid-cols-[.85fr_1.15fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between"><div className="absolute -right-20 -top-16 h-72 w-72 rounded-full bg-blue-600/35 blur-3xl" /><div className="relative"><span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-black">R</span><h1 className="mt-8 text-4xl font-black leading-tight tracking-[-.04em]">Your next opportunity starts with a clearer CV.</h1><p className="mt-4 leading-7 text-slate-300">Return to your saved CVs, ATS scores and free writing tools.</p></div><div className="relative rounded-2xl border border-white/10 bg-white/[.06] p-5"><p className="text-sm leading-6 text-slate-200">“Build and improve everything for free. Pay only when a specific CV is ready to download.”</p><p className="mt-3 text-xs font-black uppercase tracking-wider text-blue-300">ResumeAI promise</p></div></section>
      <Card className="flex flex-col justify-center rounded-none border-0 p-7 shadow-none sm:p-12 lg:p-14">
      <p className="eyebrow">Welcome back</p><h2 className="text-3xl font-black tracking-[-.04em] text-slate-950">Sign in to your workspace</h2><p className="mb-7 mt-2 text-sm leading-6 text-slate-500">Continue editing your CV or check a payment approval.</p>
      <form className="space-y-4" onSubmit={onLogin}>
        <label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">Email address</span>
        <Input required type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label><label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">Password</span>
        <Input required type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label><Button className="w-full" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in securely'} <span>→</span></Button>
      </form>

      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm"><button className="font-bold text-blue-700" disabled={loading} onClick={onForgot}>Forgot password?</button><button className="font-bold text-slate-500 hover:text-blue-700" onClick={() => setShowReset(!showReset)}>I have a reset token</button></div>

      {showReset && <form className="mt-5 space-y-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4" onSubmit={onReset}><div><p className="text-sm font-black text-slate-900">Reset your password</p><p className="text-xs text-slate-500">Use the one-time token supplied by an administrator.</p></div><Input required value={resetToken} onChange={(event) => setResetToken(event.target.value)} placeholder="One-time reset token" /><Input required minLength={8} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="New password" /><Button className="w-full" disabled={loading} type="submit">Set new password</Button></form>}

      {message && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      <p className="mt-7 text-center text-sm text-slate-500">New to ResumeAI? <Link className="font-black text-blue-700" href="/auth/register">Create a free account</Link></p>
    </Card></div>
  );
}
