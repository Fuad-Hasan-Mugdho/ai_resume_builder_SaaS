'use client';

import { FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, PageHeading, Textarea } from '@/components/ui';
import { useRequireAuth } from '@/hooks/use-require-auth';

type AtsReport = {
  overallScore: number;
  breakdown: Record<string, number>;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  wordCount: number;
};

type Optimization = {
  keywordMatch: number;
  missingSkills: string[];
  suggestions: string[];
  improvedBullets: string[];
};

export default function AtsCheckPage() {
  const authReady = useRequireAuth();
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [report, setReport] = useState<AtsReport>();
  const [optimization, setOptimization] = useState<Optimization>();
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [scoreResponse, optimizationResponse] = await Promise.all([
        api.post('/ai/ats-check', { resumeText, jobDescription }, { headers }),
        api.post('/ai/optimize-resume', { resumeText, jobDescription }, { headers }),
      ]);
      setReport(scoreResponse.data.scoreReport);
      setOptimization(optimizationResponse.data.analysis);
    } finally {
      setLoading(false);
    }
  }

  if (!authReady) return <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />;
  return (
    <div className="space-y-8"><PageHeading eyebrow="Free local analysis" title="ATS check & resume optimizer" description="Compare your CV with a target job and get a transparent, actionable breakdown—without sending content to a paid AI provider." actions={<Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">Private local engine</Badge>} />
      <Card className="overflow-hidden p-0"><div className="grid border-b bg-slate-50/80 sm:grid-cols-2"><div className="border-b p-5 sm:border-b-0 sm:border-r"><p className="text-xs font-black uppercase tracking-wider text-blue-700">01 · Your CV</p><p className="mt-1 text-sm text-slate-500">Paste the complete resume text.</p></div><div className="p-5"><p className="text-xs font-black uppercase tracking-wider text-indigo-700">02 · Target role</p><p className="mt-1 text-sm text-slate-500">Paste the exact job description.</p></div></div><form className="grid gap-0 lg:grid-cols-2" onSubmit={submit}><label className="border-b p-5 lg:border-b-0 lg:border-r"><Textarea className="min-h-80 resize-y border-0 bg-transparent p-0 shadow-none focus:ring-0" required rows={14} value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume text here…" /></label><label className="p-5"><Textarea className="min-h-80 resize-y border-0 bg-transparent p-0 shadow-none focus:ring-0" required rows={14} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the target job description here…" /></label><div className="flex flex-wrap items-center justify-between gap-3 border-t bg-white p-4 lg:col-span-2"><p className="text-xs font-semibold text-slate-400">Analysis usually completes in a few seconds.</p><Button className="min-w-52" disabled={loading} type="submit">{loading ? 'Analyzing match…' : 'Analyze & optimize'} <span>→</span></Button></div></form></Card>

      {report && <div className="grid gap-5 lg:grid-cols-2">
        <Card><div className="flex flex-col items-center border-b pb-6 text-center"><div className="flex h-40 w-40 items-center justify-center rounded-full p-3" style={{ background: `conic-gradient(#2563eb ${report.overallScore}%, #e2e8f0 0)` }}><div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white"><span className="text-5xl font-black text-slate-950">{report.overallScore}</span><span className="text-xs font-black uppercase tracking-wider text-slate-400">out of 100</span></div></div><p className="mt-4 text-sm font-semibold text-slate-500">{report.wordCount} resume words analyzed</p></div><div className="mt-6 space-y-4">{Object.entries(report.breakdown).map(([label, value]) => <div key={label}><div className="flex justify-between text-xs font-bold"><span className="capitalize text-slate-600">{label.replace(/([A-Z])/g, ' $1')}</span><b className="text-slate-900">{value}%</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all" style={{ width: `${value}%` }} /></div></div>)}</div></Card>
        <Card><p className="eyebrow">Priority fixes</p><h2 className="text-xl font-black text-slate-950">Recommended improvements</h2><div className="mt-4 space-y-3">{report.suggestions.map((suggestion, index) => <div className="flex gap-3 rounded-xl border bg-slate-50/70 p-3" key={suggestion}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-[10px] font-black text-blue-700">{index + 1}</span><p className="text-sm leading-6 text-slate-600">{suggestion}</p></div>)}</div><h3 className="mt-6 text-xs font-black uppercase tracking-wider text-slate-400">Missing keywords</h3><div className="mt-2 flex flex-wrap gap-2">{report.missingKeywords.map((keyword) => <Badge key={keyword} className="border-amber-200 bg-amber-50 text-amber-700">＋ {keyword}</Badge>)}</div><h3 className="mt-5 text-xs font-black uppercase tracking-wider text-slate-400">Matched keywords</h3><div className="mt-2 flex flex-wrap gap-2">{report.matchedKeywords.map((keyword) => <Badge key={keyword} className="border-emerald-200 bg-emerald-50 text-emerald-700">✓ {keyword}</Badge>)}</div></Card>
      </div>}

      {optimization?.improvedBullets?.length ? <Card><p className="eyebrow">Writing suggestions</p><h2 className="text-xl font-black text-slate-950">Stronger achievement bullets</h2><div className="mt-5 grid gap-3 md:grid-cols-2">{optimization.improvedBullets.map((bullet) => <div className="rounded-xl border-l-4 border-l-blue-500 bg-slate-50 p-4 text-sm leading-6 text-slate-700" key={bullet}>{bullet}</div>)}</div><p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">Use only suggestions that accurately describe your real experience.</p></Card> : null}
    </div>
  );
}
