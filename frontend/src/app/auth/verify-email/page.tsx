'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { ButtonLink, Spinner } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function Verify() {
  const token = useSearchParams().get('token') || '';
  const { refresh, user } = useAuth();
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    api.post('/auth/verify-email', { token })
      .then((response) => { setState('ok'); setMessage(response.data.message); void refresh(); })
      .catch((error) => { setState('error'); setMessage(errorMessage(error)); });
  }, [token, refresh]);

  return (
    <div className="animate-fade-up text-center">
      {state === 'loading' && <><Spinner className="mx-auto h-8 w-8" /><p className="mt-4 text-muted-foreground">Verifying your email…</p></>}
      {state !== 'loading' && (
        <>
          <div className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${state === 'ok' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>{state === 'ok' ? <CheckCircle2 className="h-7 w-7" /> : <XCircle className="h-7 w-7" />}</div>
          <h1 className="mt-6 text-2xl font-bold">{state === 'ok' ? 'Email confirmed' : 'Link not valid'}</h1>
          <p className="mt-2 text-muted-foreground">{message}{state === 'error' && ' You can request a new link from your dashboard.'}</p>
          <ButtonLink href={user ? '/dashboard' : '/auth/login'} size="lg" className="mt-8 w-full">{user ? 'Go to dashboard' : 'Log in'}</ButtonLink>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense><Verify /></Suspense>;
}
