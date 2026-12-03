import { notFound } from 'next/navigation';
import { ResumeDocument } from '@/components/resume/resume-document';
import type { ResumeData } from '@/types/resume';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

/** Bare page rendered by headless Chromium to produce the downloadable PDF. */
export default async function PrintPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ token?: string }> }) {
  const { id } = await params;
  const { token } = await searchParams;
  const backend = (process.env.BACKEND_INTERNAL_URL || 'http://localhost:4000').replace(/\/$/, '');
  const response = await fetch(`${backend}/api/print/${encodeURIComponent(id)}?token=${encodeURIComponent(token || '')}`, { cache: 'no-store' });
  if (!response.ok) notFound();
  const { data } = (await response.json()) as { data: ResumeData };
  const margin = data.design.margin;
  // The Modern sidebar is painted by a fixed strip, which Chromium repeats on every
  // printed page (including the page margins), instead of a background gradient.
  const sidebar = data.design.template === 'modern' ? tint(data.design.accentColor, 0.09) : null;
  return (
    <>
      <style>{`
        @page { size: A4; margin: ${margin}mm 0 ${margin}mm 0; }
        @page :first { margin-top: 0; }
        html { background: #fff !important; }
        body { background: transparent !important; }
        html, body { margin: 0 !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        body > *:not(#print-root) { display: none !important; }
        #print-root .resume-doc { min-height: 0 !important; overflow: visible; }
        #print-root .resume-doc > * { min-height: 0 !important; }
        ${sidebar ? `#print-root .resume-doc, #print-root .resume-doc > div { background: transparent !important; }
        #print-sidebar { position: fixed; left: 0; top: -${margin + 5}mm; bottom: -${margin + 5}mm; width: 33%; background: ${sidebar}; z-index: -1; }` : ''}
      `}</style>
      <div id="print-root" data-resume-ready="true">
        {sidebar && <div id="print-sidebar" aria-hidden="true" />}
        <ResumeDocument data={data} />
      </div>
    </>
  );
}

/** Opaque equivalent of the accent colour at `alpha` over white (overlaps must not darken). */
function tint(hex: string, alpha: number) {
  const value = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] ?? '4f46e5';
  const int = parseInt(value, 16);
  const mix = (channel: number) => Math.round(255 - (255 - channel) * alpha);
  return `rgb(${mix((int >> 16) & 255)}, ${mix((int >> 8) & 255)}, ${mix(int & 255)})`;
}
