import type { CSSProperties, ReactNode } from 'react';
import type { ResumeData, SectionKey } from '@/types/resume';
import { FONTS, SECTION_LABELS, formatMonth, formatRange, hasContent, prettyUrl, toBnDigits } from '@/lib/resume';

/**
 * Renders a resume as an A4 document. The same component powers the live
 * preview, thumbnails and the server-side PDF (via the /print route), so what
 * users see is exactly what they download. All text is real DOM text in a
 * logical reading order, which keeps every template ATS-readable.
 */
export function ResumeDocument({ data, watermark = false }: { data: ResumeData; watermark?: boolean }) {
  const font = FONTS.find((item) => item.id === data.design.font) ?? FONTS[0];
  const style = {
    '--rs-accent': data.design.accentColor,
    '--rs-accent-soft': hexToRgba(data.design.accentColor, 0.09),
    '--rs-accent-mid': hexToRgba(data.design.accentColor, 0.22),
    '--rs-scale': data.design.fontScale,
    '--rs-lh': data.design.lineHeight,
    '--rs-margin': `${data.design.margin}mm`,
    fontFamily: font.css,
  } as CSSProperties;

  const Template = TEMPLATE_COMPONENTS[data.design.template] ?? ModernTemplate;
  return (
    <div className={`resume-doc rs-${data.design.template}`} style={style} lang={data.language === 'bn' ? 'bn' : 'en'} data-template={data.design.template}>
      <Template data={data} />
      {watermark && <div className="rs-watermark" aria-hidden />}
    </div>
  );
}

type TemplateProps = { data: ResumeData };

/* --------------------------------------------------------------------------
 * Shared building blocks
 * ------------------------------------------------------------------------ */

const visibleSections = (data: ResumeData, keys?: SectionKey[]) =>
  data.sectionOrder.filter((key) => !data.hiddenSections.includes(key) && hasContent(data, key) && (!keys || keys.includes(key)));

const num = (data: ResumeData, value: string) => (data.language === 'bn' ? toBnDigits(value) : value);

function contactItems(data: ResumeData) {
  const p = data.personal;
  return [p.email, p.phone, p.location, p.linkedin && prettyUrl(p.linkedin), p.github && prettyUrl(p.github), p.website && prettyUrl(p.website)]
    .filter(Boolean) as string[];
}

function Photo({ data, size, rounded = '50%', ring }: { data: ResumeData; size: string; rounded?: string; ring?: string }) {
  if (!data.design.showPhoto || !data.personal.photo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={data.personal.photo} alt="" style={{ width: size, height: size, borderRadius: rounded, objectFit: 'cover', flexShrink: 0, border: ring }} />
  );
}

function Bullets({ items }: { items: string[] }) {
  const clean = items.map((item) => item.trim()).filter(Boolean);
  if (!clean.length) return null;
  return <ul className="rs-bullets">{clean.map((item, index) => <li key={index}>{item}</li>)}</ul>;
}

function EntryHeader({ title, subtitle, meta, metaSub, compact }: { title: ReactNode; subtitle?: ReactNode; meta?: string; metaSub?: string; compact?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1em', alignItems: 'baseline' }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: compact ? '1em' : '1.06em', color: '#111827' }}>{title}</div>
        {subtitle && <div style={{ color: 'var(--rs-accent)', fontWeight: 600, fontSize: '0.96em' }}>{subtitle}</div>}
      </div>
      {(meta || metaSub) && (
        <div style={{ textAlign: 'right', flexShrink: 0, fontSize: '0.88em', color: '#596173', whiteSpace: 'nowrap' }}>
          {meta && <div style={{ fontWeight: 600 }}>{meta}</div>}
          {metaSub && <div>{metaSub}</div>}
        </div>
      )}
    </div>
  );
}

