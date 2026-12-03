/**
 * Infers a structured candidate profile (role, years, seniority, skills,
 * domain…) from a possibly incomplete resume.
 */
import type { EducationItem, ExperienceItem, ProjectItem, ResumeData } from '../../resumes/resume-data';
import { canonKey, findSkillsInText, matchRole, roleFromSkills, RoleProfile, SKILL_DISPLAY } from './skills-catalog';
import { clean, currentMonthIndex, monthIndex, parseYearMonth, titleCase, uniqCi } from './text';

export type Seniority = 'entry' | 'mid' | 'senior' | 'lead';

export interface CandidateProfile {
  name: string;
  firstName: string;
  role: RoleProfile | null;
  /** Display title in English, e.g. "Software Engineer". */
  roleTitle: string;
  /** Display title in Bangla (falls back to the English title). */
  roleTitleBn: string;
  years: number | null;
  seniority: Seniority;
  isFresher: boolean;
  skills: string[];
  topSkills: string[];
  experience: ExperienceItem[];
  latest: ExperienceItem | null;
  bullets: string[];
  education: EducationItem | null;
  degreeText: string;
  projects: ProjectItem[];
  domain: { en: string; bn: string } | null;
  certifications: string[];
}

export interface ProfileOverrides {
  jobRole?: string;
  yearsExperience?: number | null;
  skills?: string[];
}

const arr = <T>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);

export function resumeSkills(resume?: Partial<ResumeData>): string[] {
  if (!resume) return [];
  const fromGroups = arr(resume.skills).flatMap((g) => arr(g?.items));
  const fromProjects = arr(resume.projects).flatMap((p) => arr(p?.technologies));
  return uniqCi([...fromGroups, ...fromProjects].map((s) => clean(String(s ?? ''))).filter(Boolean));
}

export function experienceBullets(resume?: Partial<ResumeData>): string[] {
  return arr(resume?.experience).flatMap((e) => arr(e?.bullets)).map((b) => clean(String(b ?? ''))).filter(Boolean);
}

export function allBullets(resume?: Partial<ResumeData>): string[] {
  return [...experienceBullets(resume), ...arr(resume?.projects).flatMap((p) => arr(p?.bullets)).map((b) => clean(String(b ?? ''))).filter(Boolean)];
}

/** Sorted (newest first) experience entries that have any content. */
export function sortedExperience(resume?: Partial<ResumeData>): ExperienceItem[] {
  const items = arr(resume?.experience).filter((e) => e && (clean(e.position) || clean(e.company) || arr(e.bullets).length));
  return [...items].sort((a, b) => {
    const ea = a.current ? Infinity : monthIndexOrZero(a.endDate || a.startDate);
    const eb = b.current ? Infinity : monthIndexOrZero(b.endDate || b.startDate);
    if (ea !== eb) return eb - ea;
    return monthIndexOrZero(b.startDate) - monthIndexOrZero(a.startDate);
  });
}

function monthIndexOrZero(v: string | undefined): number {
  const ym = parseYearMonth(v);
  return ym ? monthIndex(ym) : 0;
}

/** Total years of experience from merged date ranges (overlaps counted once). */
export function yearsFromExperience(resume?: Partial<ResumeData>, now: Date = new Date()): number | null {
  const nowIdx = currentMonthIndex(now);
  const ranges: Array<[number, number]> = [];
  for (const e of arr(resume?.experience)) {
    const s = parseYearMonth(e?.startDate);
    if (!s) continue;
    const end = e.current || !clean(e.endDate) ? nowIdx : (() => {
      const ym = parseYearMonth(e.endDate);
      return ym ? monthIndex(ym) : nowIdx;
    })();
    const start = monthIndex(s);
    if (end >= start) ranges.push([start, Math.min(end, nowIdx) + 1]);
  }
  if (!ranges.length) return null;
  ranges.sort((a, b) => a[0] - b[0]);
  let total = 0;
  let [cs, ce] = ranges[0];
  for (const [s, e] of ranges.slice(1)) {
    if (s <= ce) ce = Math.max(ce, e);
    else {
      total += ce - cs;
      [cs, ce] = [s, e];
    }
  }
  total += ce - cs;
  return Math.round((total / 12) * 10) / 10;
}

