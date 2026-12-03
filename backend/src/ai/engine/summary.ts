/**
 * Professional-summary generator: three distinct, natural 2–4 sentence
 * summaries built from the candidate's real data and seeded templates.
 */
import type { ResumeData } from '../../resumes/resume-data';
import { buildProfile, CandidateProfile, Seniority } from './profile';
import { FAMILY_FOCUS, RoleFamily } from './skills-catalog';
import { capitalize, clean, currentMonthIndex, joinList, Lang, monthIndex, numberWord, parseYearMonth, polish, Rng, toBanglaDigits, withArticle } from './text';

export type SummaryTone = 'professional' | 'confident' | 'friendly';

export interface SummaryInput {
  resume?: Partial<ResumeData>;
  jobRole?: string;
  yearsExperience?: number | null;
  skills?: string[];
  tone?: SummaryTone;
  language: Lang;
  seed?: number;
}

type Need = 'years' | 'skills' | 'domain' | 'company' | 'degree' | 'project' | 'cert' | 'grade' | 'inst';

interface Ctx {
  R: string;
  A: string;
  Y: string;
  Ycap: string;
  S: string;
  S2: string;
  F: string;
  F2: string;
  V: string;
  D: string;
  company: string;
  position: string;
  current: boolean;
  degree: string;
  inst: string;
  grade: string;
  grad: string;
  project: string;
  projectTech: string;
  certs: string;
  field: string;
  soft: string;
  firstSkill: string;
}

interface Tpl {
  needs?: Need[];
  t: (c: Ctx) => string;
}

/* ------------------------------------------------------------------ */
/* Vocabulary                                                          */
/* ------------------------------------------------------------------ */

const ADJ_EN: Record<SummaryTone, string[]> = {
  professional: ['dependable', 'versatile', 'well-rounded', 'capable', 'methodical', 'skilled', 'thorough'],
  confident: ['accomplished', 'high-performing', 'proven', 'highly capable', 'impact-focused', 'ambitious'],
  friendly: ['enthusiastic', 'collaborative', 'approachable', 'curious', 'people-focused', 'energetic'],
};

const ADJ_BN: Record<SummaryTone, string[]> = {
  professional: ['দক্ষ', 'নিষ্ঠাবান', 'দায়িত্বশীল', 'পেশাদার'],
  confident: ['আত্মবিশ্বাসী', 'উচ্চ দক্ষতাসম্পন্ন', 'সফল', 'লক্ষ্যনিষ্ঠ'],
  friendly: ['উদ্যমী', 'আন্তরিক', 'সহযোগিতাপরায়ণ', 'উৎসাহী'],
};

const FIELD_EN: Record<RoleFamily, string> = {
  software: 'software development', data: 'data and analytics', design: 'design', product: 'product and project delivery',
  marketing: 'marketing', sales: 'sales', support: 'customer service', hr: 'human resources', finance: 'finance and accounting',
  education: 'education', health: 'healthcare', engineering: 'engineering', operations: 'operations and supply chain',
  admin: 'office administration', development: 'the development sector', garments: 'the RMG sector', writing: 'content and communications',
};

const FIELD_BN: Record<RoleFamily, string> = {
  software: 'সফটওয়্যার', data: 'ডেটা ও অ্যানালিটিক্স', design: 'ডিজাইন', product: 'প্রোডাক্ট ও প্রজেক্ট ব্যবস্থাপনা', marketing: 'মার্কেটিং',
  sales: 'বিক্রয়', support: 'গ্রাহকসেবা', hr: 'মানবসম্পদ', finance: 'হিসাব ও অর্থ', education: 'শিক্ষা', health: 'স্বাস্থ্যসেবা',
  engineering: 'প্রকৌশল', operations: 'অপারেশনস ও সাপ্লাই চেইন', admin: 'অফিস প্রশাসন', development: 'উন্নয়ন', garments: 'তৈরি পোশাক',
  writing: 'কনটেন্ট ও যোগাযোগ',
};

const GENERIC_FOCUS = {
  en: ['delivering high-quality work on time', 'solving problems and improving everyday processes', 'clear communication and reliable follow-through'],
  value: ['quality, reliability and continuous improvement', 'doing work that makes a measurable difference', 'clear communication and accountability'],
  bn: ['সময়মতো মানসম্মত কাজ সম্পন্ন করা', 'সমস্যা সমাধান ও প্রক্রিয়ার উন্নয়ন', 'স্পষ্ট যোগাযোগ ও দায়িত্বশীলতা'],
  bnValue: ['মান, নির্ভরযোগ্যতা ও ধারাবাহিক উন্নয়ন', 'পরিমাপযোগ্য ফলাফল', 'পেশাদারিত্ব ও জবাবদিহিতা'],
};

/* ------------------------------------------------------------------ */
/* English templates                                                   */
/* ------------------------------------------------------------------ */

const aR = (c: Ctx) => withArticle(c.R);
const aAR = (c: Ctx) => withArticle(`${c.A} ${c.R}`);

