import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clock, Info, Lightbulb, Sparkles, X } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { BLOG_POSTS, CATEGORY_STYLES, categorySlug, formatPostDate, getPost, relatedPosts } from '@/lib/blog-posts';
import type { BlogBlock } from '@/lib/blog-posts';
import { cn } from '@/lib/utils';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      section: post.category,
      siteName: 'ResumeAI Pro',
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description },
  };
}

/* ---------------------------------------------------------- Inline text */

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE).filter(Boolean);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith('/')
            ? <Link key={index} href={href}>{label}</Link>
            : <a key={index} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

/* ---------------------------------------------------------- Block renderer */

const CALLOUTS = {
  tip: { icon: Lightbulb, box: 'border-primary/25 bg-primary-soft/60', icon_: 'bg-primary text-primary-foreground', title: 'text-primary' },
  warning: { icon: AlertTriangle, box: 'border-warning/30 bg-warning/[0.07]', icon_: 'bg-warning text-white', title: 'text-warning' },
  info: { icon: Info, box: 'border-accent/30 bg-accent/[0.07]', icon_: 'bg-accent text-white', title: 'text-accent' },
} as const;

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'h2':
      return <h2 id={block.id} className="scroll-mt-24"><Inline text={block.text} /></h2>;
    case 'h3':
      return <h3><Inline text={block.text} /></h3>;
    case 'p':
      return <p><Inline text={block.text} /></p>;
    case 'ul':
      return <ul>{block.items.map((item, index) => <li key={index}><Inline text={item} /></li>)}</ul>;
    case 'ol':
      return <ol>{block.items.map((item, index) => <li key={index}><Inline text={item} /></li>)}</ol>;
    case 'callout': {
      const tone = CALLOUTS[block.tone];
      const Icon = tone.icon;
      return (
        <aside className={cn('not-prose my-8 flex gap-4 rounded-2xl border p-5', tone.box)}>
          <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', tone.icon_)}><Icon className="h-4 w-4" aria-hidden /></span>
          <div className="min-w-0 text-[15px] leading-relaxed text-foreground/90">
            {block.title && <p className={cn('mb-1 font-semibold', tone.title)}>{block.title}</p>}
            <p className="[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2"><Inline text={block.text} /></p>
          </div>
        </aside>
      );
    }
    case 'compare':
      return (
        <figure className="not-prose my-8">
          {block.title && <figcaption className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{block.title}</figcaption>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-danger/25 bg-danger/[0.05] p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-danger"><X className="h-3.5 w-3.5" aria-hidden /> Don&apos;t</p>
              <p className="text-[15px] leading-relaxed text-foreground/80"><Inline text={block.bad} /></p>
            </div>
            <div className="rounded-2xl border border-success/30 bg-success/[0.06] p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-success"><Check className="h-3.5 w-3.5" aria-hidden /> Do</p>
              <p className="text-[15px] leading-relaxed text-foreground/90"><Inline text={block.good} /></p>
            </div>
          </div>
          {block.note && <p className="mt-3 text-sm text-muted-foreground"><Inline text={block.note} /></p>}
        </figure>
      );
    case 'example':
      return (
        <figure className="not-prose my-8 overflow-hidden rounded-2xl border bg-card shadow-soft">
          <figcaption className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span className="flex gap-1" aria-hidden><span className="h-2 w-2 rounded-full bg-danger/50" /><span className="h-2 w-2 rounded-full bg-warning/60" /><span className="h-2 w-2 rounded-full bg-success/60" /></span>
            {block.label}
          </figcaption>
          <div className="grid gap-2.5 p-5 font-serif text-[15px] leading-relaxed text-foreground/90 sm:px-6">
            {block.lines.map((line, index) => <p key={index}><Inline text={line} /></p>)}
          </div>
        </figure>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ Page */

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const style = CATEGORY_STYLES[post.category];
  const toc = post.blocks.filter((block): block is Extract<BlogBlock, { type: 'h2' }> => block.type === 'h2');
  const related = relatedPosts(post);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    articleSection: post.category,
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
    publisher: { '@type': 'Organization', name: 'ResumeAI Pro' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="relative overflow-hidden border-b">
        <div className={cn('absolute inset-0 bg-gradient-to-br', style.cover)} aria-hidden />
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden />
        <div className="container relative py-12 sm:py-16">
          <nav aria-label="Breadcrumb">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground">
              <ArrowLeft className="h-4 w-4" /> Career blog
            </Link>
          </nav>
          <div className="mt-6 max-w-3xl animate-fade-up">
            <Link href={`/blog?category=${categorySlug(post.category)}`} className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold', style.chip)}>{post.category}</Link>
            <h1 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">{post.title}</h1>
            <p className="mt-4 text-lg text-muted-foreground">{post.description}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>By the ResumeAI Pro team</span>
              <span aria-hidden>·</span>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {post.readMinutes} min read</span>
            </p>
          </div>
        </div>
      </header>

      <div className="container py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_260px]">
          <article className="prose prose-slate mx-auto w-full max-w-[70ch] dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-2xl prose-h3:text-lg prose-p:leading-[1.8] prose-a:font-medium prose-a:text-primary prose-a:underline-offset-2 prose-strong:text-foreground prose-li:my-1 prose-li:marker:text-primary/70 lg:mx-0 sm:prose-lg sm:prose-h2:text-[1.6rem] sm:prose-h3:text-xl">
            {post.blocks.map((block, index) => <Block key={index} block={block} />)}

            <div className="not-prose relative mt-14 overflow-hidden rounded-3xl border bg-card p-7 shadow-lift sm:p-9">
              <div className="absolute inset-0 bg-hero-glow opacity-80" aria-hidden />
              <div className="relative">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow"><Sparkles className="h-5 w-5" /></span>
                <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Build your CV with AI</h2>
                <p className="mt-2 max-w-md text-muted-foreground">Put this advice into practice in minutes. AI writes your summary and bullet points, checks your ATS score and formats everything in a recruiter-ready template — free to build, ৳20 to download.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/auth/register" size="lg">Start for free <ArrowRight className="h-4 w-4" /></ButtonLink>
                  <ButtonLink href="/templates" variant="secondary" size="lg">See templates</ButtonLink>
                </div>
              </div>
            </div>
          </article>

          <aside className="hidden lg:block" aria-label="Table of contents">
            <div className="sticky top-24 grid gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">On this page</p>
                <ol className="mt-4 grid gap-0.5 border-l">
                  {toc.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm leading-snug text-muted-foreground transition hover:border-primary hover:text-foreground">
                        {heading.text.replace(/\*\*/g, '')}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl border bg-card p-5 shadow-soft">
                <p className="text-sm font-semibold">Is your CV ATS-ready?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Get a score and missing keywords for any job description.</p>
                <ButtonLink href="/ats-check" variant="soft" size="sm" className="mt-4 w-full">Check my CV</ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t bg-muted/30" aria-labelledby="related-heading">
          <div className="container py-14 sm:py-16">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-heading" className="text-2xl font-bold">Keep reading</h2>
              <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">All articles <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const itemStyle = CATEGORY_STYLES[item.category];
                return (
                  <Link key={item.slug} href={`/blog/${item.slug}`} className="group flex flex-col rounded-2xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25">
                    <div className="flex items-center justify-between gap-3">
                      <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', itemStyle.chip)}>{item.category}</span>
                      <span className="text-xl" aria-hidden>{itemStyle.emoji}</span>
                    </div>
                    <h3 className="mt-3 font-bold leading-snug group-hover:text-primary">{item.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                    <p className="mt-auto pt-4 text-xs text-muted-foreground">{item.readMinutes} min read</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

