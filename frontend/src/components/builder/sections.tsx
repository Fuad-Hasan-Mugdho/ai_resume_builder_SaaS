'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Camera, Check, Lightbulb, RefreshCw, Sparkles, SpellCheck, Trash2, Wand2 } from 'lucide-react';
import { Button, Dialog, Field, Input, Select, TagInput, Textarea } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { factories } from '@/lib/resume';
import type { ResumeData } from '@/types/resume';
import { AddButton, BulletEditor, ItemCard, MonthYearInput, highlightPlaceholders, move } from './fields';

export type Update = (updater: (current: ResumeData) => ResumeData) => void;
type Props = { data: ResumeData; update: Update };

export function SectionIntro({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Tip({ children }: { children: ReactNode }) {
  return <div className="mt-5 flex gap-2.5 rounded-xl bg-muted/70 px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><div>{children}</div></div>;
}

/* ---------------------------------------------------------------- Personal */

export function PersonalSection({ data, update }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const p = data.personal;
  const set = (field: keyof ResumeData['personal'], value: string) => update((current) => ({ ...current, personal: { ...current.personal, [field]: value } }));
  const emailInvalid = Boolean(p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email));

  async function onPhoto(file?: File) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return toast.error('Please choose a JPG, PNG or WebP image.');
    if (file.size > 8_000_000) return toast.error('That image is larger than 8 MB.');
    try {
      set('photo', await resizeImage(file, 420));
    } catch {
      toast.error('Could not read that image.');
    }
  }

  return (
    <div>
      <SectionIntro title="Personal details" description="How recruiters will reach you. Keep it professional and up to date." />
      <div className="mb-6 flex items-center gap-4 rounded-2xl border bg-muted/30 p-4">
        <button type="button" onClick={() => fileInput.current?.click()} className="group relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-dashed bg-card text-muted-foreground transition hover:border-primary/60" aria-label="Upload photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.photo ? <img src={p.photo} alt="" className="h-full w-full object-cover" /> : <Camera className="h-6 w-6" />}
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">Change</span>
        </button>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Profile photo <span className="font-normal text-muted-foreground">(optional)</span></p>
          <p className="mt-0.5 text-xs text-muted-foreground">Common in Bangladesh; many international employers prefer CVs without photos.</p>
          <div className="mt-2 flex gap-2">
            <Button size="xs" variant="secondary" onClick={() => fileInput.current?.click()}>{p.photo ? 'Replace' : 'Upload photo'}</Button>
            {p.photo && <Button size="xs" variant="ghost" className="text-danger" onClick={() => set('photo', '')}><Trash2 className="h-3.5 w-3.5" /> Remove</Button>}
          </div>
        </div>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(event) => { void onPhoto(event.target.files?.[0]); event.target.value = ''; }} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" className="sm:col-span-2"><Input value={p.fullName} onChange={(event) => set('fullName', event.target.value)} placeholder="e.g. Tanvir Rahman" autoComplete="name" /></Field>
        <Field label="Professional title" className="sm:col-span-2" hint="The role you want, e.g. “Software Engineer” or “Accounts Officer”."><Input value={p.headline} onChange={(event) => set('headline', event.target.value)} placeholder="e.g. Senior Software Engineer" /></Field>
        <Field label="Email" error={emailInvalid ? 'This email address looks incomplete' : undefined}><Input type="email" invalid={emailInvalid} value={p.email} onChange={(event) => set('email', event.target.value)} placeholder="you@example.com" autoComplete="email" /></Field>
        <Field label="Phone"><Input type="tel" value={p.phone} onChange={(event) => set('phone', event.target.value)} placeholder="+880 17XX-XXXXXX" autoComplete="tel" /></Field>
        <Field label="Location" className="sm:col-span-2" hint="City and country is enough — no full street address needed."><Input value={p.location} onChange={(event) => set('location', event.target.value)} placeholder="Dhaka, Bangladesh" /></Field>
        <Field label="LinkedIn" optional><Input value={p.linkedin} onChange={(event) => set('linkedin', event.target.value)} placeholder="linkedin.com/in/your-name" /></Field>
        <Field label="GitHub" optional><Input value={p.github} onChange={(event) => set('github', event.target.value)} placeholder="github.com/username" /></Field>
        <Field label="Website / portfolio" optional className="sm:col-span-2"><Input value={p.website} onChange={(event) => set('website', event.target.value)} placeholder="yourname.com" /></Field>
      </div>
    </div>
  );
}