const OPEN_EN: Record<Exclude<Seniority, 'entry'> | 'entry' | 'fresher', Tpl[]> = {
  fresher: [
    { needs: ['degree'], t: (c) => `${capitalize(c.A)} ${c.grad} with ${withArticle(c.degree)}${c.inst ? ` from ${c.inst}` : ''} and a strong interest in ${c.F}.` },
    { needs: ['degree', 'skills'], t: (c) => `Aspiring ${c.R} with ${withArticle(c.degree)} and hands-on project experience in ${c.S}.` },
    { t: (c) => `Recent ${c.grad === 'student' ? 'student' : 'graduate'}${c.inst ? ` of ${c.inst}` : ''} eager to start a career as ${aR(c)}.` },
    { needs: ['skills'], t: (c) => `Entry-level ${c.R} with practical skills in ${c.S}, built through academic projects and self-directed learning.` },
    { t: (c) => `${capitalize(aAR(c))} ready to apply ${c.degree ? `knowledge from ${withArticle(c.degree)}` : 'classroom knowledge'} to real-world challenges.` },
    { t: (c) => `Early-career ${c.R} with a solid academic foundation and a genuine interest in ${c.F}.` },
    { needs: ['skills'], t: (c) => `${capitalize(withArticle(`${c.A} newcomer to ${c.field}`))}, equipped with working knowledge of ${c.S}.` },
    { needs: ['project'], t: (c) => `${capitalize(aAR(c))} who has already put theory into practice through projects such as ${c.project}.` },
    { t: (c) => `${capitalize(withArticle(`${c.A} ${c.grad}`))} preparing for a first role in ${c.field}, with a focus on ${c.F2}.` },
  ],
  entry: [
    { t: (c) => `${capitalize(aAR(c))} with early hands-on experience in ${c.F}.` },
    { needs: ['years', 'skills'], t: (c) => `${capitalize(aR(c))} with ${c.Y} of practical experience and a solid foundation in ${c.S}.` },
    { needs: ['skills'], t: (c) => `Early-career ${c.R} skilled in ${c.S}.` },
    { needs: ['skills', 'company'], t: (c) => `${capitalize(aR(c))} who has built practical skills in ${c.S} through hands-on work at ${c.company}.` },
    { t: (c) => `${capitalize(c.A)} ${c.R} building a strong foundation in ${c.F}.` },
    { t: (c) => `${capitalize(aR(c))} in the early stage of a career focused on ${c.F}.` },
    { needs: ['skills'], t: (c) => `${capitalize(aR(c))} with real-world experience in ${c.S2}, gained ${c.company ? `at ${c.company}` : 'on the job'}.` },
    { t: (c) => `${capitalize(aAR(c))} who pairs ${c.degree ? withArticle(c.degree) : 'a solid academic grounding'} with practical work experience.` },
    { needs: ['years'], t: (c) => `${c.Ycap} into a career as ${aR(c)}, with growing expertise in ${c.F}.` },
  ],
  mid: [
    { needs: ['years'], t: (c) => `${capitalize(aAR(c))} with ${c.Y} of experience in ${c.F}.` },
    { needs: ['years', 'skills'], t: (c) => `${c.R} with ${c.Y} of hands-on experience and a strong command of ${c.S}.` },
    { needs: ['years'], t: (c) => `${capitalize(aR(c))} bringing ${c.Y} of experience ${c.D ? `in ${c.D}` : 'across fast-moving teams'}, with particular strength in ${c.F}.` },
    { needs: ['years', 'skills'], t: (c) => `${capitalize(aAR(c))} skilled in ${c.S}, with ${c.Y} of experience delivering work that teams rely on.` },
    { needs: ['years', 'skills'], t: (c) => `${capitalize(aR(c))} who combines ${c.Y} of practical experience with solid skills in ${c.S}.` },
    { t: (c) => `${capitalize(c.A)} ${c.R} experienced in ${c.F}${c.D ? ` within ${c.D}` : ''}.` },
    { needs: ['skills'], t: (c) => `${capitalize(aR(c))} focused on ${c.F}, with working expertise in ${c.S}.` },
    { t: (c) => `${capitalize(aAR(c))} with a practical, hands-on approach to ${c.F}.` },
    { needs: ['years'], t: (c) => `${c.Ycap} of experience as ${aR(c)} have built a practical, quality-first approach to ${c.F}.` },
  ],
  senior: [
    { needs: ['years'], t: (c) => `${capitalize(aAR(c))} with ${c.Y} of experience in ${c.F}.` },
    { needs: ['years', 'skills'], t: (c) => `${c.R} with ${c.Y} of experience${c.D ? ` in ${c.D}` : ''} and deep expertise in ${c.S}.` },
    { needs: ['years'], t: (c) => `${capitalize(aR(c))} with ${c.Y} of progressive experience and a strong focus on ${c.V}.` },
    { needs: ['years'], t: (c) => `${c.Ycap} of experience as ${aR(c)} have shaped a pragmatic, quality-first approach to ${c.F}.` },
    { t: (c) => `${capitalize(aR(c))} with a strong track record in ${c.F}${c.D ? ` across ${c.D}` : ''}.` },
    { needs: ['skills'], t: (c) => `Experienced ${c.R} with deep, hands-on knowledge of ${c.S}.` },
    { t: (c) => `${capitalize(aAR(c))} specialising in ${c.F}.` },
    { needs: ['years', 'skills'], t: (c) => `${capitalize(aAR(c))} whose ${c.Y} in the field have built real depth in ${c.S}.` },
    { needs: ['company'], t: (c) => `${capitalize(aAR(c))}, ${c.current ? 'currently' : 'most recently'} with ${c.company}, experienced in ${c.F}.` },
  ],
  lead: [
    { needs: ['years'], t: (c) => `${capitalize(aAR(c))} with ${c.Y} of experience and a record of guiding teams through ${c.F}.` },
    { needs: ['years'], t: (c) => `${c.R} and team leader with ${c.Y} of experience in ${c.F}.` },
    { needs: ['years'], t: (c) => `${c.Ycap} of experience as ${aR(c)} have built deep expertise in ${c.F} and in leading the people behind it.` },
    { needs: ['years', 'skills'], t: (c) => `${capitalize(aR(c))} who pairs strategic thinking with ${c.Y} of hands-on experience in ${c.S}.` },
    { needs: ['years'], t: (c) => `${capitalize(withArticle(`${c.A} leader`))} with ${c.Y} of experience as ${aR(c)}${c.D ? ` in ${c.D}` : ''}.` },
    { t: (c) => `${capitalize(aR(c))} experienced in turning strategy into execution, with particular depth in ${c.F}.` },
    { t: (c) => `${capitalize(aAR(c))} who aligns teams around clear goals and ${c.F2}.` },
    { needs: ['skills'], t: (c) => `${capitalize(aR(c))} whose expertise in ${c.S} is matched by a people-first leadership style.` },
    { needs: ['company'], t: (c) => `${capitalize(aAR(c))} ${c.current ? 'currently leading work' : 'who most recently led work'} at ${c.company}, with deep experience in ${c.F}.` },
  ],
};

