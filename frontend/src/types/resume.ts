/**
 * Canonical resume document stored in `Resume.resumeDataJson`.
 * Keep in sync with `backend/src/resumes/resume-data.ts`.
 */
export type ResumeLanguage = 'en' | 'bn';

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'awards'
  | 'languages';

export type TemplateId = 'classic' | 'modern' | 'executive' | 'minimal' | 'creative' | 'compact';

export interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  location: string;
  startDate: string; // YYYY-MM or ''
  endDate: string; // YYYY-MM or ''
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  repoUrl: string;
  technologies: string[];
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface ResumeDesign {
  template: TemplateId;
  accentColor: string;
  font: 'inter' | 'lato' | 'merriweather' | 'garamond' | 'source-sans' | 'roboto-mono';
  fontScale: number; // 0.85 - 1.15
  lineHeight: number; // 1.2 - 1.8
  margin: number; // mm, 10 - 25
  showPhoto: boolean;
}

export interface ResumeData {
  version: 2;
  language: ResumeLanguage;
  personal: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    github: string;
    photo: string;
  };
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
  languages: LanguageItem[];
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
  design: ResumeDesign;
}
