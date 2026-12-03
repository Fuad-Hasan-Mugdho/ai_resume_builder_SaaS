'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Gauge, PencilLine, ScanSearch, Sparkles } from 'lucide-react';
import { AtsReportView, type AtsReport } from '@/components/ats-report';
import { ResumePicker, useResumes } from '@/components/resume-picker';
import { Button, ButtonLink, Card, EmptyState, Field, PageHeader, Textarea } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';

export default function AtsCheckPage() {
  const resumes = useResumes();
  const [resumeId, setResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [report, setReport] = useState<AtsReport | null>(null);
  const [usedJd, setUsedJd] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!resumes?.length) return;
    const requested = new URLSearchParams(window.location.search).get('resumeId');
    setResumeId((current) => current || (resumes.some((item) => item.id === requested) ? requested! : resumes[0].id));
  }, [resumes]);

  async function analyse() {
    if (!resumeId) return;
    setLoading(true);
    try {
      const response = await api.post<AtsReport>('/ai/ats', { resumeId, jobDescription: jobDescription.trim() || undefined });
      setReport(response.data);
      setUsedJd(Boolean(jobDescription.trim()));
      setTimeout(() => document.getElementById('report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="AI ATS checker" title="Will your CV pass the robots?" description="Most companies filter CVs with an Applicant Tracking System. Get an instant score, missing keywords and the exact fixes to make." />
      <Card className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="grid content-start gap-5">
          <Field label="Resume to analyse"><ResumePicker resumes={resumes} value={resumeId} onChange={setResumeId} /></Field>
          <div className="hidden rounded-2xl bg-gradient-to-br from-primary-soft to-transparent p-5 lg:block">
            <ScanSearch className="h-6 w-6 text-primary" />
            <p className="mt-3 text-sm font-semibold">What we check</p>
            <ul className="mt-2 grid gap-1.5 text-[13px] text-muted-foreground">
              {['Keyword & skill match with the job', 'Section structure ATS can parse', 'Action verbs and measurable results', 'Length, readability & contact details', 'Clichés, pronouns and date consistency'].map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </div>
        </div>
        <div className="grid gap-3">
          <Field label="Job description" optional hint="Paste the full job ad for the most accurate match score."><Textarea rows={9} className="min-h-[220px]" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="e.g. We are looking for a Sales Executive with 2+ years of FMCG experience, strong negotiation skills, MS Excel…" /></Field>
          <Button size="lg" onClick={analyse} loading={loading} disabled={!resumeId}>{!loading && <Sparkles className="h-4 w-4" />} Analyse my resume</Button>
        </div>
      </Card>
      <div id="report" className="scroll-mt-8">
        {report ? (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Your report</h2><ButtonLink href={`/resume-builder/${resumeId}`} variant="secondary" size="sm"><PencilLine className="h-4 w-4" /> Fix in editor</ButtonLink></div>
            <AtsReportView report={report} hasJobDescription={usedJd} />
          </div>
        ) : (
          <EmptyState icon={<Gauge className="h-6 w-6" />} title="Your ATS report will appear here" description="Choose a resume and (optionally) paste a job description, then hit Analyse." />
        )}
      </div>
    </div>
  );
}
