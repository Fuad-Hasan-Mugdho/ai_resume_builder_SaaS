/**
 * Skill recommendations based on the target role, the user's current
 * skills and (optionally) a job description.
 */
import type { ResumeData } from '../../resumes/resume-data';
import { extractJobTitle, extractKeywords, extractSoftSkills } from './keywords';
import { resumeSkills, sortedExperience } from './profile';
import { canonKey, matchRole, roleFromSkills, RoleProfile } from './skills-catalog';
import { clean, uniqCi } from './text';

export interface SkillRecommendation {
  technical: string[];
  soft: string[];
  jobTitles: string[];
  matchedRole: string | null;
}

const GENERIC_TECHNICAL = ['MS Office', 'Excel', 'Google Workspace', 'Data Analysis', 'Project Management', 'Report Writing', 'Presentation Skills', 'CRM'];
const GENERIC_SOFT = ['Communication', 'Teamwork', 'Problem Solving', 'Time Management', 'Adaptability', 'Attention to Detail'];

export function resolveRole(input: { jobRole?: string; jobDescription?: string; resume?: Partial<ResumeData>; skills?: string[] }): RoleProfile | null {
  const byRole = matchRole(input.jobRole);
  if (byRole) return byRole.role;
  if (clean(input.jobDescription)) {
    const title = extractJobTitle(input.jobDescription);
    const byTitle = title ? matchRole(title) : null;
    if (byTitle) return byTitle.role;
  }
  const headline = clean(input.resume?.personal?.headline);
  const latest = sortedExperience(input.resume)[0];
  const byResume = matchRole(headline) ?? matchRole(latest?.position);
  if (byResume) return byResume.role;
  if (clean(input.jobDescription)) {
    const fromJd = roleFromSkills(extractKeywords(input.jobDescription ?? '', 30));
    if (fromJd) return fromJd;
  }
  return roleFromSkills([...(input.skills ?? []), ...resumeSkills(input.resume)]);
}

export function recommendSkills(input: {
  jobRole?: string;
  currentSkills?: string[];
  jobDescription?: string;
  resume?: Partial<ResumeData>;
}): SkillRecommendation {
  const current = [...(input?.currentSkills ?? []), ...resumeSkills(input?.resume)];
  const have = new Set(current.map(canonKey));
  const role = resolveRole({ jobRole: input?.jobRole, jobDescription: input?.jobDescription, resume: input?.resume, skills: input?.currentSkills });
  const jd = clean(input?.jobDescription);

  const jdSkills = jd ? extractKeywords(input.jobDescription ?? '', 30) : [];
  const roleTech = role?.technical ?? GENERIC_TECHNICAL;
  const roleKeys = new Set(roleTech.map(canonKey));
  // JD skills first (those also typical for the role ranked higher), then the role catalogue.
  const jdOrdered = [...jdSkills.filter((s) => roleKeys.has(canonKey(s))), ...jdSkills.filter((s) => !roleKeys.has(canonKey(s)))];
  const technical = uniqByKey([...jdOrdered, ...roleTech]).filter((s) => !have.has(canonKey(s))).slice(0, jd ? 15 : 12);

  const jdSoft = jd ? extractSoftSkills(jd) : [];
  const soft = uniqByKey([...jdSoft, ...(role?.soft ?? GENERIC_SOFT)])
    .filter((s) => !have.has(canonKey(s)))
    .slice(0, 6);

  const currentTitle = clean(input?.jobRole).toLowerCase();
  const jobTitles = (role?.jobTitles ?? []).filter((t) => t.toLowerCase() !== currentTitle).slice(0, 6);

  return { technical, soft, jobTitles, matchedRole: role?.title ?? null };
}

function uniqByKey(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of uniqCi(items)) {
    const k = canonKey(s);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}
