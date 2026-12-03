/**
 * Cover-letter generator: 250–380 words, 4–5 paragraphs, four distinct
 * tones (English) plus a formal Bangla আবেদনপত্র.
 */
import type { ResumeData } from '../../resumes/resume-data';
import { enhanceBullet, polishBullet, polishBullet as composeBullet } from './bullets';
import { extractJobTitle, extractKeywords } from './keywords';
import { startsWithActionVerb } from './lexicon';
import { buildProfile, CandidateProfile } from './profile';
import { canonKey, FAMILY_FOCUS, SKILL_DISPLAY } from './skills-catalog';
import { clean, currentMonthIndex, hasBangla, hasDigit, joinList, Lang, monthIndex, numberWord, parseYearMonth, polish, Rng, toBanglaDigits, withArticle, wordCount } from './text';

export type CoverLetterTone = 'professional' | 'friendly' | 'formal' | 'creative';

export interface CoverLetterInput {
  resume: Partial<ResumeData>;
  jobDescription?: string;
  jobTitle?: string;
  companyName?: string;
  hiringManager?: string;
  tone: CoverLetterTone;
  language: Lang;
  seed?: number;
}

interface LetterCtx {
  T: string;
  C: string;
  Cref: string;
  atC: string;
  name: string;
  cur: string;
  curCo: string;
  isCurrent: boolean;
  Y: string;
  F: string;
  F2: string;
  S: string;
  soft: string;
  D: string;
  degree: string;
  inst: string;
  isStudent: boolean;
  fresher: boolean;
  field: string;
}

type T = (c: LetterCtx) => string;

/* ------------------------------------------------------------------ */
/* English templates                                                   */
/* ------------------------------------------------------------------ */

const OPEN: Record<CoverLetterTone, T[]> = {
  professional: [
    (c) => `I am writing to apply for the ${c.T} position${c.atC}.`,
    (c) => `Please accept this letter as my application for the ${c.T} role${c.atC}.`,
    (c) => `I would like to be considered for the ${c.T} opening${c.atC}.`,
    (c) => `${c.C ? `The ${c.T} vacancy at ${c.C}` : `Your ${c.T} vacancy`} is an excellent match for my background, and I am pleased to submit my application.`,
    (c) => `I am interested in the ${c.T} position${c.atC} and believe my experience aligns closely with what you are looking for.`,
    (c) => `With this letter, I am applying for the ${c.T} role${c.atC}.`,
  ],
  formal: [
    (c) => `I wish to submit my application for the post of ${c.T}${c.atC}.`,
    (c) => `With reference to your recent advertisement, I respectfully apply for the position of ${c.T}${c.atC}.`,
    (c) => `I am writing to express my sincere interest in the post of ${c.T}${c.atC}, and I enclose my curriculum vitae for your consideration.`,
    (c) => `It is with great respect that I submit my candidature for the position of ${c.T}${c.atC}.`,
    (c) => `I beg to apply for the position of ${c.T}${c.atC}, as advertised.`,
    (c) => `Kindly accept this letter as my formal application for the post of ${c.T}${c.atC}.`,
  ],
  friendly: [
    (c) => `I was really excited to see that ${c.C || 'your team'} is hiring ${withArticle(c.T)}!`,
    (c) => `When I came across the ${c.T} role${c.atC}, I knew I had to apply.`,
    (c) => `I'm reaching out because the ${c.T} position${c.atC} sounds like a perfect fit for me.`,
    (c) => `I'd love to join ${c.C || 'your team'} as your next ${c.T}.`,
    (c) => `I'm thrilled to be applying for the ${c.T} role${c.atC}.`,
    (c) => `The ${c.T} opening${c.atC} caught my eye straight away, and I'm delighted to apply.`,
  ],
  creative: [
    (c) => `What makes a great ${c.T}? In my experience, it's curiosity, care and the habit of finishing what you start. That's why I'm applying for the role${c.atC}.`,
    (c) => `I have a simple rule at work: leave every project better than I found it. I'd love to bring that rule to the ${c.T} role${c.atC}.`,
    (c) => `When I read your ${c.T} posting, I didn't just see a job description; I saw a list of problems I enjoy solving.`,
    (c) => `${c.C ? `${c.C} is` : "You're"} looking for ${withArticle(c.T)}; I'm looking for a team where my work genuinely matters. Let's see if we're a match.`,
    (c) => `The best ${c.T} candidates don't just list their skills; they show what they've done with them. Here is my story.`,
    (c) => `Some roles feel like a natural next chapter. The ${c.T} position${c.atC} is one of them.`,
  ],
};

