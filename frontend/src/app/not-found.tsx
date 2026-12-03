import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { Logo } from '@/components/layout/logo';

export default function NotFound() {
  return (
    <div className="bg-hero-glow flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo />
      <div className="mt-12 grid h-16 w-16 place-items-center rounded-2xl bg-primary-soft text-primary"><Compass className="h-8 w-8" /></div>
      <p className="mt-6 font-display text-6xl font-extrabold gradient-text">404</p>
      <h1 className="mt-2 text-2xl font-bold">This page took a career break</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">The page you’re looking for doesn’t exist or has moved.</p>
      <div className="mt-8 flex gap-3"><ButtonLink href="/" variant="secondary">Go home</ButtonLink><ButtonLink href="/dashboard">My resumes</ButtonLink></div>
    </div>
  );
}
