/**
 * Intent-based career assistant. Detects what the user is asking about and
 * answers with advice personalised from their resume (English or Bangla).
 */
import type { ResumeData } from '../../resumes/resume-data';
import { analyzeAts } from './ats';
import { enhanceBullet } from './bullets';
import { startsWithActionVerb } from './lexicon';
import { buildProfile, CandidateProfile, sortedExperience } from './profile';
import { recommendSkills } from './skills';
import { canonKey, matchRole } from './skills-catalog';
import { generateSummaries } from './summary';
import { clean, hasBangla, hasDigit, joinList, Lang, monthIndex, parseYearMonth, toBanglaDigits, withArticle, wordCount } from './text';

export type ChatIntent =
  | 'greeting'
  | 'thanks'
  | 'summary'
  | 'bullets'
  | 'quantify'
  | 'skills'
  | 'jobTitles'
  | 'careerChange'
  | 'fresher'
  | 'gap'
  | 'coverLetter'
  | 'interview'
  | 'salary'
  | 'linkedin'
  | 'ats'
  | 'length'
  | 'photo'
  | 'references'
  | 'unknown';

export interface ChatInput {
  message: string;
  context?: string;
  resume?: Partial<ResumeData>;
  language?: Lang;
}

export interface ChatResult {
  reply: string;
  suggestions: string[];
}

/** Ordered by priority: earlier entries win ties. */
const INTENT_PATTERNS: Array<{ intent: ChatIntent; re: RegExp }> = [
  { intent: 'coverLetter', re: /cover\s*-?letter|application letter|motivation letter|কভার\s*লেটার|আবেদনপত্র|আবেদন পত্র/gi },
  { intent: 'linkedin', re: /linked\s*in|লিংকডইন|লিঙ্কডইন/gi },
  { intent: 'photo', re: /\bphoto|picture|headshot|\bimage\b|ছবি/gi },
  { intent: 'references', re: /\breferences?\b|\breferees?\b|রেফারেন্স/gi },
  { intent: 'salary', re: /salary|negotiat|\bpay\b|compensation|\bctc\b|package|বেতন|স্যালারি|সেলারি/gi },
  { intent: 'interview', re: /interview|viva|ভাইভা|সাক্ষাৎকার|ইন্টারভিউ/gi },
  { intent: 'gap', re: /\bgap\b|career break|\bbreak\b|unemploy|time off|বিরতি|গ্যাপ|বেকার/gi },
  { intent: 'careerChange', re: /career change|chang\w* (my )?(career|field|industry)|switch\w* (my )?(career|field|industry|to)|transition|pivot|move into|ক্যারিয়ার পরিবর্তন|পেশা পরিবর্তন/gi },
  { intent: 'fresher', re: /fresher|fresh graduate|no (work )?experience|without experience|first job|entry[- ]level|internship|\bintern\b|just graduated|ফ্রেশার|অভিজ্ঞতা নেই|প্রথম চাকরি|সদ্য পাস/gi },
  { intent: 'length', re: /\blength\b|how long|how many pages|\bpages?\b|one[- ]page|two[- ]page|too long|too short|পৃষ্ঠা|কত পেজ|কত পাতা/gi },
  { intent: 'ats', re: /\bats\b|applicant tracking|ats score|\bscore\b|\bscan\w*|pars(e|ing)|robot|এটিএস|স্কোর/gi },
  { intent: 'jobTitles', re: /job titles?|which (roles?|jobs?|positions?)|what (roles?|jobs?|positions?)|positions? (should|can|to) i|titles? should|কোন পদ|কোন চাকরি|পদবি|কোন পজিশন/gi },
  { intent: 'quantify', re: /quantif|metrics?|numbers?|measur|achievements?|accomplishments?|\bimpact\b|results?|অর্জন|সংখ্যা|পরিমাপ/gi },
  { intent: 'bullets', re: /bullets?|experience section|work experience|responsibilit|duties|rewrite|weak (points?|lines?)|বুলেট|অভিজ্ঞতা অংশ|দায়িত্ব/gi },
  { intent: 'summary', re: /summary|profile statement|objective|about me|professional profile|সারসংক্ষেপ|সামারি|অবজেক্টিভ|উদ্দেশ্য/gi },
  { intent: 'skills', re: /skills?|keywords?|highlight|tools?|technolog|দক্ষতা|স্কিল/gi },
  { intent: 'thanks', re: /\bthank|thanks|\bthx\b|ধন্যবাদ|শুকরিয়া/gi },
  { intent: 'greeting', re: /^\s*(hi|hello|hey|salam|assalamu|good (morning|afternoon|evening))\b|আসসালামু|হ্যালো|হাই|নমস্কার/gi },
];