const EXP_INTRO: Record<CoverLetterTone, string[]> = {
  professional: [
    'In my work so far, I have focused on delivering measurable results.',
    'A few highlights illustrate the value I can bring.',
    'My recent work reflects the kind of contribution I would make to your team.',
    'I take pride in work that produces clear, measurable outcomes.',
    'Two examples from my experience are particularly relevant to this role.',
    'Throughout my career, I have aimed to make a tangible difference in every role.',
  ],
  formal: [
    'I would like to draw your attention to some relevant aspects of my experience.',
    'My professional record includes the following accomplishments.',
    'Please permit me to highlight two achievements relevant to this post.',
    'My experience to date has prepared me well for the responsibilities of this post.',
    'I believe the following accomplishments demonstrate my suitability for the position.',
    'During my career, I have consistently sought to deliver work of a high standard.',
  ],
  friendly: [
    "Here's a quick look at what I've been working on.",
    'I love seeing my work make a real difference, and a couple of recent wins come to mind.',
    "Some of the work I'm proudest of feels very close to what this role involves.",
    'A couple of recent projects show how I like to work.',
    "I've been lucky to work on some exciting things lately.",
    'I enjoy work with visible impact, and here are two examples.',
  ],
  creative: [
    'Numbers tell part of the story, so here are a few.',
    'Let me show rather than tell.',
    'Two moments from my recent work sum up how I operate.',
    'If my resume is the trailer, here are two scenes from the film.',
    "I'd rather let results do the talking.",
    "Here's what that looks like in practice.",
  ],
};

const SECOND_BULLET: Record<CoverLetterTone, (clause: string) => string> = {
  professional: (x) => `I also ${x}.`,
  formal: (x) => `In addition, I ${x}.`,
  friendly: (x) => `I also ${x}, which was a lot of fun to deliver.`,
  creative: (x) => `Another highlight: I ${x}.`,
};

const MOTIVATION: Record<CoverLetterTone, T[]> = {
  professional: [
    (c) => `${c.C ? `${c.C} stands out to me` : 'This opportunity stands out to me'} because it offers the chance to apply my skills where they can make a meaningful difference.`,
    (c) => `I am particularly drawn to this role because it centres on ${c.F2}, which is where I do my best work.`,
    (c) => `I am keen to contribute to ${c.Cref} and to keep growing alongside a capable team.`,
    () => 'What attracts me to this position is the opportunity to take on meaningful work and deliver results that matter to the business.',
    () => 'I value organisations that invest in quality and in their people, and this role appears to offer exactly that environment.',
    (c) => `Joining ${c.Cref} would allow me to build on my experience while contributing from the very first week.`,
  ],
  formal: [
    () => 'I am confident that my qualifications would allow me to discharge the duties of this post effectively.',
    (c) => `I hold ${c.Cref} in high regard and would consider it a privilege to serve as a member of your team.`,
    (c) => `I am committed to upholding the standards of professionalism and integrity expected by ${c.Cref}.`,
    () => 'Should I be selected, I would bring diligence, discipline and a strong sense of responsibility to the role.',
    (c) => `I would welcome the opportunity to contribute to the continued success of ${c.Cref}.`,
    () => 'I assure you of my sincere dedication to the responsibilities entrusted to me.',
  ],
  friendly: [
    (c) => `I'd love to bring that same energy to ${c.Cref}.`,
    () => 'What excites me most about this role is the chance to keep learning while doing work I genuinely care about.',
    (c) => `${c.C ? `${c.C} seems to have` : 'Your team seems to have'} the kind of collaborative culture where I do my best work.`,
    () => "I really enjoy working with people who are curious and supportive, and I'd be thrilled to be part of your team.",
    (c) => `I'm excited by the idea of contributing to ${c.Cref} and growing together.`,
    () => "Honestly, this feels like the kind of role I've been working towards.",
  ],
  creative: [
    (c) => `I'm not looking for just another job; I'm looking for a place where good work compounds. ${c.C ? `${c.C} looks like that place.` : 'This role looks like that place.'}`,
    () => "Give me a tough problem, a clear goal and a capable team, and I'll show you what I can do.",
    () => "I see this role as a chance to build something I'll be proud to point at in a few years.",
    () => 'My favourite kind of work sits where craft meets impact, which is exactly where this role lives.',
    (c) => `I'd love to bring my curiosity, my standards and a healthy obsession with detail to ${c.Cref}.`,
    () => 'Every team needs someone who keeps asking "how can we make this better?" and I would like to be that person for you.',
  ],
};

