import Link from 'next/link';
import { ArrowRight, Check, CheckCircle2, Download, FileCheck2, Gauge, Globe2, Languages, LayoutTemplate, MousePointerClick, PenLine, ShieldCheck, Sparkles, Wand2, Zap } from 'lucide-react';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { ButtonLink } from '@/components/ui';
import { TEMPLATES } from '@/lib/resume';
import { SAMPLE_RESUMES, sampleFor } from '@/lib/sample-resumes';
import { BulletDemo } from './bullet-demo';

const FAQS = [
  ['Is ResumeAI Pro really free to use?', 'Yes. Creating resumes, every AI writing tool, ATS checks, cover letters and the career coach are free and unlimited. You only pay ৳20 when you want to download a specific CV as a PDF.'],
  ['What do I get for ৳20?', 'A watermark-free, print-quality A4 PDF of that CV with selectable text that ATS systems can read. You can edit and re-download it as many times as you like for 7 days.'],
  ['How do I pay?', 'Send ৳20 with bKash or Nagad and submit the Transaction ID. Our team verifies it — usually within an hour — and you get an email when your download is unlocked. We never ask for your PIN or OTP.'],
  ['Can I write my CV in Bangla?', 'Absolutely. Every template supports বাংলা headings, dates and fonts, and the AI writer can generate summaries and cover letters in Bangla too.'],
  ['Will my CV pass ATS filters?', 'All templates use real text in a logical reading order, standard section names and no tables or images for content — the things ATS parsers need. The built-in ATS checker tells you exactly what to improve for each job.'],
  ['Is my data private?', 'Your resumes are private to your account and protected by encrypted sessions. We never sell your data, and you can delete your account and everything in it from Settings at any time.'],
];