export function detectIntent(message: string): ChatIntent {
  const m = message ?? '';
  let best: ChatIntent = 'unknown';
  let bestScore = 0;
  for (const { intent, re } of INTENT_PATTERNS) {
    const hits = (m.match(new RegExp(re.source, re.flags)) || []).length;
    let score = hits;
    if (intent === 'greeting' || intent === 'thanks') score = hits * 0.5;
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  return best;
}

const SUGGESTIONS: Record<ChatIntent, { en: string[]; bn: string[] }> = {
  greeting: { en: ['Check my resume’s ATS score', 'Improve my professional summary', 'Which skills should I add?'], bn: ['আমার রিজিউমের ATS স্কোর দেখুন', 'আমার সামারি উন্নত করুন', 'কোন দক্ষতা যোগ করা উচিত?'] },
  thanks: { en: ['Improve my weakest bullets', 'Write tips for my cover letter', 'How do I prepare for interviews?'], bn: ['দুর্বল বুলেটগুলো উন্নত করুন', 'কভার লেটারের টিপস দিন', 'ইন্টারভিউর প্রস্তুতি কীভাবে নেব?'] },
  summary: { en: ['Quantify my achievements', 'Which skills should I highlight?', 'Check my ATS score'], bn: ['আমার অর্জনগুলো সংখ্যায় প্রকাশ করুন', 'কোন দক্ষতা তুলে ধরব?', 'ATS স্কোর দেখুন'] },
  bullets: { en: ['How do I quantify achievements?', 'Improve my summary', 'Which keywords am I missing?'], bn: ['অর্জন কীভাবে সংখ্যায় দেখাব?', 'সামারি উন্নত করুন', 'কোন কিওয়ার্ড বাদ পড়েছে?'] },
  quantify: { en: ['Rewrite my weak bullets', 'Check my ATS score', 'What job titles fit me?'], bn: ['দুর্বল বুলেট নতুন করে লিখুন', 'ATS স্কোর দেখুন', 'আমার জন্য কোন পদ মানানসই?'] },
  skills: { en: ['What job titles fit my profile?', 'Improve my summary', 'Check my resume against a job description'], bn: ['আমার জন্য কোন পদ মানানসই?', 'সামারি উন্নত করুন', 'জব ডেসক্রিপশনের সাথে মিলিয়ে দেখুন'] },
  jobTitles: { en: ['Which skills should I add?', 'Tips for my cover letter', 'How should I negotiate salary?'], bn: ['কোন দক্ষতা যোগ করব?', 'কভার লেটারের টিপস', 'বেতন নিয়ে কীভাবে আলোচনা করব?'] },
  careerChange: { en: ['Which skills transfer to my new field?', 'Improve my summary for a career change', 'Cover letter tips for career changers'], bn: ['কোন দক্ষতা নতুন ক্ষেত্রে কাজে লাগবে?', 'ক্যারিয়ার পরিবর্তনের জন্য সামারি লিখুন', 'কভার লেটারের টিপস'] },
  fresher: { en: ['Write a summary for a fresh graduate', 'How do I present academic projects?', 'Which entry-level titles should I target?'], bn: ['ফ্রেশারের জন্য সামারি লিখুন', 'একাডেমিক প্রকল্প কীভাবে দেখাব?', 'কোন এন্ট্রি-লেভেল পদে আবেদন করব?'] },
  gap: { en: ['How do I explain the gap in interviews?', 'Improve my summary', 'Check my ATS score'], bn: ['ইন্টারভিউতে গ্যাপ কীভাবে ব্যাখ্যা করব?', 'সামারি উন্নত করুন', 'ATS স্কোর দেখুন'] },
  coverLetter: { en: ['Generate a cover letter for me', 'How long should a cover letter be?', 'Interview preparation tips'], bn: ['আমার জন্য কভার লেটার তৈরি করুন', 'কভার লেটার কত বড় হওয়া উচিত?', 'ইন্টারভিউর প্রস্তুতি'] },
  interview: { en: ['How should I answer “Tell me about yourself”?', 'How do I negotiate salary?', 'What questions should I ask the interviewer?'], bn: ['“নিজের সম্পর্কে বলুন” — কীভাবে উত্তর দেব?', 'বেতন নিয়ে কীভাবে আলোচনা করব?', 'ইন্টারভিউয়ারকে কী প্রশ্ন করব?'] },
  salary: { en: ['How do I answer “expected salary” on a form?', 'Interview preparation tips', 'Which skills raise my market value?'], bn: ['ফর্মে “প্রত্যাশিত বেতন” কী লিখব?', 'ইন্টারভিউর প্রস্তুতি', 'কোন দক্ষতা আমার বাজারমূল্য বাড়াবে?'] },
  linkedin: { en: ['Write my LinkedIn headline', 'Improve my summary', 'Which skills should I list?'], bn: ['লিংকডইন হেডলাইন লিখুন', 'সামারি উন্নত করুন', 'কোন দক্ষতাগুলো দেখাব?'] },
  ats: { en: ['Which keywords am I missing?', 'Rewrite my weak bullets', 'Is my resume the right length?'], bn: ['কোন কিওয়ার্ড বাদ পড়েছে?', 'দুর্বল বুলেট নতুন করে লিখুন', 'রিজিউমের দৈর্ঘ্য ঠিক আছে কি?'] },
  length: { en: ['Check my ATS score', 'Which bullets can I cut?', 'Improve my summary'], bn: ['ATS স্কোর দেখুন', 'কোন বুলেট বাদ দিতে পারি?', 'সামারি উন্নত করুন'] },
  photo: { en: ['Check my ATS score', 'Should I include references?', 'How long should my resume be?'], bn: ['ATS স্কোর দেখুন', 'রেফারেন্স দেওয়া উচিত কি?', 'রিজিউম কত বড় হওয়া উচিত?'] },
  references: { en: ['Should I add a photo?', 'Cover letter tips', 'How long should my resume be?'], bn: ['ছবি দেওয়া উচিত কি?', 'কভার লেটারের টিপস', 'রিজিউম কত বড় হওয়া উচিত?'] },
  unknown: { en: ['Check my ATS score', 'Improve my professional summary', 'Which skills should I add?'], bn: ['ATS স্কোর দেখুন', 'সামারি উন্নত করুন', 'কোন দক্ষতা যোগ করব?'] },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function looksLikeJd(text: string): boolean {
  return wordCount(text) >= 40 && /(responsibilit|requirement|qualification|we are looking|job description|experience (with|in)|must have|apply)/i.test(text);
}

function weakBullets(resume?: Partial<ResumeData>): string[] {
  return sortedExperience(resume)
    .flatMap((e) => e.bullets ?? [])
    .map((b) => clean(b))
    .filter((b) => b && (!startsWithActionVerb(b) || !hasDigit(b)));
}

function findGaps(resume?: Partial<ResumeData>): Array<{ months: number; after: string }> {
  const exps = sortedExperience(resume)
    .map((e) => ({ e, s: parseYearMonth(e.startDate), en: e.current ? null : parseYearMonth(e.endDate) }))
    .filter((x) => x.s);
  const gaps: Array<{ months: number; after: string }> = [];
  for (let i = 0; i < exps.length - 1; i++) {
    const newer = exps[i];
    const older = exps[i + 1];
    if (!older.en || !newer.s) continue;
    const months = monthIndex(newer.s) - monthIndex(older.en);
    if (months > 6) gaps.push({ months, after: clean(older.e.position) || clean(older.e.company) });
  }
  return gaps;
}

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const n = (v: number, bn: boolean) => (bn ? toBanglaDigits(v) : String(v));

/* ------------------------------------------------------------------ */
/* Handlers                                                            */
/* ------------------------------------------------------------------ */

type Handler = (args: { msg: string; p: CandidateProfile; resume?: Partial<ResumeData>; jd: string; bn: boolean; hasResume: boolean }) => string;

const HANDLERS: Record<ChatIntent, Handler> = {
  greeting: ({ p, bn }) => {
    const name = p.firstName ? (bn ? ` ${p.firstName}` : ` ${p.firstName}`) : '';
    return bn
      ? `আসসালামু আলাইকুম${name}! আমি আপনার ক্যারিয়ার সহকারী। রিজিউম, কভার লেটার, ATS স্কোর, ইন্টারভিউ বা বেতন আলোচনা — যেকোনো বিষয়ে জিজ্ঞাসা করুন।`
      : `Hi${name}! I'm your career assistant. Ask me about your resume, summary, bullet points, ATS score, cover letters, interviews or salary negotiation.`;
  },

  thanks: ({ bn }) => (bn ? 'আপনাকেও ধন্যবাদ! আর কিছু জানতে চাইলে নির্দ্বিধায় জিজ্ঞাসা করুন। শুভকামনা রইল।' : "You're welcome! Happy to help anytime — good luck with your applications."),

  summary: ({ p, resume, bn, hasResume }) => {
    const current = clean(resume?.summary);
    const wc = wordCount(current);
    const generated = hasResume || p.roleTitle !== 'Professional' ? generateSummaries({ resume, language: bn ? 'bn' : 'en' })[0] : '';
    if (bn) {
      const status = current ? `আপনার বর্তমান সামারিতে ${n(wc, true)}টি শব্দ আছে${wc < 30 ? ' — এটি একটু ছোট' : wc > 90 ? ' — এটি একটু বড়' : ''}।` : 'আপনার রিজিউমে এখনো কোনো সামারি নেই।';
      return `**ভালো সামারির কাঠামো (২–৪ বাক্য):**\n${list(['আপনার পদবি ও অভিজ্ঞতার বছর', '২–৩টি প্রধান দক্ষতা বা বিশেষত্ব', 'একটি বড় অর্জন বা আপনি কী মূল্য যোগ করবেন', 'আপনি কোন ধরনের সুযোগ খুঁজছেন'])}\n\n${status}${generated ? `\n\n**আপনার তথ্য থেকে একটি খসড়া:**\n> ${generated}` : ''}`;
    }
    const status = current
      ? `Your current summary is ${wc} words${wc < 30 ? ' — a little short' : wc > 90 ? ' — a little long' : ', which is a good length'}.`
      : 'Your resume does not have a summary yet.';
    return `**A strong summary (2–4 sentences, 30–90 words) covers:**\n${list(['Your title and years of experience', 'Two or three core skills or specialisms', 'One result or the value you bring', 'The kind of role you want next'])}\n\n${status} Avoid clichés like “hard-working team player” — show it with specifics instead.${generated ? `\n\n**Draft based on your resume:**\n> ${generated}` : ''}`;
  },

  bullets: ({ resume, bn, p }) => {
    const weak = weakBullets(resume).slice(0, 3);
    const formula = bn ? '**সূত্র:** অ্যাকশন ভার্ব + কী করেছেন + কীভাবে + ফলাফল (সংখ্যায়)।' : '**Formula:** Action verb + what you did + how + measurable result.';
    if (!weak.length) {
      return bn
        ? `${formula}\n\nআপনার বুলেটগুলো বেশ ভালো দেখাচ্ছে! প্রতিটি পদে ৩–৫টি বুলেট রাখুন এবং সবচেয়ে প্রভাবশালী অর্জনটি প্রথমে দিন।`
        : `${formula}\n\nYour bullets already look solid${p.bullets.length ? '' : ' — add 3–5 per role to get started'}. Keep 3–5 per role and put your most impressive result first.`;
    }
    const rewrites = weak.map((b) => {
      const v = enhanceBullet({ text: b, language: 'en', jobRole: p.roleTitle }).variants[0];
      return bn ? `- ~~${b}~~\n  → **${v}**` : `- ~~${b}~~\n  → **${v}**`;
    });
    return bn
      ? `${formula}\n\nআপনার রিজিউমের কিছু বুলেট আরও শক্তিশালী করা যায়:\n${rewrites.join('\n')}\n\nসম্ভব হলে প্রতিটিতে একটি সংখ্যা (%, টাকা, সময়, গ্রাহক) যোগ করুন।`
      : `${formula}\n\nHere are bullets from your resume that could hit harder:\n${rewrites.join('\n')}\n\nWhere you can, add a number (%, ৳, time saved, customers served) to each one.`;
  },

  quantify: ({ resume, bn, p }) => {
    const noNum = sortedExperience(resume).flatMap((e) => e.bullets ?? []).map((b) => clean(b)).filter((b) => b && !hasDigit(b)).slice(0, 3);
    const ideas = bn
      ? ['কতজন মানুষ/গ্রাহক/শিক্ষার্থীকে সেবা দিয়েছেন', 'কত শতাংশ সময় বা খরচ কমিয়েছেন', 'কত টাকার বাজেট/বিক্রয় সামলেছেন', 'দলের আকার কত ছিল', 'কত দ্রুত কাজ শেষ করেছেন (দিন/সপ্তাহ)']
      : ['How many people, customers or students you served', 'Percentage of time or cost saved', 'Budget or sales value handled (৳)', 'Size of the team you worked with or led', 'How fast you delivered (days or weeks)'];
    const examples = noNum.map((b) => {
      const vs = enhanceBullet({ text: b, language: 'en', jobRole: p.roleTitle }).variants;
      const withPh = vs.find((v) => /\[/.test(v)) ?? vs[0];
      return `- ${b}\n  → ${withPh}`;
    });
    if (bn) {
      return `**অর্জনকে সংখ্যায় প্রকাশ করার উপায়:**\n${list(ideas)}${examples.length ? `\n\n**আপনার যেসব বুলেটে এখনো সংখ্যা নেই:**\n${examples.join('\n')}\n\nবন্ধনীর [ ] জায়গায় আপনার আসল সংখ্যা বসান — অনুমাননির্ভর সংখ্যা দেবেন না।` : ''}`;
    }
    return `**Ways to quantify your impact:**\n${list(ideas)}${examples.length ? `\n\n**Bullets in your resume that still have no numbers:**\n${examples.join('\n')}\n\nReplace the [brackets] with your real figures — an honest estimate (“~20%”) is fine, an invented one is not.` : '\n\nTip: even approximate numbers (“~30 clients per week”) make bullets far more convincing.'}`;
  },

  skills: ({ p, resume, jd, bn }) => {
    const rec = recommendSkills({ resume, jobDescription: jd || undefined, jobRole: p.roleTitle !== 'Professional' ? p.roleTitle : undefined });
    const roleKeys = new Set((p.role?.technical ?? []).map(canonKey));
    const strong = p.skills.filter((s) => roleKeys.has(canonKey(s))).slice(0, 6);
    const role = rec.matchedRole ?? p.roleTitle;
    if (bn) {
      return `**${role} হিসেবে আপনার দক্ষতা:**\n${strong.length ? `তুলে ধরার মতো দক্ষতা: ${joinList(strong, 'bn')}।` : 'আপনার স্কিল সেকশনে এই পদের মূল দক্ষতাগুলো এখনো কম।'}\n\n**যোগ করার কথা ভাবুন (যদি সত্যিই জানেন):**\n${list(rec.technical.slice(0, 8))}\n\n**সফট স্কিল:** ${joinList(rec.soft.slice(0, 4), 'bn')}${jd ? '\n\nজব ডেসক্রিপশনে উল্লেখ করা দক্ষতাগুলো তালিকার শুরুতে রাখা হয়েছে।' : ''}`;
    }
    return `**Skills for ${withArt(role)} role:**\n${strong.length ? `Highlight these near the top: ${joinList(strong)}.` : 'Your skills section does not yet show the core skills for this role.'}\n\n**Consider adding (only if you genuinely have them):**\n${list(rec.technical.slice(0, 8))}\n\n**Soft skills to prove in your bullets:** ${joinList(rec.soft.slice(0, 4))}${jd ? '\n\nSkills mentioned in the job description are listed first.' : ''}`;
  },

  jobTitles: ({ p, resume, bn }) => {
    const rec = recommendSkills({ resume, jobRole: p.roleTitle !== 'Professional' ? p.roleTitle : undefined });
    const prefix = p.seniority === 'entry' ? (bn ? 'জুনিয়র/এন্ট্রি-লেভেল' : 'Junior / Associate') : p.seniority === 'senior' ? 'Senior' : p.seniority === 'lead' ? 'Lead / Manager' : '';
    if (!rec.jobTitles.length) {
      return bn
        ? 'আপনার পদবি বা দক্ষতা থেকে নির্দিষ্ট ভূমিকা শনাক্ত করতে পারিনি। রিজিউমে হেডলাইন বা সাম্প্রতিক পদবি যোগ করুন, অথবা লিখুন “আমি Data Analyst হতে চাই” — তাহলে উপযুক্ত পদের তালিকা দিতে পারব।'
        : 'I could not infer a target role yet. Add a headline or your latest job title, or tell me something like “I want to be a data analyst” and I will suggest matching titles.';
    }
    const years = p.years != null ? (bn ? `${n(Math.floor(p.years), true)} বছরের অভিজ্ঞতা` : `${Math.floor(p.years)} years of experience`) : '';
    return bn
      ? `**আপনার প্রোফাইলের সাথে মানানসই পদ${years ? ` (${years})` : ''}:**\n${list(rec.jobTitles)}${prefix ? `\n\nআপনার অভিজ্ঞতা অনুযায়ী “${prefix}” স্তরের পদে আবেদন করা যুক্তিসংগত।` : ''}\n\nBdjobs ও LinkedIn-এ একাধিক পদবি দিয়ে খুঁজুন — একই কাজের নাম প্রতিষ্ঠানভেদে ভিন্ন হয়।`
      : `**Titles that fit your profile${years ? ` (${years})` : ''}:**\n${list(rec.jobTitles)}${prefix ? `\n\nBased on your experience, “${prefix}” level postings are a realistic target.` : ''}\n\nSearch Bdjobs and LinkedIn with several of these titles — companies name the same job differently.`;
  },

  careerChange: ({ msg, p, bn }) => {
    const target = /(?:to|into|become (?:an? )?|as (?:an? )?)\s+([a-z][a-z /&+-]{2,40})/i.exec(msg);
    const role = target ? matchRole(target[1])?.role : null;
    const have = new Set(p.skills.map(canonKey));
    const transferable = role ? [...role.technical, ...role.soft].filter((s) => have.has(canonKey(s))).slice(0, 5) : [];
    const gaps = role ? role.technical.filter((s) => !have.has(canonKey(s))).slice(0, 5) : [];
    if (bn) {
      return `**ক্যারিয়ার পরিবর্তনের কৌশল${role ? ` — ${role.titleBn}` : ''}:**\n${list([
        'সামারিতে স্পষ্ট করে লিখুন আপনি কোন ভূমিকায় যেতে চান এবং কেন',
        'পুরনো কাজের যেসব দক্ষতা নতুন ক্ষেত্রে কাজে লাগে সেগুলো তুলে ধরুন',
        'নতুন ক্ষেত্রের ছোট প্রকল্প, কোর্স বা সার্টিফিকেশন যোগ করুন',
        'প্রয়োজনে “Projects” অংশটি “Experience”-এর উপরে রাখুন',
      ])}${transferable.length ? `\n\n**আপনার যেসব দক্ষতা কাজে লাগবে:** ${joinList(transferable, 'bn')}` : ''}${gaps.length ? `\n\n**শেখার জন্য অগ্রাধিকার:** ${joinList(gaps, 'bn')}` : ''}`;
    }
    return `**Making a career change${role ? ` into ${role.title}` : ''}:**\n${list([
      'Say it plainly in your summary: the role you are targeting and why you are a credible fit',
      'Lead with transferable skills and results from your current field',
      'Add a “Projects” or “Training” section with work in the new field — even small projects count',
      'Use a hybrid format: skills and projects first, then chronological experience',
    ])}${transferable.length ? `\n\n**Skills you already have that transfer:** ${joinList(transferable)}` : ''}${gaps.length ? `\n\n**Priority skills to build:** ${joinList(gaps)}` : ''}${!role ? '\n\nTell me the role you want to move into (e.g. “switch to data analyst”) and I will map your skills to it.' : ''}`;
  },

  fresher: ({ p, bn }) => {
    const projects = p.projects.map((pr) => clean(pr.name)).slice(0, 3);
    if (bn) {
      return `**অভিজ্ঞতা ছাড়াই শক্তিশালী রিজিউম:**\n${list([
        'শিক্ষা অংশটি উপরে রাখুন — CGPA ভালো হলে উল্লেখ করুন',
        'একাডেমিক/ব্যক্তিগত প্রকল্প, থিসিস ও ইন্টার্নশিপকে অভিজ্ঞতার মতো করে বুলেটে লিখুন',
        'ক্লাব, স্বেচ্ছাসেবা ও প্রতিযোগিতার অর্জন যোগ করুন',
        'অনলাইন কোর্স ও সার্টিফিকেশন (যেমন Coursera, Google, 10 Minute School) যোগ করুন',
        'রিজিউম এক পৃষ্ঠায় রাখুন',
      ])}${projects.length ? `\n\nআপনার প্রকল্পগুলো (${joinList(projects, 'bn')}) প্রতিটিতে ২–৩টি বুলেট দিয়ে বিস্তারিত লিখুন — কী বানিয়েছেন, কোন টুল ব্যবহার করেছেন, ফলাফল কী।` : ''}`;
    }
    return `**Building a strong resume without work experience:**\n${list([
      'Put Education near the top and include your CGPA if it is 3.0+ (out of 4)',
      'Treat academic projects, your thesis and internships like jobs — 2–3 achievement bullets each',
      'Add clubs, volunteering, competitions and leadership roles',
      'List relevant online courses and certifications',
      'Keep it to one page and tailor the skills section to each posting',
    ])}${projects.length ? `\n\nYour projects (${joinList(projects)}) are your strongest evidence — describe what you built, the tools you used and the outcome for each.` : '\n\nAdd at least two projects that show the skills employers ask for in your target role.'}`;
  },

  gap: ({ resume, bn }) => {
    const gaps = findGaps(resume);
    const found = gaps.length
      ? bn
        ? `আপনার রিজিউমে ${n(gaps[0].months, true)} মাসের একটি বিরতি দেখা যাচ্ছে (${gaps[0].after}-এর পরে)।`
        : `Your resume shows a ${gaps[0].months}-month gap after ${gaps[0].after}.`
      : '';
    if (bn) {
      return `${found ? `${found}\n\n` : ''}**ক্যারিয়ার গ্যাপ সামলানোর উপায়:**\n${list([
        'সৎ থাকুন — সংক্ষেপে কারণ বলুন (উচ্চশিক্ষা, পারিবারিক দায়িত্ব, স্বাস্থ্য, চাকরি খোঁজা)',
        'এই সময়ে শেখা কোর্স, ফ্রিল্যান্স বা স্বেচ্ছাসেবী কাজ যোগ করুন',
        'তারিখে শুধু বছর ব্যবহার করবেন না — এতে ATS বিভ্রান্ত হতে পারে',
        'ইন্টারভিউতে আলোচনা দ্রুত বর্তমান প্রস্তুতি ও আগ্রহের দিকে নিয়ে যান',
      ])}`;
    }
    return `${found ? `${found}\n\n` : ''}**Handling an employment gap:**\n${list([
      'Be honest and brief: further study, family responsibilities, health, relocation or a job search are all acceptable reasons',
      'Fill the period with what you did: courses, freelance work, volunteering or personal projects',
      'Keep month-level dates — hiding gaps with year-only dates often backfires',
      'In interviews, give a one-line explanation, then pivot to what you learned and why you are ready now',
    ])}\n\nExample line: *“Career break (2023–2024): completed Google Data Analytics certificate and freelance reporting projects.”*`;
  },

  coverLetter: ({ p, bn }) => {
    const best = p.bullets.filter(hasDigit).slice(0, 2);
    if (bn) {
      return `**ভালো কভার লেটারের কাঠামো (২৫০–৩৫০ শব্দ):**\n${list([
        'শুরুতে পদের নাম ও প্রতিষ্ঠানের নাম উল্লেখ করুন',
        'আপনার সবচেয়ে প্রাসঙ্গিক ২টি অর্জন দিন',
        'জব ডেসক্রিপশনের দক্ষতার সাথে নিজের দক্ষতা মিলিয়ে দেখান',
        'কেন এই প্রতিষ্ঠানে কাজ করতে চান — সংক্ষেপে',
        'সাক্ষাৎকারের অনুরোধ জানিয়ে শেষ করুন',
      ])}${best.length ? `\n\n**আপনার যে অর্জনগুলো ব্যবহার করতে পারেন:**\n${list(best)}` : ''}\n\n“Cover Letter” টুল ব্যবহার করে আপনার রিজিউম থেকে স্বয়ংক্রিয়ভাবে একটি লেটার তৈরি করতে পারেন।`;
    }
    return `**A cover letter that gets read (250–350 words):**\n${list([
      'Open with the exact job title and company — and one line on why you fit',
      'Prove it with two specific achievements, ideally with numbers',
      'Mirror two or three skills from the job description that you genuinely have',
      'Show you know the company: one sentence on why them',
      'Close by asking for a conversation; sign with your full name',
    ])}${best.length ? `\n\n**Achievements from your resume worth featuring:**\n${list(best)}` : ''}\n\nYou can also use the Cover Letter tool to generate a tailored draft from your resume in seconds.`;
  },

  interview: ({ p, bn }) => {
    const role = p.roleTitle !== 'Professional' ? p.roleTitle : '';
    const tech = p.role?.technical.slice(0, 3) ?? [];
    if (bn) {
      return `**ইন্টারভিউর প্রস্তুতি${role ? ` — ${p.roleTitleBn}` : ''}:**\n${list([
        '“নিজের সম্পর্কে বলুন” — বর্তমান ভূমিকা, বড় একটি অর্জন, কেন এই পদ (৬০–৯০ সেকেন্ড)',
        'STAR পদ্ধতিতে উত্তর দিন: পরিস্থিতি, দায়িত্ব, পদক্ষেপ, ফলাফল',
        'রিজিউমের প্রতিটি বুলেট নিয়ে বিস্তারিত বলার প্রস্তুতি নিন',
        'প্রতিষ্ঠান সম্পর্কে আগে থেকে জেনে নিন (ওয়েবসাইট, লিংকডইন, সাম্প্রতিক খবর)',
        'শেষে ইন্টারভিউয়ারকে ১–২টি প্রশ্ন করুন',
      ])}${tech.length ? `\n\n**টেকনিক্যাল প্রস্তুতি:** ${joinList(tech, 'bn')} নিয়ে প্রশ্নের জন্য তৈরি থাকুন।` : ''}`;
    }
    return `**Interview preparation${role ? ` for ${withArt(role)} role` : ''}:**\n${list([
      '“Tell me about yourself”: current role → one proud achievement → why this job (60–90 seconds)',
      'Answer behavioural questions with STAR: Situation, Task, Action, Result',
      'Be ready to expand on every bullet in your resume with specifics and numbers',
      'Research the company: products, recent news, and the team you would join',
      'Prepare two questions for them, e.g. “What does success look like in the first 90 days?”',
    ])}${tech.length ? `\n\n**Technical prep:** expect questions on ${joinList(tech)} — practise explaining a real problem you solved with them.` : ''}`;
  },

  salary: ({ bn, p }) => {
    if (bn) {
      return `**বেতন আলোচনার কৌশল:**\n${list([
        'Bdjobs, Glassdoor ও পরিচিতজনদের কাছ থেকে একই পদের বাজারদর জেনে নিন',
        'একটি নির্দিষ্ট অঙ্কের বদলে যুক্তিসংগত একটি রেঞ্জ বলুন',
        'শুধু মূল বেতন নয় — বোনাস, প্রভিডেন্ট ফান্ড, স্বাস্থ্যবীমা, যাতায়াত ভাতাও বিবেচনা করুন',
        'আগে নিজের মূল্য (অর্জন, দক্ষতা) তুলে ধরুন, তারপর অঙ্ক বলুন',
        'অফার পেলে ভেবে দেখার জন্য ১–২ দিন সময় চাওয়া স্বাভাবিক',
      ])}`;
    }
    return `**Negotiating salary${p.years ? ` with ${Math.floor(p.years)}+ years of experience` : ''}:**\n${list([
      'Research the market rate for the role on Bdjobs, Glassdoor and through your network',
      'Give a realistic range rather than a single figure, with your target near the bottom of it',
      'Look at the full package: festival bonuses, provident fund, health cover, transport and leave',
      'Anchor on value first — the results you delivered — then state your range',
      'It is normal to ask for a day or two to consider an offer',
    ])}\n\nIf a form forces an “expected salary”, enter your researched range or “Negotiable” where allowed.`;
  },

  linkedin: ({ p, bn }) => {
    const skills = p.topSkills.slice(0, 3);
    const headline = p.roleTitle !== 'Professional' ? `${p.roleTitle}${skills.length ? ` | ${skills.join(' · ')}` : ''}${p.domain ? ` | ${p.domain.en}` : ''}` : '';
    if (bn) {
      return `**লিংকডইন প্রোফাইল আপডেট:**\n${list([
        'পেশাদার ছবি ও একটি সাধারণ ব্যাকগ্রাউন্ড ব্যানার দিন',
        'হেডলাইনে পদবি + প্রধান দক্ষতা লিখুন',
        '“About” অংশে ৩–৫ লাইনে আপনার গল্প ও অর্জন লিখুন',
        'রিজিউমের অভিজ্ঞতা ও দক্ষতার সাথে মিল রাখুন',
        '“Open to work” চালু করুন এবং কাস্টম URL তৈরি করুন',
      ])}${headline ? `\n\n**হেডলাইনের প্রস্তাব:** ${headline}` : ''}`;
    }
    return `**LinkedIn profile checklist:**\n${list([
      'A clear, professional photo and a simple banner',
      'A keyword-rich headline (title + top skills), not just “Student” or “Looking for job”',
      'An “About” section of 3–5 short lines: what you do, proof, what you want next',
      'Experience and skills that match your resume, with 3+ skills endorsed',
      'A custom URL (linkedin.com/in/your-name) — add it to your resume header',
    ])}${headline ? `\n\n**Suggested headline:** ${headline}` : ''}`;
  },

  ats: ({ resume, jd, bn, hasResume }) => {
    if (!hasResume) {
      return bn
        ? `**ATS-বান্ধব রিজিউমের নিয়ম:**\n${list(['সাধারণ ফন্ট ও এক-কলাম লেআউট', 'টেবিল, ছবি বা টেক্সট বক্সে গুরুত্বপূর্ণ তথ্য রাখবেন না', 'জব ডেসক্রিপশনের কিওয়ার্ড ব্যবহার করুন', 'Experience, Education, Skills — এমন প্রচলিত শিরোনাম ব্যবহার করুন'])}`
        : `**ATS-friendly resume rules:**\n${list(['Simple fonts and a single-column layout', 'No key information inside tables, images or text boxes', 'Use keywords from the job description (truthfully)', 'Standard headings: Experience, Education, Skills', 'Save as PDF unless the posting asks for .docx'])}`;
    }
    const r = analyzeAts({ resume: resume ?? {}, jobDescription: jd || undefined });
    const missing = r.missingKeywords.slice(0, 6);
    if (bn) {
      return `**আপনার ATS স্কোর: ${n(r.overallScore, true)}/১০০** (${r.grade})\n\n**সবচেয়ে গুরুত্বপূর্ণ উন্নতি:**\n${list(r.suggestions.slice(0, 3))}${missing.length ? `\n\n**বাদ পড়া কিওয়ার্ড:** ${joinList(missing, 'bn')}` : ''}${jd ? '' : '\n\nনির্দিষ্ট চাকরির সাথে মিলাতে জব ডেসক্রিপশনটি পেস্ট করুন।'}`;
    }
    return `**Your ATS score: ${r.overallScore}/100** (${r.grade})\n\n**Top fixes:**\n${list(r.suggestions.slice(0, 3))}${missing.length ? `\n\n**Missing keywords:** ${joinList(missing)}` : ''}${jd ? '' : '\n\nPaste a job description to see how well you match a specific posting.'}`;
  },

  length: ({ resume, p, bn, hasResume }) => {
    const wc = hasResume ? analyzeAts({ resume: resume ?? {} }).wordCount : 0;
    const years = p.years ?? 0;
    const rec = years < 5 ? 1 : 2;
    if (bn) {
      return `**রিজিউম কত বড় হওয়া উচিত:**\n${list(['ফ্রেশার ও ৫ বছরের কম অভিজ্ঞতা: ১ পৃষ্ঠা', '৫–১০ বছর: ২ পৃষ্ঠা', 'সিনিয়র/একাডেমিক পদ: প্রয়োজন হলে ২+ পৃষ্ঠা', 'আদর্শ শব্দসংখ্যা: ৩০০–৯০০'])}${wc ? `\n\nআপনার রিজিউমে বর্তমানে ${n(wc, true)}টি শব্দ আছে; আপনার অভিজ্ঞতা অনুযায়ী ${n(rec, true)} পৃষ্ঠাই যথেষ্ট।` : ''}`;
    }
    return `**How long should a resume be?**\n${list(['Fresh graduates and under 5 years’ experience: 1 page', '5–10 years: up to 2 pages', 'Senior, academic or technical roles: 2+ pages only if every line earns its place', 'Aim for roughly 300–900 words'])}${wc ? `\n\nYour resume is currently ${wc} words; with ${years ? `${Math.floor(years)} years` : 'your level'} of experience, ${rec} ${rec === 1 ? 'page is' : 'pages are'} ideal.${wc > 900 ? ' Trim older roles to 1–2 bullets each.' : wc < 300 ? ' Add more detail to your projects and achievements.' : ''}` : ''}`;
  },

  photo: ({ resume, bn }) => {
    const shows = !!resume?.design?.showPhoto && !!clean(resume?.personal?.photo);
    if (bn) {
      return `**রিজিউমে ছবি দেবেন কি?**\n${list(['বাংলাদেশের অনেক স্থানীয় প্রতিষ্ঠান, ব্যাংক ও সরকারি চাকরিতে ছবি প্রত্যাশিত', 'বহুজাতিক, রিমোট বা বিদেশি প্রতিষ্ঠানে আবেদনের সময় ছবি বাদ দিন', 'ছবি দিলে পেশাদার পোশাকে, হালকা ব্যাকগ্রাউন্ডে পাসপোর্ট সাইজ ছবি ব্যবহার করুন'])}\n\n${shows ? 'আপনার রিজিউমে বর্তমানে ছবি দেখানো হচ্ছে।' : 'আপনার রিজিউমে বর্তমানে ছবি নেই।'} প্রতিটি আবেদনের ধরন বুঝে ডিজাইন সেটিং থেকে চালু/বন্ধ করুন।`;
    }
    return `**Photo on your CV — it depends on where you apply:**\n${list(['Many local Bangladeshi employers, banks and government jobs still expect a photo', 'Leave it out for multinationals, remote roles and applications to the US, UK, Canada or Australia — it can trigger bias rules and some ATS strip or reject images', 'If you include one: a recent, professional, passport-style headshot on a plain background'])}\n\n${shows ? 'Your resume currently shows a photo.' : 'Your resume currently has no photo.'} You can toggle it in the design settings for each application.`;
  },

  references: ({ bn }) => {
    if (bn) {
      return `**রেফারেন্স:**\n${list(['বাংলাদেশে সাধারণত ২ জন রেফারেন্স দেওয়া হয় — নাম, পদবি, প্রতিষ্ঠান, ফোন ও ইমেইলসহ', 'আত্মীয় নয় — সাবেক সুপারভাইজার বা শিক্ষক বেছে নিন', 'রেফারেন্স দেওয়ার আগে অনুমতি নিন', 'বহুজাতিক প্রতিষ্ঠানের জন্য “References available upon request” লিখলেই চলে'])}`;
    }
    return `**References:**\n${list(['Local Bangladeshi employers often expect two referees: name, designation, organisation, phone and email', 'Choose former supervisors or teachers — never relatives', 'Always ask permission first and tell them which jobs you have applied for', 'For multinationals and overseas roles, omit them or write “References available upon request” to save space'])}`;
  },

  unknown: ({ p, bn, hasResume }) => {
    if (bn) {
      return `আমি নিশ্চিত নই আপনি ঠিক কী জানতে চাইছেন, তবে আমি এসব বিষয়ে সাহায্য করতে পারি:\n${list(['প্রফেশনাল সামারি লেখা', 'দুর্বল বুলেট শক্তিশালী করা ও অর্জন সংখ্যায় দেখানো', 'ATS স্কোর ও বাদ পড়া কিওয়ার্ড', 'কভার লেটার, ইন্টারভিউ ও বেতন আলোচনা', 'ক্যারিয়ার পরিবর্তন বা ফ্রেশারদের পরামর্শ'])}${hasResume && p.roleTitle !== 'Professional' ? `\n\nআপনার প্রোফাইল (${p.roleTitleBn}) অনুযায়ী উত্তর দেব।` : ''}`;
    }
    return `I'm not sure I caught that, but here is what I can help with:\n${list(['Writing or improving your professional summary', 'Rewriting weak bullets and quantifying achievements', 'ATS score and missing keywords', 'Cover letters, interviews and salary negotiation', 'Career changes, employment gaps and fresher resumes'])}${hasResume && p.roleTitle !== 'Professional' ? `\n\nI'll tailor answers to your profile as ${withArt(p.roleTitle)}.` : ''}`;
  },
};

const withArt = (s: string) => withArticle(s);

export function chatReply(input: ChatInput): ChatResult {
  const msg = clean(input?.message);
  const bn = input?.language === 'bn' || hasBangla(msg);
  const resume = input?.resume;
  const context = clean(input?.context);
  const jd = context && looksLikeJd(context) ? String(input?.context) : '';
  const p = buildProfile(resume);
  const hasResume = !!resume && (p.experience.length > 0 || p.skills.length > 0 || !!clean(resume.summary) || !!p.education);
  const intent = msg ? detectIntent(msg) : 'greeting';
  const reply = HANDLERS[intent]({ msg, p, resume, jd, bn, hasResume });
  const sugg = SUGGESTIONS[intent][bn ? 'bn' : 'en'];
  return { reply, suggestions: sugg.slice(0, 3) };
}