const MID_EN: Tpl[] = [
  { needs: ['skills'], t: (c) => `Core strengths include ${c.S}.` },
  { needs: ['domain', 'skills'], t: (c) => `Has worked in ${c.D}, applying ${c.S2} to real business problems.` },
  { t: () => 'Comfortable owning work end to end, from planning and execution to review and handover.' },
  { t: (c) => `Committed to ${c.V}.` },
  { needs: ['company'], t: (c) => `${c.current ? 'Currently' : 'Most recently'} working as ${withArticle(c.position)} at ${c.company}.` },
  { needs: ['skills'], t: (c) => `Works confidently with ${c.S} and picks up new tools quickly.` },
  { needs: ['skills'], t: (c) => `Brings a strong grasp of ${c.S2} alongside practical experience in ${c.F2}.` },
  { t: (c) => `Experienced in ${c.F2}, with a habit of documenting work clearly and sharing knowledge with the team.` },
  { needs: ['cert'], t: (c) => `Credentials include ${c.certs}.` },
];

const MID_FRESHER_EN: Tpl[] = [
  { needs: ['project'], t: (c) => `Academic and personal projects, including ${c.project}, have provided hands-on experience with ${c.projectTech || c.S2 || 'real requirements'}.` },
  { needs: ['skills'], t: (c) => `Comfortable with ${c.S} and quick to pick up new tools.` },
  { needs: ['grade'], t: (c) => `Graduated with ${c.grade}${c.inst ? ` from ${c.inst}` : ''}.` },
  { t: (c) => `Brings strong ${c.soft} skills developed through coursework and group projects.` },
  { needs: ['cert'], t: (c) => `Has also completed ${c.certs}.` },
  { t: (c) => `Familiar with ${c.F2} through coursework and independent study.` },
];