const CLOSING: Record<CoverLetterTone, string[]> = {
  professional: [
    'Thank you for considering my application. I would welcome the opportunity to discuss how I can contribute to your team.',
    'I would appreciate the chance to discuss my application further. Thank you for your time and consideration.',
    'Thank you for reviewing my application. I look forward to the possibility of discussing this role with you.',
    'I have attached my resume for your review and would be glad to provide any further information. Thank you for your consideration.',
    'I would welcome an interview to explore how my experience fits your needs. Thank you for your time.',
    'Thank you for your consideration. I look forward to hearing from you and discussing the role in more detail.',
  ],
  formal: [
    'I would be grateful for the opportunity to attend an interview at your convenience. Thank you for your kind consideration.',
    'I have enclosed my curriculum vitae for your perusal and remain available for an interview at any time convenient to you.',
    'I humbly request that you consider my application favourably. I look forward to your positive response.',
    'I remain at your disposal for any further information you may require. Thank you for your time and consideration.',
    'I would be obliged if you would grant me the opportunity of an interview. Thank you for your consideration.',
    'Thank you for considering my application. I look forward to the opportunity of discussing my suitability in person.',
  ],
  friendly: [
    "Thanks so much for reading. I'd love to chat about how I can help your team.",
    "Thank you for your time! I'd be delighted to talk more about the role whenever suits you.",
    "I'd really appreciate the chance to meet and swap ideas. Thanks for considering me!",
    'Thanks for taking the time to read my application. I hope we get to talk soon.',
    "If it sounds like a good fit, I'd love to set up a quick call. Thank you!",
    "I'm looking forward to hopefully meeting you. Thanks again for your time.",
  ],
  creative: [
    "If this sounds like the start of a good story, let's write the next chapter together. I'd love to talk.",
    "Let's grab a (virtual) cup of tea and talk about what we could build together.",
    "I'd love to show you what I can do in person. Thank you for reading this far.",
    "The next step is easy: a conversation. I'm ready when you are.",
    "Thank you for reading. I'd be excited to continue the conversation over a call or a coffee.",
    "I'll bring the ideas and the work ethic; all I need is the opportunity. Thank you for considering me.",
  ],
};

const FRESHER_INTRO: string[] = [
  'My academic projects reflect the kind of work I want to do professionally.',
  'University projects have given me practical, hands-on experience.',
  'I have made a point of building real things alongside my coursework.',
  'A couple of projects show how I like to work.',
];

const EXTRAS: string[] = [
  'I am comfortable working independently as well as in cross-functional teams, and I communicate progress clearly and early.',
  'I set high standards for my own work and am always open to feedback that helps me improve.',
  'I adapt quickly to new tools and processes, and I enjoy learning from experienced colleagues.',
  'I approach problems methodically, breaking them into clear steps and following through until they are resolved.',
  'I am used to managing competing priorities and meeting deadlines without compromising on quality.',
  'I document my work carefully so that colleagues can pick it up and build on it easily.',
];

const GREETING: Record<CoverLetterTone, (hm: string, c: string) => string> = {
  professional: (hm) => `Dear ${hm || 'Hiring Manager'},`,
  formal: (hm) => `Dear ${hm || 'Sir or Madam'},`,
  friendly: (hm) => `Hello ${hm || 'Hiring Team'},`,
  creative: (hm, c) => `Dear ${hm || (c ? `${c} Team` : 'Hiring Team')},`,
};

