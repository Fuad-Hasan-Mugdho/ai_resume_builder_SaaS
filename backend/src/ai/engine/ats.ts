/**
 * ATS (applicant tracking system) analysis: keyword match, structure,
 * readability and completeness, with concrete prioritised suggestions.
 */
import type { ResumeData } from '../../resumes/resume-data';
import { extractJobTitle, extractKeywords } from './keywords';
import { BUZZWORDS, FIRST_PERSON_RE, startsWithActionVerb } from './lexicon';
import { allBullets, resumeSkills, yearsFromExperience } from './profile';
import { resolveRole } from './skills';
import { canonKey, findSkillsInText, matchRole, RoleProfile, SKILL_DISPLAY } from './skills-catalog';
import { clean, currentMonthIndex, escapeRegExp, hasDigit, joinList, monthIndex, parseYearMonth, termRegex, wordCount } from './text';

export interface AtsCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
}

export interface AtsBreakdown {
  keywordMatch: number;
  formattingQuality: number;
  readability: number;
  experienceRelevance: number;
  skillMatch: number;
  resumeLength: number;
  sectionCompleteness: number;
}

export interface AtsReport {
  overallScore: number;
  grade: 'Excellent' | 'Good' | 'Fair' | 'Needs work';
  breakdown: AtsBreakdown;
  matchedKeywords: string[];
  missingKeywords: string[];
  checks: AtsCheck[];
  suggestions: string[];
  wordCount: number;
}

