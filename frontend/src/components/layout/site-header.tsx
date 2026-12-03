'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu as MenuIcon, X } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

const links = [
  { href: '/templates', label: 'Templates' },
  { href: '/examples', label: 'Examples' },
  { href: '/ats-guide', label: 'ATS Guide' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Career Blog' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={cn('sticky top-0 z-50 transition-all', scrolled ? 'border-b bg-background/80 backdrop-blur-xl' : 'border-b border-transparent')}>
      <div className="container flex h-16 items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={cn('rounded-lg px-3 py-2 text-sm font-medium transition', pathname.startsWith(link.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>{link.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {!loading && (user ? (
            <ButtonLink href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} size="sm" className="hidden sm:inline-flex">Open dashboard <ArrowRight className="h-4 w-4" /></ButtonLink>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <ButtonLink href="/auth/login" variant="ghost" size="sm">Log in</ButtonLink>
              <ButtonLink href="/auth/register" size="sm">Build my CV — free</ButtonLink>
            </div>
          ))}
          <button className="grid h-9 w-9 place-items-center rounded-xl hover:bg-muted lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="animate-fade-in border-t bg-background/95 backdrop-blur-xl lg:hidden">
          <nav className="container grid gap-1 py-4">
            {links.map((link) => <Link key={link.href} href={link.href} className="rounded-xl px-3 py-3 text-[15px] font-medium hover:bg-muted">{link.label}</Link>)}
            <div className="mt-2 grid grid-cols-2 gap-2">
              {user ? <ButtonLink href="/dashboard" className="col-span-2">Open dashboard</ButtonLink> : <><ButtonLink href="/auth/login" variant="secondary">Log in</ButtonLink><ButtonLink href="/auth/register">Sign up free</ButtonLink></>}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
