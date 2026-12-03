import Link from 'next/link';
import { Logo } from './logo';

const columns = [
  { title: 'Product', links: [['Resume builder', '/auth/register'], ['Templates', '/templates'], ['Examples', '/examples'], ['Pricing', '/pricing']] },
  { title: 'Resources', links: [['ATS guide', '/ats-guide'], ['Career blog', '/blog'], ['Cover letters', '/blog/how-to-write-a-cover-letter'], ['Fresher CV tips', '/blog/cv-for-fresh-graduates']] },
  { title: 'Company', links: [['Privacy policy', '/privacy'], ['Terms of service', '/terms'], ['Contact', 'mailto:support@resumeai.pro']] },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-card/40">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">The AI resume builder made for job seekers in Bangladesh. English & বাংলা, ATS-ready templates, pay only when you download.</p>
          <p className="mt-4 text-xs text-muted-foreground">Payments via <b className="text-[#e2136e]">bKash</b> & <b className="text-[#f7941d]">Nagad</b></p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold">{column.title}</h3>
            <ul className="mt-4 grid gap-2.5">
              {column.links.map(([label, href]) => <li key={href}><Link href={href} className="text-sm text-muted-foreground transition hover:text-foreground">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} ResumeAI Pro. All rights reserved.</p>
          <p>Made with care in Dhaka 🇧🇩</p>
        </div>
      </div>
    </footer>
  );
}