export function seniorityFor(years: number | null, title: string): Seniority {
  const t = title.toLowerCase();
  if (/\b(intern|trainee|fresher|graduate|junior|jr|entry|apprentice|assistant)\b/.test(t) && (years ?? 0) < 3) return 'entry';
  if (/\b(head|director|principal|chief|vp|cto|ceo|coo|cfo|lead|manager)\b/.test(t) && (years ?? 0) >= 6) return 'lead';
  if (/\b(senior|sr)\b/.test(t) && (years ?? 0) >= 3) return (years ?? 0) >= 10 ? 'lead' : 'senior';
  const y = years ?? 0;
  if (y < 2) return 'entry';
  if (y < 5) return 'mid';
  if (y < 10) return 'senior';
  return 'lead';
}

const DOMAINS: Array<{ re: RegExp; en: string; bn: string }> = [
  { re: /\b(fintech|bkash|nagad|rocket|payment|payments|mobile financial|mfs|wallet|upay)\b|পেমেন্ট/gi, en: 'fintech and digital payments', bn: 'ফিনটেক ও ডিজিটাল পেমেন্ট' },
  { re: /\b(bank|banking|loan|loans|credit card|deposit|branch banking)\b|ব্যাংক/gi, en: 'banking and financial services', bn: 'ব্যাংকিং ও আর্থিক সেবা' },
  { re: /\b(e-?commerce|daraz|chaldal|marketplace|online shop|online store|shopify|woocommerce|checkout)\b|ই-কমার্স/gi, en: 'e-commerce', bn: 'ই-কমার্স' },
  { re: /\b(hospital|clinic|patients?|healthcare|health care|medical|pharma\w*|diagnostic)\b|হাসপাতাল|রোগী/gi, en: 'healthcare', bn: 'স্বাস্থ্যসেবা' },
  { re: /\b(school|college|university|students?|edtech|e-?learning|lms|classroom|curriculum)\b|শিক্ষার্থী|বিদ্যালয়/gi, en: 'education', bn: 'শিক্ষা' },
  { re: /\b(garments?|apparel|rmg|textiles?|knit|woven|denim|buyers?|bgmea)\b|গার্মেন্টস|পোশাক/gi, en: 'the RMG and apparel sector', bn: 'তৈরি পোশাক খাত' },
  { re: /\b(ngo|donors?|unicef|undp|brac|usaid|beneficiar(y|ies)|humanitarian|rohingya|community development)\b|এনজিও|উপকারভোগী/gi, en: 'the development sector', bn: 'উন্নয়ন খাত' },
  { re: /\b(telecom|telco|grameenphone|robi|banglalink|teletalk|isp|broadband)\b|টেলিকম/gi, en: 'telecommunications', bn: 'টেলিযোগাযোগ' },
  { re: /\b(logistics|courier|delivery|pathao|redx|steadfast|freight|warehouse|shipping)\b|লজিস্টিকস/gi, en: 'logistics', bn: 'লজিস্টিকস' },
  { re: /\b(saas|b2b software|crm platform|subscription)\b/gi, en: 'SaaS', bn: 'সাস (SaaS)' },
  { re: /\b(fmcg|consumer goods|unilever|nestle|pran|square consumer|retail chain|distribution house)\b/gi, en: 'FMCG', bn: 'এফএমসিজি' },
  { re: /\b(construction|real estate|building projects?|apartment|bridge|roads?)\b|নির্মাণ/gi, en: 'construction and infrastructure', bn: 'নির্মাণ ও অবকাঠামো' },
];

export function detectDomain(text: string): { en: string; bn: string } | null {
  let best: { en: string; bn: string; count: number } | null = null;
  for (const d of DOMAINS) {
    const count = (text.match(d.re) || []).length;
    if (count >= 2 && (!best || count > best.count)) best = { en: d.en, bn: d.bn, count };
  }
  return best ? { en: best.en, bn: best.bn } : null;
}

export function degreeText(edu: EducationItem | null): string {
  if (!edu) return '';
  const degree = clean(edu.degree);
  const field = clean(edu.field);
  if (!degree) return field;
  if (!field || degree.toLowerCase().includes(field.toLowerCase())) return degree;
  return `${degree} in ${field}`;
}

