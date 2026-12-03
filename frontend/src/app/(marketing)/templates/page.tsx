import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { ButtonLink } from '@/components/ui';
import { TEMPLATES } from '@/lib/resume';
import { sampleFor } from '@/lib/sample-resumes';

export const metadata: Metadata = {
  title: 'Professional resume templates',
  description: 'Six ATS-friendly CV templates for Bangladesh and global jobs — modern, classic, executive, minimal, creative and compact. Free to customise.',
};

const ACCENTS: Record<string, string> = { modern: '#4f46e5', classic: '#1e3a8a', executive: '#0f766e', minimal: '#111827', creative: '#be123c', compact: '#334155' };

export default function TemplatesPage() {
  return (
    <>
      <section className="bg-hero-glow border-b">
        <div className="container py-16 text-center sm:py-20">
          <p className="eyebrow">Templates</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">Resume templates that <span className="gradient-text">get you hired</span></h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">Every template is built with real text in a clean reading order, so applicant tracking systems parse it perfectly. Change design any time — your content stays.</p>
          <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {['ATS-friendly', 'English & বাংলা', '10 accent colours · 6 fonts', 'A4 print-ready'].map((item) => <li key={item} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" />{item}</li>)}
          </ul>
        </div>
      </section>
      <section className="container py-16">
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((template) => {
            const href = `/auth/register?next=${encodeURIComponent(`/resume-builder/new?template=${template.id}`)}`;
            return (
              <article key={template.id} className="group">
                <Link href={href} className="relative block overflow-hidden rounded-2xl border bg-muted/40 p-6 transition hover:border-primary/40">
                  <div className="mx-auto w-fit overflow-hidden rounded-lg shadow-lift ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl">
                    <ResumeThumbnail data={sampleFor(template.id, ACCENTS[template.id])} width={300} />
                  </div>
                  <span className="absolute inset-x-6 bottom-6 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground opacity-0 shadow-glow transition group-hover:translate-y-0 group-hover:opacity-100">Use this template <ArrowRight className="h-4 w-4" /></span>
                </Link>
                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{template.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">{template.tags.map((tag) => <span key={tag} className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">{tag}</span>)}</div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-20 rounded-3xl border bg-card p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Not sure which one to pick?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Start with <b className="text-foreground">Classic</b> for banks, government and multinational applications, or <b className="text-foreground">Modern</b> for tech and startups. You can switch with one click later.</p>
          <ButtonLink href="/auth/register" size="lg" className="mt-7">Start building free <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
      </section>
    </>
  );
}
