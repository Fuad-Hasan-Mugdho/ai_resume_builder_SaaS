'use client';

import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Badge, ProgressBar, ScoreRing } from '@/components/ui';
import { cn } from '@/lib/utils';

export type AtsReport = {
  overallScore: number;
  grade: 'Excellent' | 'Good' | 'Fair' | 'Needs work';
  breakdown: { keywordMatch: number; formattingQuality: number; readability: number; experienceRelevance: number; skillMatch: number; resumeLength: number; sectionCompleteness: number };
  matchedKeywords: string[];
  missingKeywords: string[];
  checks: Array<{ id: string; label: string; status: 'pass' | 'warn' | 'fail'; message: string }>;
  suggestions: string[];
  wordCount: number;
};

const BREAKDOWN_LABELS: Record<keyof AtsReport['breakdown'], string> = {
  keywordMatch: 'Keyword match',
  skillMatch: 'Skill match',
  experienceRelevance: 'Experience relevance',
  sectionCompleteness: 'Section completeness',
  readability: 'Readability',
  formattingQuality: 'Formatting',
  resumeLength: 'Length',
};

export function AtsReportView({ report, compact = false, hasJobDescription = true }: { report: AtsReport; compact?: boolean; hasJobDescription?: boolean }) {
  const tone = report.overallScore >= 80 ? 'success' : report.overallScore >= 60 ? 'primary' : report.overallScore >= 40 ? 'warning' : 'danger';
  const failing = report.checks.filter((check) => check.status !== 'pass');
  const passing = report.checks.filter((check) => check.status === 'pass');
  return (
    <div className="grid animate-fade-up gap-6">
      <div className={cn('grid items-center gap-6 rounded-2xl border bg-card p-5', !compact && 'sm:grid-cols-[auto_1fr] sm:p-6')}>
        <div className="flex items-center gap-4">
          <ScoreRing score={report.overallScore} size={compact ? 96 : 120} label="ATS score" />
          {compact && <div><Badge tone={tone}>{report.grade}</Badge><p className="mt-1 text-xs text-muted-foreground">{report.wordCount} words</p></div>}
        </div>
        <div className="grid gap-3">
          {!compact && <div className="flex items-center gap-2"><Badge tone={tone} className="text-sm">{report.grade}</Badge><span className="text-sm text-muted-foreground">{report.wordCount} words · {hasJobDescription ? 'compared with the job description' : 'compared with typical requirements for your role'}</span></div>}
          <div className={cn('grid gap-x-6 gap-y-2.5', !compact && 'sm:grid-cols-2')}>
            {(Object.keys(BREAKDOWN_LABELS) as Array<keyof AtsReport['breakdown']>).map((key) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-xs"><span className="font-medium">{BREAKDOWN_LABELS[key]}</span><span className="text-muted-foreground">{report.breakdown[key]}%</span></div>
                <ProgressBar value={report.breakdown[key]} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {report.suggestions.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <h3 className="text-base font-semibold">Top fixes</h3>
          <ol className="mt-3 grid gap-2.5">
            {report.suggestions.map((suggestion, index) => (
              <li key={suggestion} className="flex gap-3 text-sm leading-relaxed"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">{index + 1}</span>{suggestion}</li>
            ))}
          </ol>
        </div>
      )}

      {(report.missingKeywords.length > 0 || report.matchedKeywords.length > 0) && (
        <div className={cn('grid gap-4', !compact && 'md:grid-cols-2')}>
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="text-base font-semibold">Missing keywords</h3>
            <p className="mt-1 text-xs text-muted-foreground">Add the ones that genuinely match your experience.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{report.missingKeywords.length ? report.missingKeywords.map((keyword) => <span key={keyword} className="rounded-lg bg-danger/10 px-2 py-1 text-xs font-medium text-danger">{keyword}</span>) : <span className="text-sm text-success">Nothing important missing 🎉</span>}</div>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="text-base font-semibold">Matched keywords</h3>
            <p className="mt-1 text-xs text-muted-foreground">Already present in your resume.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{report.matchedKeywords.length ? report.matchedKeywords.map((keyword) => <span key={keyword} className="rounded-lg bg-success/10 px-2 py-1 text-xs font-medium text-success">{keyword}</span>) : <span className="text-sm text-muted-foreground">No matches yet.</span>}</div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border bg-card p-5">
        <h3 className="text-base font-semibold">Detailed checks <span className="ml-1 text-sm font-normal text-muted-foreground">{passing.length}/{report.checks.length} passed</span></h3>
        <ul className="mt-3 grid gap-1">
          {[...failing, ...passing].map((check) => (
            <li key={check.id} className="flex gap-3 rounded-xl px-2 py-2 text-sm hover:bg-muted/60">
              {check.status === 'pass' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : check.status === 'warn' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
              <div><p className="font-medium">{check.label}</p><p className="text-[13px] text-muted-foreground">{check.message}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
