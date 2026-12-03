'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, ChevronDown, Copy, GripVertical, Loader2, Plus, Sparkles, Trash2, Wand2, X } from 'lucide-react';
import { Button, Textarea } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

/* ---------------------------------------------------------------- Months */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 60 }, (_, index) => String(thisYear + 6 - index));

/** Month + year picker that stores "YYYY-MM" (or "YYYY" when no month is chosen). */
export function MonthYearInput({ value, onChange, disabled, yearOnly }: { value: string; onChange: (value: string) => void; disabled?: boolean; yearOnly?: boolean }) {
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value || '');
  const year = match?.[1] || '';
  const month = match?.[2] || '';
  const emit = (nextYear: string, nextMonth: string) => onChange(nextYear ? (nextMonth && !yearOnly ? `${nextYear}-${nextMonth}` : nextYear) : '');
  const cls = 'h-10 w-full cursor-pointer appearance-none rounded-xl border bg-card px-3 text-sm shadow-[0_1px_2px_rgba(16,24,40,.04)] focus:border-primary/60 focus:outline-none focus:ring-4 focus:ring-primary/12 disabled:cursor-not-allowed disabled:opacity-50';
  return (
    <div className={cn('grid gap-2', yearOnly ? 'grid-cols-1' : 'grid-cols-[1fr_1.1fr]')}>
      {!yearOnly && (
        <select aria-label="Month" disabled={disabled} className={cls} value={month} onChange={(event) => emit(year || String(thisYear), event.target.value)}>
          <option value="">Month</option>
          {MONTHS.map((label, index) => <option key={label} value={String(index + 1).padStart(2, '0')}>{label}</option>)}
        </select>
      )}
      <select aria-label="Year" disabled={disabled} className={cls} value={year} onChange={(event) => emit(event.target.value, month)}>
        <option value="">Year</option>
        {YEARS.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </div>
  );
}

/* --------------------------------------------------------- Collapsible list */

export function ItemCard({ title, subtitle, open, onToggle, onRemove, onMoveUp, onMoveDown, onDuplicate, children }: {
  title: string; subtitle?: string; open: boolean; onToggle: () => void; onRemove: () => void; onMoveUp?: () => void; onMoveDown?: () => void; onDuplicate?: () => void; children: ReactNode;
}) {
  return (
    <div className={cn('group rounded-2xl border bg-card transition', open ? 'shadow-soft ring-1 ring-primary/10' : 'hover:border-primary/30')}>
      <div className="flex items-center gap-2 px-3 py-2.5">
        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40" />
        <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left" aria-expanded={open}>
          <p className={cn('truncate text-sm font-semibold', !title && 'text-muted-foreground')}>{title || 'Untitled'}</p>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </button>
        <div className="flex items-center opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {onMoveUp && <IconAction label="Move up" onClick={onMoveUp}><ArrowUp /></IconAction>}
          {onMoveDown && <IconAction label="Move down" onClick={onMoveDown}><ArrowDown /></IconAction>}
          {onDuplicate && <IconAction label="Duplicate" onClick={onDuplicate}><Copy /></IconAction>}
          <IconAction label="Delete" onClick={onRemove} danger><Trash2 /></IconAction>
        </div>
        <button type="button" onClick={onToggle} aria-label={open ? 'Collapse' : 'Expand'} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted">
          <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
        </button>
      </div>
      {open && <div className="grid animate-fade-in gap-4 border-t px-4 pb-4 pt-4">{children}</div>}
    </div>
  );
}

export function IconAction({ label, onClick, children, danger, disabled }: { label: string; onClick: () => void; children: ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className={cn('grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-30 [&>svg]:h-4 [&>svg]:w-4', danger && 'hover:bg-danger/10 hover:text-danger')}>
      {children}
    </button>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-3.5 text-sm font-semibold text-muted-foreground transition hover:border-primary/50 hover:bg-primary-soft/50 hover:text-primary">
      <Plus className="h-4 w-4" /> {children}
    </button>
  );
}

