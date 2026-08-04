import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';
  return ['', '/pricing', '/blog', '/resume-examples', '/ats-guide'].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
}