const arr = <T>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Flattens every user-visible text field of the resume. */
export function resumeToText(resume: Partial<ResumeData>): string {
  const p = resume.personal;
  const parts: string[] = [
    clean(p?.fullName),
    clean(p?.headline),
    clean(p?.location),
    clean(resume.summary),
    ...arr(resume.experience).flatMap((e) => [clean(e?.position), clean(e?.company), clean(e?.location), ...arr(e?.bullets).map((b) => clean(b))]),
    ...arr(resume.education).flatMap((e) => [clean(e?.degree), clean(e?.field), clean(e?.institution), clean(e?.grade), clean(e?.details)]),
    ...arr(resume.skills).flatMap((g) => [clean(g?.name), ...arr(g?.items).map((s) => clean(s))]),
    ...arr(resume.projects).flatMap((pr) => [clean(pr?.name), clean(pr?.role), ...arr(pr?.technologies), ...arr(pr?.bullets).map((b) => clean(b))]),
    ...arr(resume.certifications).flatMap((c) => [clean(c?.name), clean(c?.issuer)]),
    ...arr(resume.awards).flatMap((a) => [clean(a?.title), clean(a?.issuer), clean(a?.description)]),
    ...arr(resume.languages).flatMap((l) => [clean(l?.name), clean(l?.level)]),
  ];
  return parts.filter(Boolean).join('\n');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function phoneStatus(phone: string): 'valid' | 'invalid' | 'missing' {
  if (!clean(phone)) return 'missing';
  const digits = phone.replace(/[^\d]/g, '');
  if (/^(?:88)?01[3-9]\d{8}$/.test(digits)) return 'valid';
  if (digits.length >= 8 && digits.length <= 15 && !/[a-z]/i.test(phone)) return 'valid';
  return 'invalid';
}

export function analyzeAts(input: { resume: Partial<ResumeData>; jobDescription?: string }): AtsReport {
  const resume: Partial<ResumeData> = input?.resume ?? {};
  const rawJd = input?.jobDescription ?? '';
  const jd = clean(rawJd);
  const text = resumeToText(resume);
  const totalWords = wordCount(text);
  const personal = resume.personal;
  const experience = arr(resume.experience).filter((e) => e && (clean(e.position) || clean(e.company) || arr(e.bullets).some((b) => clean(b))));
  const education = arr(resume.education).filter((e) => e && (clean(e.degree) || clean(e.institution)));
  const projects = arr(resume.projects).filter((p) => p && clean(p.name));
  const skills = resumeSkills(resume);
  const skillKeys = new Set(skills.map(canonKey));
  const bullets = allBullets(resume);
  const expBullets = experience.flatMap((e) => arr(e.bullets).map((b) => clean(b)).filter(Boolean));
  const summary = clean(resume.summary);
  const nowIdx = currentMonthIndex();
  const hasContent = totalWords > 0;

  /* ---------------- Keywords ---------------- */
  const role: RoleProfile | null = resolveRole({ jobDescription: rawJd, resume, skills });
  const targetRole = jd ? (matchRole(extractJobTitle(rawJd))?.role ?? role) : role;
  const keywords = jd ? extractKeywords(rawJd, 25) : (targetRole?.technical ?? []).slice(0, 15);
  const textSkillKeys = new Set(findSkillsInText(text).keys());
  const lowerAll = text.toLowerCase();
  const has = (kw: string) => {
    const k = canonKey(kw);
    if (skillKeys.has(k) || textSkillKeys.has(k) || termRegex(kw).test(lowerAll)) return true;
    // Loose match for multi-word phrases: "Unit Testing" ≈ "wrote unit tests".
    const parts = kw.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    return parts.length >= 2 && parts.every((w) => new RegExp(`\\b${escapeRegExp(w.slice(0, Math.max(4, w.length - 3)))}`).test(lowerAll));
  };
  const matchedKeywords = keywords.filter(has);
  const missingKeywords = keywords.filter((k) => !has(k)).slice(0, 15);

  let keywordMatch = 0;
  if (keywords.length && hasContent) {
    // Top-ranked keywords weigh more.
    let total = 0;
    let got = 0;
    keywords.forEach((k, i) => {
      const w = i < 10 ? 1 : 0.6;
      total += w;
      if (has(k)) got += w;
    });
    const ratio = jd ? got / total : got / Math.min(total, 9);
    keywordMatch = clamp(100 * (1 - Math.pow(1 - Math.min(1, ratio), 1.5)));
  } else if (hasContent) {
    keywordMatch = 50;
  }

  /* ---------------- Skill match ---------------- */
  const skillTargets = keywords.filter((k) => SKILL_DISPLAY.has(canonKey(k)));
  let skillMatch = 0;
  if (skills.length) {
    if (skillTargets.length) {
      const inSkills = skillTargets.filter((k) => skillKeys.has(canonKey(k)) || textSkillKeys.has(canonKey(k))).length;
      const denom = jd ? skillTargets.length : Math.min(skillTargets.length, 8);
      skillMatch = clamp(100 * (1 - Math.pow(1 - Math.min(1, inSkills / denom), 1.6)));
    } else {
      skillMatch = clamp(40 + skills.length * 5);
    }
    if (skills.length < 5) skillMatch = clamp(skillMatch * 0.8);
  }

  /* ---------------- Experience relevance ---------------- */
  let experienceRelevance = 0;
  if (experience.length || projects.length) {
    let titleFit = 0.4;
    if (targetRole) {
      for (const e of experience.slice(0, 3)) {
        const r = matchRole(e.position)?.role;
        if (r?.id === targetRole.id) titleFit = Math.max(titleFit, 1);
        else if (r && r.family === targetRole.family) titleFit = Math.max(titleFit, 0.75);
      }
    } else titleFit = 0.6;
    if (!experience.length) titleFit = Math.min(titleFit, 0.5);
    const workText = [...expBullets, ...projects.flatMap((p) => arr(p.bullets)), ...experience.map((e) => e.position)].join(' ').toLowerCase();
    const kwInWork = keywords.length ? keywords.filter((k) => termRegex(k).test(workText)).length / Math.min(keywords.length, jd ? keywords.length : 8) : 0.5;
    const years = yearsFromExperience(resume) ?? 0;
    const req = /(\d{1,2})\s*\+?\s*(?:-\s*\d+\s*)?years?/i.exec(jd);
    const reqYears = req ? Number(req[1]) : 0;
    const yearsFit = reqYears ? Math.min(1, years / reqYears) : years > 0 ? 1 : 0.5;
    experienceRelevance = clamp(100 * (0.4 * titleFit + 0.4 * Math.min(1, kwInWork * 1.6) + 0.2 * yearsFit));
  }

  /* ---------------- Checks ---------------- */
  const checks: AtsCheck[] = [];
  const add = (id: string, label: string, status: AtsCheck['status'], message: string) => checks.push({ id, label, status, message });

  const email = clean(personal?.email);
  if (!email) add('contact-email', 'Email address', 'fail', 'Add a professional email address so recruiters can reach you.');
  else if (!EMAIL_RE.test(email)) add('contact-email', 'Email address', 'warn', `“${email}” does not look like a valid email address.`);
  else add('contact-email', 'Email address', 'pass', 'Email address is present and valid.');

  const ph = phoneStatus(personal?.phone ?? '');
  if (ph === 'missing') add('contact-phone', 'Phone number', 'fail', 'Add a phone number (e.g. +880 1XXX-XXXXXX).');
  else if (ph === 'invalid') add('contact-phone', 'Phone number', 'warn', 'Phone number looks incomplete — use the full number with country code (+880).');
  else add('contact-phone', 'Phone number', 'pass', 'Phone number is present and valid.');

  const linkedin = clean(personal?.linkedin);
  if (!linkedin) add('linkedin', 'LinkedIn profile', 'warn', 'Add your LinkedIn URL — most recruiters check it.');
  else if (!/linkedin\.com\//i.test(linkedin) && !/^[\w-]{3,}$/.test(linkedin)) add('linkedin', 'LinkedIn profile', 'warn', 'Use your full LinkedIn profile URL (linkedin.com/in/your-name).');
  else add('linkedin', 'LinkedIn profile', 'pass', 'LinkedIn profile is included.');

  const sw = wordCount(summary);
  if (!sw) add('summary-length', 'Professional summary', 'fail', 'Add a 2–4 sentence summary (30–90 words) tailored to the role.');
  else if (sw < 30) add('summary-length', 'Professional summary', 'warn', `Summary is ${sw} words — expand it to 30–90 words with your role, experience and top skills.`);
  else if (sw > 90) add('summary-length', 'Professional summary', 'warn', `Summary is ${sw} words — trim it to 90 words or fewer.`);
  else add('summary-length', 'Professional summary', 'pass', `Summary length is good (${sw} words).`);

  if (!experience.length) {
    add('experience-dates', 'Experience dates', projects.length ? 'warn' : 'fail', projects.length ? 'No work experience listed — internships, freelance work or volunteering also count.' : 'Add work experience, internships or projects.');
  } else {
    const missing = experience.filter((e) => !parseYearMonth(e.startDate) || (!e.current && !parseYearMonth(e.endDate)));
    if (missing.length) add('experience-dates', 'Experience dates', 'warn', `${missing.length} ${missing.length === 1 ? 'role is' : 'roles are'} missing start or end dates (${joinList(missing.slice(0, 2).map((e) => clean(e.position) || clean(e.company) || 'untitled'))}).`);
    else add('experience-dates', 'Experience dates', 'pass', 'Every role has start and end dates.');
  }

  {
    const problems: string[] = [];
    for (const e of experience) {
      const s = parseYearMonth(e.startDate);
      const en = parseYearMonth(e.endDate);
      if (s && monthIndex(s) > nowIdx) problems.push(`${clean(e.position) || 'A role'} starts in the future`);
      if (en && monthIndex(en) > nowIdx && !e.current) problems.push(`${clean(e.position) || 'A role'} ends in the future`);
      if (s && en && monthIndex(en) < monthIndex(s)) problems.push(`${clean(e.position) || 'A role'} ends before it starts`);
    }
    const starts = experience.map((e) => parseYearMonth(e.startDate)).filter((x): x is NonNullable<typeof x> => !!x).map(monthIndex);
    const ordered = starts.every((v, i) => i === 0 || v <= starts[i - 1]);
    if (!ordered) problems.push('roles are not in reverse-chronological order (latest first)');
    if (!experience.length) add('date-order', 'Chronology', 'warn', 'No dated experience to check.');
    else if (problems.length) add('date-order', 'Chronology', 'warn', `Check your dates: ${problems.slice(0, 2).join('; ')}.`);
    else add('date-order', 'Chronology', 'pass', 'Dates are logical and listed latest first.');
  }

  if (experience.length) {
    const off = experience.filter((e) => {
      const n = arr(e.bullets).filter((b) => clean(b)).length;
      return n < 2 || n > 6;
    });
    if (off.length) add('bullets-per-role', 'Bullets per role', 'warn', `${off.length} ${off.length === 1 ? 'role has' : 'roles have'} fewer than 2 or more than 6 bullets — aim for 3–5 per role.`);
    else add('bullets-per-role', 'Bullets per role', 'pass', 'Each role has a healthy 2–6 bullets.');
  } else add('bullets-per-role', 'Bullets per role', 'warn', 'No experience bullets yet.');

  const actionPct = bullets.length ? Math.round((bullets.filter(startsWithActionVerb).length / bullets.length) * 100) : 0;
  if (!bullets.length) add('action-verbs', 'Action verbs', 'fail', 'Add bullet points that start with strong action verbs (Led, Built, Reduced…).');
  else if (actionPct >= 70) add('action-verbs', 'Action verbs', 'pass', `${actionPct}% of bullets start with a strong action verb.`);
  else add('action-verbs', 'Action verbs', actionPct >= 40 ? 'warn' : 'fail', `Only ${actionPct}% of bullets start with an action verb — rewrite openers like “Responsible for” or “Worked on”.`);

  const quantPct = bullets.length ? Math.round((bullets.filter(hasDigit).length / bullets.length) * 100) : 0;
  if (!bullets.length) add('quantified', 'Quantified results', 'fail', 'Add measurable results (%, ৳, time saved, users served).');
  else if (quantPct >= 40) add('quantified', 'Quantified results', 'pass', `${quantPct}% of bullets include a number — great.`);
  else add('quantified', 'Quantified results', quantPct >= 20 ? 'warn' : 'fail', `Only ${quantPct}% of bullets include numbers — aim for at least 40%.`);

  const pronounHits = [summary, ...bullets].filter((s) => FIRST_PERSON_RE.test(s)).length;
  if (pronounHits) add('pronouns', 'First-person pronouns', 'warn', `Found “I/my/we” in ${pronounHits} ${pronounHits === 1 ? 'place' : 'places'} — remove them for a crisper, professional tone.`);
  else add('pronouns', 'First-person pronouns', 'pass', 'No first-person pronouns.');

  const lowerText = text.toLowerCase();
  const buzz = BUZZWORDS.filter((b) => lowerText.includes(b));
  if (buzz.length) add('buzzwords', 'Clichés & buzzwords', 'warn', `Replace clichés with evidence: ${buzz.slice(0, 4).map((b) => `“${b}”`).join(', ')}.`);
  else add('buzzwords', 'Clichés & buzzwords', 'pass', 'No overused clichés found.');

  const longBullets = bullets.filter((b) => wordCount(b) > 30);
  if (longBullets.length) add('bullet-length', 'Bullet length', 'warn', `${longBullets.length} ${longBullets.length === 1 ? 'bullet is' : 'bullets are'} longer than 30 words — split or tighten them.`);
  else if (bullets.length) add('bullet-length', 'Bullet length', 'pass', 'Bullets are concise.');
  else add('bullet-length', 'Bullet length', 'warn', 'No bullets to check yet.');

  if (!skills.length) add('skills-count', 'Skills section', 'fail', 'Add a skills section with 8–20 relevant skills.');
  else if (skills.length < 6) add('skills-count', 'Skills section', 'warn', `Only ${skills.length} skills listed — add more relevant tools and competencies.`);
  else if (skills.length > 30) add('skills-count', 'Skills section', 'warn', `${skills.length} skills is a lot — keep the 15–25 most relevant.`);
  else add('skills-count', 'Skills section', 'pass', `${skills.length} skills listed.`);

  if (totalWords < 150) add('word-count', 'Overall length', 'fail', `Resume has only ${totalWords} words — aim for 300–900.`);
  else if (totalWords < 300) add('word-count', 'Overall length', 'warn', `Resume has ${totalWords} words — add more detail to reach 300–900.`);
  else if (totalWords > 1100) add('word-count', 'Overall length', 'warn', `Resume has ${totalWords} words — trim to two pages (under ~1,000 words).`);
  else add('word-count', 'Overall length', 'pass', `${totalWords} words — a good length.`);

  const showsPhoto = !!resume.design?.showPhoto && !!clean(personal?.photo);
  if (showsPhoto) add('photo', 'Photo', 'warn', 'A photo is common for local Bangladeshi employers, but remove it for multinational, remote or overseas applications — some ATS and recruiters reject photos.');
  else add('photo', 'Photo', 'pass', 'No photo — ideal for ATS and international applications.');

  const allDates = [
    ...experience.flatMap((e) => [e.startDate, e.current ? '' : e.endDate]),
    ...education.flatMap((e) => [e.startDate, e.endDate]),
  ].map((d) => clean(d)).filter(Boolean);
  const badDates = allDates.filter((d) => !/^\d{4}-\d{2}$/.test(d));
  if (badDates.length) add('date-format', 'Date format', 'warn', `Use one consistent date format (e.g. 2023-05); found ${joinList(badDates.slice(0, 3).map((d) => `“${d}”`))}.`);
  else add('date-format', 'Date format', 'pass', 'Dates use a consistent format.');

  if (!education.length) add('education', 'Education', 'warn', 'Add your highest degree — most Bangladeshi employers screen on it.');
  else add('education', 'Education', 'pass', 'Education section is present.');

  if (!clean(personal?.fullName)) add('name', 'Full name', 'fail', 'Add your full name at the top of the resume.');

  /* ---------------- Formatting ---------------- */
  let formattingQuality = 0;
  if (hasContent) {
    let f = 100;
    f -= badDates.length ? 15 : 0;
    f -= Math.min(30, experience.filter((e) => !parseYearMonth(e.startDate)).length * 10);
    f -= Math.min(20, longBullets.length * 5);
    f -= Math.min(20, experience.filter((e) => !arr(e.bullets).some((b) => clean(b))).length * 10);
    f -= /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text) ? 10 : 0;
    f -= showsPhoto ? 5 : 0;
    f -= bullets.some((b) => b.length > 12 && b === b.toUpperCase() && /[A-Z]/.test(b)) ? 5 : 0;
    f -= clean(personal?.fullName) ? 0 : 10;
    f -= email || clean(personal?.phone) ? 0 : 15;
    f -= experience.length || projects.length ? 0 : 25;
    f -= education.length ? 0 : 10;
    formattingQuality = clamp(f);
  }

  /* ---------------- Readability ---------------- */
  let readability = 0;
  if (bullets.length || summary) {
    const avgLen = bullets.length ? bullets.reduce((n, b) => n + wordCount(b), 0) / bullets.length : 0;
    const lenScore = !bullets.length ? 0.4 : avgLen >= 8 && avgLen <= 25 ? 1 : avgLen < 8 ? avgLen / 8 : Math.max(0, 1 - (avgLen - 25) / 20);
    const sumSentences = summary ? summary.split(/[.!?।]+\s/).length : 1;
    const sumAvg = summary ? sw / Math.max(1, sumSentences) : 0;
    const sumScore = !summary ? 0.3 : sumAvg <= 28 ? 1 : 0.6;
    readability = clamp(
      100 * (0.4 * (bullets.length ? actionPct / 100 : 0.3) + 0.25 * lenScore + 0.15 * (pronounHits ? 0.4 : 1) + 0.1 * (buzz.length ? 0.4 : 1) + 0.1 * sumScore),
    );
  }

  /* ---------------- Length ---------------- */
  let resumeLength: number;
  if (totalWords === 0) resumeLength = 0;
  else if (totalWords < 150) resumeLength = (totalWords / 150) * 40;
  else if (totalWords < 300) resumeLength = 40 + ((totalWords - 150) / 150) * 50;
  else if (totalWords <= 900) resumeLength = 100;
  else if (totalWords <= 1200) resumeLength = 100 - ((totalWords - 900) / 300) * 30;
  else resumeLength = Math.max(40, 70 - (totalWords - 1200) / 20);
  resumeLength = clamp(resumeLength);

  /* ---------------- Completeness ---------------- */
  let sectionCompleteness = 0;
  if (clean(personal?.fullName)) sectionCompleteness += 10;
  if (email) sectionCompleteness += 12;
  if (clean(personal?.phone)) sectionCompleteness += 10;
  if (clean(personal?.location)) sectionCompleteness += 5;
  if (summary) sectionCompleteness += sw >= 30 ? 13 : 6;
  if (experience.length) sectionCompleteness += 20;
  else if (projects.length) sectionCompleteness += 14;
  if (education.length) sectionCompleteness += 15;
  if (skills.length) sectionCompleteness += skills.length >= 6 ? 15 : 8;
  sectionCompleteness = clamp(sectionCompleteness);

  const breakdown: AtsBreakdown = { keywordMatch, formattingQuality, readability, experienceRelevance, skillMatch, resumeLength, sectionCompleteness };
  const fails = checks.filter((c) => c.status === 'fail').length;
  const warns = checks.filter((c) => c.status === 'warn').length;
  const weighted =
    keywordMatch * 0.25 + skillMatch * 0.15 + experienceRelevance * 0.15 + formattingQuality * 0.08 + readability * 0.15 + resumeLength * 0.1 + sectionCompleteness * 0.12;
  const overallScore = clamp(weighted - (hasContent ? fails * 2 + warns * 0.5 : 0));
  const grade: AtsReport['grade'] = overallScore >= 85 ? 'Excellent' : overallScore >= 70 ? 'Good' : overallScore >= 50 ? 'Fair' : 'Needs work';

  /* ---------------- Suggestions ---------------- */
  const suggestions: Array<{ p: number; s: string }> = [];
  if (missingKeywords.length) {
    const top = missingKeywords.slice(0, 6);
    suggestions.push({
      p: jd ? 0 : 3,
      s: jd
        ? `Work these job-description keywords into your skills and bullets where they truthfully apply: ${joinList(top)}.`
        : `Consider adding in-demand ${targetRole ? `${targetRole.title} ` : ''}skills you genuinely have: ${joinList(top)}.`,
    });
  }
  const tipFor: Record<string, string> = {
    'contact-email': 'Add a professional email address in the header.',
    'contact-phone': 'Add a reachable phone number with country code (+880).',
    linkedin: 'Add your LinkedIn profile URL to the header.',
    'summary-length': 'Write a focused 30–90 word summary naming your role, years of experience and two or three top skills.',
    'experience-dates': 'Give every role a start and end date (YYYY-MM) — gaps without dates confuse ATS parsers.',
    'date-order': 'List roles latest-first and fix any impossible or future dates.',
    'bullets-per-role': 'Keep 3–5 achievement bullets per role; merge or split where needed.',
    'action-verbs': 'Start each bullet with a strong past-tense verb (Led, Built, Reduced, Negotiated) instead of “Responsible for”.',
    quantified: 'Quantify results: add numbers such as %, ৳ amounts, time saved, team size or customers served.',
    pronouns: 'Remove “I”, “my” and “we” from bullets and the summary.',
    buzzwords: 'Swap clichés like “hard-working” or “team player” for concrete achievements that prove them.',
    'bullet-length': 'Shorten bullets over 30 words so each one fits on one or two lines.',
    'skills-count': 'Build a skills section with 8–20 relevant tools and competencies, grouped by category.',
    'word-count': totalWords < 300 ? 'Add more detail — projects, achievements and tools — to reach at least 300 words.' : 'Trim older or less relevant content to keep the resume within two pages.',
    photo: 'Remove the photo when applying to multinationals, remote roles or overseas employers.',
    'date-format': 'Use one consistent date format (e.g. 2023-05) throughout.',
    education: 'Add your education with degree, institution and graduation year.',
    name: 'Add your full name at the top.',
  };
  const weight: Record<string, number> = {
    name: 1, 'contact-email': 1, 'contact-phone': 1.5, 'action-verbs': 2, quantified: 2, 'summary-length': 2.5, 'skills-count': 2.5,
    'experience-dates': 3, 'word-count': 3, education: 3.5, pronouns: 4, buzzwords: 4, 'bullets-per-role': 4.5, 'bullet-length': 5, linkedin: 5,
    'date-order': 5, 'date-format': 6, photo: 6,
  };
  for (const c of checks) {
    if (c.status === 'pass' || !tipFor[c.id]) continue;
    suggestions.push({ p: (c.status === 'fail' ? 0.5 : 2) + (weight[c.id] ?? 5), s: tipFor[c.id] });
  }
  if (jd && experienceRelevance < 60 && experience.length) {
    suggestions.push({ p: 2.2, s: 'Mirror the job description’s language in your most recent role — describe the same tools and responsibilities where they genuinely match.' });
  }
  const finalSuggestions = suggestions
    .sort((a, b) => a.p - b.p)
    .map((x) => x.s)
    .filter((s, i, all) => all.indexOf(s) === i)
    .slice(0, 8);

  return {
    overallScore,
    grade,
    breakdown,
    matchedKeywords,
    missingKeywords,
    checks,
    suggestions: finalSuggestions,
    wordCount: totalWords,
  };
}

