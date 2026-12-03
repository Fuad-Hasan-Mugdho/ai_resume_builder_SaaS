import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, Check, CheckCircle2, ChevronDown, FileSearch, FileText, Filter, Gauge, ScanText, Search, Sparkles, X } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'How ATS Reads Your CV — the complete guide',
  description: 'Learn how Applicant Tracking Systems parse and rank CVs, which formatting breaks them, how keyword matching works and a 12-point checklist to make your CV ATS-friendly.',
  alternates: { canonical: '/ats-guide' },
  openGraph: {
    title: 'How ATS Reads Your CV — ResumeAI Pro',
    description: 'Parsing, keyword matching, formatting do’s and don’ts, and a checklist for an ATS-friendly CV.',
    type: 'article',
    url: '/ats-guide',
  },
};

const TOC = [
  ['what-is-ats', 'What an ATS is'],
  ['how-parsing-works', 'How parsing works'],
  ['keyword-matching', 'Keyword matching'],
  ['formatting', 'Formatting do’s and don’ts'],
  ['section-names', 'Section names'],
  ['file-format', 'File format'],
  ['checklist', 'The checklist'],
  ['faq', 'FAQ'],
] as const;

const PIPELINE = [
  { icon: FileText, title: 'Upload', text: 'Your PDF or Word file enters the system.' },
  { icon: ScanText, title: 'Extract text', text: 'Layout is stripped away; only the text in reading order remains.' },
  { icon: Filter, title: 'Split into fields', text: 'Name, contact, titles, employers, dates, education and skills are identified.' },
  { icon: Search, title: 'Search & rank', text: 'Recruiters search by keywords and filters; matching profiles rise to the top.' },
];

const CHECKLIST = [
  'Main content in a single, top-to-bottom column',
  'Name, phone and e-mail in the body — not only in the header or footer',
  'Standard headings: Summary, Experience, Education, Skills',
  'No important text inside tables, text boxes, images or icons',
  'Common fonts (Inter, Arial, Calibri, Georgia) at 10–12pt',
  'Consistent date format, e.g. “Jan 2024 – Present”',
  'Job titles clear and recognisable — add a common equivalent if yours is unusual',
  'Key skills from the job description appear, in context, where true',
  'Acronyms spelled out once: “Search Engine Optimisation (SEO)”',
  'Text-based PDF (you can select and copy the text)',
  'Sensible file name: Firstname-Lastname-CV.pdf',
  'No hidden text, keyword stuffing or invented skills',
];

const FAQ: Array<[string, ReactNode]> = [
  ['Do Bangladeshi companies actually use ATS?', 'Many do — especially multinationals, large banks, telecoms, big garment groups and fast-growing tech companies. Job portals such as BDJobs also store your CV as searchable data, and recruiters filter it in very similar ways. Even when a person screens every CV, a clean, keyword-relevant CV is faster to read.'],
  ['Is a two-column CV always rejected?', 'No. Modern parsers handle simple two-column layouts reasonably well, and nothing is “auto-rejected” just for having columns. The risk is that information in a narrow sidebar gets read out of order or attached to the wrong section. Keeping experience and education in one main column is the safest choice.'],
  ['Should I use PDF or Word?', 'A text-based PDF works well with virtually all current systems and preserves your design. Send a .docx only when the employer asks for it. Never upload a scanned image or a photo of your CV.'],
  ['What is a good ATS score?', 'Scores differ between tools, so treat them as a guide rather than a grade. In ResumeAI Pro, 80+ means your CV parses cleanly and matches most of the job’s important keywords. More useful than the number itself is the list of missing keywords and formatting issues it shows you.'],
  ['Can I just copy the whole job description into my CV in white text?', 'Please don’t. Many systems show recruiters the extracted plain text, where hidden text is fully visible — and it instantly destroys trust. Use keywords naturally, and only for skills you genuinely have.'],
  ['Does a photo hurt my ATS result?', 'A photo is simply ignored by most parsers; it does not lower your score by itself. Problems arise only if the photo sits inside a table or text box with important information. Include a photo only when the employer asks for one.'],
  ['Do Bangla CVs work with ATS?', 'If written in a Unicode Bangla font (such as Noto Sans Bengali or Hind Siliguri), the text can be extracted like any other language. Older ANSI/Bijoy fonts often turn into garbled characters. For multinational roles, an English CV is usually expected anyway.'],
];