export function move<T>(list: T[], index: number, delta: number) {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

/* -------------------------------------------------------------- Bullets */

type Variants = { variants: string[]; tips: string[] };

/** Editable bullet list with per-bullet AI rewrite suggestions. */
export function BulletEditor({ bullets, onChange, jobRole, language, placeholder }: { bullets: string[]; onChange: (bullets: string[]) => void; jobRole?: string; language: 'en' | 'bn'; placeholder?: string }) {
  const [busy, setBusy] = useState<number | 'all' | null>(null);
  const [suggestions, setSuggestions] = useState<{ index: number; result: Variants; seed: number } | null>(null);
  const list = bullets.length ? bullets : [''];

  const set = (index: number, value: string) => onChange(list.map((item, i) => (i === index ? value : item)));

  async function improve(index: number, seed = 0) {
    const text = list[index].trim();
    if (text.length < 4) return toast.info('Write a few words first — AI will polish them.');
    setBusy(index);
    try {
      const response = await api.post<Variants>('/ai/enhance-bullet', { text, jobRole, language, seed });
      setSuggestions({ index, result: response.data, seed });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  async function improveAll() {
    const filled = list.filter((item) => item.trim());
    if (!filled.length) return toast.info('Add at least one bullet point first.');
    setBusy('all');
    try {
      const response = await api.post<{ bullets: string[] }>('/ai/enhance-bullets', { bullets: filled, jobRole, language });
      onChange(response.data.bullets);
      toast.success('All bullet points rewritten. Review them and keep only what’s true.', { action: { label: 'Undo', onClick: () => onChange(list) } });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-foreground/85">Key achievements & responsibilities</span>
        <Button size="xs" variant="soft" onClick={improveAll} loading={busy === 'all'}>{busy !== 'all' && <Wand2 className="h-3.5 w-3.5" />} Improve all with AI</Button>
      </div>
      {list.map((bullet, index) => (
        <div key={index} className="relative">
          <div className="flex items-start gap-1.5">
            <span className="mt-[15px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
            <Textarea
              value={bullet}
              rows={1}
              className="min-h-[42px] py-2"
              placeholder={index === 0 ? placeholder || 'e.g. Increased monthly sales by 20% by launching a referral campaign' : 'Another achievement…'}
              onChange={(event) => set(index, event.target.value.replace(/\n/g, ' '))}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  const next = [...list];
                  next.splice(index + 1, 0, '');
                  onChange(next);
                  setTimeout(() => (event.currentTarget.closest('.grid')?.querySelectorAll('textarea')[index + 1] as HTMLTextAreaElement | undefined)?.focus(), 20);
                }
                if (event.key === 'Backspace' && !bullet && list.length > 1) {
                  event.preventDefault();
                  onChange(list.filter((_, i) => i !== index));
                }
              }}
            />
            <div className="flex shrink-0 flex-col gap-0.5 pt-0.5">
              <button type="button" title="Rewrite with AI" aria-label="Rewrite with AI" onClick={() => improve(index)} className="grid h-8 w-8 place-items-center rounded-lg text-primary transition hover:bg-primary-soft">
                {busy === index ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              </button>
              <IconAction label="Remove bullet" danger onClick={() => onChange(list.length > 1 ? list.filter((_, i) => i !== index) : [''])}><X /></IconAction>
            </div>
          </div>
          {suggestions?.index === index && (
            <div className="mt-2 animate-scale-in rounded-2xl border border-primary/20 bg-primary-soft/40 p-3 sm:ml-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" /> AI suggestions — click one to use it</p>
                <div className="flex gap-1">
                  <Button size="xs" variant="ghost" onClick={() => improve(index, suggestions.seed + 1)} loading={busy === index}>More</Button>
                  <IconAction label="Close" onClick={() => setSuggestions(null)}><X /></IconAction>
                </div>
              </div>
              <div className="grid gap-1.5">
                {suggestions.result.variants.map((variant) => (
                  <button key={variant} type="button" onClick={() => { set(index, variant); setSuggestions(null); }} className="rounded-xl border bg-card px-3 py-2 text-left text-[13px] leading-relaxed transition hover:border-primary/50 hover:shadow-soft">
                    {highlightPlaceholders(variant)}
                  </button>
                ))}
              </div>
              {suggestions.result.tips.length > 0 && <ul className="mt-2 grid gap-0.5 text-xs text-muted-foreground">{suggestions.result.tips.map((tip) => <li key={tip}>💡 {tip}</li>)}</ul>}
            </div>
          )}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, ''])} className="ml-3 inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-primary hover:bg-primary-soft"><Plus className="h-3.5 w-3.5" /> Add bullet point</button>
    </div>
  );
}

export function highlightPlaceholders(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, index) => (/^\[[^\]]+\]$/.test(part) ? <mark key={index} className="rounded bg-amber-200/70 px-0.5 text-amber-900 dark:bg-amber-400/25 dark:text-amber-200">{part}</mark> : part));
}
