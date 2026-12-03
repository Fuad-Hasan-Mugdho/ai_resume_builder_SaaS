'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

const PAIRS = [
  ['Responsible for managing social media accounts', 'Grew Instagram following from 2k to 18k in 8 months by launching a weekly content calendar and creator collaborations'],
  ['Worked on the company website', 'Rebuilt the company website in Next.js, cutting page load time by 60% and lifting enquiries by 35%'],
  ['Handled customer complaints', 'Resolved 40+ customer escalations per week with a 96% satisfaction rating, reducing churn by 12%'],
  ['Helped with month-end accounts', 'Prepared month-end reconciliations for 14 bank accounts, closing books 3 days earlier than target'],
];

export function BulletDemo() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((value) => (value + 1) % PAIRS.length), 3800);
    return () => clearInterval(timer);
  }, []);
  const [before, after] = PAIRS[index];
  return (
    <div className="mt-7 grid items-center gap-3 md:grid-cols-[1fr_auto_1.3fr]">
      <div key={`b${index}`} className="animate-fade-in rounded-xl border border-dashed bg-muted/40 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Before</p>
        <p className="mt-1.5 text-sm text-muted-foreground">{before}</p>
      </div>
      <span className="mx-auto grid h-9 w-9 rotate-90 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow md:rotate-0"><ArrowRight className="h-4 w-4" /></span>
      <div key={`a${index}`} className="animate-fade-up rounded-xl border border-primary/30 bg-primary-soft/60 p-4">
        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary"><Sparkles className="h-3 w-3" /> After</p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed">{after}</p>
      </div>
      <div className="flex justify-center gap-1.5 md:col-span-3">
        {PAIRS.map((_, dot) => <button key={dot} aria-label={`Example ${dot + 1}`} onClick={() => setIndex(dot)} className={`h-1.5 rounded-full transition-all ${dot === index ? 'w-6 bg-primary' : 'w-1.5 bg-border'}`} />)}
      </div>
    </div>
  );
}
