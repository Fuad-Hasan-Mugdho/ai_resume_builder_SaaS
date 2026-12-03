import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog-posts';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001').replace(/\/$/, '');

const MARKETING: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }> = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: '/templates', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/examples', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/pricing', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/ats-guide', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/auth/register', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/auth/login', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const latestPost = BLOG_POSTS.reduce((latest, post) => (post.date > latest ? post.date : latest), '1970-01-01');
  return [
    ...MARKETING.map((route) => ({
      url: `${siteUrl}${route.path}`,
      lastModified: route.path === '/blog' ? new Date(latestPost) : now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...BLOG_POSTS.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
