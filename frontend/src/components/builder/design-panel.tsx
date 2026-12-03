'use client';

import { useMemo } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff } from 'lucide-react';
import { Switch } from '@/components/ui';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { ACCENT_COLORS, FONTS, SECTION_LABELS, TEMPLATES } from '@/lib/resume';
import { sampleFor } from '@/lib/sample-resumes';
import { cn } from '@/lib/utils';
import type { ResumeData } from '@/types/resume';
import { IconAction, move } from './fields';
import { SectionIntro, type Update } from './sections';

export function DesignPanel({ data, update }: { data: ResumeData; update: Update }) {
  const design = data.design;
  const setDesign = (patch: Partial<ResumeData['design']>) => update((current) => ({ ...current, design: { ...current.design, ...patch } }));
  const looksEmpty = !data.personal.fullName && !data.experience.length;
  const previewBase = useMemo(() => (looksEmpty ? sampleFor('modern') : data), [looksEmpty, data]);

  return (
    <div className="grid gap-10">
      <div>
        <SectionIntro title="Template" description="Switch any time — your content stays the same." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {TEMPLATES.map((template) => {
            const active = design.template === template.id;
            return (
              <button key={template.id} onClick={() => setDesign({ template: template.id })} className={cn('group overflow-hidden rounded-2xl border-2 bg-card text-left transition', active ? 'border-primary shadow-glow' : 'border-transparent ring-1 ring-border hover:ring-primary/40')}>
                <div className="relative bg-muted/50 p-2.5">
                  <ResumeThumbnail data={{ ...previewBase, design: { ...previewBase.design, template: template.id, accentColor: design.accentColor, font: design.font } }} width={180} className="mx-auto rounded shadow-soft" />
                  {active && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-primary text-white shadow"><Check className="h-3.5 w-3.5" /></span>}
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-semibold">{template.name}</p>
                  <p className="text-[11px] text-muted-foreground">{template.tags.join(' · ')}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionIntro title="Colour & typography" description="Subtle colours print best and look professional." />
        <div className="grid gap-6">
          <div>
            <p className="mb-2 text-[13px] font-medium">Accent colour</p>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_COLORS.map((color) => (
                <button key={color} aria-label={`Use colour ${color}`} onClick={() => setDesign({ accentColor: color })} className={cn('grid h-9 w-9 place-items-center rounded-full ring-offset-2 ring-offset-background transition hover:scale-110', design.accentColor === color && 'ring-2 ring-foreground/70')} style={{ background: color }}>
                  {design.accentColor === color && <Check className="h-4 w-4 text-white" />}
                </button>
              ))}
              <label className="relative grid h-9 w-9 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed text-xs text-muted-foreground" title="Custom colour">
                +
                <input type="color" value={design.accentColor} onChange={(event) => setDesign({ accentColor: event.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[13px] font-medium">Font</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FONTS.map((font) => (
                <button key={font.id} onClick={() => setDesign({ font: font.id })} className={cn('rounded-xl border px-3 py-2.5 text-left transition', design.font === font.id ? 'border-primary bg-primary-soft' : 'hover:bg-muted')} style={{ fontFamily: font.css }}>
                  <span className="block text-lg leading-none">Aa</span>
                  <span className="mt-1 block text-xs">{font.name}</span>
                </button>
              ))}
            </div>
          </div>
          <Slider label="Text size" value={design.fontScale} min={0.85} max={1.15} step={0.01} format={(value) => `${Math.round(value * 100)}%`} onChange={(fontScale) => setDesign({ fontScale })} />
          <Slider label="Line spacing" value={design.lineHeight} min={1.2} max={1.8} step={0.05} format={(value) => value.toFixed(2)} onChange={(lineHeight) => setDesign({ lineHeight })} />
          <Slider label="Page margins" value={design.margin} min={10} max={25} step={1} format={(value) => `${value} mm`} onChange={(margin) => setDesign({ margin })} />
          <Switch checked={design.showPhoto} onChange={(showPhoto) => setDesign({ showPhoto })} label="Show profile photo" description="Only templates with a photo area display it." />
        </div>
      </div>

      <div>
        <SectionIntro title="Resume language" description="Changes section headings and date formats." />
        <div className="grid grid-cols-2 gap-2">
          {([['en', 'English'], ['bn', 'বাংলা']] as const).map(([value, label]) => (
            <button key={value} onClick={() => update((current) => ({ ...current, language: value }))} className={cn('rounded-xl border px-4 py-3 text-sm font-semibold transition', data.language === value ? 'border-primary bg-primary-soft text-primary' : 'hover:bg-muted')}>{label}</button>
          ))}
        </div>
      </div>

      <div>
        <SectionIntro title="Sections" description="Reorder sections or hide the ones you don’t need." />
        <div className="overflow-hidden rounded-2xl border bg-card">
          {data.sectionOrder.map((key, index) => {
            const hidden = data.hiddenSections.includes(key);
            return (
              <div key={key} className={cn('flex items-center gap-3 border-b px-4 py-2.5 last:border-0', hidden && 'opacity-50')}>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-muted text-[11px] font-bold text-muted-foreground">{index + 1}</span>
                <span className="flex-1 text-sm font-medium">{SECTION_LABELS[data.language][key]}</span>
                <IconAction label="Move up" disabled={index === 0} onClick={() => update((current) => ({ ...current, sectionOrder: move(current.sectionOrder, index, -1) }))}><ArrowUp /></IconAction>
                <IconAction label="Move down" disabled={index === data.sectionOrder.length - 1} onClick={() => update((current) => ({ ...current, sectionOrder: move(current.sectionOrder, index, 1) }))}><ArrowDown /></IconAction>
                <IconAction label={hidden ? 'Show section' : 'Hide section'} onClick={() => update((current) => ({ ...current, hiddenSections: hidden ? current.hiddenSections.filter((item) => item !== key) : [...current.hiddenSections, key] }))}>{hidden ? <EyeOff /> : <Eye />}</IconAction>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Sidebar templates place skills, languages and certifications in the sidebar automatically.</p>
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, format, onChange }: { label: string; value: number; min: number; max: number; step: number; format: (value: number) => string; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-2">
      <span className="flex justify-between text-[13px] font-medium"><span>{label}</span><span className="text-muted-foreground">{format(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[rgb(var(--primary))]" />
    </label>
  );
}
