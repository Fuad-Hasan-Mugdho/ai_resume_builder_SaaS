'use client';

import { AlertTriangle } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-danger/10 text-danger"><AlertTriangle className="h-7 w-7" /></div>
      <h1 className="mt-6 text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">An unexpected error occurred. Your saved work is safe.</p>
      <div className="mt-8 flex gap-3"><Button onClick={reset}>Try again</Button><ButtonLink href="/dashboard" variant="secondary">Dashboard</ButtonLink></div>
    </div>
  );
}
