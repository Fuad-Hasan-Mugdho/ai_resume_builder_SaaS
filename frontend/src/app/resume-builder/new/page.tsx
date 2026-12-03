'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { SAMPLE_RESUMES } from '@/lib/sample-resumes';
import type { TemplateId } from '@/types/resume';

function Create() {
  const router = useRouter();
  const params = useSearchParams();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const template = (params.get('template') || 'modern') as TemplateId;
    const language = params.get('lang') === 'bn' ? 'bn' : 'en';
    const example = params.get('example') as keyof typeof SAMPLE_RESUMES | null;
    const request = example && SAMPLE_RESUMES[example]
      ? api.post('/resumes', { title: `${SAMPLE_RESUMES[example].personal.headline} (example)`, resumeDataJson: { ...SAMPLE_RESUMES[example], design: { ...SAMPLE_RESUMES[example].design, template } } })
      : api.post('/resumes/blank', { template, templateId: template, language, title: params.get('title') || 'My resume' });
    request
      .then((response) => router.replace(`/resume-builder/${response.data.id}`))
      .catch((error) => { toast.error(errorMessage(error)); router.replace('/dashboard'); });
  }, [params, router]);
  return <div className="grid min-h-screen place-items-center"><div className="text-center"><Spinner className="mx-auto h-8 w-8 text-primary" /><p className="mt-4 text-sm text-muted-foreground">Setting up your resume…</p></div></div>;
}

export default function NewResumePage() {
  return <Suspense><Create /></Suspense>;
}