const CLOSE_EN: Record<Seniority | 'fresher', Tpl[]> = {
  fresher: [
    { t: (c) => `Seeking an entry-level ${c.R} role to learn quickly, contribute meaningfully and grow with the team.` },
    { t: () => 'Looking for an internship or junior position where curiosity and hard work are valued.' },
    { t: () => 'Eager to contribute fresh ideas while learning from experienced professionals.' },
    { t: () => 'Ready to start a professional career and add value from day one.' },
    { t: () => 'Keen to join an organisation that invests in learning and offers room to grow.' },
    { t: () => 'Excited to apply academic knowledge to real projects and deliver dependable results.' },
    { t: (c) => `Open to trainee, internship and junior opportunities in ${c.field}.` },
    { t: (c) => `Committed to continuous learning and to building a long-term career in ${c.field}.` },
  ],
  entry: [
    { t: (c) => `Eager to keep building expertise while contributing to a team that values ${c.V}.` },
    { t: () => 'Looking for an opportunity to grow quickly, take on responsibility and deliver dependable work.' },
    { t: (c) => `Seeking a ${c.R} role with room to learn from experienced colleagues and make an early impact.` },
    { t: (c) => `Brings fresh energy, a quick learning curve and a genuine interest in ${c.F2}.` },
    { t: () => 'Ready to take on new challenges and grow into broader responsibilities.' },
    { t: () => 'Motivated to turn early experience into consistent, high-quality results.' },
    { t: (c) => `Keen to contribute from day one while continuing to sharpen ${c.firstSkill ? `${c.firstSkill} and related` : 'core'} skills.` },
    { t: () => 'Open to roles where curiosity, discipline and steady improvement are valued.' },
  ],
  mid: [
    { t: (c) => `Looking to contribute to a team that values ${c.V}.` },
    { t: () => 'Ready to take on greater ownership and help deliver high-quality outcomes.' },
    { t: (c) => `Seeking a ${c.R} role where strong fundamentals and steady delivery make a real difference.` },
    { t: () => 'Keen to keep growing while helping the team ship work that matters.' },
    { t: () => 'Eager to apply this experience to new challenges and broader responsibilities.' },
    { t: (c) => `Motivated by ${c.V} and by working with people who care about quality.` },
    { t: () => 'Open to opportunities where thoughtful work and clear communication are valued.' },
    { t: () => 'Aims to bring reliability, curiosity and a strong sense of ownership to the next role.' },
  ],
  senior: [
    { t: (c) => `Looking to bring senior-level judgement and hands-on expertise to a team that values ${c.V}.` },
    { t: () => 'Ready to own complex initiatives, support colleagues and raise the bar for quality.' },
    { t: () => 'Seeking a senior role where depth of experience translates into measurable impact.' },
    { t: () => 'Brings the perspective to balance speed, quality and long-term value.' },
    { t: () => 'Eager to take on challenging problems and help shape how the team works.' },
    { t: (c) => `Focused on ${c.V} and on helping teams deliver with confidence.` },
    { t: () => 'Interested in roles that combine hands-on contribution with broader ownership.' },
    { t: () => 'Aims to turn experience into dependable results for the next employer.' },
  ],
  lead: [
    { t: (c) => `Looking to lead teams committed to ${c.V}.` },
    { t: () => 'Ready to set direction, develop people and deliver results at scale.' },
    { t: () => 'Seeking a leadership role where strategy and execution go hand in hand.' },
    { t: () => 'Brings the judgement to make sound trade-offs and the clarity to align stakeholders around them.' },
    { t: () => 'Motivated by building strong teams and processes that keep performing.' },
    { t: () => 'Eager to shape strategy, raise standards and develop the next generation of talent.' },
    { t: (c) => `Committed to ${c.V}, with a leadership style rooted in trust and accountability.` },
    { t: () => 'Open to leadership opportunities where experience and vision can drive lasting impact.' },
  ],
};

const TONE_EN: Record<SummaryTone, string[]> = {
  professional: [
    'Works methodically, communicates clearly and follows through on commitments.',
    'Values accuracy, accountability and clear documentation.',
    'Brings a structured approach to planning, prioritising and delivering work.',
    'Takes a calm, organised approach to deadlines and competing priorities.',
    'Combines practical skill with sound judgement and professional integrity.',
    'Maintains high standards while staying practical about time and resources.',
  ],
  confident: [
    'Takes ownership of difficult problems and sees them through.',
    'Thrives on ambitious goals and high standards.',
    'Brings the drive to move quickly and the discipline to get the details right.',
    'Comfortable making decisions, owning outcomes and delivering under pressure.',
    'Sets a high bar for quality and holds to it.',
    'Turns ambiguity into clear plans and clear plans into results.',
  ],
  friendly: [
    'Enjoys collaborating with colleagues, sharing knowledge and learning from others.',
    'Brings a positive attitude, genuine curiosity and a willingness to help.',
    'Loves working with people who care about doing great work together.',
    'Approachable, supportive and always happy to lend a hand.',
    'Believes the best results come from open communication and mutual respect.',
    'Enjoys turning feedback into improvements and celebrating team wins.',
  ],
};

/* ------------------------------------------------------------------ */
/* Bangla templates                                                    */
/* ------------------------------------------------------------------ */

