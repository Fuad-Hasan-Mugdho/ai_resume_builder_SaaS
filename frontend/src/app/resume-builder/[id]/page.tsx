'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Award, Briefcase, Check, ChevronLeft, Cloud, CloudOff, Eye, FileText, FolderGit2, Gauge, GraduationCap, Loader2, Minus, Palette, PencilLine, Plus, Redo2, Sparkles, Undo2, User, Wrench } from 'lucide-react';
import { AtsReportView, type AtsReport } from '@/components/ats-report';
import { DesignPanel } from '@/components/builder/design-panel';
import { DownloadButton } from '@/components/builder/download';
import { EducationSection, ExperienceSection, ExtrasSection, PersonalSection, ProjectsSection, SkillsSection, SummarySection } from '@/components/builder/sections';
import { useResumeEditor } from '@/components/builder/use-resume-editor';
import { LogoMark } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ResumePreview } from '@/components/resume/resume-preview';
import { Badge, Button, ButtonLink, EmptyState, Skeleton, Textarea } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useRequireUser } from '@/lib/auth';
import { completeness } from '@/lib/resume';
import { cn, timeAgo } from '@/lib/utils';

type StepId = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'extras' | 'design' | 'ats';
const STEPS: Array<{ id: StepId; label: string; icon: ComponentType<{ className?: string }> }> = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'extras', label: 'More', icon: Award },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'ats', label: 'ATS check', icon: Gauge },
];

