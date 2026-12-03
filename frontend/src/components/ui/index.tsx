'use client';

import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ Button */

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'soft' | 'dark';
type Size = 'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground shadow-[0_1px_0_rgba(255,255,255,.18)_inset,0_1px_2px_rgba(16,24,40,.12)] hover:brightness-110 active:brightness-95',
  secondary: 'bg-card text-foreground border shadow-soft hover:bg-muted',
  outline: 'border bg-transparent hover:bg-muted',
  ghost: 'hover:bg-muted text-foreground',
  danger: 'bg-danger text-white hover:brightness-110',
  soft: 'bg-primary-soft text-primary hover:brightness-[.97] dark:hover:brightness-125',
  dark: 'bg-foreground text-background hover:opacity-90',
};
const sizes: Record<Size, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1 rounded-lg',
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-xl',
  icon: 'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
};

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cn('inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 disabled:pointer-events-none disabled:opacity-50', variants[variant], sizes[size], className);

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }>(
  function Button({ className, variant, size, loading, disabled, children, type = 'button', ...props }, ref) {
    return (
      <button ref={ref} type={type} disabled={disabled || loading} className={buttonClass(variant, size, className)} {...props}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

export function ButtonLink({ href, variant, size, className, children, ...rest }: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode; target?: string; prefetch?: boolean }) {
  return <Link href={href} className={buttonClass(variant, size, className)} {...rest}>{children}</Link>;
}

/* ------------------------------------------------------------------ Inputs */

const fieldBase = 'w-full rounded-xl border bg-card px-3.5 text-sm text-foreground shadow-[0_1px_2px_rgba(16,24,40,.04)] transition placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-4 focus:ring-primary/12 disabled:opacity-60';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...props }, ref) {
  return <input ref={ref} className={cn(fieldBase, 'h-10', invalid && 'border-danger/60 focus:border-danger focus:ring-danger/10', className)} aria-invalid={invalid || undefined} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { autoGrow?: boolean }>(function Textarea({ className, autoGrow = true, onChange, ...props }, forwarded) {
  const local = useRef<HTMLTextAreaElement | null>(null);
  const resize = useCallback(() => {
    const element = local.current;
    if (!element || !autoGrow) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight + 2}px`;
  }, [autoGrow]);
  useLayoutEffect(resize, [props.value, resize]);
  return (
    <textarea
      ref={(node) => {
        local.current = node;
        if (typeof forwarded === 'function') forwarded(node); else if (forwarded) forwarded.current = node;
      }}
      className={cn(fieldBase, 'min-h-[84px] resize-none py-2.5 leading-relaxed', className)}
      onChange={(event) => { onChange?.(event); resize(); }}
      {...props}
    />
  );
});

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldBase, 'h-10 cursor-pointer appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2394a3b8%27 stroke-width=%272%27><path d=%27m6 9 6 6 6-6%27/></svg>")] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9', className)} {...props}>
      {children}
    </select>
  );
}

export function Field({ label, hint, error, children, className, htmlFor, optional }: { label?: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string; htmlFor?: string; optional?: boolean }) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="flex items-center justify-between text-[13px] font-medium text-foreground/85">
          <span>{label}</span>
          {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
        </label>
      )}
      {children}
      {error ? <p className="text-xs font-medium text-danger">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (value: boolean) => void; label?: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-4">
      {(label || description) && <span><span className="block text-sm font-medium">{label}</span>{description && <span className="block text-xs text-muted-foreground">{description}</span>}</span>}
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-primary' : 'bg-muted-foreground/25')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </label>
  );
}

/* ------------------------------------------------------------- Surfaces */

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('surface', className)} {...props} />;
}

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
};
export function Badge({ tone = 'neutral', className, dot, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {props.children}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-muted-foreground', className)} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center', className)}>
      {icon && <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">{icon}</div>}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ Dialog */

export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }: { open: boolean; onClose: () => void; title?: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => panel.current?.querySelector<HTMLElement>('input,textarea,select,button:not([data-close])')?.focus(), 30);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [open, onClose]);
  if (!open || typeof document === 'undefined') return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-slate-950/50 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" className={cn('relative flex max-h-[92vh] w-full animate-scale-in flex-col overflow-hidden rounded-t-3xl border bg-card shadow-2xl sm:rounded-3xl', widths[size])}>
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 border-b px-6 py-5">
            <div>
              {title && <h2 className="text-lg font-semibold">{title}</h2>}
              {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            <button data-close aria-label="Close" onClick={onClose} className="-mr-2 -mt-1 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
        )}
        <div className="scrollbar-thin overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t bg-muted/40 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', danger, loading }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description?: ReactNode; confirmLabel?: string; danger?: boolean; loading?: boolean }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button></>} />
  );
}

/* ------------------------------------------------------------------ Menu */

export function Menu({ trigger, children, align = 'end' }: { trigger: (props: { onClick: () => void; 'aria-expanded': boolean }) => ReactNode; children: ReactNode; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      {trigger({ onClick: () => setOpen((value) => !value), 'aria-expanded': open })}
      {open && (
        <div role="menu" onClick={() => setOpen(false)} className={cn('absolute z-50 mt-2 min-w-[200px] animate-scale-in overflow-hidden rounded-xl border bg-card p-1.5 shadow-lift', align === 'end' ? 'right-0' : 'left-0')}>
          {children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ icon, children, danger, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; danger?: boolean }) {
  return (
    <button role="menuitem" type="button" className={cn('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition hover:bg-muted', danger && 'text-danger hover:bg-danger/10')} {...props}>
      {icon && <span className="text-muted-foreground [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ Tabs */

export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (value: T) => void; items: Array<{ value: T; label: ReactNode; count?: number }>; className?: string }) {
  return (
    <div role="tablist" className={cn('scrollbar-none inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-muted p-1', className)}>
      {items.map((item) => (
        <button key={item.value} role="tab" aria-selected={value === item.value} onClick={() => onChange(item.value)}
          className={cn('inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-semibold transition', value === item.value ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground')}>
          {item.label}
          {item.count !== undefined && <span className={cn('rounded-full px-1.5 text-[11px]', value === item.value ? 'bg-primary-soft text-primary' : 'bg-background/60')}>{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ Score ring */

export function ScoreRing({ score, size = 120, stroke = 10, label }: { score: number; size?: number; stroke?: number; label?: string }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 80 ? 'rgb(var(--success))' : score >= 60 ? 'rgb(var(--primary))' : score >= 40 ? 'rgb(var(--warning))' : 'rgb(var(--danger))';
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgb(var(--muted))" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - Math.max(0, Math.min(100, score)) / 100)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display font-bold leading-none" style={{ fontSize: size * 0.28 }}>{score}</div>
          {label && <div className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>}
        </div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, className, tone }: { value: number; className?: string; tone?: 'auto' | 'primary' }) {
  const color = tone === 'primary' ? 'bg-primary' : value >= 80 ? 'bg-success' : value >= 60 ? 'bg-primary' : value >= 40 ? 'bg-warning' : 'bg-danger';
  return <div className={cn('h-2 overflow-hidden rounded-full bg-muted', className)}><div className={cn('h-full rounded-full transition-all duration-700', color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

/* -------------------------------------------------------------- Tag input */

export function TagInput({ value, onChange, placeholder, suggestions = [] }: { value: string[]; onChange: (value: string[]) => void; placeholder?: string; suggestions?: string[] }) {
  const [draft, setDraft] = useState('');
  const add = (raw: string) => {
    const items = raw.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
    const next = [...value];
    items.forEach((item) => { if (!next.some((existing) => existing.toLowerCase() === item.toLowerCase())) next.push(item); });
    onChange(next);
    setDraft('');
  };
  const remaining = suggestions.filter((item) => !value.some((existing) => existing.toLowerCase() === item.toLowerCase())).slice(0, 12);
  return (
    <div className="grid gap-2">
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border bg-card px-2 py-1.5 focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/12">
        {value.map((item, index) => (
          <span key={`${item}-${index}`} className="inline-flex items-center gap-1 rounded-lg bg-primary-soft py-1 pl-2.5 pr-1 text-[13px] font-medium text-primary">
            {item}
            <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(value.filter((_, i) => i !== index))} className="rounded p-0.5 hover:bg-primary/15"><X className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(event) => { if (/[,;]/.test(event.target.value)) add(event.target.value); else setDraft(event.target.value); }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); if (draft.trim()) add(draft); }
            if (event.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => draft.trim() && add(draft)}
          placeholder={value.length ? 'Add more…' : placeholder}
          className="min-w-[120px] flex-1 bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-muted-foreground/70"
        />
      </div>
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {remaining.map((item) => (
            <button key={item} type="button" onClick={() => onChange([...value, item])} className="rounded-lg border border-dashed px-2 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary/50 hover:bg-primary-soft hover:text-primary">+ {item}</button>
          ))}
        </div>
      )}
    </div>
  );
}