const OPEN_BN: Record<'fresher' | 'entry' | 'experienced' | 'lead', Tpl[]> = {
  fresher: [
    { needs: ['degree'], t: (c) => `${c.inst ? `${c.inst} থেকে ` : ''}${c.degree} ${c.grad === 'student' ? 'অধ্যয়নরত' : 'সম্পন্ন করা'} একজন ${c.A} তরুণ, যিনি ${c.R} হিসেবে ক্যারিয়ার শুরু করতে আগ্রহী।` },
    { needs: ['skills'], t: (c) => `${c.R} হিসেবে ক্যারিয়ার গড়তে আগ্রহী একজন ${c.A} নবীন পেশাজীবী, যার ${c.S} বিষয়ে ব্যবহারিক দক্ষতা রয়েছে।` },
    { t: (c) => `একাডেমিক জ্ঞান ও হাতে-কলমে প্রকল্পের অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.grad === 'student' ? 'শিক্ষার্থী' : 'সদ্য স্নাতক'}।` },
    { t: (c) => `${c.F} বিষয়ে গভীর আগ্রহী একজন নবীন ${c.R}।` },
    { needs: ['degree'], t: (c) => `সদ্য ${c.degree} সম্পন্ন করা একজন ${c.A} প্রার্থী, যিনি ${c.R} পদে কাজের মাধ্যমে পেশাগত জীবন শুরু করতে চান।` },
    { t: (c) => `শিক্ষাজীবনে অর্জিত জ্ঞান বাস্তব কাজে প্রয়োগ করতে আগ্রহী একজন ${c.A} ${c.R}।` },
  ],
  entry: [
    { t: (c) => `${c.F} বিষয়ে প্রাথমিক বাস্তব অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R}।` },
    { needs: ['skills'], t: (c) => `${c.S}-এ দক্ষ একজন ${c.A} ${c.R}, যিনি দ্রুত শিখতে ও দায়িত্ব নিতে প্রস্তুত।` },
    { needs: ['company'], t: (c) => `${c.company}-এ কাজের মাধ্যমে বাস্তব অভিজ্ঞতা অর্জনকারী একজন ${c.A} ${c.R}।` },
    { needs: ['years'], t: (c) => `${c.Y} কাজের অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R}, যার বিশেষ আগ্রহের ক্ষেত্র হলো ${c.F}।` },
    { t: (c) => `ক্যারিয়ারের প্রাথমিক পর্যায়ে থাকা একজন ${c.A} ${c.R}, যিনি ${c.F} নিয়ে কাজ করছেন।` },
    { needs: ['skills'], t: (c) => `পেশাগত কাজে ${c.S} ব্যবহারের অভিজ্ঞতাসম্পন্ন একজন উদীয়মান ${c.R}।` },
  ],
  experienced: [
    { needs: ['years'], t: (c) => `${c.Y} অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R}, যার কাজের মূল ক্ষেত্র হলো ${c.F}।` },
    { needs: ['years', 'skills'], t: (c) => `${c.R} হিসেবে ${c.Y} বাস্তব অভিজ্ঞতা রয়েছে; ${c.S} বিষয়ে দৃঢ় দক্ষতা আছে।` },
    { needs: ['years', 'domain'], t: (c) => `${c.D} খাতে ${c.Y} অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R}।` },
    { needs: ['skills', 'years'], t: (c) => `${c.S}-এ দক্ষ একজন ${c.A} ${c.R}, যিনি ${c.Ycap} ধরে ${c.F} নিয়ে কাজ করছেন।` },
    { needs: ['skills'], t: (c) => `বিভিন্ন প্রকল্পে কাজের অভিজ্ঞতাসম্পন্ন ${c.R}; ${c.S} বিষয়ে পারদর্শী।` },
    { t: (c) => `একজন ${c.A} ${c.R}, যিনি ${c.V} — এই বিষয়গুলোকে সবচেয়ে বেশি গুরুত্ব দেন।` },
    { needs: ['company'], t: (c) => `${c.company}-এ ${c.current ? 'বর্তমানে কর্মরত' : 'কাজের অভিজ্ঞতাসম্পন্ন'} একজন ${c.A} ${c.R}, যার বিশেষ দক্ষতার ক্ষেত্র হলো ${c.F}।` },
  ],
  lead: [
    { needs: ['years'], t: (c) => `${c.Y} অভিজ্ঞতাসম্পন্ন ${c.R}, যিনি দল পরিচালনা এবং ${c.F} — দুই ক্ষেত্রেই সমান দক্ষ।` },
    { needs: ['years'], t: (c) => `${c.Y} পেশাগত অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R} ও দলনেতা।` },
    { needs: ['skills'], t: (c) => `কৌশলগত চিন্তা ও ${c.S} বিষয়ে গভীর দক্ষতার সমন্বয়ে একজন অভিজ্ঞ ${c.R}।` },
    { t: (c) => `পরিকল্পনাকে সফল বাস্তবায়নে রূপ দিতে অভিজ্ঞ একজন ${c.A} ${c.R}, যার বিশেষ দক্ষতার ক্ষেত্র হলো ${c.F}।` },
    { needs: ['domain', 'years'], t: (c) => `${c.D} খাতে ${c.Y} অভিজ্ঞতাসম্পন্ন একজন ${c.A} নেতৃত্বদানকারী ${c.R}।` },
    { needs: ['company'], t: (c) => `${c.company}-এ নেতৃত্বের অভিজ্ঞতাসম্পন্ন একজন ${c.A} ${c.R}।` },
  ],
};

const MID_BN: Tpl[] = [
  { needs: ['skills'], t: (c) => `${c.S} বিষয়ে হাতে-কলমে দক্ষতা রয়েছে।` },
  { needs: ['company'], t: (c) => (c.current ? `বর্তমানে ${c.company}-এ ${c.position} হিসেবে কর্মরত।` : `সর্বশেষ ${c.company}-এ ${c.position} হিসেবে কাজ করেছেন।`) },
  { needs: ['domain'], t: (c) => `${c.D} খাতে কাজের অভিজ্ঞতা রয়েছে।` },
  { t: () => 'পরিকল্পনা থেকে বাস্তবায়ন পর্যন্ত পুরো কাজের দায়িত্ব নিতে স্বাচ্ছন্দ্যবোধ করেন।' },
  { t: () => 'নতুন প্রযুক্তি ও কর্মপদ্ধতি দ্রুত শিখে কাজে লাগাতে পারেন।' },
  { needs: ['cert'], t: (c) => `অর্জিত সনদ: ${c.certs}।` },
  { t: (c) => `${c.F2} বিষয়ে বিশেষ দক্ষতা রয়েছে।` },
];

const MID_FRESHER_BN: Tpl[] = [
  { needs: ['project'], t: (c) => `${c.project} সহ বিভিন্ন একাডেমিক প্রকল্পে ${c.projectTech || c.S || 'আধুনিক টুলস'} ব্যবহার করে কাজের অভিজ্ঞতা রয়েছে।` },
  { needs: ['skills'], t: (c) => `${c.S} বিষয়ে ভালো দক্ষতা রয়েছে এবং নতুন প্রযুক্তি দ্রুত শিখতে পারেন।` },
  { t: () => 'দলগত কাজ, যোগাযোগ ও সময় ব্যবস্থাপনায় দক্ষ।' },
  { needs: ['grade'], t: (c) => `একাডেমিক ফলাফল: ${c.grade}।` },
  { needs: ['cert'], t: (c) => `এছাড়া ${c.certs} সম্পন্ন করেছেন।` },
];

