import type { AwardItem, CertificationItem, EducationItem, ExperienceItem, LanguageItem, ProjectItem, ResumeData, SectionKey, SkillGroup, TemplateId } from '@/types/resume';
import { uid } from './utils';

export const SECTION_KEYS: SectionKey[] = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages'];

export const SECTION_LABELS: Record<'en' | 'bn', Record<SectionKey, string>> = {
  en: { summary: 'Profile', experience: 'Experience', education: 'Education', skills: 'Skills', projects: 'Projects', certifications: 'Certifications', awards: 'Awards', languages: 'Languages' },
  bn: { summary: 'পেশাগত সারসংক্ষেপ', experience: 'কর্ম অভিজ্ঞতা', education: 'শিক্ষাগত যোগ্যতা', skills: 'দক্ষতা', projects: 'প্রকল্প', certifications: 'সনদপত্র', awards: 'পুরস্কার ও স্বীকৃতি', languages: 'ভাষা' },
};

export const UI_LABELS = {
  en: { present: 'Present', contact: 'Contact', gpa: 'Result' },
  bn: { present: 'বর্তমান', contact: 'যোগাযোগ', gpa: 'ফলাফল' },
};

export const TEMPLATES: Array<{ id: TemplateId; name: string; description: string; tags: string[] }> = [
  { id: 'modern', name: 'Modern', description: 'Two-column layout with a tinted sidebar for skills and contact details.', tags: ['Popular', 'Photo'] },
  { id: 'classic', name: 'Classic', description: 'Timeless single column. The safest choice for strict ATS systems.', tags: ['ATS-safe'] },
  { id: 'executive', name: 'Executive', description: 'Bold header band and refined serif headings for senior roles.', tags: ['Senior'] },
  { id: 'minimal', name: 'Minimal', description: 'Airy layout with section labels in a left gutter. Quietly elegant.', tags: ['Clean'] },
  { id: 'creative', name: 'Creative', description: 'Colourful header with photo — ideal for design and marketing roles.', tags: ['Photo', 'Bold'] },
  { id: 'compact', name: 'Compact', description: 'Dense, efficient layout that fits more on a single page.', tags: ['1-page', 'ATS-safe'] },
];

export const ACCENT_COLORS = ['#4f46e5', '#2563eb', '#0891b2', '#0f766e', '#15803d', '#b45309', '#be123c', '#9333ea', '#334155', '#111827'];

export const FONTS: Array<{ id: ResumeData['design']['font']; name: string; css: string }> = [
  { id: 'inter', name: 'Inter', css: 'var(--font-inter), var(--font-bangla), sans-serif' },
  { id: 'source-sans', name: 'Source Sans', css: 'var(--font-source), var(--font-bangla), sans-serif' },
  { id: 'lato', name: 'Lato', css: 'var(--font-lato), var(--font-bangla), sans-serif' },
  { id: 'merriweather', name: 'Merriweather', css: 'var(--font-merriweather), var(--font-bangla), serif' },
  { id: 'garamond', name: 'EB Garamond', css: 'var(--font-garamond), var(--font-bangla), serif' },
  { id: 'roboto-mono', name: 'Roboto Mono', css: 'var(--font-mono), var(--font-bangla), monospace' },
];

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bn: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
};
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const toBnDigits = (value: string) => value.replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);

export function formatMonth(value: string, language: 'en' | 'bn') {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  const output = match ? `${MONTHS[language][Number(match[2]) - 1] || ''} ${match[1]}`.trim() : value;
  return language === 'bn' ? toBnDigits(output) : output;
}

export function formatRange(start: string, end: string, current: boolean, language: 'en' | 'bn') {
  const from = formatMonth(start, language);
  const to = current ? UI_LABELS[language].present : formatMonth(end, language);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

export function emptyResume(language: 'en' | 'bn' = 'en', template: TemplateId = 'modern'): ResumeData {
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

export const factories = {
  experience: (): ExperienceItem => ({ id: uid(), position: '', company: '', location: '', startDate: '', endDate: '', current: false, bullets: [''] }),
  education: (): EducationItem => ({ id: uid(), institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', grade: '', details: '' }),
  skills: (): SkillGroup => ({ id: uid(), name: '', items: [] }),
  projects: (): ProjectItem => ({ id: uid(), name: '', role: '', url: '', repoUrl: '', technologies: [], bullets: [''] }),
  certifications: (): CertificationItem => ({ id: uid(), name: '', issuer: '', date: '', url: '' }),
  awards: (): AwardItem => ({ id: uid(), title: '', issuer: '', date: '', description: '' }),
  languages: (): LanguageItem => ({ id: uid(), name: '', level: '' }),
};

/** Strip protocol for display: "https://www.linkedin.com/in/x" → "linkedin.com/in/x". */
export const prettyUrl = (value: string) => value.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');

export function hasContent(data: ResumeData, key: SectionKey) {
  switch (key) {
    case 'summary': return Boolean(data.summary.trim());
    case 'experience': return data.experience.some((item) => item.position || item.company);
    case 'education': return data.education.some((item) => item.institution || item.degree);
    case 'skills': return data.skills.some((group) => group.items.length);
    case 'projects': return data.projects.some((item) => item.name);
    case 'certifications': return data.certifications.some((item) => item.name);
    case 'awards': return data.awards.some((item) => item.title);
    case 'languages': return data.languages.some((item) => item.name);
  }
}

/** Rough completeness used for the progress meter in the builder. */
export function completeness(data: ResumeData) {
  const checks = [
    Boolean(data.personal.fullName), Boolean(data.personal.email), Boolean(data.personal.phone), Boolean(data.personal.headline),
    data.summary.trim().split(/\s+/).length >= 25,
    data.experience.length > 0 || data.projects.length > 0,
    data.experience.every((item) => item.bullets.filter((bullet) => bullet.trim()).length >= 2),
    data.education.length > 0,
    data.skills.reduce((sum, group) => sum + group.items.length, 0) >= 5,
    Boolean(data.personal.linkedin || data.personal.github || data.personal.website),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
