'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy, Download, FileText, Plus, Printer, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { ResumePicker, useResumes } from '@/components/resume-picker';
import { Button, Card, ConfirmDialog, EmptyState, Field, Input, PageHeader, Skeleton, Textarea } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { cn, downloadBlob, timeAgo } from '@/lib/utils';

type Letter = { id: string; title: string; jobTitle: string | null; companyName: string | null; tone: string | null; language: string; content: string; updatedAt: string };
type Tone = 'professional' | 'friendly' | 'formal' | 'creative';

const TONES: Array<{ id: Tone; label: string; hint: string }> = [
  { id: 'professional', label: 'Professional', hint: 'Balanced and polished' },
  { id: 'formal', label: 'Formal', hint: 'Banks, government, NGOs' },
  { id: 'friendly', label: 'Friendly', hint: 'Startups and agencies' },
  { id: 'creative', label: 'Creative', hint: 'Design, media, marketing' },
];

export default function CoverLetterPage() {
  const resumes = useResumes();
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<'new' | 'edit'>('new');
  const [form, setForm] = useState({ resumeId: '', jobTitle: '', companyName: '', hiringManager: '', jobDescription: '', tone: 'professional' as Tone, language: 'en' as 'en' | 'bn' });
  const [generating, setGenerating] = useState(false);
  const [seed, setSeed] = useState(0);
  const [saved, setSaved] = useState(true);
  const [deleting, setDeleting] = useState<Letter | null>(null);
  const timer = useRef<number>();

  const load = useCallback(async () => {
    const response = await api.get<Letter[]>('/cover-letters').catch(() => ({ data: [] as Letter[] }));
    setLetters(response.data);
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (resumes?.length && !form.resumeId) setForm((current) => ({ ...current, resumeId: resumes[0].id, language: resumes[0].resumeDataJson.language })); }, [resumes, form.resumeId]);

  function open(letter: Letter) {
    setActiveId(letter.id);
    setContent(letter.content);
    setTitle(letter.title);
    setMode('edit');
    setSaved(true);
  }

  async function generate(nextSeed = 0) {
    if (!form.resumeId) return toast.error('Create a resume first — the letter is written from it.');
    setGenerating(true);
    try {
      const response = await api.post<{ content: string; id: string; title: string }>('/ai/cover-letter', { ...form, jobTitle: form.jobTitle || undefined, companyName: form.companyName || undefined, hiringManager: form.hiringManager || undefined, jobDescription: form.jobDescription || undefined, seed: nextSeed });
      setSeed(nextSeed);
      setActiveId(response.data.id);
      setContent(response.data.content);
      setTitle(response.data.title);
      setMode('edit');
      setSaved(true);
      toast.success('Cover letter written! Personalise it before sending.');
      void load();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setGenerating(false);
    }
  }

  function edit(nextContent: string, nextTitle = title) {
    setContent(nextContent);
    setTitle(nextTitle);
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      if (!activeId) return;
      await api.put(`/cover-letters/${activeId}`, { content: nextContent, title: nextTitle || 'Cover letter' }).then(() => { setSaved(true); setLetters((current) => current?.map((item) => (item.id === activeId ? { ...item, content: nextContent, title: nextTitle, updatedAt: new Date().toISOString() } : item)) ?? null); }).catch(() => undefined);
    }, 800);
  }

  async function remove() {
    if (!deleting) return;
    await api.delete(`/cover-letters/${deleting.id}`).catch((error) => toast.error(errorMessage(error)));
    if (activeId === deleting.id) { setActiveId(null); setMode('new'); }
    setDeleting(null);
    void load();
  }

  function printLetter() {
    const win = window.open('', '_blank', 'width=800,height=1000');
    if (!win) return;
    const escaped = content.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] as string);
    win.document.write(`<!doctype html><html><head><title>${title}</title><style>@page{size:A4;margin:22mm}body{font:11.5pt/1.65 Georgia,'Hind Siliguri',serif;color:#1f2433;white-space:pre-wrap}</style></head><body>${escaped}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  const words = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="AI cover letters" title="Cover letter generator" description="A tailored, ready-to-send letter written from your resume in seconds — free and unlimited."
        actions={mode === 'edit' && <Button variant="secondary" onClick={() => { setMode('new'); setActiveId(null); }}><Plus className="h-4 w-4" /> New letter</Button>} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_280px]">
        {mode === 'new' ? (
          <Card className="grid gap-5 p-5 sm:p-7">
            <Field label="Based on resume"><ResumePicker resumes={resumes} value={form.resumeId} onChange={(resumeId) => setForm({ ...form, resumeId })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Job title"><Input value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} placeholder="e.g. Management Trainee Officer" /></Field>
              <Field label="Company"><Input value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} placeholder="e.g. BRAC Bank" /></Field>
              <Field label="Hiring manager" optional className="sm:col-span-2"><Input value={form.hiringManager} onChange={(event) => setForm({ ...form, hiringManager: event.target.value })} placeholder="e.g. Ms. Farhana Ahmed" /></Field>
            </div>
            <Field label="Job description" optional hint="Paste the ad so the letter mirrors its keywords."><Textarea rows={6} className="min-h-[150px]" value={form.jobDescription} onChange={(event) => setForm({ ...form, jobDescription: event.target.value })} placeholder="Paste the job description…" /></Field>
            <div>
              <p className="mb-2 text-[13px] font-medium">Tone</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TONES.map((tone) => (
                  <button key={tone.id} onClick={() => setForm({ ...form, tone: tone.id })} className={cn('rounded-xl border p-3 text-left transition', form.tone === tone.id ? 'border-primary bg-primary-soft' : 'hover:bg-muted')}>
                    <span className={cn('block text-sm font-semibold', form.tone === tone.id && 'text-primary')}>{tone.label}</span>
                    <span className="text-[11px] text-muted-foreground">{tone.hint}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex rounded-xl bg-muted p-1">{([['en', 'English'], ['bn', 'বাংলা']] as const).map(([value, label]) => <button key={value} onClick={() => setForm({ ...form, language: value })} className={cn('rounded-lg px-3 py-1.5 text-sm font-semibold', form.language === value ? 'bg-card shadow-soft' : 'text-muted-foreground')}>{label}</button>)}</div>
              <Button size="lg" onClick={() => generate(0)} loading={generating}>{!generating && <Sparkles className="h-4 w-4" />} Write my cover letter</Button>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-4 py-3">
              <input value={title} onChange={(event) => edit(content, event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none" aria-label="Letter title" />
              <span className="flex items-center gap-1 text-xs text-muted-foreground">{saved ? <><Check className="h-3 w-3 text-success" /> Saved</> : 'Saving…'}</span>
              <Button size="xs" variant="ghost" onClick={() => generate(seed + 1)} loading={generating} title="Write a different version">{!generating && <RefreshCw className="h-3.5 w-3.5" />} Rewrite</Button>
              <Button size="xs" variant="ghost" onClick={() => navigator.clipboard.writeText(content).then(() => toast.success('Copied to clipboard'))}><Copy className="h-3.5 w-3.5" /> Copy</Button>
              <Button size="xs" variant="ghost" onClick={() => downloadBlob(new Blob([content], { type: 'text/plain;charset=utf-8' }), `${title || 'Cover letter'}.txt`)}><Download className="h-3.5 w-3.5" /> .txt</Button>
              <Button size="xs" variant="ghost" onClick={printLetter}><Printer className="h-3.5 w-3.5" /> Print / PDF</Button>
            </div>
            <div className="bg-muted/30 p-4 sm:p-8">
              <div className="mx-auto max-w-[680px] rounded-lg bg-white p-6 shadow-lift sm:p-12">
                <textarea value={content} onChange={(event) => edit(event.target.value)} className="min-h-[640px] w-full resize-none bg-transparent font-[Georgia,var(--font-bangla),serif] text-[15px] leading-[1.75] text-slate-800 outline-none" spellCheck />
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">{words} words · ideal 250–400 · edit directly on the page</p>
            </div>
          </Card>
        )}

        <aside className="grid gap-3">
          <h2 className="px-1 text-sm font-semibold">Your letters</h2>
          {letters === null ? <Skeleton className="h-32" /> : letters.length === 0 ? (
            <EmptyState className="py-8" icon={<FileText className="h-5 w-5" />} title="No letters yet" description="Generated letters are saved here." />
          ) : letters.map((letter) => (
            <div key={letter.id} className={cn('group flex items-start gap-2 rounded-xl border bg-card p-3 transition hover:shadow-soft', activeId === letter.id && 'border-primary/50 ring-2 ring-primary/10')}>
              <button onClick={() => open(letter)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-semibold">{letter.title}</p>
                <p className="text-xs text-muted-foreground">{letter.tone && <span className="capitalize">{letter.tone} · </span>}{timeAgo(letter.updatedAt)}</p>
              </button>
              <button onClick={() => setDeleting(letter)} aria-label="Delete letter" className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground opacity-0 hover:bg-danger/10 hover:text-danger group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </aside>
      </div>
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={remove} danger title="Delete this cover letter?" confirmLabel="Delete" />
    </div>
  );
}