/** Content for one section, shared by every template. `variant` tweaks density. */
function SectionBody({ data, section, variant = 'main' }: { data: ResumeData; section: SectionKey; variant?: 'main' | 'side' | 'compact' }) {
  const lang = data.language;
  const gap = variant === 'compact' ? '0.55em' : '0.85em';
  switch (section) {
    case 'summary':
      return <p style={{ margin: 0, color: variant === 'side' ? 'inherit' : '#30364a' }}>{data.summary}</p>;
    case 'experience':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap }}>
          {data.experience.filter((item) => item.position || item.company).map((item) => (
            <div key={item.id} className="rs-avoid">
              <EntryHeader compact={variant === 'compact'} title={item.position} subtitle={item.company} meta={num(data, formatRange(item.startDate, item.endDate, item.current, lang))} metaSub={item.location} />
              <Bullets items={item.bullets} />
            </div>
          ))}
        </div>
      );
    case 'education':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: variant === 'side' ? '0.7em' : gap }}>
          {data.education.filter((item) => item.institution || item.degree).map((item) => variant === 'side' ? (
            <div key={item.id} className="rs-avoid">
              <div style={{ fontWeight: 700 }}>{[item.degree, item.field].filter(Boolean).join(', ')}</div>
              <div style={{ opacity: 0.85 }}>{item.institution}</div>
              <div style={{ fontSize: '0.88em', opacity: 0.75 }}>{num(data, [formatRange(item.startDate, item.endDate, false, lang), item.grade].filter(Boolean).join(' · '))}</div>
            </div>
          ) : (
            <div key={item.id} className="rs-avoid">
              <EntryHeader compact={variant === 'compact'} title={[item.degree, item.field].filter(Boolean).join(lang === 'bn' ? ', ' : ' in ')} subtitle={item.institution} meta={num(data, formatRange(item.startDate, item.endDate, false, lang))} metaSub={num(data, item.grade)} />
              {item.details && <p style={{ margin: '0.2em 0 0', color: '#4b5263' }}>{item.details}</p>}
            </div>
          ))}
        </div>
      );
    case 'skills':
      if (variant === 'side') {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75em' }}>
            {data.skills.filter((group) => group.items.length).map((group) => (
              <div key={group.id} className="rs-avoid">
                {group.name && <div style={{ fontWeight: 700, marginBottom: '0.3em', fontSize: '0.92em' }}>{group.name}</div>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3em' }}>
                  {group.items.map((skill) => <span key={skill} style={{ background: 'var(--rs-accent-mid)', borderRadius: '0.35em', padding: '0.12em 0.5em', fontSize: '0.9em' }}>{skill}</span>)}
                </div>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3em' }}>
          {data.skills.filter((group) => group.items.length).map((group) => (
            <div key={group.id} className="rs-avoid" style={{ display: 'flex', gap: '0.5em' }}>
              {group.name && <span style={{ fontWeight: 700, minWidth: variant === 'compact' ? '7.5em' : '8.5em', flexShrink: 0 }}>{group.name}</span>}
              <span style={{ color: '#30364a' }}>{group.items.join(' · ')}</span>
            </div>
          ))}
        </div>
      );
    case 'projects':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap }}>
          {data.projects.filter((item) => item.name).map((item) => (
            <div key={item.id} className="rs-avoid">
              <EntryHeader compact={variant === 'compact'} title={<>{item.name}{item.role && <span style={{ fontWeight: 500, color: '#596173' }}> — {item.role}</span>}</>} meta={[item.url, item.repoUrl].filter(Boolean).map(prettyUrl).join(' · ')} />
              {item.technologies.length > 0 && <div style={{ fontSize: '0.88em', color: 'var(--rs-accent)', fontWeight: 600 }}>{item.technologies.join(' · ')}</div>}
              <Bullets items={item.bullets} />
            </div>
          ))}
        </div>
      );
    case 'certifications':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4em' }}>
          {data.certifications.filter((item) => item.name).map((item) => (
            <div key={item.id} className="rs-avoid">
              <div style={{ fontWeight: 700 }}>{item.name}</div>
              <div style={{ fontSize: '0.9em', opacity: variant === 'side' ? 0.8 : 1, color: variant === 'side' ? undefined : '#596173' }}>{num(data, [item.issuer, formatMonth(item.date, lang)].filter(Boolean).join(' · '))}</div>
            </div>
          ))}
        </div>
      );
    case 'awards':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4em' }}>
          {data.awards.filter((item) => item.title).map((item) => (
            <div key={item.id} className="rs-avoid">
              <div style={{ fontWeight: 700 }}>{item.title}</div>
              {(item.issuer || item.date) && <div style={{ fontSize: '0.9em', opacity: variant === 'side' ? 0.8 : 1, color: variant === 'side' ? undefined : '#596173' }}>{num(data, [item.issuer, formatMonth(item.date, lang)].filter(Boolean).join(' · '))}</div>}
              {item.description && <div style={{ fontSize: '0.92em' }}>{item.description}</div>}
            </div>
          ))}
        </div>
      );
    case 'languages':
      return (
        <div style={{ display: variant === 'side' ? 'grid' : 'flex', flexWrap: 'wrap', gap: variant === 'side' ? '0.3em' : '0.3em 1.4em' }}>
          {data.languages.filter((item) => item.name).map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em' }}>
              <span style={{ fontWeight: 600 }}>{item.name}</span>
              {item.level && <span style={{ opacity: 0.75 }}>{item.level}</span>}
            </div>
          ))}
        </div>
      );
  }
}