const CLOSE_BN: Record<'fresher' | 'entry' | 'experienced' | 'lead', string[]> = {
  fresher: [
    'একটি এন্ট্রি-লেভেল পদে যোগ দিয়ে শেখা, অবদান রাখা ও পেশাগতভাবে বেড়ে ওঠার সুযোগ খুঁজছেন।',
    'অভিজ্ঞ সহকর্মীদের কাছ থেকে শিখে প্রথম দিন থেকেই অবদান রাখতে প্রস্তুত।',
    '{field} খাতে দীর্ঘমেয়াদি ক্যারিয়ার গড়তে প্রতিশ্রুতিবদ্ধ।',
    'ইন্টার্নশিপ, ট্রেইনি বা জুনিয়র পদে কাজের সুযোগ পেতে আগ্রহী।',
    'নিষ্ঠা ও শেখার আগ্রহ দিয়ে প্রতিষ্ঠানের লক্ষ্য অর্জনে ভূমিকা রাখতে চান।',
    'নতুন ধারণা ও উদ্যম নিয়ে একটি পেশাদার দলে যোগ দিতে আগ্রহী।',
  ],
  entry: [
    'দ্রুত শেখা ও বৃহত্তর দায়িত্ব নেওয়ার সুযোগ আছে এমন একটি পদে কাজ করতে আগ্রহী।',
    'অভিজ্ঞ সহকর্মীদের সাথে কাজ করে দক্ষতা আরও বাড়াতে এবং প্রতিষ্ঠানে অবদান রাখতে চান।',
    '{value} — এই লক্ষ্যে কাজ করে এমন একটি দলে যুক্ত হতে আগ্রহী।',
    'নতুন চ্যালেঞ্জ গ্রহণ ও ধারাবাহিকভাবে মানসম্মত কাজ উপহার দিতে প্রস্তুত।',
    'শেখার আগ্রহ ও নিষ্ঠা দিয়ে প্রথম দিন থেকেই অবদান রাখতে চান।',
    '{field} খাতে নিজেকে একজন দক্ষ পেশাজীবী হিসেবে গড়ে তুলতে প্রতিশ্রুতিবদ্ধ।',
  ],
  experienced: [
    '{value} — এই লক্ষ্যে কাজ করে এমন একটি প্রতিষ্ঠানে অবদান রাখতে আগ্রহী।',
    'নতুন চ্যালেঞ্জ গ্রহণ ও বৃহত্তর দায়িত্ব পালনের সুযোগ খুঁজছেন।',
    'প্রতিষ্ঠানের লক্ষ্য অর্জনে নিজের অভিজ্ঞতা ও দক্ষতা কাজে লাগাতে প্রস্তুত।',
    'একটি গতিশীল প্রতিষ্ঠানে {role} হিসেবে দীর্ঘমেয়াদে অবদান রাখতে আগ্রহী।',
    'মানসম্মত কাজ, সময়ানুবর্তিতা ও পেশাদারিত্বের প্রতি প্রতিশ্রুতিবদ্ধ।',
    'দলের সাথে মিলে পরিমাপযোগ্য ফলাফল অর্জনে আত্মবিশ্বাসী।',
    'ক্রমাগত শেখা ও উন্নতির মাধ্যমে প্রতিষ্ঠানের জন্য বাড়তি মূল্য যোগ করতে চান।',
  ],
  lead: [
    'দক্ষ দল গঠন ও প্রতিষ্ঠানের কৌশলগত লক্ষ্য বাস্তবায়নে নেতৃত্ব দিতে প্রস্তুত।',
    'আস্থা ও জবাবদিহিতার ভিত্তিতে দল পরিচালনায় বিশ্বাসী।',
    'কৌশল ও বাস্তবায়নের সমন্বয় ঘটাতে পারে এমন একটি নেতৃত্বের ভূমিকা খুঁজছেন।',
    '{value} — এই লক্ষ্যে দলকে এগিয়ে নিতে প্রতিশ্রুতিবদ্ধ।',
    'অভিজ্ঞতা ও দূরদর্শিতা দিয়ে প্রতিষ্ঠানে দীর্ঘস্থায়ী পরিবর্তন আনতে আগ্রহী।',
    'নতুন প্রজন্মের পেশাজীবীদের দক্ষতা উন্নয়নে ভূমিকা রাখতে চান।',
  ],
};

