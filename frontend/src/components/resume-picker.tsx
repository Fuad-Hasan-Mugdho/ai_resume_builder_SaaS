'use client';

import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import type { SavedResume } from '@/components/builder/use-resume-editor';
import { ButtonLink, Select, Skeleton } from '@/components/ui';
import { api } from '@/lib/api';

/** Loads the user's resumes and lets them pick one (remembers ?resumeId=). */
export function useResumes() {
  const [resumes, setResumes] = useState<SavedResume[] | null>(null);
  useEffect(() => { api.get<SavedResume[]>('/resumes').then((response) => setResumes(response.data)).catch(() => setResumes([])); }, []);
  return resumes;
}

export function ResumePicker({ resumes, value, onChange }: { resumes: SavedResume[] | null; value: string; onChange: (id: string) => void }) {
  if (resumes === null) return <Skeleton className="h-10" />;
  if (!resumes.length) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed p-3 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground"><FileText className="h-4 w-4" /> You don’t have a resume yet.</span>
        <ButtonLink href="/resume-builder/new" size="sm">Create one</ButtonLink>
      </div>
    );
  }
  return (
    <Select value={value} onChange={(event) => onChange(event.target.value)}>
      {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.title}{resume.resumeDataJson.personal.fullName ? ` — ${resume.resumeDataJson.personal.fullName}` : ''}</option>)}
    </Select>
  );
}
