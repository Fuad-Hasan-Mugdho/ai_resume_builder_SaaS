'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, Card } from '@/components/ui';

const copy = {
  en: { titleA: 'A job-winning CV,', titleB: 'without the guesswork.', subtitle: 'Build, improve and preview your CV with free local tools. Pay ৳20 only when one specific CV is ready to download.' },
  bn: { titleA: 'চাকরি পাওয়ার মতো CV,', titleB: 'আর কোনো অনুমান নয়।', subtitle: 'বিনামূল্যে CV তৈরি, উন্নত ও preview করুন। নির্দিষ্ট CV download করার সময় শুধু ৳২০ দিন।' },
};

const features = [
  { mark: '01', title: 'Guided CV builder', text: 'A focused step-by-step editor for experience, education, skills, projects and more.' },
  { mark: '02', title: 'Private local writing tools', text: 'Generate summaries, strengthen bullets and discover relevant skills without a paid AI API.' },
  { mark: '03', title: 'Job-specific ATS score', text: 'Understand keyword match, readability, relevance, length and section completeness.' },
  { mark: '04', title: 'English + বাংলা', text: 'Create professional CV and cover-letter content in either supported language.' },
  { mark: '05', title: 'Live preview & auto-save', text: 'See every edit instantly and safely continue a saved CV from your dashboard.' },
  { mark: '06', title: 'No subscription, ever', text: 'Everything stays free until you decide to download a CV for a one-time ৳20 payment.' },
];

const faqs = [
  ['What can I use for free?', 'CV creation, editing, live preview, ATS analysis, writing assistance, cover letters and career guidance are free.'],
  ['Exactly when do I pay?', 'Only after you save a CV and choose to download it. A separate approved ৳20 payment is required for each CV.'],
  ['Do I need a subscription?', 'No. There is no monthly plan, yearly plan or automatic renewal.'],
  ['Is my payment automatic?', 'No. You submit a bKash or Nagad transaction ID and an administrator verifies it before download access is enabled.'],
];