export default function HomePage() {
  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="bg-hero-glow relative overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="container relative grid items-center gap-14 pb-20 pt-12 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pb-28">
          <div className="animate-fade-up">
            <Link href="/auth/register" className="group inline-flex items-center gap-2 rounded-full border bg-card/70 py-1 pl-1 pr-3 text-sm shadow-soft backdrop-blur transition hover:border-primary/40">
              <span className="rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-2.5 py-0.5 text-xs font-semibold text-white">New</span>
              <span className="text-muted-foreground">AI writer now speaks <b className="font-semibold text-foreground">বাংলা</b></span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition group-hover:translate-x-0.5" />
            </Link>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.2rem]">
              Land interviews with a CV that <span className="gradient-text">writes itself.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              ResumeAI Pro turns your experience into a polished, ATS-ready resume in minutes. AI writes your summary and bullet points, checks your score against any job, and formats everything beautifully.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/auth/register" size="lg" className="shadow-glow">Build my resume free <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/templates" size="lg" variant="secondary"><LayoutTemplate className="h-4 w-4" /> Browse templates</ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {['No credit card', 'Free AI writing & ATS checks', '৳20 only when you download'].map((item) => <li key={item} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" />{item}</li>)}
            </ul>
          </div>

          <div className="relative mx-auto h-[460px] w-full max-w-[520px] sm:h-[560px]">
            <div className="absolute left-0 top-10 hidden rotate-[-7deg] overflow-hidden rounded-xl shadow-2xl ring-1 ring-black/5 sm:block">
              <ResumeThumbnail data={sampleFor('executive', '#0f766e')} width={250} />
            </div>
            <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 animate-float overflow-hidden rounded-xl shadow-[0_40px_80px_-20px_rgba(30,27,75,.45)] ring-1 ring-black/5 sm:left-[46%]">
              <ResumeThumbnail data={SAMPLE_RESUMES.engineer} width={330} />
            </div>
            <div className="absolute right-0 top-8 z-20 w-48 animate-fade-up rounded-2xl border bg-card/95 p-4 shadow-lift backdrop-blur [animation-delay:.3s]">
              <div className="flex items-center justify-between"><span className="text-xs font-semibold text-muted-foreground">ATS score</span><Gauge className="h-4 w-4 text-success" /></div>
              <div className="mt-2 flex items-end gap-1"><span className="font-display text-4xl font-extrabold text-success">92</span><span className="mb-1 text-sm text-muted-foreground">/100</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full w-[92%] rounded-full bg-success" /></div>
              <p className="mt-2 text-[11px] text-muted-foreground">Excellent match for “Senior Engineer”</p>
            </div>
            <div className="absolute bottom-6 left-0 z-20 w-64 animate-fade-up rounded-2xl border bg-card/95 p-4 shadow-lift backdrop-blur [animation-delay:.5s] sm:-left-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" /> AI improved your bullet</p>
              <p className="mt-2 text-xs text-muted-foreground line-through">Worked on the checkout page</p>
              <p className="mt-1 text-[13px] font-medium leading-snug">Rebuilt the checkout flow in React, used by 300k monthly customers</p>
            </div>
            <div className="absolute bottom-24 right-2 z-20 flex animate-fade-up items-center gap-2 rounded-full border bg-card/95 px-3 py-2 text-xs font-semibold shadow-lift backdrop-blur [animation-delay:.7s]"><Languages className="h-4 w-4 text-primary" /> English · বাংলা</div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Audience strip */}
      <section className="border-y bg-card/40">
        <div className="container flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-6 text-sm font-medium text-muted-foreground">
          <span className="text-foreground">Built for</span>
          {['Fresh graduates', 'Bank & corporate jobs', 'Software engineers', 'Garments & supply chain', 'NGO & development', 'Remote & freelance'].map((item) => <span key={item} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary/60" />{item}</span>)}
        </div>
      </section>

      {/* -------------------------------------------------------- How it works */}
      <section className="container py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">From blank page to job-ready in 10 minutes</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { icon: PenLine, title: 'Add your details', text: 'Answer simple questions about your experience, education and skills. Start from an example if you like.' },
            { icon: Wand2, title: 'Let AI polish it', text: 'One click writes your summary, rewrites bullet points with strong action verbs and suggests skills recruiters search for.' },
            { icon: Download, title: 'Check & download', text: 'Run an ATS check against the job ad, pick a template, then download a crisp PDF ready to send.' },
          ].map((step, index) => (
            <div key={step.title} className="surface relative p-7">
              <span className="absolute right-6 top-5 font-display text-5xl font-extrabold text-muted">{index + 1}</span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary"><step.icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------- Bento */}
      <section className="container pb-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Everything you need</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">An unfair advantage in your job search</h2>
          <p className="mt-4 text-lg text-muted-foreground">Professional tools that used to cost a subscription — included free while you build.</p>
        </div>
        <div className="mt-14 grid gap-5 lg:grid-cols-6">
          <div className="surface overflow-hidden p-7 lg:col-span-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="h-4 w-4" /> AI bullet writer</div>
            <h3 className="mt-3 text-2xl font-bold">Turn “did my job” into achievements</h3>
            <p className="mt-2 max-w-lg text-muted-foreground">Weak phrases become strong, specific statements recruiters remember — in one click, without inventing anything.</p>
            <BulletDemo />
          </div>
          <div className="surface relative overflow-hidden p-7 lg:col-span-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400"><Gauge className="h-4 w-4" /> ATS checker</div>
            <h3 className="mt-3 text-2xl font-bold">Know your score before you apply</h3>
            <p className="mt-2 text-muted-foreground">Paste any job ad. Get a match score, missing keywords and 15+ checks.</p>
            <div className="mt-6 grid gap-2.5">
              {[['Keyword match', 86], ['Action verbs', 94], ['Quantified results', 72], ['Section structure', 100]].map(([label, value]) => (
                <div key={label as string}><div className="mb-1 flex justify-between text-xs"><span>{label}</span><span className="text-muted-foreground">{value}%</span></div><div className="h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${value}%` }} /></div></div>
              ))}
            </div>
          </div>
          {[
            { icon: LayoutTemplate, title: '6 designer templates', text: 'Modern, classic, executive and more — all tested to parse cleanly in ATS.', color: 'text-sky-600 dark:text-sky-400' },
            { icon: Globe2, title: 'English & বাংলা', text: 'Bangla headings, dates and fonts that render perfectly in the PDF.', color: 'text-fuchsia-600 dark:text-fuchsia-400' },
            { icon: FileCheck2, title: 'Cover letters in seconds', text: 'Tailored to the job and company in four tones, written from your CV.', color: 'text-amber-600 dark:text-amber-400' },
          ].map((feature) => (
            <div key={feature.title} className="surface p-7 lg:col-span-2">
              <feature.icon className={`h-6 w-6 ${feature.color}`} />
              <h3 className="mt-4 text-lg font-bold">{feature.title}</h3>
              <p className="mt-2 text-muted-foreground">{feature.text}</p>
            </div>
          ))}
          {[
            { icon: MousePointerClick, title: 'Live preview & auto-save', text: 'See every change instantly. Your work saves automatically — even with patchy internet.' },
            { icon: Zap, title: 'Career coach', text: 'Ask about gaps, salary, interviews or job titles and get personalised advice.' },
            { icon: ShieldCheck, title: 'Private by design', text: 'Encrypted sessions, no data selling, delete everything any time.' },
          ].map((feature) => (
            <div key={feature.title} className="flex gap-4 rounded-2xl border border-dashed p-6 lg:col-span-2">
              <feature.icon className="h-5 w-5 shrink-0 text-muted-foreground" />
              <div><h3 className="font-semibold">{feature.title}</h3><p className="mt-1 text-sm text-muted-foreground">{feature.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- Templates */}
      <section className="relative overflow-hidden border-y bg-card/40 py-24">
        <div className="container">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="eyebrow">Templates</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Designed by recruiters’ standards</h2>
              <p className="mt-4 text-lg text-muted-foreground">Switch designs instantly without retyping a word. Every colour, font and spacing is yours to tweak.</p>
            </div>
            <ButtonLink href="/templates" variant="secondary">See all templates <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </div>
        <div className="scrollbar-none mt-12 flex gap-6 overflow-x-auto px-[max(1rem,calc((100vw-1280px)/2+1rem))] pb-6">
          {TEMPLATES.map((template, index) => (
            <Link key={template.id} href={`/auth/register?next=${encodeURIComponent(`/resume-builder/new?template=${template.id}`)}`} className="group shrink-0">
              <div className="overflow-hidden rounded-xl shadow-lift ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl">
                <ResumeThumbnail data={sampleFor(template.id, ['#4f46e5', '#0f766e', '#1e3a8a', '#111827', '#be123c', '#7c3aed'][index])} width={250} />
              </div>
              <div className="mt-4 flex items-center justify-between"><p className="font-semibold">{template.name}</p><span className="text-xs text-muted-foreground">{template.tags[0]}</span></div>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Pricing */}
      <section className="container py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Simple, honest pricing</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Free to build. ৳20 to download.</h2>
          <p className="mt-4 text-lg text-muted-foreground">No subscriptions, no auto-renewals, no surprises. Pay once for the CV you’re sending.</p>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
          <div className="surface p-8">
            <p className="font-semibold">Build & improve</p>
            <p className="mt-3 font-display text-5xl font-extrabold">৳0</p>
            <p className="mt-1 text-sm text-muted-foreground">Forever free</p>
            <ul className="mt-7 grid gap-3 text-sm">{['Unlimited resumes & templates', 'AI summary, bullet & skill writer', 'ATS checker with job matching', 'Unlimited cover letters', 'AI career coach', 'Live preview with watermark'].map((item) => <li key={item} className="flex gap-2.5"><Check className="h-4 w-4 shrink-0 text-success" />{item}</li>)}</ul>
            <ButtonLink href="/auth/register" variant="secondary" size="lg" className="mt-8 w-full">Start building</ButtonLink>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-8 text-white shadow-glow">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between"><p className="font-semibold">Download a CV</p><span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">Per CV</span></div>
              <p className="mt-3 font-display text-5xl font-extrabold">৳20</p>
              <p className="mt-1 text-sm text-white/80">One-time · bKash or Nagad</p>
              <ul className="mt-7 grid gap-3 text-sm">{['Print-quality A4 PDF', 'No watermark, ATS-readable text', 'Unlimited re-downloads for 7 days', 'Edit and re-download anytime', 'Email confirmation & support'].map((item) => <li key={item} className="flex gap-2.5"><Check className="h-4 w-4 shrink-0" />{item}</li>)}</ul>
              <ButtonLink href="/auth/register" size="lg" className="mt-8 w-full bg-white text-indigo-700 hover:bg-white/90 hover:brightness-100">Create my CV</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="container pb-24">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Questions, answered</h2>
            <p className="mt-4 text-muted-foreground">Can’t find what you need? Email <a href="mailto:support@resumeai.pro" className="font-medium text-foreground underline-offset-4 hover:underline">support@resumeai.pro</a>.</p>
          </div>
          <div className="grid gap-3">
            {FAQS.map(([question, answer]) => (
              <details key={question} className="group surface p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{question}<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-lg transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <section className="container pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-16 text-center text-white sm:px-16 sm:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(40rem_20rem_at_50%_-20%,rgba(129,120,255,.45),transparent)]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-5xl">Your next job is one great CV away.</h2>
            <p className="mt-4 text-lg text-white/70">Join job seekers across Bangladesh building better resumes with AI.</p>
            <ButtonLink href="/auth/register" size="lg" className="mt-8 bg-white text-slate-900 hover:bg-white/90 hover:brightness-100">Build my resume — it’s free <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
