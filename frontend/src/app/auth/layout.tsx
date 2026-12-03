import { Check, Star } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { sampleFor } from '@/lib/sample-resumes';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-center text-xs text-muted-foreground">Protected by encrypted sessions. We never sell your data.</p>
      </div>
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 lg:block">
        <div className="bg-grid absolute inset-0 opacity-20 [--foreground:255_255_255]" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-14 py-16 text-white">
          <div className="flex items-center gap-1 text-amber-300">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="h-4 w-4 fill-current" />)}</div>
          <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight">Your next job starts with a CV recruiters actually read.</h2>
          <ul className="mt-6 grid gap-2.5 text-[15px] text-white/90">
            {['AI writes your summary and bullet points', 'ATS-tested templates in English & বাংলা', 'Free to build — pay ৳20 only to download'].map((item) => (
              <li key={item} className="flex items-center gap-2.5"><span className="grid h-5 w-5 place-items-center rounded-full bg-white/20"><Check className="h-3 w-3" /></span>{item}</li>
            ))}
          </ul>
          <div className="relative mt-12 h-[360px]">
            <div className="absolute left-0 top-6 rotate-[-6deg] overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/20"><ResumeThumbnail data={sampleFor('classic', '#0f766e')} width={230} /></div>
            <div className="absolute left-40 top-0 z-10 rotate-[3deg] animate-float overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/20"><ResumeThumbnail data={sampleFor('modern', '#4f46e5')} width={260} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