export default function AtsGuidePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-hero-glow">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-fade-up">
            <p className="eyebrow">ATS guide</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">How an ATS <span className="gradient-text">reads your CV</span></h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Before a recruiter sees your application, software often turns it into plain text and searches it for keywords. Here is exactly how that works — and how to make sure your experience comes through intact.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/ats-check" size="lg"><Gauge className="h-4 w-4" /> Check my CV&apos;s ATS score</ButtonLink>
              <ButtonLink href="#checklist" variant="secondary" size="lg">Jump to the checklist</ButtonLink>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">10 minute read · Updated December 2026</p>
          </div>
          <ParseIllustration />
        </div>
      </section>

      <div className="container py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Table of contents">
            <nav className="sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">In this guide</p>
              <ol className="mt-4 grid gap-0.5 border-l">
                {TOC.map(([id, label], index) => (
                  <li key={id}>
                    <a href={`#${id}`} className="-ml-px flex gap-2.5 border-l-2 border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">
                      <span className="tabular-nums text-muted-foreground/60">{String(index + 1).padStart(2, '0')}</span>{label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0">
            <Section id="what-is-ats" kicker="01" title="What an ATS is">
              <div className="prose prose-slate max-w-none dark:prose-invert prose-p:leading-[1.8] sm:prose-lg">
                <p>
                  An <strong>Applicant Tracking System (ATS)</strong> is software employers use to collect applications, store candidate profiles and manage hiring. Popular systems include Workday, SAP SuccessFactors, Greenhouse, Lever and many locally built HR platforms. Job portals work in a similar way: your CV becomes searchable data.
                </p>
                <p>
                  An ATS rarely “rejects” anyone on its own. What it does is decide <em>how easily you can be found</em>. When a recruiter searches for “credit analysis” or filters for a BBA in Finance, the system returns the profiles whose text matches. If your CV was parsed badly — or uses different words for the same skill — you may simply never appear in the results.
                </p>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <Stat value="Text" label="is all the software keeps — colours, icons and columns are stripped away" />
                <Stat value="Keywords" label="decide whether your profile shows up when a recruiter searches" />
                <Stat value="Seconds" label="is how long a human then spends on a first scan of your CV" />
              </div>
            </Section>

            <Section id="how-parsing-works" kicker="02" title="How parsing works">
              <p className="text-[17px] leading-[1.8] text-muted-foreground">
                Parsing is the step where your designed document is turned into structured data. Everything visual — colours, columns, icons, bars — is discarded. What is left is text, in the order the software thinks it should be read.
              </p>
              <ol className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {PIPELINE.map((step, index) => (
                  <li key={step.title} className="relative rounded-2xl border bg-card p-5 shadow-soft">
                    <span className="absolute right-4 top-4 font-display text-sm font-bold text-muted-foreground/40">{index + 1}</span>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><step.icon className="h-5 w-5" /></span>
                    <p className="mt-4 font-semibold">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  </li>
                ))}
              </ol>
              <Callout title="Try it yourself">
                Open your CV PDF, select all the text (Ctrl + A), copy it and paste it into Notepad. What you see is roughly what an ATS sees. If sections are jumbled, words are missing or characters are garbled, the parser will struggle too.
              </Callout>
            </Section>

            <Section id="keyword-matching" kicker="03" title="Keyword matching">
              <p className="text-[17px] leading-[1.8] text-muted-foreground">
                Recruiters search using the language of their job description. Some systems also score each application by how many of the important terms appear. Your goal is simple: wherever it is true, describe your experience using the <strong className="text-foreground">same words</strong> the employer uses.
              </p>
              <div className="mt-8 overflow-hidden rounded-2xl border bg-card shadow-soft">
                <div className="border-b bg-muted/50 px-5 py-3 text-sm font-semibold">Example: Junior Financial Analyst</div>
                <div className="grid gap-6 p-5 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Job description mentions</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['Financial modelling', 'Excel', 'Variance analysis', 'IFRS', 'Power BI', 'Budgeting'].map((word) => (
                        <span key={word} className="rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">{word}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your CV matches</p>
                    <ul className="mt-3 grid gap-1.5 text-sm">
                      {[['Financial modelling', true], ['Excel', true], ['Variance analysis', true], ['IFRS', false], ['Power BI', true], ['Budgeting', false]].map(([word, hit]) => (
                        <li key={String(word)} className="flex items-center gap-2">
                          {hit ? <CheckCircle2 className="h-4 w-4 text-success" aria-label="Found" /> : <X className="h-4 w-4 text-danger" aria-label="Missing" />}
                          <span className={cn(!hit && 'text-muted-foreground')}>{word}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="border-t bg-muted/30 px-5 py-3 text-sm text-muted-foreground">4 of 6 keywords matched. If you prepared IFRS statements or managed a budget, say so explicitly.</div>
              </div>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                <Rule good title="Mirror exact phrases">If the advert says “stakeholder management”, use that phrase rather than “dealt with various people”.</Rule>
                <Rule good title="Show keywords in context">Put the skill in a bullet that proves it: “Built a 3-year <b>financial model</b> in <b>Excel</b>…”.</Rule>
                <Rule good title="Spell out acronyms once">“Enterprise Resource Planning (ERP)” catches both search styles.</Rule>
                <Rule title="Don’t stuff or hide keywords">White text and repeated lists are visible in the parsed text and look dishonest.</Rule>
              </ul>
            </Section>

            <Section id="formatting" kicker="04" title="Formatting do’s and don’ts">
              <p className="text-[17px] leading-[1.8] text-muted-foreground">Design is fine — as long as it never stands between the parser and your text. These comparisons show the most common problems.</p>
              <div className="mt-8 grid gap-6">
                <Comparison
                  title="Layout"
                  bad={<MockLayout variant="bad" />}
                  badText="Sidebar holds skills and contact info, text boxes and a table for experience. Parsers often read this out of order."
                  good={<MockLayout variant="good" />}
                  goodText="One main column, clear headings, plain bullet points. Read top to bottom exactly as intended."
                />
                <Comparison
                  title="Skills"
                  bad={(
                    <div className="grid gap-2.5">
                      {[['Excel', 80], ['SQL', 60], ['Python', 40]].map(([label, value]) => (
                        <div key={label} className="grid grid-cols-[56px_1fr] items-center gap-2 text-[11px]">
                          <span>{label}</span>
                          <span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-primary/70" style={{ width: `${value}%` }} /></span>
                        </div>
                      ))}
                      <div className="flex gap-1 text-warning" aria-hidden>★★★☆☆</div>
                    </div>
                  )}
                  badText="Bars and stars mean nothing to software (and little to humans). “60% SQL” is not searchable."
                  good={<p className="text-[11px] leading-relaxed"><b>Tools:</b> Excel (pivot tables, Power Query), Power BI<br /><b>Technical:</b> SQL (joins, window functions), Python (pandas)<br /><b>Languages:</b> Bangla (native), English (IELTS 7.0)</p>}
                  goodText="Plain, specific text that a recruiter can search for and understand instantly."
                />
                <Comparison
                  title="Contact details"
                  bad={<div className="grid gap-2 text-[11px]"><div className="rounded border border-dashed px-2 py-1 text-muted-foreground">Header: 📞 ✉️ 🔗 icons only</div><div className="text-muted-foreground">(body starts with Summary…)</div></div>}
                  badText="Some systems skip the document header entirely, and icons without text carry no data."
                  good={<p className="text-[11px] leading-relaxed"><b>Ayesha Siddiqua</b><br />Dhaka · 01XXXXXXXXX · ayesha.siddiqua@gmail.com · linkedin.com/in/ayeshas</p>}
                  goodText="Contact information as real text in the body, right under your name."
                />
              </div>
            </Section>

            <Section id="section-names" kicker="05" title="Section names">
              <p className="text-[17px] leading-[1.8] text-muted-foreground">Parsers look for familiar headings to decide where each piece of information belongs. Creative names can send your whole work history to the wrong field.</p>
              <div className="mt-8 overflow-hidden rounded-2xl border bg-card shadow-soft">
                <table className="w-full text-sm">
                  <thead className="border-b bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <tr><th scope="col" className="px-5 py-3">Use this</th><th scope="col" className="px-5 py-3">Instead of</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      ['Professional Summary', 'About Me · My Story · Who I Am'],
                      ['Work Experience', 'My Journey · Where I’ve Been · Career Path'],
                      ['Education', 'Academic Background · Learning'],
                      ['Skills', 'Toolbox · Superpowers · What I Bring'],
                      ['Certifications', 'Badges · Credentials Collected'],
                      ['Projects', 'Things I’ve Built · Portfolio Highlights'],
                    ].map(([good, bad]) => (
                      <tr key={good}>
                        <td className="px-5 py-3 font-semibold"><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-success" /> {good}</span></td>
                        <td className="px-5 py-3 text-muted-foreground">{bad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section id="file-format" kicker="06" title="File format">
              <div className="grid gap-4 md:grid-cols-3">
                <FormatCard label="Text-based PDF" verdict="Recommended" tone="good">Exported from a CV builder or word processor. Keeps your design; text is fully selectable and parses well.</FormatCard>
                <FormatCard label="Word (.docx)" verdict="When asked" tone="ok">Parses reliably, but formatting can shift on different computers. Send it when the employer requests Word.</FormatCard>
                <FormatCard label="Scanned / image PDF, JPG" verdict="Avoid" tone="bad">To software, a picture of text is a blank page. Your CV will appear empty in search results.</FormatCard>
              </div>
              <Callout title="Name your file properly">
                Use <b>Firstname-Lastname-CV.pdf</b> (or add the role: <b>Firstname-Lastname-CV-Data-Analyst.pdf</b>). Some systems display the file name to recruiters — “final_new(3).pdf” makes a poor first impression.
              </Callout>
            </Section>

            <Section id="checklist" kicker="07" title="The ATS-friendly CV checklist">
              <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
                <ul className="grid gap-3.5 sm:grid-cols-2">
                  {CHECKLIST.map((item) => (
                    <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-success/15 text-success"><Check className="h-3.5 w-3.5" /></span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground"><b className="text-foreground">Don’t want to check by hand?</b> Our ATS checker scores your CV against any job description in seconds.</p>
                  <ButtonLink href="/ats-check" size="sm" className="shrink-0"><FileSearch className="h-4 w-4" /> Run ATS check</ButtonLink>
                </div>
              </div>
            </Section>

            <Section id="faq" kicker="08" title="Frequently asked questions">
              <div className="grid gap-3">
                {FAQ.map(([question, answer]) => (
                  <details key={question} className="group rounded-2xl border bg-card shadow-soft open:shadow-lift">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 [&::-webkit-details-marker]:hidden">
                      {question}
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden />
                    </summary>
                    <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground">{answer}</p>
                  </details>
                ))}
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Want more? Read our <Link href="/blog/ats-friendly-resume-guide" className="font-medium text-primary hover:underline">ATS-friendly resume guide</Link> and <Link href="/blog/cv-mistakes-to-avoid" className="font-medium text-primary hover:underline">15 CV mistakes to avoid</Link>.
              </p>
            </Section>
          </div>
        </div>
      </div>

      <section className="container pb-20">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border bg-card p-8 text-center shadow-lift sm:p-14">
          <div className="absolute inset-0 bg-hero-glow" aria-hidden />
          <div className="relative">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow"><Sparkles className="h-6 w-6" /></span>
            <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Every template is built to pass ATS</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Single-column structure, standard headings, real selectable text and AI that suggests the keywords you&apos;re missing. Free to build — ৳20 when you download.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/auth/register" size="lg">Build my CV <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/ats-check" variant="secondary" size="lg">Check an existing CV</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* -------------------------------------------------------------- Pieces */

function Section({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-b py-12 first:pt-0 last:border-0 sm:py-14">
      <p className="font-display text-sm font-bold text-primary">{kicker}</p>
      <h2 id={`${id}-title`} className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <p className="font-display text-2xl font-extrabold tracking-tight gradient-text">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="mt-8 flex gap-4 rounded-2xl border border-primary/25 bg-primary-soft/60 p-5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="h-4 w-4" aria-hidden /></span>
      <div className="text-[15px] leading-relaxed">
        <p className="font-semibold text-primary">{title}</p>
        <p className="mt-1 text-foreground/85">{children}</p>
      </div>
    </aside>
  );
}

function Rule({ good, title, children }: { good?: boolean; title: string; children: ReactNode }) {
  return (
    <li className={cn('rounded-2xl border p-5', good ? 'border-success/25 bg-success/[0.05]' : 'border-danger/25 bg-danger/[0.05]')}>
      <p className={cn('flex items-center gap-2 font-semibold', good ? 'text-success' : 'text-danger')}>
        {good ? <Check className="h-4 w-4" aria-hidden /> : <X className="h-4 w-4" aria-hidden />} {title}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </li>
  );
}

function Comparison({ title, bad, badText, good, goodText }: { title: string; bad: ReactNode; badText: string; good: ReactNode; goodText: string }) {
  return (
    <figure>
      <figcaption className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</figcaption>
      <div className="grid gap-4 md:grid-cols-2">
        {([['bad', bad, badText], ['good', good, goodText]] as const).map(([kind, visual, text]) => (
          <div key={kind} className={cn('overflow-hidden rounded-2xl border', kind === 'good' ? 'border-success/30' : 'border-danger/25')}>
            <div className={cn('flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wide', kind === 'good' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger')}>
              {kind === 'good' ? <><Check className="h-3.5 w-3.5" aria-hidden /> ATS-friendly</> : <><X className="h-3.5 w-3.5" aria-hidden /> Risky</>}
            </div>
            <div className="grid min-h-[150px] place-items-center bg-muted/40 p-5">
              <div className="w-full max-w-[280px] rounded-lg border bg-card p-4 shadow-soft">{visual}</div>
            </div>
            <p className="border-t bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}

function MockLayout({ variant }: { variant: 'good' | 'bad' }) {
  if (variant === 'bad') {
    return (
      <div className="grid grid-cols-[70px_1fr] gap-2" aria-hidden>
        <div className="grid content-start gap-1.5 rounded bg-primary/15 p-2">
          <div className="mx-auto h-7 w-7 rounded-full bg-primary/40" />
          <div className="h-1.5 rounded bg-primary/40" />
          <div className="h-1.5 w-2/3 rounded bg-primary/30" />
          <div className="mt-1 h-1.5 rounded bg-primary/30" />
          <div className="h-1.5 w-1/2 rounded bg-primary/30" />
        </div>
        <div className="grid content-start gap-1.5">
          <div className="h-2.5 w-2/3 rounded bg-foreground/70" />
          <div className="grid grid-cols-3 gap-1 rounded border border-dashed border-danger/50 p-1">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-3 rounded-sm bg-muted-foreground/25" />)}
          </div>
          <div className="rounded border border-dashed border-danger/50 p-1.5"><div className="h-1.5 rounded bg-muted-foreground/30" /><div className="mt-1 h-1.5 w-3/4 rounded bg-muted-foreground/30" /></div>
          <div className="flex gap-1">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-3 w-3 rounded-full bg-accent/50" />)}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-1.5" aria-hidden>
      <div className="h-2.5 w-1/2 rounded bg-foreground/70" />
      <div className="h-1.5 w-3/4 rounded bg-muted-foreground/30" />
      {['Summary', 'Experience', 'Education'].map((label) => (
        <div key={label} className="mt-1.5 grid gap-1">
          <div className="h-1.5 w-1/4 rounded bg-primary/60" />
          <div className="h-1.5 rounded bg-muted-foreground/25" />
          <div className="h-1.5 w-5/6 rounded bg-muted-foreground/25" />
        </div>
      ))}
    </div>
  );
}

function FormatCard({ label, verdict, tone, children }: { label: string; verdict: string; tone: 'good' | 'ok' | 'bad'; children: ReactNode }) {
  const toneClass = { good: 'bg-success/10 text-success', ok: 'bg-warning/10 text-warning', bad: 'bg-danger/10 text-danger' }[tone];
  return (
    <div className="flex flex-col rounded-2xl border bg-card p-5 shadow-soft">
      <span className={cn('w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold', toneClass)}>{verdict}</span>
      <p className="mt-3 font-semibold">{label}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

function ParseIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden>
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/20 via-fuchsia-500/10 to-accent/20 blur-2xl" />
      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="rotate-[-4deg] rounded-xl border bg-card p-3 shadow-lift">
          <div className="h-2 w-2/3 rounded bg-foreground/70" />
          <div className="mt-1 h-1.5 w-1/2 rounded bg-muted-foreground/30" />
          {[0, 1, 2].map((block) => (
            <div key={block} className="mt-2.5 grid gap-1">
              <div className="h-1.5 w-1/3 rounded bg-primary/60" />
              <div className="h-1 rounded bg-muted-foreground/25" />
              <div className="h-1 w-5/6 rounded bg-muted-foreground/25" />
              <div className="h-1 w-4/6 rounded bg-muted-foreground/25" />
            </div>
          ))}
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow"><ArrowRight className="h-5 w-5" /></div>
        <div className="rotate-[3deg] rounded-xl border bg-card p-3 font-mono text-[9px] leading-relaxed shadow-lift sm:text-[10px]">
          <p><span className="text-primary">name:</span> Ayesha S.</p>
          <p><span className="text-primary">title:</span> Data Analyst</p>
          <p><span className="text-primary">employer:</span> Fintech Ltd</p>
          <p><span className="text-primary">dates:</span> 2023–now</p>
          <p><span className="text-primary">skills:</span> SQL, Excel,</p>
          <p className="pl-3">Power BI, Python</p>
          <p><span className="text-primary">degree:</span> BSc CSE</p>
          <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-success/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-success"><Check className="h-3 w-3" /> 92% match</p>
        </div>
      </div>
    </div>
  );
}
