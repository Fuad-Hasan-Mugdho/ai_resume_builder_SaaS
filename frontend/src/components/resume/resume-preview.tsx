'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ResumeData } from '@/types/resume';
import { ResumeDocument } from './resume-document';

export const A4_WIDTH_PX = 793.7;
export const A4_HEIGHT_PX = 1122.5;
const MM = A4_WIDTH_PX / 210;

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Live, responsive A4 preview. Scales the real document to the available width
 * and marks approximate page breaks (the PDF uses the same margins).
 */
export function ResumePreview({ data, watermark, zoom = 1, showPageBreaks = true }: { data: ResumeData; watermark?: boolean; zoom?: number; showPageBreaks?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0.6);
  const [height, setHeight] = useState(A4_HEIGHT_PX);

  useIsoLayoutEffect(() => {
    const element = outer.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setFitScale(Math.min(1.25, entry.contentRect.width / A4_WIDTH_PX)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The sheet always fills at least one A4 page (min-height), so measure the
  // natural content height with min-height switched off — like the PDF does.
  useIsoLayoutEffect(() => {
    const element = inner.current;
    const doc = element?.querySelector<HTMLElement>('.resume-doc');
    if (!element || !doc) return;
    const measure = () => {
      doc.classList.add('rs-measure');
      const natural = doc.offsetHeight;
      doc.classList.remove('rs-measure');
      setHeight(natural);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    let cancelled = false;
    void document.fonts?.ready.then(() => { if (!cancelled) measure(); });
    return () => { cancelled = true; observer.disconnect(); };
  }, [data]);

  const scale = fitScale * zoom;
  const margin = data.design.margin * MM;
  // First page: full height minus bottom margin; following pages lose top and bottom margins.
  const breaks: number[] = [];
  if (showPageBreaks) {
    let y = A4_HEIGHT_PX - margin;
    while (y < height - 8) {
      breaks.push(y);
      y += A4_HEIGHT_PX - margin * 2;
    }
  }
  const pages = breaks.length + 1;

  return (
    <div ref={outer} className="w-full">
      <div className="relative mx-auto origin-top-left" style={{ width: A4_WIDTH_PX * scale, height: Math.max(height, A4_HEIGHT_PX) * scale }}>
        <div ref={inner} className="absolute left-0 top-0 origin-top-left overflow-hidden rounded-[3px] shadow-[0_1px_3px_rgba(16,24,40,.08),0_24px_60px_-20px_rgba(16,24,40,.35)] ring-1 ring-black/5" style={{ transform: `scale(${scale})`, width: A4_WIDTH_PX }}>
          <ResumeDocument data={data} watermark={watermark} />
          {breaks.map((y, index) => (
            <div key={y} className="pointer-events-none absolute inset-x-0 z-40 no-print" style={{ top: y }}>
              <div className="border-t-2 border-dashed border-rose-400/70" />
              <span className="absolute right-2 -top-3 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white shadow">Page {index + 2}</span>
            </div>
          ))}
        </div>
      </div>
      {showPageBreaks && pages > 1 && <p className="mt-3 text-center text-xs text-muted-foreground no-print">{pages} pages · dashed lines show approximate page breaks</p>}
    </div>
  );
}

/** Static, scaled-down render used on cards and galleries. */
export function ResumeThumbnail({ data, width = 220, watermark = false, className = '' }: { data: ResumeData; width?: number; watermark?: boolean; className?: string }) {
  const scale = width / A4_WIDTH_PX;
  return (
    <div className={`relative overflow-hidden bg-white ${className}`} style={{ width, height: A4_HEIGHT_PX * scale }} aria-hidden>
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left select-none" style={{ transform: `scale(${scale})`, width: A4_WIDTH_PX }}>
        <ResumeDocument data={data} watermark={watermark} />
      </div>
    </div>
  );
}
