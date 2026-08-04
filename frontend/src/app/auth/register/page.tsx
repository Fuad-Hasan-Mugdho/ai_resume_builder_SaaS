'use client';

import { FormEvent, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api';
import { Button, Card, Input } from '@/components/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('resumeai-user', JSON.stringify(res.data.user));
      window.dispatchEvent(new Event('resumeai:auth-changed'));
      setMessage('Registration successful. You are now logged in.');
      router.push('/resume-builder');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-[640px] max-w-5xl overflow-hidden rounded-[2rem] border bg-white shadow-2xl shadow-slate-900/10 lg:grid-cols-[1.15fr_.85fr]">
      <Card className="flex flex-col justify-center rounded-none border-0 p-7 shadow-none sm:p-12 lg:p-14"><p className="eyebrow">Free to get started</p><h1 className="text-3xl font-black tracking-[-.04em] text-slate-950">Create your CV workspace</h1><p className="mb-7 mt-2 text-sm leading-6 text-slate-500">No subscription and no card. Pay ৳20 only when you download a selected CV.</p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <label><span className="mb-1.5 block text-sm font-bold text-slate-700">Full name</span>
        <Input required autoComplete="name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        </label><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Email address</span>
        <Input required type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Password</span>
        <Input required minLength={8} type="password" autoComplete="new-password" placeholder="Password (minimum 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label><p className="text-xs leading-5 text-slate-400">Use at least 8 characters. Your password is securely hashed.</p><Button className="w-full" type="submit" disabled={loading}>{loading ? 'Creating workspace…' : 'Create free account'} <span>→</span></Button>
      </form>
      {message && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      <p className="mt-7 text-center text-sm text-slate-500">Already have an account? <Link className="font-black text-blue-700" href="/auth/login">Sign in</Link></p></Card>
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-10 text-white lg:flex lg:flex-col lg:justify-between"><div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-white/15 blur-3xl" /><div className="relative"><span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white font-black text-blue-700">R</span><h2 className="mt-8 text-4xl font-black leading-tight tracking-[-.04em]">Everything you need before the download is free.</h2><p className="mt-4 leading-7 text-blue-100">Build multiple CVs, use ATS tools, generate cover letters and preview every detail.</p></div><div className="relative space-y-3">{['Unlimited CV building', 'Free local writing tools', 'English + বাংলা', 'No recurring payment'].map((item) => <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold" key={item}><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">✓</span>{item}</div>)}</div></section>
    </div>
  );
}