async function resizeImage(file: File, size: number) {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = reject;
      element.src = url;
    });
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ----------------------------------------------------------------- Summary */

export function SummarySection({ data, update }: Props) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [seed, setSeed] = useState(0);
  const [tone, setTone] = useState<'professional' | 'confident' | 'friendly'>('professional');
  const words = data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0;

  async function generate(nextSeed = seed, nextTone = tone) {
    setLoading(true);
    setOpen(true);
    try {
      const response = await api.post<{ summaries: string[] }>('/ai/summary', { resume: data, jobRole: data.personal.headline || undefined, tone: nextTone, language: data.language, seed: nextSeed });
      setOptions(response.data.summaries);
    } catch (error) {
      toast.error(errorMessage(error));
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  async function fixGrammar() {
    if (!data.summary.trim()) return;
    setFixing(true);
    try {
      const response = await api.post<{ text: string; changes: unknown[] }>('/ai/grammar', { text: data.summary, language: data.language });
      if (!response.data.changes.length) toast.success('Looks great — no grammar issues found.');
      else {
        const previous = data.summary;
        update((current) => ({ ...current, summary: response.data.text }));
        toast.success(`Fixed ${response.data.changes.length} issue${response.data.changes.length > 1 ? 's' : ''}.`, { action: { label: 'Undo', onClick: () => update((current) => ({ ...current, summary: previous })) } });
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setFixing(false);
    }
  }

  return (
    <div>
      <SectionIntro
        title="Professional summary"
        description="2–4 sentences that sell your experience and what you bring to the role."
        action={<Button variant="primary" size="sm" onClick={() => generate()} className="bg-gradient-to-r from-indigo-500 to-fuchsia-500"><Sparkles className="h-4 w-4" /> Write with AI</Button>}
      />
      <Textarea value={data.summary} onChange={(event) => update((current) => ({ ...current, summary: event.target.value }))} rows={6} className="min-h-[150px]" placeholder="e.g. Customer-focused sales executive with 4 years of experience in FMCG distribution across Dhaka division…" />
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span className={words > 90 ? 'text-warning' : words >= 30 ? 'text-success' : ''}>{words} words · ideal 30–80</span>
        <Button size="xs" variant="ghost" onClick={fixGrammar} loading={fixing}>{!fixing && <SpellCheck className="h-3.5 w-3.5" />} Fix grammar</Button>
      </div>
      <Tip>Mention your <b>title</b>, <b>years of experience</b>, <b>2–3 key skills</b> and one <b>notable result</b>. Fill in your experience and skills first for a better AI summary.</Tip>
      <Dialog open={open} onClose={() => setOpen(false)} size="lg" title={<span className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> AI-written summaries</span>} description="Based on your experience, skills and education. Pick one, then personalise it.">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(['professional', 'confident', 'friendly'] as const).map((item) => (
            <button key={item} onClick={() => { setTone(item); void generate(seed, item); }} className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${tone === item ? 'border-primary bg-primary-soft text-primary' : 'hover:bg-muted'}`}>{item}</button>
          ))}
          <Button size="xs" variant="ghost" className="ml-auto" loading={loading} onClick={() => { setSeed(seed + 1); void generate(seed + 1); }}>{!loading && <RefreshCw className="h-3.5 w-3.5" />} Generate new</Button>
        </div>
        <div className="grid gap-3">
          {loading && !options.length ? [0, 1, 2].map((index) => <div key={index} className="skeleton h-24" />) : options.map((option, index) => (
            <button key={index} onClick={() => { update((current) => ({ ...current, summary: option })); setOpen(false); toast.success('Summary added. Feel free to edit it.'); }} className="group rounded-2xl border bg-card p-4 text-left text-sm leading-relaxed transition hover:border-primary/50 hover:shadow-soft">
              {highlightPlaceholders(option)}
              <span className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary opacity-0 transition group-hover:opacity-100"><Check className="h-3.5 w-3.5" /> Use this summary</span>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------- Experience */

export function ExperienceSection({ data, update }: Props) {
  const [openId, setOpenId] = useState<string | null>(data.experience[0]?.id ?? null);
  const set = (index: number, patch: Partial<ResumeData['experience'][number]>) => update((current) => ({ ...current, experience: current.experience.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  return (
    <div>
      <SectionIntro title="Work experience" description="Start with your most recent job. Internships, part-time and freelance work count too." />
      <div className="grid gap-3">
        {data.experience.map((item, index) => (
          <ItemCard key={item.id} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)}
            title={[item.position, item.company].filter(Boolean).join(' at ')} subtitle={[item.startDate, item.current ? 'Present' : item.endDate].filter(Boolean).join(' – ')}
            onRemove={() => update((current) => ({ ...current, experience: current.experience.filter((_, i) => i !== index) }))}
            onMoveUp={index > 0 ? () => update((current) => ({ ...current, experience: move(current.experience, index, -1) })) : undefined}
            onMoveDown={index < data.experience.length - 1 ? () => update((current) => ({ ...current, experience: move(current.experience, index, 1) })) : undefined}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Job title"><Input value={item.position} onChange={(event) => set(index, { position: event.target.value })} placeholder="e.g. Marketing Executive" /></Field>
              <Field label="Company"><Input value={item.company} onChange={(event) => set(index, { company: event.target.value })} placeholder="e.g. Grameenphone" /></Field>
              <Field label="Start date"><MonthYearInput value={item.startDate} onChange={(value) => set(index, { startDate: value })} /></Field>
              <Field label={<span className="flex items-center gap-3">End date <label className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground"><input type="checkbox" className="accent-[rgb(var(--primary))]" checked={item.current} onChange={(event) => set(index, { current: event.target.checked, endDate: event.target.checked ? '' : item.endDate })} /> I currently work here</label></span>}>
                <MonthYearInput value={item.endDate} disabled={item.current} onChange={(value) => set(index, { endDate: value })} />
              </Field>
              <Field label="Location" optional className="sm:col-span-2"><Input value={item.location} onChange={(event) => set(index, { location: event.target.value })} placeholder="e.g. Dhaka" /></Field>
            </div>
            <BulletEditor bullets={item.bullets} onChange={(bullets) => set(index, { bullets })} jobRole={item.position} language={data.language} />
          </ItemCard>
        ))}
        <AddButton onClick={() => { const item = factories.experience(); update((current) => ({ ...current, experience: [item, ...current.experience] })); setOpenId(item.id); }}>Add work experience</AddButton>
      </div>
      <Tip>Write 3–5 bullets per role. Start each with an action verb (<i>Led, Built, Increased</i>) and add numbers where you can — they make achievements believable. Click <Sparkles className="inline h-3.5 w-3.5 text-primary" /> to let AI polish a bullet.</Tip>
    </div>
  );
}

/* --------------------------------------------------------------- Education */

export function EducationSection({ data, update }: Props) {
  const [openId, setOpenId] = useState<string | null>(data.education[0]?.id ?? null);
  const set = (index: number, patch: Partial<ResumeData['education'][number]>) => update((current) => ({ ...current, education: current.education.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  return (
    <div>
      <SectionIntro title="Education" description="Your highest qualification first. Include SSC/HSC if you’re a recent graduate." />
      <div className="grid gap-3">
        {data.education.map((item, index) => (
          <ItemCard key={item.id} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)} title={item.degree || item.institution} subtitle={item.institution && item.degree ? item.institution : undefined}
            onRemove={() => update((current) => ({ ...current, education: current.education.filter((_, i) => i !== index) }))}
            onMoveUp={index > 0 ? () => update((current) => ({ ...current, education: move(current.education, index, -1) })) : undefined}
            onMoveDown={index < data.education.length - 1 ? () => update((current) => ({ ...current, education: move(current.education, index, 1) })) : undefined}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Institution" className="sm:col-span-2"><Input value={item.institution} onChange={(event) => set(index, { institution: event.target.value })} placeholder="e.g. University of Dhaka" /></Field>
              <Field label="Degree"><Input value={item.degree} onChange={(event) => set(index, { degree: event.target.value })} placeholder="e.g. BBA, B.Sc., HSC" list="degree-options" /></Field>
              <Field label="Field of study"><Input value={item.field} onChange={(event) => set(index, { field: event.target.value })} placeholder="e.g. Finance" /></Field>
              <Field label="Start year"><MonthYearInput yearOnly value={item.startDate} onChange={(value) => set(index, { startDate: value })} /></Field>
              <Field label="End year (or expected)"><MonthYearInput yearOnly value={item.endDate} onChange={(value) => set(index, { endDate: value })} /></Field>
              <Field label="Result" optional><Input value={item.grade} onChange={(event) => set(index, { grade: event.target.value })} placeholder="e.g. CGPA 3.65 / 4.00" /></Field>
              <Field label="Location" optional><Input value={item.location} onChange={(event) => set(index, { location: event.target.value })} placeholder="e.g. Dhaka" /></Field>
              <Field label="Details" optional className="sm:col-span-2" hint="Thesis, honours, relevant courses or activities."><Textarea rows={2} value={item.details} onChange={(event) => set(index, { details: event.target.value })} /></Field>
            </div>
          </ItemCard>
        ))}
        <AddButton onClick={() => { const item = factories.education(); update((current) => ({ ...current, education: [...current.education, item] })); setOpenId(item.id); }}>Add education</AddButton>
      </div>
      <datalist id="degree-options">{['SSC', 'HSC', 'Diploma in Engineering', 'BBA', 'MBA', 'B.Sc. in Engineering', 'B.Sc.', 'M.Sc.', 'BSS', 'MSS', 'BA (Hons)', 'MA', 'B.Com', 'M.Com', 'MBBS', 'LLB', 'B.Pharm', 'PhD'].map((item) => <option key={item} value={item} />)}</datalist>
    </div>
  );
}

/* ------------------------------------------------------------------ Skills */

type SkillSuggestion = { technical: string[]; soft: string[]; jobTitles: string[]; matchedRole: string | null };

export function SkillsSection({ data, update }: Props) {
  const [suggested, setSuggested] = useState<SkillSuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const all = data.skills.flatMap((group) => group.items);

  async function suggest() {
    setLoading(true);
    try {
      const response = await api.post<SkillSuggestion>('/ai/skills', { resume: data, jobRole: data.personal.headline || data.experience[0]?.position || undefined, currentSkills: all });
      setSuggested(response.data);
      if (!response.data.technical.length && !response.data.soft.length) toast.info('Add a professional title first so AI knows which skills to suggest.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  const setGroup = (index: number, patch: Partial<ResumeData['skills'][number]>) => update((current) => ({ ...current, skills: current.skills.map((group, i) => (i === index ? { ...group, ...patch } : group)) }));
  const ensureGroups = () => { if (!data.skills.length) update((current) => ({ ...current, skills: [{ ...factories.skills(), name: current.language === 'bn' ? 'দক্ষতা' : 'Skills' }] })); };
  const addTo = (skill: string) => update((current) => {
    const skills = current.skills.length ? current.skills : [{ ...factories.skills(), name: current.language === 'bn' ? 'দক্ষতা' : 'Skills' }];
    return { ...current, skills: skills.map((group, index) => (index === 0 ? { ...group, items: [...group.items, skill] } : group)) };
  });

  return (
    <div>
      <SectionIntro title="Skills" description="Group related skills. Recruiters and ATS scan this section first." action={<Button size="sm" variant="soft" onClick={suggest} loading={loading}>{!loading && <Wand2 className="h-4 w-4" />} Suggest skills</Button>} />
      {suggested && (suggested.technical.length > 0 || suggested.soft.length > 0) && (
        <div className="mb-5 animate-scale-in rounded-2xl border border-primary/20 bg-primary-soft/40 p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-primary"><Sparkles className="h-4 w-4" /> Recommended for {suggested.matchedRole || 'your role'} — click to add</p>
          {[['Hard skills', suggested.technical], ['Soft skills', suggested.soft]].map(([label, items]) => (items as string[]).length > 0 && (
            <div key={label as string} className="mt-3">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label as string}</p>
              <div className="flex flex-wrap gap-1.5">
                {(items as string[]).filter((skill) => !all.some((existing) => existing.toLowerCase() === skill.toLowerCase())).map((skill) => (
                  <button key={skill} onClick={() => addTo(skill)} className="rounded-lg border bg-card px-2.5 py-1 text-xs font-medium transition hover:border-primary/50 hover:text-primary">+ {skill}</button>
                ))}
              </div>
            </div>
          ))}
          {suggested.jobTitles.length > 0 && <p className="mt-3 text-xs text-muted-foreground">Related titles: {suggested.jobTitles.slice(0, 5).join(', ')}</p>}
        </div>
      )}
      <div className="grid gap-3">
        {data.skills.map((group, index) => (
          <div key={group.id} className="rounded-2xl border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <Input value={group.name} onChange={(event) => setGroup(index, { name: event.target.value })} placeholder="Group name (e.g. Technical, Tools, Soft skills)" className="h-9 font-semibold" />
              <button type="button" aria-label="Delete group" onClick={() => update((current) => ({ ...current, skills: current.skills.filter((_, i) => i !== index) }))} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </div>
            <TagInput value={group.items} onChange={(items) => setGroup(index, { items })} placeholder="Type a skill and press Enter" />
          </div>
        ))}
        {!data.skills.length && <button onClick={ensureGroups} className="rounded-2xl border-2 border-dashed p-6 text-sm text-muted-foreground hover:border-primary/50 hover:text-primary">Start adding skills</button>}
        {data.skills.length > 0 && <AddButton onClick={() => update((current) => ({ ...current, skills: [...current.skills, factories.skills()] }))}>Add skill group</AddButton>}
      </div>
      <Tip>Aim for 8–15 relevant skills. Mirror the exact wording from job ads (e.g. “Microsoft Excel”, “Tally ERP”) so ATS filters match you.</Tip>
    </div>
  );
}

/* ---------------------------------------------------------------- Projects */

export function ProjectsSection({ data, update }: Props) {
  const [openId, setOpenId] = useState<string | null>(data.projects[0]?.id ?? null);
  const set = (index: number, patch: Partial<ResumeData['projects'][number]>) => update((current) => ({ ...current, projects: current.projects.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  return (
    <div>
      <SectionIntro title="Projects" description="Academic, personal or client projects that prove your skills. Essential for freshers." />
      <div className="grid gap-3">
        {data.projects.map((item, index) => (
          <ItemCard key={item.id} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)} title={item.name} subtitle={item.technologies.join(', ')}
            onRemove={() => update((current) => ({ ...current, projects: current.projects.filter((_, i) => i !== index) }))}
            onMoveUp={index > 0 ? () => update((current) => ({ ...current, projects: move(current.projects, index, -1) })) : undefined}
            onMoveDown={index < data.projects.length - 1 ? () => update((current) => ({ ...current, projects: move(current.projects, index, 1) })) : undefined}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Project name"><Input value={item.name} onChange={(event) => set(index, { name: event.target.value })} placeholder="e.g. Inventory management app" /></Field>
              <Field label="Your role" optional><Input value={item.role} onChange={(event) => set(index, { role: event.target.value })} placeholder="e.g. Team lead" /></Field>
              <Field label="Live link" optional><Input value={item.url} onChange={(event) => set(index, { url: event.target.value })} placeholder="project.com" /></Field>
              <Field label="Source code" optional><Input value={item.repoUrl} onChange={(event) => set(index, { repoUrl: event.target.value })} placeholder="github.com/you/project" /></Field>
              <Field label="Tools & technologies" className="sm:col-span-2"><TagInput value={item.technologies} onChange={(technologies) => set(index, { technologies })} placeholder="e.g. React, Firebase" /></Field>
            </div>
            <BulletEditor bullets={item.bullets} onChange={(bullets) => set(index, { bullets })} jobRole={data.personal.headline} language={data.language} placeholder="What did you build and what was the result?" />
          </ItemCard>
        ))}
        <AddButton onClick={() => { const item = factories.projects(); update((current) => ({ ...current, projects: [...current.projects, item] })); setOpenId(item.id); }}>Add project</AddButton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ Simple list sections */

export function ExtrasSection({ data, update }: Props) {
  return (
    <div className="grid gap-10">
      <div>
        <SectionIntro title="Certifications" description="Courses and professional certificates relevant to the job." />
        <div className="grid gap-3">
          {data.certifications.map((item, index) => (
            <div key={item.id} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1.4fr_1fr_auto]">
              <Input value={item.name} onChange={(event) => update((current) => ({ ...current, certifications: current.certifications.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry)) }))} placeholder="Certificate name" />
              <Input value={item.issuer} onChange={(event) => update((current) => ({ ...current, certifications: current.certifications.map((entry, i) => (i === index ? { ...entry, issuer: event.target.value } : entry)) }))} placeholder="Issuer (e.g. Coursera)" />
              <div className="flex gap-2">
                <div className="w-full sm:w-44"><MonthYearInput value={item.date} onChange={(value) => update((current) => ({ ...current, certifications: current.certifications.map((entry, i) => (i === index ? { ...entry, date: value } : entry)) }))} /></div>
                <button aria-label="Delete certification" onClick={() => update((current) => ({ ...current, certifications: current.certifications.filter((_, i) => i !== index) }))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <AddButton onClick={() => update((current) => ({ ...current, certifications: [...current.certifications, factories.certifications()] }))}>Add certification</AddButton>
        </div>
      </div>

      <div>
        <SectionIntro title="Languages" description="Bangla and English are expected — add proficiency levels." />
        <div className="grid gap-2">
          {data.languages.map((item, index) => (
            <div key={item.id} className="flex gap-2">
              <Input value={item.name} onChange={(event) => update((current) => ({ ...current, languages: current.languages.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry)) }))} placeholder="Language" />
              <Select value={item.level} onChange={(event) => update((current) => ({ ...current, languages: current.languages.map((entry, i) => (i === index ? { ...entry, level: event.target.value } : entry)) }))} className="max-w-[180px]">
                <option value="">Level</option>
                {(data.language === 'bn' ? ['মাতৃভাষা', 'সাবলীল', 'ভালো', 'মোটামুটি', 'প্রাথমিক'] : ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic']).map((level) => <option key={level}>{level}</option>)}
              </Select>
              <button aria-label="Delete language" onClick={() => update((current) => ({ ...current, languages: current.languages.filter((_, i) => i !== index) }))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <AddButton onClick={() => update((current) => ({ ...current, languages: [...current.languages, factories.languages()] }))}>Add language</AddButton>
        </div>
      </div>

      <div>
        <SectionIntro title="Awards & achievements" description="Scholarships, competitions, recognitions." />
        <div className="grid gap-3">
          {data.awards.map((item, index) => (
            <div key={item.id} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1.4fr_1fr_auto]">
              <Input value={item.title} onChange={(event) => update((current) => ({ ...current, awards: current.awards.map((entry, i) => (i === index ? { ...entry, title: event.target.value } : entry)) }))} placeholder="e.g. Dean’s List, Champion – NASA Space Apps" />
              <Input value={item.issuer} onChange={(event) => update((current) => ({ ...current, awards: current.awards.map((entry, i) => (i === index ? { ...entry, issuer: event.target.value } : entry)) }))} placeholder="Awarded by" />
              <div className="flex gap-2">
                <div className="w-full sm:w-32"><MonthYearInput yearOnly value={item.date} onChange={(value) => update((current) => ({ ...current, awards: current.awards.map((entry, i) => (i === index ? { ...entry, date: value } : entry)) }))} /></div>
                <button aria-label="Delete award" onClick={() => update((current) => ({ ...current, awards: current.awards.filter((_, i) => i !== index) }))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <AddButton onClick={() => update((current) => ({ ...current, awards: [...current.awards, factories.awards()] }))}>Add award</AddButton>
        </div>
      </div>
    </div>
  );
}