function latestEducation(resume?: Partial<ResumeData>): EducationItem | null {
  const items = arr(resume?.education).filter((e) => e && (clean(e.degree) || clean(e.institution)));
  if (!items.length) return null;
  return [...items].sort((a, b) => monthIndexOrZero(b.endDate || b.startDate) - monthIndexOrZero(a.endDate || a.startDate))[0];
}

/** Cleans a role string supplied by the user ("senior software engineer" → "Senior Software Engineer"). */
export function displayRole(raw: string): string {
  const t = clean(raw).replace(/[.,;:]+$/, '');
  if (!t) return '';
  if (/[ঀ-৿]/.test(t)) return t;
  return /[A-Z]/.test(t) && t !== t.toUpperCase() ? t : titleCase(t);
}

export function buildProfile(resume?: Partial<ResumeData>, overrides: ProfileOverrides = {}): CandidateProfile {
  const experience = sortedExperience(resume);
  const latest = experience[0] ?? null;
  const personal = resume?.personal;
  const name = clean(personal?.fullName);
  const headline = clean(personal?.headline);
  const latestTitle = clean(latest?.position);

  const skills = uniqCi([...(overrides.skills ?? []).map((s) => clean(s)).filter(Boolean), ...resumeSkills(resume)]);

  const roleQuery = clean(overrides.jobRole) || headline || latestTitle;
  let role = matchRole(clean(overrides.jobRole))?.role ?? null;
  if (!role && !clean(overrides.jobRole)) role = matchRole(headline)?.role ?? matchRole(latestTitle)?.role ?? null;
  if (!role) role = roleFromSkills(skills);

  let roleTitle = displayRole(clean(overrides.jobRole) || (headline && headline.split(/\s+/).length <= 6 ? headline : '') || latestTitle);
  if (!roleTitle && role) roleTitle = role.title;
  if (!roleTitle) roleTitle = 'Professional';
  const roleTitleBn = /[ঀ-৿]/.test(roleTitle) ? roleTitle : role && (!roleQuery || matchRole(roleQuery)?.score === 100 || roleQuery.toLowerCase() === role.title.toLowerCase()) ? role.titleBn : roleTitle;

  const computedYears = yearsFromExperience(resume);
  const years = overrides.yearsExperience != null && Number.isFinite(overrides.yearsExperience) && overrides.yearsExperience >= 0
    ? overrides.yearsExperience
    : computedYears;
  const isFresher = experience.length === 0 && (years == null || years < 0.5);
  const seniority = isFresher ? 'entry' : seniorityFor(years, `${clean(overrides.jobRole)} ${latestTitle}`);

  // Rank skills: those relevant to the role first, keeping user order otherwise.
  const roleKeys = new Set((role?.technical ?? []).map(canonKey));
  const given = (overrides.skills ?? []).map((s) => clean(s)).filter(Boolean);
  // Evidence first: skills actually used in bullets, then role-relevant skills, then the rest.
  const evidenceKeys = new Set(findSkillsInText([...experienceBullets(resume), ...arr(resume?.projects).flatMap((p) => arr(p?.bullets))].join(' ')).keys());
  const rank = (s: string) => (evidenceKeys.has(canonKey(s)) ? 2 : 0) + (roleKeys.has(canonKey(s)) ? 1 : 0);
  const ranked = given.length
    ? uniqCi(given)
    : skills.map((s, i) => ({ s, i, r: rank(s) })).sort((a, b) => b.r - a.r || a.i - b.i).map((x) => x.s);
  const topSkills = ranked.slice(0, 5).map((s) => SKILL_DISPLAY.get(canonKey(s)) ?? s);

  const bullets = experienceBullets(resume);
  const projects = arr(resume?.projects).filter((p) => p && clean(p.name));
  const corpus = [
    ...experience.map((e) => `${e.company} ${e.position} ${arr(e.bullets).join(' ')}`),
    ...projects.map((p) => `${p.name} ${arr(p.bullets).join(' ')}`),
    clean(resume?.summary),
  ].join(' ');
  const education = latestEducation(resume);

  return {
    name,
    firstName: name.split(' ')[0] ?? '',
    role,
    roleTitle,
    roleTitleBn,
    years,
    seniority,
    isFresher,
    skills,
    topSkills,
    experience,
    latest,
    bullets,
    education,
    degreeText: degreeText(education),
    projects,
    domain: detectDomain(corpus),
    certifications: arr(resume?.certifications).map((c) => clean(c?.name)).filter(Boolean),
  };
}
