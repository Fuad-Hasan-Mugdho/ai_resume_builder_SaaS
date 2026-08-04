'use client';

import { FormEvent, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, EmptyState, PageHeading, Textarea } from '@/components/ui';
import { useRequireAuth } from '@/hooks/use-require-auth';

type SavedResume = { id: string; title: string; resumeDataJson: unknown };

export default function CoverLetterPage() {
  const authReady = useRequireAuth();
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [resumeId, setResumeId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('Professional');
  const [language, setLanguage] = useState<'en' | 'bn'>('en');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    api.get('/resumes', { headers: { Authorization: `Bearer ${token}` } }).then((response) => setResumes(response.data));
  }, []);

  function chooseResume(id: string) {
    setResumeId(id);
    const resume = resumes.find((item) => item.id === id);
    if (resume) setResumeText(JSON.stringify(resume.resumeDataJson, null, 2));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.post('/ai/generate-cover-letter', { resumeId: resumeId || undefined, resumeText, jobDescription, tone, language }, { headers: { Authorization: `Bearer ${token}` } });
      setResult(res.data.coverLetter);
    } finally { setLoading(false); }
  }

  if (!authReady) return <div className="surface-card h-72 animate-pulse" />;
  return <div className="space-y-7">
    <PageHeading eyebrow="Free career toolkit" title="Cover letter studio" description="Turn your CV and a job description into a focused first draft—without a paid AI subscription." actions={<Badge tone="success">100% free to generate</Badge>} />

    <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
      <Card className="h-fit overflow-hidden p-0">
        <div className="border-b border-slate-200/80 bg-slate-50/70 px-6 py-5 dark:border-slate-700 dark:bg-slate-900/60">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/10 font-bold text-brand">01</span><div><h2 className="font-display text-xl font-bold">Build your brief</h2><p className="text-sm text-slate-500">The more specific the role, the sharper the draft.</p></div></div>
        </div>
        <form className="space-y-5 p-6" onSubmit={submit}>
          <label><span className="mb-2 block text-sm font-semibold">Use a saved CV <span className="font-normal text-slate-400">(optional)</span></span><select value={resumeId} onChange={(e) => chooseResume(e.target.value)}><option value="">Paste resume text manually</option>{resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.title}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-4"><label><span className="mb-2 block text-sm font-semibold">Writing tone</span><select value={tone} onChange={(e) => setTone(e.target.value)}><option>Professional</option><option>Friendly</option><option>Formal</option><option>Creative</option></select></label><label><span className="mb-2 block text-sm font-semibold">Language</span><select value={language} onChange={(e) => setLanguage(e.target.value as 'en' | 'bn')}><option value="en">English</option><option value="bn">বাংলা</option></select></label></div>
          <label><span className="mb-2 block text-sm font-semibold">Your resume</span><Textarea required rows={7} value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume text, or select a saved CV above…" /></label>
          <label><span className="mb-2 block text-sm font-semibold">Target job description</span><Textarea required rows={7} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the complete job description here…" /></label>
          <Button className="w-full" disabled={loading} type="submit">{loading ? 'Writing your draft…' : 'Generate cover letter →'}</Button>
          <p className="text-center text-xs leading-relaxed text-slate-500">Generated locally with our free writing engine. Always review facts before sending.</p>
        </form>
      </Card>

      <Card className="min-h-[680px] overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-700"><div className="flex items-center gap-3"><span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-red-400" /><i className="h-2.5 w-2.5 rounded-full bg-amber-400" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-400" /></span><div><h2 className="font-display font-bold">Draft editor</h2><p className="text-xs text-slate-500">Edit freely before copying</p></div></div>{result && <Button variant="secondary" onClick={() => navigator.clipboard.writeText(result)}>Copy draft</Button>}</div>
        <div className="bg-slate-100/60 p-4 sm:p-7 dark:bg-slate-950/30">{result ? <div className="mx-auto max-w-2xl rounded-sm bg-white p-7 shadow-[0_12px_45px_rgba(15,23,42,.12)] sm:p-10 dark:bg-slate-900"><Textarea aria-label="Generated cover letter" className="min-h-[560px] resize-none border-0 bg-transparent p-0 text-[15px] leading-8 shadow-none focus:ring-0" value={result} onChange={(e) => setResult(e.target.value)} /></div> : <div className="grid min-h-[570px] place-items-center"><EmptyState icon="✦" title="Your tailored draft appears here" description="Add your resume and the target job description. You can edit and copy the result instantly." /></div>}</div>
      </Card>
    </div>
  </div>;
}