const SIGNOFF: Record<CoverLetterTone, (hasHm: boolean) => string> = {
  professional: () => 'Sincerely,',
  formal: (hasHm) => (hasHm ? 'Yours sincerely,' : 'Yours faithfully,'),
  friendly: () => 'Warm regards,',
  creative: () => 'With enthusiasm,',
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function extractCompany(jd: string): string {
  const labelled = /(?:company(?:\s*name)?|organi[sz]ation|employer)\s*[:\-–]\s*([^\n|]{2,60})/i.exec(jd);
  if (labelled) return clean(labelled[1]).replace(/[.,;]+$/, '');
  const about = /^about\s+([A-Z][\w&.\- ]{1,40})\s*$/m.exec(jd);
  if (about && !/^(the|us|you|this|our)\b/i.test(about[1])) return clean(about[1]);
  return '';
}

function lettersYears(years: number | null): string {
  if (years == null || years < 1) return '';
  const n = Math.floor(years);
  if (years - n >= 0.25) return `more than ${numberWord(n)} ${n === 1 ? 'year' : 'years'}`;
  return `${numberWord(n)} ${n === 1 ? 'year' : 'years'}`;
}

/** Scores bullets: numbers, action verbs and JD overlap make a bullet "strong". */
function strongestBullets(p: CandidateProfile, jdKeys: Set<string>, n: number): Array<{ text: string; company: string }> {
  const items = p.experience.flatMap((e, idx) => (e.bullets ?? []).map((b) => ({ text: clean(b), company: clean(e.company), idx })));
  const scored = items
    .filter((b) => b.text.split(' ').length >= 4)
    .map((b) => {
      let s = 0;
      if (hasDigit(b.text)) s += 3;
      if (startsWithActionVerb(b.text)) s += 1.5;
      for (const k of jdKeys) if (b.text.toLowerCase().includes(k)) s += 1;
      const wc = b.text.split(' ').length;
      if (wc >= 8 && wc <= 30) s += 1;
      s -= b.idx * 0.5;
      return { ...b, s };
    })
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, n).map(({ text, company }) => ({ text, company }));
}

/** "Built a REST API…" → "built a REST API…" (clause after "I"). */
function toClause(bullet: string): string {
  const polished = composeBullet(bullet).replace(/[.;]+$/, '');
  const [first, ...rest] = polished.split(' ');
  const lowered = /^[A-Z][a-z]+$/.test(first) ? first.toLowerCase() : first;
  return [lowered, ...rest].join(' ');
}

function buildCtx(p: CandidateProfile, input: CoverLetterInput, rng: Rng): { ctx: LetterCtx; overlap: string[]; jdKeys: Set<string> } {
  const jd = clean(input.jobDescription);
  const T = clean(input.jobTitle) || extractJobTitle(input.jobDescription) || (p.roleTitle !== 'Professional' ? p.roleTitle : p.role?.title) || 'Team Member';
  const C = clean(input.companyName) || (jd ? extractCompany(input.jobDescription ?? '') : '');
  const jdKeywords = jd ? extractKeywords(input.jobDescription ?? '', 30) : [];
  const jdKeys = new Set(jdKeywords.map((k) => k.toLowerCase()));
  const jdCanon = new Set(jdKeywords.map(canonKey));
  const overlap = jd ? p.skills.filter((s) => jdCanon.has(canonKey(s))).map((s) => SKILL_DISPLAY.get(canonKey(s)) ?? s) : [];
  const skills = (overlap.length >= 2 ? overlap : [...overlap, ...p.topSkills]).filter((s, i, a) => a.findIndex((x) => canonKey(x) === canonKey(s)) === i).slice(0, 4);
  const fam = p.role?.family;
  const focus = fam ? FAMILY_FOCUS[fam].en : ['delivering high-quality work on time', 'solving problems and improving processes'];
  const [F, F2] = rng.pickN(focus, 2);
  const eduEnd = parseYearMonth(p.education?.endDate);
  return {
    ctx: {
      T,
      C,
      Cref: C || 'your organisation',
      atC: C ? ` at ${C}` : '',
      name: p.name || 'Applicant',
      cur: clean(p.latest?.position) || p.roleTitle,
      curCo: clean(p.latest?.company),
      isCurrent: !!p.latest && (p.latest.current || !clean(p.latest.endDate)),
      Y: lettersYears(p.years),
      F,
      F2: F2 ?? F,
      S: joinList(skills),
      soft: joinList((p.role?.soft ?? ['communication', 'teamwork']).slice(0, 2).map((s) => s.toLowerCase())),
      D: p.domain?.en ?? '',
      degree: p.degreeText,
      inst: clean(p.education?.institution),
      isStudent: !!eduEnd && monthIndex(eduEnd) > currentMonthIndex(),
      fresher: p.isFresher,
      field: fam ?? '',
    },
    overlap,
    jdKeys,
  };
}