/* --------------------------------------------------------------------------
 * Templates
 * ------------------------------------------------------------------------ */

const SIDE_SECTIONS: SectionKey[] = ['skills', 'languages', 'certifications', 'awards'];

function ModernTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const side = visibleSections(data, SIDE_SECTIONS);
  const main = visibleSections(data).filter((key) => !side.includes(key));
  const p = data.personal;
  return (
    <div style={{ display: 'flow-root', minHeight: '297mm', background: 'linear-gradient(90deg, var(--rs-accent-soft) 0 33%, #fff 33%)' }}>
      <aside style={{ float: 'left', width: '33%', padding: 'var(--rs-margin) 1.6em var(--rs-margin) var(--rs-margin)', display: 'flex', flexDirection: 'column', gap: '1.5em' }}>
        {data.design.showPhoto && p.photo && <div style={{ display: 'flex', justifyContent: 'center' }}><Photo data={data} size="30mm" ring="3px solid #fff" /></div>}
        <div>
          <SideHeading>{data.language === 'bn' ? 'যোগাযোগ' : 'Contact'}</SideHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35em', fontSize: '0.92em', wordBreak: 'break-word' }}>
            {contactItems(data).map((item) => <div key={item}>{item}</div>)}
          </div>
        </div>
        {side.map((key) => (
          <section key={key}>
            <SideHeading>{labels[key]}</SideHeading>
            <SectionBody data={data} section={key} variant="side" />
          </section>
        ))}
      </aside>
      <main style={{ marginLeft: '33%', padding: 'var(--rs-margin) var(--rs-margin) var(--rs-margin) 1.8em', display: 'flex', flexDirection: 'column', gap: '1.35em' }}>
        <header className="rs-avoid">
          <h1 style={{ margin: 0, fontSize: '2.55em', lineHeight: 1.08, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>{p.fullName || 'Your Name'}</h1>
          {p.headline && <div style={{ marginTop: '0.3em', fontSize: '1.2em', fontWeight: 600, color: 'var(--rs-accent)' }}>{p.headline}</div>}
        </header>
        {main.map((key) => (
          <section key={key}>
            <MainHeading>{labels[key]}</MainHeading>
            <SectionBody data={data} section={key} />
          </section>
        ))}
      </main>
    </div>
  );
}

function SideHeading({ children }: { children: ReactNode }) {
  return <h2 className="rs-heading" style={{ margin: '0 0 0.6em', fontSize: '0.86em', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--rs-accent)' }}>{children}</h2>;
}

function MainHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="rs-heading" style={{ margin: '0 0 0.65em', display: 'flex', alignItems: 'center', gap: '0.6em', fontSize: '0.95em', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#0f172a' }}>
      {children}
      <span style={{ flex: 1, height: 1.5, background: 'var(--rs-accent-mid)' }} />
    </h2>
  );
}

function ClassicTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const p = data.personal;
  return (
    <div style={{ padding: 'var(--rs-margin)', display: 'flex', flexDirection: 'column', gap: '1.15em' }}>
      <header className="rs-avoid" style={{ textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '2.3em', fontWeight: 700, letterSpacing: '0.01em', color: '#111827' }}>{p.fullName || 'Your Name'}</h1>
        {p.headline && <div style={{ marginTop: '0.2em', fontSize: '1.1em', color: 'var(--rs-accent)', fontWeight: 600 }}>{p.headline}</div>}
        <div style={{ marginTop: '0.55em', fontSize: '0.92em', color: '#4b5263', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.2em 0.9em' }}>
          {contactItems(data).map((item) => <span key={item}>{item}</span>)}
        </div>
      </header>
      {visibleSections(data).map((key) => (
        <section key={key}>
          <h2 className="rs-heading" style={{ margin: '0 0 0.55em', paddingBottom: '0.25em', borderBottom: '1.5px solid var(--rs-accent)', fontSize: '1em', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--rs-accent)' }}>{labels[key]}</h2>
          <SectionBody data={data} section={key} />
        </section>
      ))}
    </div>
  );
}

function ExecutiveTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const p = data.personal;
  return (
    <div>
      <header className="rs-avoid" style={{ background: 'var(--rs-accent)', color: '#fff', padding: 'calc(var(--rs-margin) * 0.95) var(--rs-margin)', display: 'flex', alignItems: 'center', gap: '1.4em' }}>
        <Photo data={data} size="27mm" ring="3px solid rgba(255,255,255,.35)" />
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-merriweather), var(--font-bangla), Georgia, serif', fontSize: '2.35em', fontWeight: 700, lineHeight: 1.1 }}>{p.fullName || 'Your Name'}</h1>
          {p.headline && <div style={{ marginTop: '0.3em', fontSize: '1.12em', opacity: 0.92, letterSpacing: '0.02em' }}>{p.headline}</div>}
          <div style={{ marginTop: '0.7em', display: 'flex', flexWrap: 'wrap', gap: '0.2em 1.1em', fontSize: '0.9em', opacity: 0.9 }}>
            {contactItems(data).map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
      </header>
      <div style={{ padding: 'calc(var(--rs-margin) * 0.85) var(--rs-margin) var(--rs-margin)', display: 'flex', flexDirection: 'column', gap: '1.2em' }}>
        {visibleSections(data).map((key) => (
          <section key={key}>
            <h2 className="rs-heading" style={{ margin: '0 0 0.6em', fontFamily: 'var(--font-merriweather), var(--font-bangla), Georgia, serif', fontSize: '1.2em', fontWeight: 700, color: 'var(--rs-accent)', display: 'flex', alignItems: 'center', gap: '0.6em' }}>
              {labels[key]}<span style={{ flex: 1, height: 1, background: '#d6d9e2' }} />
            </h2>
            <SectionBody data={data} section={key} />
          </section>
        ))}
      </div>
    </div>
  );
}

function MinimalTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const p = data.personal;
  return (
    <div style={{ padding: 'calc(var(--rs-margin) * 1.1) calc(var(--rs-margin) * 1.1)', display: 'flex', flexDirection: 'column', gap: '1.5em' }}>
      <header className="rs-avoid" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5em', paddingBottom: '1.1em', borderBottom: '1px solid #e5e7eb' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.6em', fontWeight: 300, letterSpacing: '-0.02em', color: '#111827', lineHeight: 1.05 }}>{p.fullName || 'Your Name'}</h1>
          {p.headline && <div style={{ marginTop: '0.35em', fontSize: '1.08em', color: 'var(--rs-accent)', fontWeight: 500 }}>{p.headline}</div>}
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.88em', color: '#4b5263', display: 'flex', flexDirection: 'column', gap: '0.12em' }}>
          {contactItems(data).map((item) => <span key={item}>{item}</span>)}
        </div>
      </header>
      {visibleSections(data).map((key) => (
        <section key={key} style={{ display: 'flow-root' }}>
          <h2 className="rs-heading" style={{ float: 'left', width: '24%', margin: 0, fontSize: '0.82em', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#8a90a2', paddingTop: '0.2em' }}>{labels[key]}</h2>
          <div style={{ marginLeft: 'calc(24% + 1.2em)' }}><SectionBody data={data} section={key} /></div>
        </section>
      ))}
    </div>
  );
}

function CreativeTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const p = data.personal;
  const side = visibleSections(data, SIDE_SECTIONS);
  const main = visibleSections(data).filter((key) => !side.includes(key));
  return (
    <div>
      <header className="rs-avoid" style={{ position: 'relative', overflow: 'hidden', padding: 'var(--rs-margin)', paddingBottom: 'calc(var(--rs-margin) * 0.9)', background: 'linear-gradient(120deg, var(--rs-accent), color-mix(in srgb, var(--rs-accent) 55%, #0f172a))', color: '#fff', display: 'flex', alignItems: 'center', gap: '1.5em' }}>
        <div style={{ position: 'absolute', right: '-18mm', top: '-22mm', width: '70mm', height: '70mm', borderRadius: '50%', background: 'rgba(255,255,255,.08)' }} />
        <div style={{ position: 'absolute', right: '22mm', bottom: '-30mm', width: '48mm', height: '48mm', borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
        <Photo data={data} size="30mm" ring="4px solid rgba(255,255,255,.5)" />
        <div style={{ position: 'relative', minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '2.7em', fontWeight: 800, lineHeight: 1.03, letterSpacing: '-0.02em' }}>{p.fullName || 'Your Name'}</h1>
          {p.headline && <div style={{ marginTop: '0.35em', display: 'inline-block', background: 'rgba(255,255,255,.16)', padding: '0.2em 0.7em', borderRadius: '999px', fontWeight: 600 }}>{p.headline}</div>}
          <div style={{ marginTop: '0.75em', display: 'flex', flexWrap: 'wrap', gap: '0.2em 1em', fontSize: '0.9em', opacity: 0.92 }}>
            {contactItems(data).map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
      </header>
      <div style={{ display: 'flow-root', padding: 'calc(var(--rs-margin) * 0.85) var(--rs-margin) var(--rs-margin)' }}>
        <div style={{ float: 'left', width: side.length ? 'calc(69% - 1.8em)' : '100%', display: 'flex', flexDirection: 'column', gap: '1.3em' }}>
          {main.map((key) => (
            <section key={key}>
              <h2 className="rs-heading" style={{ margin: '0 0 0.6em', fontSize: '1.15em', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5em' }}>
                <span style={{ width: '0.55em', height: '0.55em', borderRadius: '0.15em', background: 'var(--rs-accent)', transform: 'rotate(45deg)' }} />{labels[key]}
              </h2>
              <SectionBody data={data} section={key} />
            </section>
          ))}
        </div>
        {side.length > 0 && (
          <div style={{ float: 'right', width: '31%', display: 'flex', flexDirection: 'column', gap: '1.3em' }}>
            {side.map((key) => (
              <section key={key} style={{ background: 'var(--rs-accent-soft)', borderRadius: '0.8em', padding: '0.9em 1em' }}>
                <SideHeading>{labels[key]}</SideHeading>
                <SectionBody data={data} section={key} variant="side" />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CompactTemplate({ data }: TemplateProps) {
  const labels = SECTION_LABELS[data.language];
  const p = data.personal;
  return (
    <div style={{ padding: 'calc(var(--rs-margin) * 0.8)', display: 'flex', flexDirection: 'column', gap: '0.8em', fontSize: '0.95em' }}>
      <header className="rs-avoid" style={{ display: 'flex', justifyContent: 'space-between', gap: '1em', alignItems: 'flex-start', borderBottom: '2.5px solid var(--rs-accent)', paddingBottom: '0.6em' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.05em', fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>{p.fullName || 'Your Name'}</h1>
          {p.headline && <div style={{ fontWeight: 600, color: 'var(--rs-accent)' }}>{p.headline}</div>}
        </div>
        <div style={{ fontSize: '0.88em', color: '#4b5263', display: 'grid', gridTemplateColumns: 'auto auto', gap: '0.05em 1.2em', textAlign: 'right' }}>
          {contactItems(data).map((item) => <span key={item}>{item}</span>)}
        </div>
      </header>
      {visibleSections(data).map((key) => (
        <section key={key}>
          <h2 className="rs-heading" style={{ margin: '0 0 0.35em', fontSize: '0.92em', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--rs-accent)', background: 'var(--rs-accent-soft)', padding: '0.18em 0.5em', borderRadius: '0.25em' }}>{labels[key]}</h2>
          <SectionBody data={data} section={key} variant="compact" />
        </section>
      ))}
    </div>
  );
}

const TEMPLATE_COMPONENTS: Record<ResumeData['design']['template'], (props: TemplateProps) => JSX.Element> = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  executive: ExecutiveTemplate,
  minimal: MinimalTemplate,
  creative: CreativeTemplate,
  compact: CompactTemplate,
};

/** Background painted behind every printed page so sidebars continue across pages. */
export function pageBackground(data: ResumeData) {
  return data.design.template === 'modern' ? `linear-gradient(90deg, ${hexToRgba(data.design.accentColor, 0.09)} 0 33%, #fff 33%)` : '#fff';
}

export function hexToRgba(hex: string, alpha: number) {
  const value = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] ?? '4f46e5';
  const int = parseInt(value, 16);
  return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
}