export default function BuilderPage() {
  const user = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const editor = useResumeEditor(id);
  const { data, resume } = editor;
  const [step, setStep] = useState<StepId>('personal');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [zoom, setZoom] = useState(1);
  const [editingTitle, setEditingTitle] = useState(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('step') as StepId | null;
    if (requested && STEPS.some((item) => item.id === requested)) setStep(requested);
  }, []);
  useEffect(() => { document.getElementById('builder-form')?.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const score = useMemo(() => (data ? completeness(data) : 0), [data]);
  const stepIndex = STEPS.findIndex((item) => item.id === step);

  if (editor.error) {
    return <div className="grid min-h-screen place-items-center p-6"><EmptyState title="Resume not found" description={editor.error} action={<ButtonLink href="/dashboard">Back to dashboard</ButtonLink>} /></div>;
  }
  if (!user || !data || !resume) {
    return (
      <div className="grid h-screen grid-rows-[56px_1fr]">
        <div className="border-b" />
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_1fr]"><div className="grid content-start gap-4"><Skeleton className="h-10 w-56" /><Skeleton className="h-64" /><Skeleton className="h-40" /></div><Skeleton className="hidden h-full lg:block" /></div>
      </div>
    );
  }
  const locked = resume.access.status !== 'ACTIVE';

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
      {/* Printing the editor is disabled; the PDF comes from the download button. */}
      <style>{'@media print { body > * { display: none !important } body::after { content: "Please use the Download PDF button in ResumeAI Pro."; display:block; padding:40px; font:16px sans-serif } }'}</style>

      <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-card/70 px-3 backdrop-blur sm:px-4">
        <Link href="/dashboard" className="flex items-center gap-2 rounded-lg p-1.5 pr-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Back to dashboard">
          <ChevronLeft className="h-4 w-4" /><LogoMark className="h-7 w-7 rounded-lg" />
        </Link>
        <div className="min-w-0 flex-1">
          {editingTitle ? (
            <input autoFocus defaultValue={editor.title} onBlur={(event) => { editor.setTitle(event.target.value.trim() || 'Untitled resume'); setEditingTitle(false); }} onKeyDown={(event) => { if (event.key === 'Enter') (event.target as HTMLInputElement).blur(); if (event.key === 'Escape') setEditingTitle(false); }} className="h-8 w-full max-w-xs rounded-lg border bg-card px-2 text-sm font-semibold outline-none ring-primary/20 focus:ring-4" maxLength={120} />
          ) : (
            <button onClick={() => setEditingTitle(true)} className="group flex max-w-full items-center gap-1.5 rounded-lg px-2 py-1 text-left hover:bg-muted" title="Rename">
              <span className="truncate text-sm font-semibold">{editor.title}</span>
              <PencilLine className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100" />
            </button>
          )}
          <SaveIndicator state={editor.saveState} lastSaved={editor.lastSaved} />
        </div>
        <div className="hidden items-center gap-0.5 md:flex">
          <button onClick={editor.undo} disabled={!editor.canUndo} title="Undo (Ctrl+Z)" className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"><Undo2 className="h-4 w-4" /></button>
          <button onClick={editor.redo} disabled={!editor.canRedo} title="Redo (Ctrl+Shift+Z)" className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"><Redo2 className="h-4 w-4" /></button>
        </div>
        <div className="hidden items-center gap-2 rounded-full border px-3 py-1 lg:flex" title="Resume strength">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full transition-all', score >= 80 ? 'bg-success' : score >= 50 ? 'bg-primary' : 'bg-warning')} style={{ width: `${score}%` }} /></div>
          <span className="text-xs font-semibold">{score}%</span>
        </div>
        <ThemeToggle className="hidden sm:grid" />
        <DownloadButton resumeId={resume.id} title={data.personal.fullName || editor.title} access={resume.access} beforeDownload={editor.flush} />
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="scrollbar-none hidden w-[88px] shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card/40 p-2 lg:flex">
          {STEPS.map((item) => (
            <button key={item.id} onClick={() => setStep(item.id)} className={cn('flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[11px] font-semibold transition', step === item.id ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground', item.id === 'design' && 'mt-3 border-t pt-4')}>
              <item.icon className="h-5 w-5" />{item.label}
            </button>
          ))}
        </nav>

        <section className={cn('min-w-0 flex-1 flex-col lg:flex lg:max-w-[640px] xl:max-w-[700px]', mobileView === 'edit' ? 'flex' : 'hidden')}>
          <div className="scrollbar-none flex gap-1 overflow-x-auto border-b px-3 py-2 lg:hidden">
            {STEPS.map((item) => <button key={item.id} onClick={() => setStep(item.id)} className={cn('flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold', step === item.id ? 'bg-primary-soft text-primary' : 'text-muted-foreground')}><item.icon className="h-3.5 w-3.5" />{item.label}</button>)}
          </div>
          <div id="builder-form" className="scrollbar-thin flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl px-4 py-6 pb-28 sm:px-8 sm:py-8">
              <div key={step} className="animate-fade-up">
                {step === 'personal' && <PersonalSection data={data} update={editor.update} />}
                {step === 'summary' && <SummarySection data={data} update={editor.update} />}
                {step === 'experience' && <ExperienceSection data={data} update={editor.update} />}
                {step === 'education' && <EducationSection data={data} update={editor.update} />}
                {step === 'skills' && <SkillsSection data={data} update={editor.update} />}
                {step === 'projects' && <ProjectsSection data={data} update={editor.update} />}
                {step === 'extras' && <ExtrasSection data={data} update={editor.update} />}
                {step === 'design' && <DesignPanel data={data} update={editor.update} />}
                {step === 'ats' && <AtsPanel resumeId={resume.id} flush={editor.flush} />}
              </div>
              <div className="mt-10 flex items-center justify-between border-t pt-6">
                <Button variant="ghost" disabled={stepIndex === 0} onClick={() => setStep(STEPS[stepIndex - 1].id)}><ArrowLeft className="h-4 w-4" /> Back</Button>
                {stepIndex < STEPS.length - 1 ? (
                  <Button onClick={() => setStep(STEPS[stepIndex + 1].id)}>Next: {STEPS[stepIndex + 1].label} <ArrowRight className="h-4 w-4" /></Button>
                ) : (
                  <DownloadButton resumeId={resume.id} title={data.personal.fullName || editor.title} access={resume.access} beforeDownload={editor.flush} size="md" />
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={cn('relative min-w-0 flex-1 flex-col bg-muted/50 lg:flex', mobileView === 'preview' ? 'flex' : 'hidden')} style={{ backgroundImage: 'radial-gradient(rgb(var(--foreground) / 0.06) 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
          <div className="flex items-center justify-between gap-2 border-b bg-card/60 px-4 py-2 backdrop-blur">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {locked ? <Badge tone="warning" dot>Preview — watermark removed after unlock</Badge> : <Badge tone="success" dot>Unlocked · no watermark</Badge>}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setZoom((value) => Math.max(0.6, +(value - 0.1).toFixed(2)))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted" aria-label="Zoom out"><Minus className="h-4 w-4" /></button>
              <button onClick={() => setZoom(1)} className="w-12 rounded-lg py-1 text-xs font-semibold hover:bg-muted">{Math.round(zoom * 100)}%</button>
              <button onClick={() => setZoom((value) => Math.min(1.6, +(value + 0.1).toFixed(2)))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted" aria-label="Zoom in"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="scrollbar-thin flex-1 overflow-auto p-4 sm:p-8">
            <div className="mx-auto max-w-[820px]"><ResumePreview data={data} watermark={locked} zoom={zoom} /></div>
          </div>
        </section>
      </div>

      <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 rounded-full border bg-card p-1 shadow-lift lg:hidden">
        <button onClick={() => setMobileView('edit')} className={cn('flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold', mobileView === 'edit' ? 'bg-foreground text-background' : 'text-muted-foreground')}><PencilLine className="h-4 w-4" /> Edit</button>
        <button onClick={() => setMobileView('preview')} className={cn('flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold', mobileView === 'preview' ? 'bg-foreground text-background' : 'text-muted-foreground')}><Eye className="h-4 w-4" /> Preview</button>
      </div>
    </div>
  );
}

function SaveIndicator({ state, lastSaved }: { state: string; lastSaved: Date | null }) {
  const [, tick] = useState(0);
  useEffect(() => { const timer = setInterval(() => tick((value) => value + 1), 30000); return () => clearInterval(timer); }, []);
  const content = state === 'saving' ? <><Loader2 className="h-3 w-3 animate-spin" /> Saving…</>
    : state === 'error' ? <><CloudOff className="h-3 w-3 text-danger" /> <span className="text-danger">Couldn’t save — retrying</span></>
    : state === 'offline' ? <><CloudOff className="h-3 w-3 text-warning" /> <span className="text-warning">Offline — will save when back</span></>
    : state === 'saved' ? <><Check className="h-3 w-3 text-success" /> Saved {lastSaved ? timeAgo(lastSaved) : ''}</>
    : <><Cloud className="h-3 w-3" /> {lastSaved ? `Saved ${timeAgo(lastSaved)}` : 'Auto-save on'}</>;
  return <p className="flex items-center gap-1 px-2 text-[11px] text-muted-foreground">{content}</p>;
}

function AtsPanel({ resumeId, flush }: { resumeId: string; flush: () => Promise<void> }) {
  const [jobDescription, setJobDescription] = useState('');
  const [report, setReport] = useState<AtsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [usedJd, setUsedJd] = useState(false);

  async function run() {
    setLoading(true);
    try {
      await flush();
      const response = await api.post<AtsReport>('/ai/ats', { resumeId, jobDescription: jobDescription.trim() || undefined });
      setReport(response.data);
      setUsedJd(Boolean(jobDescription.trim()));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-bold">ATS check</h2>
        <p className="mt-1 text-sm text-muted-foreground">See how applicant tracking systems read your resume. Paste a job ad for a tailored match score.</p>
      </div>
      <Textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} rows={6} className="min-h-[140px]" placeholder="Paste the job description here (optional, but recommended)…" />
      <Button className="mt-3 w-full" size="lg" onClick={run} loading={loading}>{!loading && <Sparkles className="h-4 w-4" />} {report ? 'Re-check my resume' : 'Check my resume'}</Button>
      {report && <div className="mt-8"><AtsReportView report={report} compact hasJobDescription={usedJd} /></div>}
    </div>
  );
}