function experienceSentence(c: LetterCtx, rng: Rng): string {
  if (c.fresher) {
    const options = [
      `As ${withArticle(c.degree ? `recent ${c.degree} graduate` : 'recent graduate')}${c.inst ? ` from ${c.inst}` : ''}, I bring strong fundamentals, hands-on project experience and a real eagerness to learn.`,
      `I ${c.isStudent ? 'am completing' : 'recently completed'} ${c.degree ? withArticle(c.degree) : 'my degree'}${c.inst ? ` at ${c.inst}` : ''}, where I built a strong foundation in ${c.F}.`,
    ];
    return rng.pick(options);
  }
  const options: string[] = [];
  if (c.Y) {
    options.push(`With ${c.Y} of experience as ${withArticle(c.cur)}${c.curCo ? `, ${c.isCurrent ? 'currently' : 'most recently'} at ${c.curCo}` : ''}, I bring a practical understanding of ${c.F}.`);
    options.push(`${c.isCurrent ? 'In my current role' : 'In my most recent role'} as ${withArticle(c.cur)}${c.curCo ? ` at ${c.curCo}` : ''}, I have focused on ${c.F}, building on ${c.Y} of professional experience.`);
  }
  options.push(`As ${withArticle(c.cur)}${c.curCo ? ` at ${c.curCo}` : ''}, I have built hands-on experience in ${c.F}.`);
  return rng.pick(options);
}

function skillsParagraph(c: LetterCtx, p: CandidateProfile, overlap: string[], rng: Rng, tone: CoverLetterTone): string[] {
  const out: string[] = [];
  if (c.S) {
    const jdFit = overlap.length >= 2;
    const opts = jdFit
      ? [
          `My core skills in ${c.S} line up closely with the requirements of this role.`,
          `The role calls for ${c.S}, and these are tools I use with confidence in my day-to-day work.`,
          `I noticed that the position emphasises ${c.S}; this is exactly where I have spent much of my time.`,
        ]
      : [
          `My toolkit includes ${c.S}, which I apply to deliver dependable, well-organised work.`,
          `I bring practical skills in ${c.S}, along with a willingness to learn whatever the role demands.`,
        ];
    void tone;
    out.push(rng.pick(opts));
  }
  out.push(rng.pick([
    `Beyond technical ability, colleagues can count on my ${c.soft}, along with a dependable approach to deadlines.`,
    `Colleagues can rely on my ${c.soft}, especially when timelines are tight.`,
  ]));
  if (c.D && !c.fresher) out.push(`My background in ${c.D} would also help me get up to speed quickly.`);
  if (c.degree && !c.fresher) out.push(`I hold ${withArticle(c.degree)}${c.inst ? ` from ${c.inst}` : ''}.`);
  if (p.certifications.length) out.push(`My credentials also include ${joinList(p.certifications.slice(0, 2))}.`);
  return out;
}

function words(paragraphs: string[][], extra: string[]): number {
  return wordCount([...paragraphs.flat(), ...extra].join(' '));
}

/* ------------------------------------------------------------------ */
/* Bangla                                                              */
/* ------------------------------------------------------------------ */

function bnDegree(p: CandidateProfile): string {
  const degree = clean(p.education?.degree);
  const field = clean(p.education?.field);
  if (!degree) return field;
  return field && !degree.includes(field) ? `${field} বিষয়ে ${degree}` : degree;
}

