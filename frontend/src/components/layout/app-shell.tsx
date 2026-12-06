'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { FileText, Gauge, LayoutDashboard, LogOut, Mail, Menu as MenuIcon, MessageSquareText, Settings, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth, useRequireUser } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { NotificationBell, useNotifications } from './notifications';
import { ThemeToggle } from './theme-toggle';

const NAV = [
  { href: '/dashboard', label: 'My resumes', icon: LayoutDashboard },
  { href: '/ats-check', label: 'ATS checker', icon: Gauge },
  { href: '/cover-letter', label: 'Cover letters', icon: FileText },
  { href: '/assistant', label: 'AI career coach', icon: MessageSquareText },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const user = useRequireUser(admin ? 'ADMIN' : undefined);
  const { logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const notifications = useNotifications(Boolean(user));
  useEffect(() => setOpen(false), [pathname]);

  const nav = user?.role === 'ADMIN' ? [{ href: '/admin', label: 'Admin console', icon: ShieldCheck }, ...NAV] : NAV;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 px-5"><Logo href="/dashboard" />{user && <div className="hidden lg:block"><NotificationBell notifications={notifications} align="start" /></div>}</div>
      <nav className="grid gap-0.5 px-3 py-2">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={cn('group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', active ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
              <item.icon className={cn('h-[18px] w-[18px]', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mx-3 mt-4 rounded-2xl border bg-gradient-to-br from-primary-soft to-transparent p-4">
        <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-primary" /> AI writing included</div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Summaries, bullet rewrites, ATS checks & cover letters are free while you build.</p>
      </div>
      <div className="mt-auto border-t p-3">
        {user ? (
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">{user.name.charAt(0).toUpperCase()}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <ThemeToggle />
            <button onClick={logout} aria-label="Sign out" className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-danger"><LogOut className="h-[18px] w-[18px]" /></button>
          </div>
        ) : <Skeleton className="h-12" />}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-card/60 backdrop-blur lg:block">{sidebar}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-xl lg:hidden">
        <Logo href="/dashboard" />
        <div className="flex items-center gap-1">
        {user && <NotificationBell notifications={notifications} />}
        <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-xl hover:bg-muted" aria-label="Open menu"><MenuIcon className="h-5 w-5" /></button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-in border-r bg-card shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3.5 grid h-9 w-9 place-items-center rounded-xl hover:bg-muted" aria-label="Close menu"><X className="h-5 w-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        {user && !user.emailVerified && <VerifyBanner />}
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {user ? children : <div className="grid gap-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
        </main>
      </div>
    </div>
  );
}

function VerifyBanner() {
  const [sending, setSending] = useState(false);
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b bg-warning/10 px-4 py-2 text-center text-[13px]">
      <Mail className="h-4 w-4 text-warning" />
      <span>Please confirm your email address to secure your account.</span>
      <Button size="xs" variant="ghost" className="text-warning underline-offset-2 hover:underline" loading={sending} onClick={async () => {
        setSending(true);
        try { const response = await api.post('/auth/resend-verification'); toast.success(response.data.message); setHidden(true); }
        catch (error) { toast.error(errorMessage(error)); }
        finally { setSending(false); }
      }}>Resend link</Button>
    </div>
  );
}
