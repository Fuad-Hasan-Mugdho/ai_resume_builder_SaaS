'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { Button, Dialog } from '@/components/ui';
import { TEMPLATES } from '@/lib/resume';
import { sampleFor } from '@/lib/sample-resumes';
import { cn } from '@/lib/utils';
import type { TemplateId } from '@/types/resume';

export function CreateResumeDialog({ open, onClose, initialTemplate = 'modern' }: { open: boolean; onClose: () => void; initialTemplate?: TemplateId }) {
  const router = useRouter();
  const [template, setTemplate] = useState<TemplateId>(initialTemplate);
  const [language, setLanguage] = useState<'en' | 'bn'>('en');
  const [start, setStart] = useState<'blank' | 'example'>('blank');
  const go = () => {
    const params = new URLSearchParams({ template, lang: language });
    if (start === 'example') params.set('example', language === 'bn' ? 'banglaAccountant' : template === 'classic' || template === 'minimal' || template === 'compact' ? 'graduate' : 'engineer');
    router.push(`/resume-builder/new?${params}`);
  };
  return (
    <Dialog open={open} onClose={onClose} size="xl" title="Create a new resume" description="Choose a starting template — you can switch designs at any time."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={go}>Create resume <Sparkles className="h-4 w-4" /></Button></>}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TEMPLATES.map((item) => (
          <button key={item.id} onClick={() => setTemplate(item.id)} className={cn('overflow-hidden rounded-2xl border-2 text-left transition', template === item.id ? 'border-primary shadow-glow' : 'border-transparent ring-1 ring-border hover:ring-primary/40')}>
            <div className="relative bg-muted/50 px-4 pt-3"><ResumeThumbnail data={sampleFor(item.id)} width={200} className="mx-auto h-[150px] rounded-t shadow-soft" />{template === item.id && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-primary text-white"><Check className="h-3.5 w-3.5" /></span>}</div>
            <div className="p-3"><p className="text-sm font-semibold">{item.name}</p><p className="line-clamp-2 text-[11px] text-muted-foreground">{item.description}</p></div>
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[13px] font-medium">Resume language</p>
          <div className="grid grid-cols-2 gap-2">{([['en', 'English'], ['bn', 'বাংলা']] as const).map(([value, label]) => <button key={value} onClick={() => setLanguage(value)} className={cn('rounded-xl border px-3 py-2.5 text-sm font-semibold', language === value ? 'border-primary bg-primary-soft text-primary' : 'hover:bg-muted')}>{label}</button>)}</div>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium">Start with</p>
          <div className="grid grid-cols-2 gap-2">{([['blank', 'Blank resume'], ['example', 'Example content']] as const).map(([value, label]) => <button key={value} onClick={() => setStart(value)} className={cn('rounded-xl border px-3 py-2.5 text-sm font-semibold', start === value ? 'border-primary bg-primary-soft text-primary' : 'hover:bg-muted')}>{label}</button>)}</div>
        </div>
      </div>
    </Dialog>
  );
}