const TONE_BN: Record<SummaryTone, string[]> = {
  professional: ['সুশৃঙ্খলভাবে কাজ করেন, স্পষ্টভাবে যোগাযোগ করেন এবং প্রতিশ্রুতি রক্ষা করেন।', 'নির্ভুলতা, জবাবদিহিতা ও স্বচ্ছতাকে গুরুত্ব দেন।', 'চাপের মধ্যেও শান্ত ও সুসংগঠিতভাবে কাজ সম্পন্ন করেন।'],
  confident: ['কঠিন সমস্যার দায়িত্ব নিয়ে শেষ পর্যন্ত সমাধান করেন।', 'উচ্চ লক্ষ্য ও উচ্চ মানদণ্ড নিয়ে কাজ করতে পছন্দ করেন।', 'দ্রুত সিদ্ধান্ত নিতে ও ফলাফলের দায়িত্ব নিতে স্বাচ্ছন্দ্যবোধ করেন।'],
  friendly: ['সহকর্মীদের সাথে মিলেমিশে কাজ করতে ও জ্ঞান ভাগাভাগি করতে ভালোবাসেন।', 'ইতিবাচক মনোভাব ও সাহায্যের মানসিকতা নিয়ে কাজ করেন।', 'খোলামেলা যোগাযোগ ও পারস্পরিক শ্রদ্ধায় বিশ্বাসী।'],
};

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

function yearsPhrase(years: number | null, lang: Lang, rng: Rng): { Y: string; Ycap: string; has: boolean } {
  if (years == null || years <= 0) return { Y: '', Ycap: '', has: false };
  if (lang === 'bn') {
    if (years < 1) return { Y: 'কয়েক মাসের', Ycap: 'কয়েক মাস', has: true };
    const n = Math.floor(years);
    const plus = years - n >= 0.25;
    const num = toBanglaDigits(n) + (plus ? '+' : '');
    return { Y: `${num} বছরের`, Ycap: `${num} বছর`, has: true };
  }
  if (years < 1) {
    const y = years >= 0.75 ? 'nearly a year' : 'several months';
    return { Y: y, Ycap: capitalize(y), has: true };
  }
  const n = Math.floor(years);
  const plus = years - n >= 0.25;
  const unit = n === 1 && !plus ? 'year' : 'years';
  const options = plus ? [`${n}+ years`, `over ${numberWord(n)} years`] : [`${n} ${unit}`, `${numberWord(n)} ${unit}`];
  const Y = rng.pick(options);
  const Ycap = plus ? `More than ${numberWord(n)} years` : capitalize(`${numberWord(n)} ${unit}`);
  return { Y, Ycap, has: true };
}

function buildCtx(p: CandidateProfile, lang: Lang, tone: SummaryTone, rng: Rng): { ctx: Ctx; has: Set<Need> } {
  const fam = p.role?.family;
  const focus = fam ? FAMILY_FOCUS[fam] : GENERIC_FOCUS;
  const [F, F2] = rng.pickN(lang === 'bn' ? focus.bn : focus.en, 2);
  const V = rng.pick(lang === 'bn' ? focus.bnValue : focus.value);
  const yp = yearsPhrase(p.years, lang, rng);
  const skills = p.topSkills.slice(0, 4);
  const S = joinList(skills, lang);
  const S2 = joinList(skills.slice(0, 2), lang);
  const latest = p.latest;
  const edu = p.education;
  const nowIdx = currentMonthIndex();
  const eduEnd = parseYearMonth(edu?.endDate);
  const isStudent = !!eduEnd && monthIndex(eduEnd) > nowIdx;
  const project = p.projects[0];
  const grade = clean(edu?.grade);
  const roleEn = p.roleTitle === 'Professional' ? 'professional' : p.roleTitle;
  const SKILLABLE = new Set(['problem solving', 'communication', 'teamwork', 'time management', 'critical thinking', 'analytical thinking', 'negotiation', 'presentation', 'leadership', 'organization', 'collaboration', 'facilitation', 'research']);
  const softPool = (p.role?.soft ?? []).map((x) => x.toLowerCase()).filter((x) => SKILLABLE.has(x));
  const soft = (softPool.length >= 2 ? softPool : ['communication', 'teamwork']).slice(0, 2);

  const ctx: Ctx = {
    R: lang === 'bn' ? (p.roleTitleBn === 'Professional' ? 'পেশাজীবী' : p.roleTitleBn) : roleEn,
    A: rng.pick(lang === 'bn' ? ADJ_BN[tone] : ADJ_EN[tone]),
    Y: yp.Y,
    Ycap: yp.Ycap,
    S,
    S2,
    F,
    F2: F2 ?? F,
    V,
    D: p.domain ? (lang === 'bn' ? p.domain.bn : p.domain.en) : '',
    company: clean(latest?.company),
    position: clean(latest?.position) || p.roleTitle,
    current: !!latest?.current || (!!latest && !clean(latest.endDate)),
    degree: lang === 'bn' && p.education ? (clean(p.education.field) && clean(p.education.degree) && !clean(p.education.degree).includes(clean(p.education.field)) ? `${clean(p.education.field)} বিষয়ে ${clean(p.education.degree)}` : clean(p.education.degree) || clean(p.education.field)) : p.degreeText,
    inst: clean(edu?.institution),
    grade: /\d/.test(grade) ? grade : '',
    grad: isStudent ? 'student' : 'graduate',
    project: clean(project?.name),
    projectTech: joinList((project?.technologies ?? []).slice(0, 3), lang),
    certs: joinList(p.certifications.slice(0, 2), lang),
    field: fam ? (lang === 'bn' ? FIELD_BN[fam] : FIELD_EN[fam]) : lang === 'bn' ? 'পেশাগত' : 'the field',
    soft: joinList(soft, 'en'),
    firstSkill: skills[0] ?? '',
  };
  const has = new Set<Need>();
  if (yp.has) has.add('years');
  if (skills.length) has.add('skills');
  if (ctx.D) has.add('domain');
  if (ctx.company && clean(latest?.position)) has.add('company');
  if (ctx.degree) has.add('degree');
  if (ctx.project) has.add('project');
  if (ctx.certs) has.add('cert');
  if (ctx.grade) has.add('grade');
  if (ctx.inst) has.add('inst');
  return { ctx, has };
}