export default function HomePage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    const syncAuth = () => setLoggedIn(Boolean(localStorage.getItem('token')));
    syncAuth();
    window.addEventListener('resumeai:auth-changed', syncAuth);
    return () => window.removeEventListener('resumeai:auth-changed', syncAuth);
  }, []);

  return <div className="space-y-24 pb-4 sm:space-y-32">
    <section className="relative overflow-hidden rounded-[2rem] border bg-white px-6 py-10 shadow-[0_30px_100px_-45px_rgba(37,99,235,.4)] sm:px-10 sm:py-14 lg:px-16 lg:py-20">
      <div className="soft-grid absolute inset-0 opacity-70" /><div className="absolute -right-28 -top-28 h-80 w-80 rounded-full bg-blue-200/45 blur-3xl" /><div className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-indigo-200/35 blur-3xl" />
      <div className="relative grid items-center gap-12 lg:grid-cols-[1.12fr_.88fr]">
        <div>
          <div className="mb-7 flex flex-wrap items-center gap-3"><Badge className="border-emerald-200 bg-emerald-50 text-emerald-700"><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" /> Free local tools</Badge><span className="text-xs font-bold text-slate-500">No subscription · No paid AI</span></div>
          <h1 className="max-w-4xl text-4xl font-black leading-[1.03] tracking-[-.055em] text-slate-950 sm:text-6xl lg:text-7xl">{copy[lang].titleA}<br /><span className="gradient-text">{copy[lang].titleB}</span></h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">{copy[lang].subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="inline-flex min-h-12 items-center rounded-xl bg-brand px-6 py-3 font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700" href={loggedIn ? '/resume-builder' : '/auth/register'}>{loggedIn ? 'Open CV builder' : 'Build my CV free'} <span className="ml-2">→</span></Link><Link className="inline-flex min-h-12 items-center rounded-xl border bg-white px-6 py-3 font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" href="/ats-check">Check my ATS score</Link></div>
          <div className="mt-8 flex items-center gap-3"><div className="flex -space-x-2">{['A', 'R', 'S'].map((letter, i) => <span key={letter} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-black ${['bg-blue-100 text-blue-700', 'bg-indigo-100 text-indigo-700', 'bg-cyan-100 text-cyan-700'][i]}`}>{letter}</span>)}</div><p className="text-xs font-semibold text-slate-500">Students, freshers and professionals—one clear workflow.</p></div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -left-8 top-20 z-10 rounded-2xl border bg-white p-3 shadow-xl"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Keyword match</p><p className="mt-1 text-xl font-black text-emerald-600">84%</p></div>
          <div className="absolute -right-5 bottom-24 z-10 rounded-2xl border bg-white p-3 shadow-xl"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</p><p className="mt-1 text-sm font-black text-blue-700">Auto-saved ✓</p></div>
          <div className="rotate-[1.5deg] rounded-[1.6rem] border bg-slate-100/80 p-4 shadow-2xl shadow-slate-900/15"><div className="min-h-[540px] rounded-xl bg-white p-8 shadow-sm"><div className="flex items-start justify-between border-b-4 border-blue-600 pb-5"><div><div className="h-5 w-40 rounded bg-slate-900" /><div className="mt-3 h-2 w-52 rounded bg-slate-200" /></div><div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100" /></div><MockSection title="Professional summary" lines={3} /><MockSection title="Experience" lines={4} /><MockSection title="Skills" lines={2} /><div className="mt-8 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3"><span className="text-xs font-bold text-emerald-700">ATS compatibility</span><span className="text-xl font-black text-emerald-700">86</span></div></div></div>
        </div>
      </div>
      <div className="absolute bottom-5 left-6 z-10 flex rounded-xl border bg-white/90 p-1 shadow-sm backdrop-blur sm:left-10 lg:left-16"><button className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${lang === 'en' ? 'bg-slate-900 text-white' : 'text-slate-500'}`} onClick={() => setLang('en')}>English</button><button className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${lang === 'bn' ? 'bg-slate-900 text-white' : 'text-slate-500'}`} onClick={() => setLang('bn')}>বাংলা</button></div>
    </section>

    <section id="features" className="scroll-mt-28"><SectionIntro eyebrow="Everything in one place" title="A calmer way to create a stronger CV" text="The right tools, in the right order—without crowded screens or confusing upgrades." /><div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{features.map((feature) => <Card key={feature.mark} className="group relative overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5"><span className="absolute right-5 top-4 text-4xl font-black text-slate-100 transition group-hover:text-blue-50">{feature.mark}</span><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 font-black text-blue-700">✦</div><h3 className="mt-5 text-lg font-black tracking-tight text-slate-900">{feature.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{feature.text}</p></Card>)}</div></section>

    <section className="grid items-center gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow">Simple by design</p><h2 className="text-3xl font-black tracking-[-.04em] sm:text-5xl">From blank page to ready-to-download.</h2><p className="page-description">You always know what to do next, and payment stays completely separate from the creative process.</p><Link className="mt-7 inline-flex items-center font-bold text-blue-700 hover:text-blue-800" href={loggedIn ? '/resume-builder' : '/auth/register'}>Start with your details <span className="ml-2">→</span></Link></div><div className="grid gap-3">{[['1', 'Build freely', 'Add your details, choose a layout and improve the writing.'], ['2', 'Check the match', 'Paste a job description and fix relevant ATS gaps.'], ['3', 'Save and preview', 'Review the exact CV before spending anything.'], ['4', 'Pay only to download', 'Send ৳20 for that CV and download after approval.']].map(([number, title, text]) => <div key={number} className="group flex gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-black text-white group-hover:bg-blue-600">{number}</span><div><h3 className="font-black text-slate-900">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></div></div>)}</div></section>

    <section><SectionIntro eyebrow="Three polished directions" title="Choose a style that fits the role" text="Every layout prioritizes readability, clear hierarchy and ATS-friendly structure." /><div className="mt-10 grid gap-5 lg:grid-cols-3">{[['Minimal ATS', 'Slate', 'border-slate-900', 'Traditional, direct and highly scannable.'], ['Modern Professional', 'Blue', 'border-blue-600', 'Confident hierarchy with a crisp accent.'], ['Creative Accent', 'Indigo', 'border-indigo-500', 'Distinctive visual detail without clutter.']].map(([name, tone, border, text], index) => <Card key={name} className="group p-3 transition hover:-translate-y-1 hover:shadow-xl"><div className={`min-h-72 rounded-xl border-t-8 bg-slate-50 p-6 ${border}`}><div className="h-4 w-2/3 rounded bg-slate-800" /><div className="mt-2 h-2 w-1/2 rounded bg-slate-300" /><div className="mt-7 h-2 w-1/3 rounded bg-blue-500" />{[1,2,3].map((line) => <div key={line} className={`mt-3 h-1.5 rounded bg-slate-200 ${line === 2 ? 'w-5/6' : 'w-full'}`} />)}<div className="mt-7 grid grid-cols-3 gap-2">{[1,2,3].map((box) => <div key={box} className="h-9 rounded bg-white shadow-sm" />)}</div></div><div className="px-2 pb-2 pt-4"><div className="flex items-center justify-between"><h3 className="font-black text-slate-900">{name}</h3><span className="text-xs font-bold text-slate-400">0{index + 1}</span></div><p className="mt-1 text-sm text-slate-600">{text}</p><span className="mt-3 inline-block text-xs font-bold text-blue-700">{tone} accent</span></div></Card>)}</div></section>

    <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16"><div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" /><div className="relative grid items-center gap-10 lg:grid-cols-2"><div><Badge className="border-blue-400/30 bg-blue-400/10 text-blue-200">Free ATS analysis</Badge><h2 className="mt-5 text-3xl font-black tracking-[-.04em] sm:text-5xl">See the gaps before a recruiter does.</h2><p className="mt-5 max-w-xl leading-7 text-slate-300">Get a clear breakdown instead of one mysterious number. Improve keywords, relevance, readability and completeness with actionable suggestions.</p><Link className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-white px-5 py-3 font-bold text-slate-950 transition hover:-translate-y-0.5" href="/ats-check">Analyze a CV free <span className="ml-2">→</span></Link></div><div className="grid grid-cols-2 gap-3">{[['Keyword match', '84%'], ['Readability', '92%'], ['Skill match', '80%'], ['Completeness', '100%']].map(([label, value]) => <div className="rounded-2xl border border-white/10 bg-white/[.06] p-5 backdrop-blur" key={label}><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-3 text-3xl font-black">{value}</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-blue-400" style={{ width: value }} /></div></div>)}</div></div></section>

    <section className="grid gap-8 lg:grid-cols-[1fr_.8fr] lg:items-center"><div><p className="eyebrow">Honest pricing</p><h2 className="text-3xl font-black tracking-[-.04em] sm:text-5xl">Free while you build.<br />৳20 when you download.</h2><p className="page-description">No pricing tiers, locked writing features or surprise renewal. One approved payment unlocks one specific CV for seven days.</p></div><Card className="relative overflow-hidden border-blue-200 p-7 shadow-2xl shadow-blue-950/10"><div className="absolute right-0 top-0 rounded-bl-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white">NO SUBSCRIPTION</div><p className="text-sm font-bold text-slate-500">Per selected CV</p><p className="mt-2 text-6xl font-black tracking-tight text-slate-950">৳20</p><div className="my-6 h-px bg-slate-200" /><ul className="space-y-3 text-sm font-semibold text-slate-700">{['Unlimited free creation and editing', 'All local writing and ATS tools', 'Manual bKash/Nagad verification', 'Watermark-free print-ready download'].map((item) => <li className="flex gap-3" key={item}><span className="text-emerald-600">✓</span>{item}</li>)}</ul><Link className="mt-7 flex min-h-12 items-center justify-center rounded-xl bg-brand px-5 py-3 font-bold text-white shadow-lg shadow-blue-600/20" href={loggedIn ? '/resume-builder' : '/auth/register'}>Create a CV free</Link></Card></section>

    <section className="mx-auto max-w-4xl"><SectionIntro eyebrow="Questions, answered" title="Everything is straightforward" text="The business model is intentionally simple." /><div className="mt-9 space-y-3">{faqs.map(([question, answer]) => <details className="group rounded-2xl border bg-white p-5 shadow-sm open:border-blue-200" key={question}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-slate-900"><span>{question}</span><span className="text-xl text-blue-600 transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-3xl border-t pt-4 text-sm leading-7 text-slate-600">{answer}</p></details>)}</div></section>

    <footer className="flex flex-col items-center justify-between gap-5 border-t pt-8 text-center sm:flex-row sm:text-left"><Link href="/" className="flex items-center gap-2 font-black text-slate-900"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">R</span>ResumeAI Pro</Link><p className="text-xs text-slate-500">Free career tools · ৳20 per downloaded CV</p><div className="flex flex-wrap justify-center gap-5 text-xs font-bold text-slate-600"><Link href="/blog">Career Blog</Link><Link href="/resume-examples">Examples</Link><Link href="/ats-guide">ATS Guide</Link></div></footer>
  </div>;
}

function MockSection({ title, lines }: { title: string; lines: number }) {
  return <div className="mt-7"><p className="text-[9px] font-black uppercase tracking-[.18em] text-blue-700">{title}</p>{Array.from({ length: lines }).map((_, index) => <div key={index} className={`mt-3 h-1.5 rounded bg-slate-200 ${index === lines - 1 ? 'w-4/5' : 'w-full'}`} />)}</div>;
}

function SectionIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <div className="mx-auto max-w-2xl text-center"><p className="eyebrow">{eyebrow}</p><h2 className="text-3xl font-black tracking-[-.04em] text-slate-950 sm:text-5xl">{title}</h2><p className="mt-4 leading-7 text-slate-600">{text}</p></div>;
}
