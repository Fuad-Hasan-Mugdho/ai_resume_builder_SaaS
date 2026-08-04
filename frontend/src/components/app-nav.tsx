'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type User = { name: string; email?: string; role?: 'USER' | 'ADMIN' };

export function AppNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<User>();

  useEffect(() => {
    const enabled = localStorage.getItem('resumeai-theme') === 'dark';
    setDark(enabled);
    document.documentElement.classList.toggle('dark', enabled);
    const syncUser = () => {
      const stored = localStorage.getItem('resumeai-user');
      setUser(stored ? JSON.parse(stored) : undefined);
    };
    syncUser();
    const token = localStorage.getItem('token');
    if (token && !localStorage.getItem('resumeai-user')) {
      api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then((response) => {
        localStorage.setItem('resumeai-user', JSON.stringify(response.data));
        setUser(response.data);
      }).catch(() => logout());
    }
    window.addEventListener('resumeai:auth-changed', syncUser);
    return () => window.removeEventListener('resumeai:auth-changed', syncUser);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem('resumeai-theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  }

  async function logout() {
    const token = localStorage.getItem('token');
    if (token) await api.post('/auth/logout-all', {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
    localStorage.removeItem('token');
    localStorage.removeItem('resumeai-user');
    setUser(undefined);
    router.push('/auth/login');
  }

  const links = user?.role === 'ADMIN'
    ? [{ href: '/admin', label: 'Admin Console' }]
    : user
      ? [{ href: '/dashboard', label: 'Dashboard' }, { href: '/resume-builder', label: 'CV Builder' }, { href: '/ats-check', label: 'ATS Check' }, { href: '/cover-letter', label: 'Cover Letter' }]
      : [{ href: '/#features', label: 'Features' }, { href: '/resume-examples', label: 'Examples' }, { href: '/ats-guide', label: 'ATS Guide' }, { href: '/pricing', label: 'Pricing' }];

  const active = (href: string) => href !== '/#features' && (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)));

  return <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
    <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <Link href={user?.role === 'ADMIN' ? '/admin' : user ? '/dashboard' : '/'} className="group flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 font-black text-white shadow-lg shadow-blue-600/20 transition group-hover:rotate-3">R</span>
        <span><span className="block text-base font-black tracking-tight text-slate-900">ResumeAI</span><span className="block text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Pro</span></span>
      </Link>

      <div className="hidden items-center gap-1 lg:flex">{links.map((link) => <Link key={link.href} href={link.href} aria-current={active(link.href) ? 'page' : undefined} className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${active(link.href) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}>{link.label}</Link>)}</div>

      <div className="flex items-center gap-2">
        <button aria-label="Toggle color theme" className="flex h-10 w-10 items-center justify-center rounded-xl border bg-white text-base text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow" onClick={toggleTheme}>{dark ? '☀' : '☾'}</button>
        {user ? <div className="hidden items-center gap-2 sm:flex"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-sm font-black text-blue-700">{user.name?.charAt(0).toUpperCase()}</div><div className="max-w-32"><p className="truncate text-sm font-bold text-slate-900">{user.name}</p><button className="block text-xs font-semibold text-slate-500 hover:text-red-600" onClick={logout}>Sign out</button></div></div> : <div className="hidden items-center gap-2 sm:flex"><Link className="rounded-xl px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100" href="/auth/login">Log in</Link><Link className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700" href="/auth/register">Start free</Link></div>}
        <button aria-label="Toggle navigation" aria-expanded={open} className="flex h-10 w-10 items-center justify-center rounded-xl border bg-white text-slate-700 lg:hidden" onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>
      </div>
    </nav>
    {open && <div className="border-t bg-white/95 px-4 py-4 shadow-xl backdrop-blur-xl lg:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-1">{links.map((link) => <Link key={link.href} href={link.href} className={`rounded-xl px-4 py-3 text-sm font-bold ${active(link.href) ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}>{link.label}</Link>)}{user ? <button className="mt-2 rounded-xl border border-red-200 px-4 py-3 text-left text-sm font-bold text-red-600" onClick={logout}>Sign out</button> : <div className="mt-2 grid grid-cols-2 gap-2"><Link className="rounded-xl border px-4 py-3 text-center text-sm font-bold" href="/auth/login">Log in</Link><Link className="rounded-xl bg-brand px-4 py-3 text-center text-sm font-bold text-white" href="/auth/register">Start free</Link></div>}</div></div>}
  </header>;
}