function bnLetter(p: CandidateProfile, input: CoverLetterInput, c: LetterCtx, bullets: Array<{ text: string }>, rng: Rng): string {
  const tone = input.tone;
  const company = c.C;
  const hm = clean(input.hiringManager);
  const title = c.T;
  const years = p.years && p.years >= 1 ? `${toBanglaDigits(Math.floor(p.years))} বছরের` : '';
  const lines: string[] = [];
  lines.push('বরাবর', hm || 'নিয়োগ কর্তৃপক্ষ', ...(company ? [company] : []), '');
  lines.push(`বিষয়: “${title}” পদে চাকরির জন্য আবেদন।`, '');
  lines.push(tone === 'friendly' || tone === 'creative' ? `প্রিয় ${hm || 'মহোদয়'},` : 'জনাব/মহোদয়,', '');

  const p1 = tone === 'formal'
    ? `বিনীত নিবেদন এই যে, বিশ্বস্ত সূত্রে জানতে পারলাম ${company ? `${company}-এ` : 'আপনার প্রতিষ্ঠানে'} “${title}” পদে কিছু সংখ্যক লোক নিয়োগ দেওয়া হবে। আমি উক্ত পদের একজন আগ্রহী প্রার্থী হিসেবে আমার আবেদনপত্র আপনার সদয় বিবেচনার জন্য পেশ করছি।`
    : rng.pick([
        `${company ? `${company}-এর` : 'আপনার প্রতিষ্ঠানের'} “${title}” পদের বিজ্ঞপ্তিটি দেখে আমি অত্যন্ত আগ্রহী হয়েছি এবং এই পদে আবেদন করছি।`,
        `${company ? `${company}-এ` : 'আপনার প্রতিষ্ঠানে'} “${title}” পদে নিয়োগের বিজ্ঞপ্তির পরিপ্রেক্ষিতে আমি এই আবেদনপত্রটি পেশ করছি।`,
        `“${title}” পদে ${company ? `${company}-এর` : 'আপনার'} দলের সাথে যুক্ত হওয়ার সুযোগ পেতে আমি এই আবেদন করছি।`,
      ]);

  let p2: string;
  if (p.isFresher) {
    p2 = `আমি ${c.inst ? `${c.inst} থেকে ` : ''}${bnDegree(p) || 'স্নাতক'} ${c.isStudent ? 'অধ্যয়নরত আছি' : 'সম্পন্ন করেছি'}। শিক্ষাজীবনে বিভিন্ন একাডেমিক প্রকল্প ও ব্যবহারিক কাজের মাধ্যমে আমি হাতে-কলমে অভিজ্ঞতা অর্জন করেছি${p.projects[0] ? `, যার মধ্যে “${clean(p.projects[0].name)}” প্রকল্পটি উল্লেখযোগ্য` : ''}। নতুন বিষয় দ্রুত শেখা ও দায়িত্বের সাথে কাজ সম্পন্ন করা আমার অন্যতম শক্তি।`;
  } else {
    const cur = clean(p.latest?.position) || p.roleTitleBn;
    const co = clean(p.latest?.company);
    p2 = `আমি ${co ? `${co}-এ ` : ''}${cur} হিসেবে ${c.isCurrent ? 'কর্মরত আছি' : 'কাজ করেছি'}${years ? ` এবং আমার মোট ${years} পেশাগত অভিজ্ঞতা রয়েছে` : ''}।`;
    if (bullets.length) {
      const cleaned = bullets.map((b) => (hasBangla(b.text) ? enhanceBullet({ text: b.text, language: 'bn' }).variants[0] : polishBullet(b.text)));
      p2 += ` এ সময়ে আমার উল্লেখযোগ্য কাজের মধ্যে রয়েছে: ${cleaned.map((t) => `“${t}”`).join(' এবং ')}।`;
    }
    p2 += ' এসব অভিজ্ঞতা আমাকে দায়িত্বশীল, সময়নিষ্ঠ ও ফলাফলমুখী হিসেবে গড়ে তুলেছে।';
  }

  const bnSkills = joinList(c.S ? c.S.split(/, | and /) : [], 'bn');
  const skillsBn = bnSkills ? `${bnSkills} বিষয়ে আমার দক্ষতা রয়েছে, যা এই পদের দায়িত্ব পালনে সহায়ক হবে বলে আমি বিশ্বাস করি।` : 'পদটির প্রয়োজনীয় দক্ষতা অর্জনে আমি সর্বদা আন্তরিক।';
  const eduBn = !p.isFresher && c.degree ? ` আমি ${c.inst ? `${c.inst} থেকে ` : ''}${bnDegree(p)} সম্পন্ন করেছি।` : '';
  const p3 = `${skillsBn}${eduBn} পাশাপাশি দলগতভাবে কাজ করা, স্পষ্ট যোগাযোগ এবং চাপের মধ্যেও সময়মতো কাজ শেষ করার অভ্যাস আমার রয়েছে।`;

  const p4 = rng.pick([
    `${company ? `${company}-এর` : 'আপনার প্রতিষ্ঠানের'} সুনাম ও পেশাদার কর্মপরিবেশ আমাকে বিশেষভাবে আকৃষ্ট করেছে। সুযোগ পেলে আমি আমার জ্ঞান, দক্ষতা ও নিষ্ঠা দিয়ে প্রতিষ্ঠানের লক্ষ্য অর্জনে সর্বোচ্চ অবদান রাখার চেষ্টা করব।`,
    `আমি বিশ্বাস করি, ${company ? `${company}-এর` : 'আপনার প্রতিষ্ঠানের'} মতো একটি প্রগতিশীল প্রতিষ্ঠানে কাজের সুযোগ আমার পেশাগত জীবনকে আরও সমৃদ্ধ করবে এবং আমিও প্রতিষ্ঠানের উন্নয়নে অর্থবহ ভূমিকা রাখতে পারব।`,
  ]);

  const p5 = tone === 'formal'
    ? 'অতএব, বিনীত প্রার্থনা এই যে, আমার যোগ্যতা ও অভিজ্ঞতা বিবেচনা করে উক্ত পদে আমাকে নিয়োগদানের মাধ্যমে আপনার প্রতিষ্ঠানে কাজ করার সুযোগ দিলে চির কৃতজ্ঞ থাকব। একটি সাক্ষাৎকারের মাধ্যমে বিস্তারিত আলোচনার সুযোগ পেলে আনন্দিত হব।'
    : rng.pick([
        'আমার আবেদনটি বিবেচনার জন্য আন্তরিক ধন্যবাদ। একটি সাক্ষাৎকারে আমার যোগ্যতা সম্পর্কে বিস্তারিত আলোচনার সুযোগ পেলে কৃতজ্ঞ থাকব।',
        'আপনার মূল্যবান সময়ের জন্য ধন্যবাদ। সুবিধাজনক সময়ে একটি সাক্ষাৎকারের সুযোগ পেলে আমি আনন্দিত হব।',
      ]);

  lines.push(p1, '', p2, '', p3, '', p4, '', p5, '');
  lines.push(tone === 'formal' ? 'বিনীত নিবেদক,' : 'শুভেচ্ছান্তে,');
  lines.push(c.name);
  const contact = [clean(input.resume?.personal?.phone), clean(input.resume?.personal?.email)].filter(Boolean);
  lines.push(...contact);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ------------------------------------------------------------------ */
/* Public                                                              */
/* ------------------------------------------------------------------ */

export function generateCoverLetter(input: CoverLetterInput): string {
  const tone: CoverLetterTone = (['professional', 'friendly', 'formal', 'creative'] as const).includes(input?.tone) ? input.tone : 'professional';
  const lang: Lang = input?.language === 'bn' ? 'bn' : 'en';
  const resume = input?.resume ?? {};
  const p = buildProfile(resume, { jobRole: input?.jobTitle });
  const rng = Rng.from(`cover|${p.name}|${input?.companyName ?? ''}|${input?.jobTitle ?? ''}|${tone}|${lang}`, input?.seed);
  const { ctx: c, overlap, jdKeys } = buildCtx(p, input, rng);
  const bullets = strongestBullets(p, jdKeys, 3);

  if (lang === 'bn') return bnLetter(p, { ...input, tone }, c, bullets.slice(0, 2), rng);

  const cc: LetterCtx = c;

  // Paragraph 1 — opening + who I am.
  const p1 = [rng.pick(OPEN[tone])(cc), experienceSentence(cc, rng)];

  // Paragraph 2 — evidence from the candidate's own bullets / projects.
  const p2: string[] = [];
  const reserve: string[] = []; // real-content sentences used only if the letter is short
  if (bullets.length) {
    p2.push(rng.pick(EXP_INTRO[tone]));
    const [b1, b2, b3] = bullets;
    const sameCo = b1.company && b1.company === c.curCo;
    p2.push(`${b1.company ? `${sameCo && c.isCurrent ? 'At' : 'While at'} ${b1.company}, ` : ''}I ${toClause(b1.text)}.`);
    if (b2) p2.push(b2.company && b2.company !== b1.company ? `Earlier, at ${b2.company}, I ${toClause(b2.text)}.` : SECOND_BULLET[tone](toClause(b2.text)));
    if (b3) reserve.push(b3.company && b3.company !== b1.company && b3.company !== b2?.company ? `Earlier, at ${b3.company}, I ${toClause(b3.text)}.` : `I also ${toClause(b3.text)}.`);
  } else if (p.projects.length) {
    p2.push(rng.pick(FRESHER_INTRO));
    const [pr, pr2] = p.projects;
    const tech = joinList((pr.technologies ?? []).slice(0, 3));
    const pbs = (pr.bullets ?? []).map((b) => clean(b)).filter(Boolean);
    p2.push(pbs[0] ? `For example, on ${clean(pr.name)}${tech ? ` (${tech})` : ''}, I ${toClause(pbs[0])}.` : `For example, I worked on ${clean(pr.name)}${tech ? ` using ${tech}` : ''}.`);
    if (pbs[1]) p2.push(`I also ${toClause(pbs[1])}.`);
    if (pr2) {
      const pb2 = (pr2.bullets ?? []).map((b) => clean(b)).find(Boolean);
      reserve.push(pb2 ? `In another project, ${clean(pr2.name)}, I ${toClause(pb2)}.` : `I also completed ${clean(pr2.name)}${(pr2.technologies ?? []).length ? ` with ${joinList(pr2.technologies.slice(0, 2))}` : ''}.`);
    }
  } else {
    p2.push(c.fresher
      ? `Through my studies, I have developed a solid grounding in ${c.F2}, and I am eager to apply it in a professional setting.`
      : `In my work, I have concentrated on ${c.F2}, consistently aiming for accuracy, reliability and on-time delivery.`);
  }

  // Paragraph 3 — skills & fit.
  const p3 = skillsParagraph(cc, p, overlap, rng, tone);

  // Paragraph 4 — motivation. Paragraph 5 — close.
  const motivations = rng.shuffle(MOTIVATION[tone]);
  const p4 = [motivations[0](cc)];
  const p5 = [rng.pick(CLOSING[tone])];

  const paragraphs = [p1, p2, p3, p4, p5];
  const greeting = GREETING[tone](clean(input.hiringManager), c.C);
  const signoff = `${SIGNOFF[tone](!!clean(input.hiringManager))}\n${c.name}`;

  // Length control: 250–380 words in total. Real content first, then work-style lines.
  const header = [greeting, signoff];
  for (const r of reserve) if (words(paragraphs, header) < 255) p2.push(r);
  const extras = rng.shuffle(EXTRAS);
  let ei = 0;
  let mi = 1;
  let turn = 0;
  while (words(paragraphs, header) < 255 && (ei < extras.length || mi < motivations.length)) {
    const toP4 = turn++ % 2 === 1 || p3.length >= 5;
    if (toP4 && mi < motivations.length) p4.push(motivations[mi++](cc));
    else if (ei < extras.length) (p3.length < 5 ? p3 : p4).push(extras[ei++]);
    else if (mi < motivations.length) p4.push(motivations[mi++](cc));
  }
  // Trim optional sentences if too long (never the first sentence of a paragraph).
  for (const para of [p3, p4, p2, p1]) {
    while (words(paragraphs, header) > 380 && para.length > 1) para.pop();
  }

  const body = paragraphs.filter((x) => x.length).map((x) => polish(x.join(' '))).join('\n\n');
  return `${greeting}\n\n${body}\n\n${signoff}`;
}
