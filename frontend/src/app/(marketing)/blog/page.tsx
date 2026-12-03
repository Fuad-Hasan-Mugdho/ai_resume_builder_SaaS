import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { BLOG_CATEGORIES, BLOG_POSTS, CATEGORY_STYLES, categorySlug, formatPostDate } from '@/lib/blog-posts';
import type { BlogPost } from '@/lib/blog-posts';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Career Blog — CV, cover letter & job search advice',
  description: 'Practical, no-fluff guides on writing CVs, cover letters and ATS-friendly resumes for the Bangladesh job market — for freshers and experienced professionals.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'ResumeAI Pro Career Blog',
    description: 'Practical CV, cover letter and job search advice for Bangladesh.',
    type: 'website',
    url: '/blog',
  },
};

export default async function BlogIndexPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: rawCategory } = await searchParams;
  const active = BLOG_CATEGORIES.find((item) => categorySlug(item) === rawCategory);
  const featured = BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];
  const posts = active ? BLOG_POSTS.filter((post) => post.category === active) : BLOG_POSTS.filter((post) => post.slug !== featured.slug);

  return (
    <>
      <section className="relative overflow-hidden border-b bg-hero-glow">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="container relative py-14 sm:py-20">
          <p className="eyebrow">Career blog</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Advice that gets you <span className="gradient-text">more interviews</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Clear, practical guides on CVs, cover letters and applications — written for job seekers in Bangladesh, from fresh graduates to senior professionals.
          </p>
          <nav aria-label="Filter articles by category" className="mt-8 flex flex-wrap gap-2">
            <CategoryChip href="/blog" label="All articles" active={!active} count={BLOG_POSTS.length} />
            {BLOG_CATEGORIES.map((item) => (
              <CategoryChip
                key={item}
                href={`/blog?category=${categorySlug(item)}`}
                label={item}
                active={active === item}
                count={BLOG_POSTS.filter((post) => post.category === item).length}
              />
            ))}
          </nav>
        </div>
      </section>

      <section className="container py-12 sm:py-16">
        {!active && <FeaturedCard post={featured} />}

        <div className={cn('flex items-end justify-between gap-4', !active && 'mt-14')}>
          <h2 className="text-xl font-bold sm:text-2xl">{active ? active : 'Latest articles'}</h2>
          <p className="text-sm text-muted-foreground">{posts.length} article{posts.length === 1 ? '' : 's'}</p>
        </div>

        {posts.length === 0 ? (
          <p className="mt-8 text-muted-foreground">No articles in this category yet.</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => <PostCard key={post.slug} post={post} />)}
          </div>
        )}
      </section>
    </>
  );
}

function CategoryChip({ href, label, active, count }: { href: string; label: string; active: boolean; count: number }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25',
        active ? 'border-foreground bg-foreground text-background' : 'bg-card/80 text-muted-foreground backdrop-blur hover:bg-card hover:text-foreground',
      )}
    >
      {label}
      <span className={cn('rounded-full px-1.5 text-[11px]', active ? 'bg-background/20' : 'bg-muted')}>{count}</span>
    </Link>
  );
}

function FeaturedCard({ post }: { post: BlogPost }) {
  const style = CATEGORY_STYLES[post.category];
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid overflow-hidden rounded-3xl border bg-card shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 md:grid-cols-[1.1fr_1fr]"
    >
      <div className={cn('relative grid min-h-[200px] place-items-center overflow-hidden bg-gradient-to-br p-10', style.cover)}>
        <div className="bg-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="relative w-full max-w-xs rotate-[-3deg] rounded-2xl border bg-card p-5 shadow-lift transition group-hover:rotate-0">
          <div className="text-3xl" aria-hidden>{style.emoji}</div>
          <div className="mt-4 h-2.5 w-3/4 rounded-full bg-foreground/80" />
          <div className="mt-2.5 h-2 w-full rounded-full bg-muted" />
          <div className="mt-2 h-2 w-5/6 rounded-full bg-muted" />
          <div className="mt-2 h-2 w-2/3 rounded-full bg-muted" />
          <div className="mt-4 h-7 w-28 rounded-lg bg-primary/80" />
        </div>
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-foreground px-2.5 py-0.5 font-semibold text-background">Featured</span>
          <span className={cn('rounded-full px-2.5 py-0.5 font-semibold', style.chip)}>{post.category}</span>
        </div>
        <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{post.title}</h2>
        <p className="mt-3 text-muted-foreground">{post.description}</p>
        <div className="mt-6 flex items-center justify-between gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {post.readMinutes} min read · {formatPostDate(post.date)}</span>
          <span className="hidden items-center gap-1 font-semibold text-primary sm:inline-flex">Read <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
        </div>
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogPost }) {
  const style = CATEGORY_STYLES[post.category];
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
    >
      <div className={cn('relative flex h-28 items-end overflow-hidden bg-gradient-to-br p-5', style.cover)}>
        <div className="bg-grid absolute inset-0 opacity-50" aria-hidden />
        <span className="relative text-3xl transition group-hover:scale-110" aria-hidden>{style.emoji}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className={cn('w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold', style.chip)}>{post.category}</span>
        <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-primary">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.description}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read · {formatPostDate(post.date)}</p>
      </div>
    </Link>
  );
}
