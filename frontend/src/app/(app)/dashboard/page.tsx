'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Clock, Copy, Download, FileText, Gauge, Lock, MessageSquareText, MoreHorizontal, PencilLine, Plus, Sparkles, Trash2, Unlock } from 'lucide-react';
import { AccessBadgeText, downloadResumePdf } from '@/components/builder/download';
import { CreateResumeDialog } from '@/components/create-resume-dialog';
import type { SavedResume } from '@/components/builder/use-resume-editor';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { Badge, Button, ButtonLink, ConfirmDialog, Dialog, EmptyState, Input, Menu, MenuItem, PageHeader, Skeleton } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { TEMPLATES } from '@/lib/resume';
import { cn, timeAgo } from '@/lib/utils';

type Stats = { totalResumes: number; atsScoreAverage: number | null; coverLetters: number; aiUsage: number; pendingPayments: number; activeDownloads: number };

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [resumes, setResumes] = useState<SavedResume[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<SavedResume | null>(null);
  const [deleting, setDeleting] = useState<SavedResume | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, summary] = await Promise.all([api.get<SavedResume[]>('/resumes'), api.get<Stats>('/dashboard')]);
      setResumes(list.data);
      setStats(summary.data);
    } catch (error) {
      toast.error(errorMessage(error));
      setResumes([]);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (new URLSearchParams(window.location.search).get('welcome')) setCreating(true); }, []);

  async function duplicate(resume: SavedResume) {
    try {
      await api.post(`/resumes/${resume.id}/duplicate`);
      toast.success('Resume duplicated');
      void load();
    } catch (error) { toast.error(errorMessage(error)); }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/resumes/${deleting.id}`);
      setResumes((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
      toast.success('Resume deleted');
      setDeleting(null);
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  }

  async function saveRename(title: string) {
    if (!renaming) return;
    try {
      await api.put(`/resumes/${renaming.id}`, { title });
      setResumes((current) => current?.map((item) => (item.id === renaming.id ? { ...item, title } : item)) ?? null);
      setRenaming(null);
    } catch (error) { toast.error(errorMessage(error)); }
  }

  const firstName = user?.name.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="Dashboard" title={`${greeting}, ${firstName} 👋`} description="Create, tailor and download resumes that get interviews."
        actions={<Button size="lg" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> New resume</Button>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Resumes', value: stats?.totalResumes, icon: FileText, tone: 'from-indigo-500/15 to-indigo-500/0 text-indigo-600 dark:text-indigo-300' },
          { label: 'Avg. ATS score', value: stats ? (stats.atsScoreAverage ?? '—') : undefined, icon: Gauge, tone: 'from-emerald-500/15 to-emerald-500/0 text-emerald-600 dark:text-emerald-300', href: '/ats-check' },
          { label: 'Unlocked CVs', value: stats?.activeDownloads, icon: Unlock, tone: 'from-sky-500/15 to-sky-500/0 text-sky-600 dark:text-sky-300' },
          { label: 'Cover letters', value: stats?.coverLetters, icon: MessageSquareText, tone: 'from-fuchsia-500/15 to-fuchsia-500/0 text-fuchsia-600 dark:text-fuchsia-300', href: '/cover-letter' },
        ].map((item) => {
          const body = (
            <div className="surface relative h-full overflow-hidden p-4 transition hover:shadow-lift sm:p-5">
              <div className={cn('absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br', item.tone)} />
              <item.icon className={cn('relative h-5 w-5', item.tone.split(' ').slice(2).join(' '))} />
              <p className="relative mt-4 font-display text-2xl font-bold sm:text-3xl">{item.value ?? <Skeleton className="h-8 w-12" />}</p>
              <p className="relative text-xs font-medium text-muted-foreground sm:text-sm">{item.label}</p>
            </div>
          );
          return item.href ? <Link key={item.label} href={item.href}>{body}</Link> : <div key={item.label}>{body}</div>;
        })}
      </div>

      {stats && stats.pendingPayments > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
          <Clock className="h-5 w-5 shrink-0 text-warning" />
          <p><b>{stats.pendingPayments} payment{stats.pendingPayments > 1 ? 's are' : ' is'} being verified.</b> We’ll email you as soon as your download is unlocked — usually within an hour.</p>
        </div>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">My resumes</h2>
          {resumes && resumes.length > 0 && <span className="text-sm text-muted-foreground">{resumes.length} total</span>}
        </div>
        {resumes === null ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((index) => <Skeleton key={index} className="h-[380px]" />)}</div>
        ) : resumes.length === 0 ? (
          <EmptyState icon={<Sparkles className="h-6 w-6" />} title="Create your first resume" description="Pick a template, fill in your details with AI help, and preview everything free." action={<Button size="lg" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Create resume</Button>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <button onClick={() => setCreating(true)} className="group flex min-h-[380px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed text-muted-foreground transition hover:border-primary/50 hover:bg-primary-soft/40 hover:text-primary">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-muted transition group-hover:scale-110 group-hover:bg-primary group-hover:text-white"><Plus className="h-6 w-6" /></span>
              <span className="font-semibold">New resume</span>
              <span className="text-xs">Blank or from an example</span>
            </button>
            {resumes.map((resume) => (
              <div key={resume.id} className="surface group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
                <Link href={`/resume-builder/${resume.id}`} className="relative block h-[250px] overflow-hidden bg-muted/60 px-6 pt-5">
                  <ResumeThumbnail data={resume.resumeDataJson} width={300} className="mx-auto rounded-t-md shadow-soft ring-1 ring-black/5 transition duration-300 group-hover:scale-[1.02]" />
                  <span className="absolute inset-0 grid place-items-center bg-slate-950/0 opacity-0 transition group-hover:bg-slate-950/30 group-hover:opacity-100"><span className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg">Open editor</span></span>
                </Link>
                <div className="flex flex-1 flex-col gap-3 border-t p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">{resume.title}</h3>
                      <p className="text-xs text-muted-foreground">Edited {timeAgo(resume.updatedAt)} · {TEMPLATES.find((item) => item.id === resume.resumeDataJson.design.template)?.name}</p>
                    </div>
                    <Menu trigger={(props) => <button {...props} aria-label="More actions" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><MoreHorizontal className="h-4 w-4" /></button>}>
                      <MenuItem icon={<PencilLine />} onClick={() => router.push(`/resume-builder/${resume.id}`)}>Edit</MenuItem>
                      <MenuItem icon={<FileText />} onClick={() => setRenaming(resume)}>Rename</MenuItem>
                      <MenuItem icon={<Copy />} onClick={() => duplicate(resume)}>Duplicate</MenuItem>
                      <MenuItem icon={<Gauge />} onClick={() => router.push(`/ats-check?resumeId=${resume.id}`)}>ATS check</MenuItem>
                      <MenuItem icon={<Trash2 />} danger onClick={() => setDeleting(resume)}>Delete</MenuItem>
                    </Menu>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={resume.access.status === 'ACTIVE' ? 'success' : resume.access.status === 'PENDING' ? 'warning' : resume.access.status === 'REJECTED' ? 'danger' : 'neutral'} dot>{AccessBadgeText(resume.access)}</Badge>
                    {typeof resume.atsScore === 'number' && <Badge tone={resume.atsScore >= 75 ? 'success' : resume.atsScore >= 50 ? 'primary' : 'warning'}>ATS {resume.atsScore}</Badge>}
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                    <ButtonLink href={`/resume-builder/${resume.id}`} variant="secondary" size="sm"><PencilLine className="h-4 w-4" /> Edit</ButtonLink>
                    {resume.access.status === 'ACTIVE' ? (
                      <Button size="sm" onClick={() => downloadResumePdf(resume.id, resume.resumeDataJson.personal.fullName || resume.title)}><Download className="h-4 w-4" /> Download</Button>
                    ) : resume.access.status === 'PENDING' ? (
                      <ButtonLink href={`/checkout/${resume.id}`} variant="soft" size="sm"><Clock className="h-4 w-4" /> Pending</ButtonLink>
                    ) : (
                      <ButtonLink href={`/checkout/${resume.id}`} size="sm"><Lock className="h-3.5 w-3.5" /> Unlock</ButtonLink>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <CreateResumeDialog open={creating} onClose={() => setCreating(false)} />
      <RenameDialog resume={renaming} onClose={() => setRenaming(null)} onSave={saveRename} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} loading={busy} danger confirmLabel="Delete resume" title={`Delete “${deleting?.title}”?`} description={deleting?.access.status === 'ACTIVE' ? 'This CV is unlocked. Deleting it also removes its download access. This cannot be undone.' : 'This cannot be undone.'} />
    </div>
  );
}

function RenameDialog({ resume, onClose, onSave }: { resume: SavedResume | null; onClose: () => void; onSave: (title: string) => void }) {
  const [title, setTitle] = useState('');
  useEffect(() => setTitle(resume?.title || ''), [resume]);
  return (
    <Dialog open={Boolean(resume)} onClose={onClose} title="Rename resume" size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => title.trim() && onSave(title.trim())}>Save</Button></>}>
      <Input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && title.trim()) onSave(title.trim()); }} />
      <p className="mt-2 text-xs text-muted-foreground">Tip: name it after the job, e.g. “Brand Executive – Unilever”.</p>
    </Dialog>
  );
}