const usable = (tpls: Tpl[], has: Set<Need>) => tpls.filter((t) => (t.needs ?? []).every((n) => has.has(n)));

function fill(s: string, c: Ctx): string {
  return s.replace('{field}', c.field).replace('{value}', c.V).replace('{role}', c.R);
}

/* ------------------------------------------------------------------ */
/* Public                                                              */
/* ------------------------------------------------------------------ */

export function generateSummaries(input: SummaryInput): string[] {
  const lang: Lang = input.language === 'bn' ? 'bn' : 'en';
  const tone: SummaryTone = input.tone ?? 'professional';
  const profile = buildProfile(input.resume, { jobRole: input.jobRole, yearsExperience: input.yearsExperience, skills: input.skills });
  const key = `${profile.roleTitle}|${profile.topSkills.join(',')}|${profile.years}|${tone}|${lang}`;
  const rng = Rng.from(key, input.seed);

  const stage: Seniority | 'fresher' = profile.isFresher ? 'fresher' : profile.seniority;
  const out: string[] = [];
  const seen = new Set<string>();

  const { has } = buildCtx(profile, lang, tone, Rng.from(key, input.seed));
  const bnStage = stage === 'fresher' ? 'fresher' : stage === 'entry' ? 'entry' : stage === 'lead' ? 'lead' : 'experienced';
  const openers: Tpl[] = lang === 'bn' ? usable(OPEN_BN[bnStage], has) : usable(OPEN_EN[stage], has);
  const middles: Tpl[] = lang === 'bn' ? usable(stage === 'fresher' ? MID_FRESHER_BN : MID_BN, has) : usable(stage === 'fresher' ? MID_FRESHER_EN : MID_EN, has);
  const closers: Tpl[] = lang === 'bn' ? CLOSE_BN[bnStage].map((str) => ({ t: (c: Ctx) => fill(str, c) })) : usable(CLOSE_EN[stage], has);
  const toneLines = lang === 'bn' ? TONE_BN[tone] : TONE_EN[tone];

  for (let attempt = 0; out.length < 3 && attempt < 6; attempt++) {
    const o = rng.shuffle(openers);
    const m = rng.shuffle(middles);
    const cl = rng.shuffle(closers);
    const tl = rng.shuffle(toneLines);
    for (let i = 0; i < 3 && out.length < 3; i++) {
      if (!o.length) break;
      // Fresh context per summary so adjectives, focus phrases and year wording vary.
      const { ctx } = buildCtx(profile, lang, tone, rng);
      const markers = [ctx.V, ctx.F, ctx.F2, ctx.S, ctx.S2, ctx.company, ctx.D, ctx.certs, ctx.project, ctx.inst, ctx.degree].filter((x) => x && x.length > 3);
      const conflicts = (a: string, b: string) => {
        if (markers.some((mk) => a.includes(mk) && b.includes(mk))) return true;
        const head = (x: string) => {
          const w = x.split(/\s+/);
          return (/^(a|an|the)$/i.test(w[0]) ? w.slice(0, 2) : w.slice(0, 1)).join(' ').toLowerCase();
        };
        if (head(a) === head(b)) return true;
        return /experienced in/i.test(a) && /experienced in/i.test(b);
      };
      const pickFrom = (pool: string[], start: number, parts: string[]): string | null => {
        for (let k = 0; k < pool.length; k++) {
          const cand = pool[(start + k) % pool.length];
          if (!parts.some((p) => conflicts(p, cand))) return cand;
        }
        return null;
      };
      const idx = (i + attempt) % o.length;
      const parts: string[] = [o[idx].t(ctx)];
      const mids = m.map((t) => t.t(ctx));
      // Shape variety: 3 sentences, 4 sentences (with tone line), 3–4 sentences with two middles.
      const shape = (i + attempt) % 3;
      const m1 = mids.length ? pickFrom(mids, i + attempt, parts) : null;
      if (m1) parts.push(m1);
      if (shape === 1) {
        const t1 = pickFrom(tl, i, parts);
        if (t1) parts.push(t1);
      }
      if (shape === 2 && mids.length > 1) {
        const m2 = pickFrom(mids, i + attempt + 1, parts);
        if (m2) parts.push(m2);
      }
      const c1 = pickFrom(cl.map((t) => t.t(ctx)), i + attempt, parts);
      if (c1) parts.push(c1);
      while (parts.length > 4) parts.splice(parts.length - 2, 1);
      const text = lang === 'bn' ? parts.join(' ').replace(/\s+/g, ' ').trim() : polish(parts.join(' '));
      const sig = text.slice(0, 60);
      if (parts.length < 2 || seen.has(text) || seen.has(sig)) continue;
      seen.add(text);
      seen.add(sig);
      out.push(text);
    }
  }
  return out.slice(0, 3);
}
