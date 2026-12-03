import { randomUUID } from 'crypto';
import { ResumeData, SectionKey, TemplateId } from './resume-data';

export const SECTION_KEYS: SectionKey[] = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages'];
const TEMPLATES: TemplateId[] = ['classic', 'modern', 'executive', 'minimal', 'creative', 'compact'];
const FONTS = ['inter', 'lato', 'merriweather', 'garamond', 'source-sans', 'roboto-mono'] as const;

type Loose = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const str = (value: unknown, max = 2000) => (typeof value === 'string' ? value.slice(0, max) : typeof value === 'number' ? String(value) : '');
const id = (value: unknown) => (typeof value === 'string' && value ? value.slice(0, 64) : randomUUID());
const list = (value: unknown): Loose[] => (Array.isArray(value) ? value.filter((item) => item && typeof item === 'object').slice(0, 40) : []);
const lines = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((item) => str(item, 600)).slice(0, 20);
  return str(value, 4000).split(/\n+/).map((line) => line.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean).slice(0, 20);
};
const csv = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((item) => str(item, 80).trim()).filter(Boolean).slice(0, 60);
  return str(value, 3000).split(/[,;|\n]/).map((item) => item.trim()).filter(Boolean).slice(0, 60);
};
const clamp = (value: unknown, min: number, max: number, fallback: number) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};
/** Accepts YYYY-MM, YYYY, or free text such as "Jan 2022"; returns YYYY-MM / YYYY or the trimmed text. */
const date = (value: unknown) => str(value, 30).trim();

export function emptyResumeData(language: 'en' | 'bn' = 'en', template: TemplateId = 'modern'): ResumeData {
  return {
    version: 2,
    language,
    personal: { fullName: '', headline: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', photo: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    awards: [],
    languages: [],
    sectionOrder: [...SECTION_KEYS],
    hiddenSections: [],
    design: { template, accentColor: '#4f46e5', font: 'inter', fontScale: 1, lineHeight: 1.45, margin: 16, showPhoto: true },
  };
}

/** Converts any stored resume JSON (v1 demo format or v2) into a safe, complete v2 document. */
export function normalizeResumeData(raw: unknown): ResumeData {
  const input: Loose = raw && typeof raw === 'object' ? (raw as Loose) : {};
  const base = emptyResumeData(input.language === 'bn' ? 'bn' : 'en');
  const personal: Loose = input.personal || {};
  const design: Loose = input.design || {};

  const experience = list(input.experience ?? input.experiences).map((item) => ({
    id: id(item.id),
    position: str(item.position, 120),
    company: str(item.company, 120),
    location: str(item.location, 120),
    startDate: date(item.startDate),
    endDate: date(item.endDate),
    current: Boolean(item.current),
    bullets: item.bullets ? lines(item.bullets) : [...lines(item.responsibilities), ...lines(item.achievements)],
  }));

  const education = list(input.education).map((item) => ({
    id: id(item.id),
    institution: str(item.institution ?? item.institute, 160),
    degree: str(item.degree, 120),
    field: str(item.field ?? item.subject, 120),
    location: str(item.location, 120),
    startDate: date(item.startDate ?? item.startYear),
    endDate: date(item.endDate ?? item.endYear),
    grade: str(item.grade ?? item.gpa, 40),
    details: str(item.details, 1000),
  }));

  let skills: ResumeData['skills'];
  if (Array.isArray(input.skills)) {
    skills = list(input.skills).map((group) => ({ id: id(group.id), name: str(group.name, 60), items: csv(group.items) }));
  } else {
    const legacy: Loose = input.skills || {};
    skills = [
      { id: randomUUID(), name: base.language === 'bn' ? 'কারিগরি দক্ষতা' : 'Technical', items: csv(legacy.technical) },
      { id: randomUUID(), name: base.language === 'bn' ? 'সফট স্কিল' : 'Soft skills', items: csv(legacy.soft) },
    ].filter((group) => group.items.length);
  }

  const languages = Array.isArray(input.languages)
    ? list(input.languages).map((item) => ({ id: id(item.id), name: str(item.name, 60), level: str(item.level, 60) }))
    : csv(input.skills?.languages).map((name) => ({ id: randomUUID(), name, level: '' }));

  const awards = Array.isArray(input.awards)
    ? list(input.awards).map((item) => ({ id: id(item.id), title: str(item.title, 160), issuer: str(item.issuer, 120), date: date(item.date), description: str(item.description, 600) }))
    : lines(input.awards).map((title) => ({ id: randomUUID(), title, issuer: '', date: '', description: '' }));

  const order = (Array.isArray(input.sectionOrder) ? input.sectionOrder : []).filter((key: unknown): key is SectionKey => SECTION_KEYS.includes(key as SectionKey));
  const sectionOrder = [...new Set([...order, ...SECTION_KEYS])];
  const legacyTemplate = design.template === 'minimal' ? 'minimal' : design.template === 'creative' ? 'creative' : design.template === 'modern' ? 'modern' : undefined;

  return {
    version: 2,
    language: base.language,
    personal: {
      fullName: str(personal.fullName, 120),
      headline: str(personal.headline, 160),
      email: str(personal.email, 160),
      phone: str(personal.phone, 40),
      location: str(personal.location ?? personal.address, 160),
      website: str(personal.website ?? personal.portfolioUrl, 200),
      linkedin: str(personal.linkedin ?? personal.linkedinUrl, 200),
      github: str(personal.github ?? personal.githubUrl, 200),
      photo: typeof (personal.photo ?? personal.profileImage) === 'string' && /^data:image\/(png|jpe?g|webp);base64,/.test(personal.photo ?? personal.profileImage) ? (personal.photo ?? personal.profileImage).slice(0, 700_000) : '',
    },
    summary: str(input.summary, 3000),
    experience,
    education,
    skills,
    projects: list(input.projects).map((item) => ({
      id: id(item.id),
      name: str(item.name ?? item.title, 160),
      role: str(item.role, 120),
      url: str(item.url ?? item.liveUrl, 200),
      repoUrl: str(item.repoUrl ?? item.githubUrl, 200),
      technologies: csv(item.technologies),
      bullets: item.bullets ? lines(item.bullets) : lines(item.description),
    })),
    certifications: list(input.certifications).map((item) => ({ id: id(item.id), name: str(item.name, 160), issuer: str(item.issuer, 120), date: date(item.date), url: str(item.url, 200) })),
    awards,
    languages,
    sectionOrder,
    hiddenSections: (Array.isArray(input.hiddenSections) ? input.hiddenSections : []).filter((key: unknown): key is SectionKey => SECTION_KEYS.includes(key as SectionKey)),
    design: {
      template: TEMPLATES.includes(design.template) ? design.template : legacyTemplate || base.design.template,
      accentColor: /^#[0-9a-f]{6}$/i.test(design.accentColor ?? design.themeColor) ? (design.accentColor ?? design.themeColor) : base.design.accentColor,
      font: FONTS.includes(design.font) ? design.font : design.font === 'serif' ? 'merriweather' : base.design.font,
      fontScale: clamp(design.fontScale, 0.85, 1.15, 1),
      lineHeight: clamp(design.lineHeight, 1.2, 1.8, 1.45),
      margin: clamp(design.margin, 10, 25, 16),
      showPhoto: design.showPhoto !== false,
    },
  };
}
