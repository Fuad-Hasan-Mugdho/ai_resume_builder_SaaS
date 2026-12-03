/**
 * Bullet-point enhancer: turns duty statements into achievement-style
 * bullets with strong past-tense verbs, without inventing facts.
 */
import { fixGrammar } from './grammar';
import {
  ACTION_VERBS,
  CATEGORY_CUES,
  FIRST_PERSON_RE,
  lookupVerb,
  toGerund,
  toPast,
  VerbCategory,
  WEAK_OPENERS,
  WEAK_PAST_VERBS,
  WEAK_PHRASES,
} from './lexicon';
import { canonKey, matchRole, SKILL_DISPLAY } from './skills-catalog';
import { capitalize, clean, hasBangla, hasDigit, Lang, polish, Rng, stripTrailingPunct, wordCount } from './text';

export interface EnhanceBulletInput {
  text: string;
  jobRole?: string;
  language: Lang;
  seed?: number;
}

export interface EnhanceBulletResult {
  variants: string[];
  tips: string[];
}

/** Curated synonyms that keep the meaning of the user's own verb. */
const SYNONYMS: Record<string, string[]> = {
  developed: ['Built', 'Engineered', 'Implemented', 'Created'],
  built: ['Developed', 'Engineered', 'Created', 'Implemented'],
  created: ['Designed', 'Developed', 'Produced', 'Built'],
  designed: ['Created', 'Developed', 'Crafted', 'Architected'],
  implemented: ['Deployed', 'Rolled out', 'Introduced', 'Delivered'],
  managed: ['Oversaw', 'Ran', 'Coordinated', 'Supervised'],
  led: ['Directed', 'Headed', 'Spearheaded', 'Guided'],
  improved: ['Enhanced', 'Strengthened', 'Optimized', 'Upgraded'],
  increased: ['Grew', 'Boosted', 'Raised', 'Expanded'],
  reduced: ['Cut', 'Lowered', 'Decreased', 'Minimized'],
  analyzed: ['Evaluated', 'Assessed', 'Examined', 'Investigated'],
  analysed: ['Evaluated', 'Assessed', 'Examined', 'Investigated'],
  prepared: ['Compiled', 'Produced', 'Drafted', 'Filed'],
  conducted: ['Ran', 'Carried out', 'Facilitated', 'Performed'],
  coordinated: ['Organized', 'Orchestrated', 'Managed', 'Arranged'],
  trained: ['Coached', 'Mentored', 'Educated', 'Upskilled'],
  maintained: ['Managed', 'Updated', 'Kept', 'Administered'],
  supported: ['Assisted', 'Served', 'Enabled', 'Backed'],
  resolved: ['Addressed', 'Solved', 'Troubleshot', 'Settled'],
  handled: ['Managed', 'Processed', 'Oversaw', 'Administered'],
  wrote: ['Authored', 'Drafted', 'Produced', 'Composed'],
  tested: ['Validated', 'Verified', 'Evaluated', 'Assessed'],
  monitored: ['Tracked', 'Oversaw', 'Reviewed', 'Supervised'],
  achieved: ['Delivered', 'Attained', 'Reached', 'Secured'],
  negotiated: ['Secured', 'Brokered', 'Closed', 'Arranged'],
  taught: ['Delivered lessons in', 'Led classes in', 'Instructed'],
  processed: ['Handled', 'Administered', 'Managed', 'Completed'],
  organized: ['Coordinated', 'Arranged', 'Planned', 'Orchestrated'],
  planned: ['Organized', 'Scheduled', 'Mapped out', 'Designed'],
  automated: ['Streamlined', 'Digitized', 'Simplified', 'Accelerated'],
  optimized: ['Improved', 'Streamlined', 'Fine-tuned', 'Enhanced'],
  launched: ['Rolled out', 'Introduced', 'Released', 'Delivered'],
  delivered: ['Completed', 'Shipped', 'Executed', 'Produced'],
  presented: ['Delivered', 'Showcased', 'Pitched', 'Demonstrated'],
  collaborated: ['Partnered', 'Worked closely', 'Teamed up', 'Cooperated'],
  sold: ['Closed sales of', 'Generated sales of', 'Marketed', 'Promoted'],
  generated: ['Produced', 'Delivered', 'Drove', 'Created'],
  researched: ['Investigated', 'Studied', 'Explored', 'Analyzed'],
  reviewed: ['Assessed', 'Evaluated', 'Audited', 'Examined'],
  supervised: ['Oversaw', 'Directed', 'Managed', 'Guided'],
  mentored: ['Coached', 'Guided', 'Trained', 'Developed'],
  recruited: ['Hired', 'Sourced', 'Onboarded', 'Attracted'],
  reconciled: ['Balanced', 'Verified', 'Matched', 'Audited'],
  integrated: ['Connected', 'Implemented', 'Combined', 'Unified'],
  migrated: ['Moved', 'Transitioned', 'Upgraded', 'Modernized'],
  deployed: ['Released', 'Rolled out', 'Launched', 'Shipped'],
  ensured: ['Guaranteed', 'Secured', 'Maintained', 'Safeguarded'],
  provided: ['Delivered', 'Supplied', 'Offered', 'Gave'],
  established: ['Set up', 'Founded', 'Introduced', 'Built'],
  streamlined: ['Simplified', 'Optimized', 'Improved', 'Refined'],
  documented: ['Recorded', 'Wrote up', 'Captured', 'Catalogued'],
  served: ['Supported', 'Assisted', 'Helped', 'Attended to'],
  answered: ['Responded to', 'Addressed', 'Handled', 'Resolved'],
  collected: ['Gathered', 'Compiled', 'Captured', 'Assembled'],
  updated: ['Refreshed', 'Revised', 'Maintained', 'Upgraded'],
  ran: ['Managed', 'Led', 'Operated', 'Conducted'],
  made: ['Created', 'Produced', 'Built', 'Developed'],
};

/** Opener replacements for weak past-tense verbs. */
const WEAK_REPLACEMENTS: Record<string, string[]> = {
  'worked with': ['Collaborated with', 'Partnered with', 'Worked closely with'],
  used: ['Leveraged', 'Applied', 'Employed'],
  utilized: ['Leveraged', 'Applied', 'Employed'],
  made: ['Created', 'Produced', 'Built'],
  gave: ['Delivered', 'Provided', 'Presented'],
  performed: ['Conducted', 'Executed', 'Carried out'],
  got: ['Earned', 'Secured', 'Achieved'],
};

/** "Was promoted/awarded/selected …" → recognition phrasing without changing the fact. */
const PASSIVE_OPENERS: Record<string, string[]> = {
  promoted: ['Promoted', 'Earned a promotion', 'Advanced'],
  awarded: ['Awarded', 'Received', 'Earned'],
  selected: ['Selected', 'Chosen', 'Handpicked'],
  recognized: ['Recognized', 'Commended', 'Acknowledged'],
  recognised: ['Recognised', 'Commended', 'Acknowledged'],
  appointed: ['Appointed', 'Named', 'Selected'],
  nominated: ['Nominated', 'Shortlisted', 'Put forward'],
};

const PLACEHOLDER_SUFFIX: Record<VerbCategory, string[]> = {
  build: [', used by [number] users', ', cutting turnaround time by [X%]'],
  improve: [', improving [metric] by [X%]', ', saving [number] hours per month'],
  lead: [', improving team output by [X%]', ', for a team of [number] people'],
  analyze: [', informing decisions that improved [metric] by [X%]', ', covering [number] records'],
  communicate: [', reaching [number] stakeholders', ', raising satisfaction by [X%]'],
  manage: [', covering [number] [items] per month', ', improving [metric] by [X%]'],
  support: [', maintaining [X%] customer satisfaction', ', resolving [number] cases per week'],
  achieve: [', exceeding target by [X%]', ', worth [amount] in revenue'],
};

interface ParsedBullet {
  /** Base form of the user's own main verb, when it is a usable action verb. */
  base: string | null;
  rest: string;
  category: VerbCategory;
  /** Ordered opener candidates (already capitalised, past tense). */
  openers: string[];
  issues: Set<'weak-opener' | 'pronoun' | 'tense' | 'no-verb' | 'filler'>;
}

function detectCategory(text: string, verbPast?: string): VerbCategory {
  if (verbPast) {
    const v = capitalize(verbPast.toLowerCase());
    for (const [cat, verbs] of Object.entries(ACTION_VERBS) as Array<[VerbCategory, string[]]>) {
      if (verbs.includes(v)) return cat;
    }
  }
  const order: VerbCategory[] = ['lead', 'improve', 'achieve', 'analyze', 'build', 'support', 'communicate', 'manage'];
  let best: VerbCategory = 'manage';
  let bestScore = 0;
  for (const cat of order) {
    const m = text.match(new RegExp(CATEGORY_CUES[cat].source, 'gi'));
    const score = m ? m.length : 0;
    if (score > bestScore) {
      best = cat;
      bestScore = score;
    }
  }
  return best;
}

function stripMarker(text: string): string {
  return clean(text).replace(/^[\s•●▪◦\-*–—·>]+/, '').replace(/^\d+[.)]\s+/, '');
}

const COMMON_NOUN_RE = /(ing|ment|tion|sion|ance|ence|ship|ity|ics|ure|ory|ogy|ness)$/i;
const COMMON_NOUNS = new Set(['payroll', 'sales', 'marketing', 'research', 'design', 'content', 'data', 'inventory', 'audit', 'budget', 'vat', 'compliance', 'procurement', 'logistics', 'statistics', 'copywriting', 'editing', 'branding', 'typography', 'negotiation', 'leadership', 'communication', 'presentation', 'sampling', 'costing', 'merchandising', 'recruitment', 'onboarding', 'bookkeeping', 'reporting', 'dashboards', 'wireframing', 'prototyping']);

/** Deverbal nouns → base verb ("reconciliation" → "reconcile"). */
const DEVERBAL: Record<string, string> = {
  reconciliation: 'reconcile', preparation: 'prepare', management: 'manage', maintenance: 'maintain', development: 'develop',
  analysis: 'analyze', coordination: 'coordinate', supervision: 'supervise', processing: 'process', handling: 'handle',
  monitoring: 'monitor', creation: 'create', implementation: 'implement', organization: 'organize', organisation: 'organize',
  planning: 'plan', review: 'review', collection: 'collect', distribution: 'distribute', evaluation: 'evaluate', administration: 'administer',
  documentation: 'document', recruitment: 'recruit', training: 'train', testing: 'test', auditing: 'audit', design: 'design',
  installation: 'install', inspection: 'inspect', negotiation: 'negotiate', procurement: 'procure', tracking: 'track', scheduling: 'schedule',
  verification: 'verify', submission: 'submit', calculation: 'calculate', execution: 'execute', delivery: 'deliver', production: 'produce',
  generation: 'generate', integration: 'integrate', optimization: 'optimize', migration: 'migrate', automation: 'automate', support: 'support',
};

/** Lower-cases the first word of a noun phrase unless it looks like a proper noun / skill. */
function softLower(rest: string): string {
  const [first, second] = rest.split(/\s+/);
  if (!first) return rest;
  const properSkill = SKILL_DISPLAY.has(canonKey(first)) && !COMMON_NOUN_RE.test(first) && !COMMON_NOUNS.has(first.toLowerCase());
  if (properSkill || /[A-Z]/.test(first.slice(1)) || /^[A-Z0-9]{2,}/.test(first)) return rest;
  if (second && /^[A-Z]/.test(second)) return rest; // "Bangladesh Bank …"
  return first.charAt(0).toLowerCase() + rest.slice(1);
}

function synonymsFor(past: string, category: VerbCategory): string[] {
  const key = past.toLowerCase();
  const curated = SYNONYMS[key];
  const pool = curated ?? ACTION_VERBS[category];
  return pool.filter((v) => v.toLowerCase() !== key);
}

/** Turns a noun-phrase duty ("payroll processing for 350 staff") into a verb-led bullet. */
function fromNounPhrase(t: string, category: VerbCategory, issues: ParsedBullet['issues'], lead: string[] = []): ParsedBullet {
  const phrase = softLower(t);
  const words = phrase.split(/\s+/);
  // "reconciliation of 12 accounts" → "Reconciled 12 accounts"
  const head = DEVERBAL[words[0]?.toLowerCase()];
  if (head && /^(of|for)$/i.test(words[1] ?? '') && words.length > 2) {
    const past = capitalize(toPast(head));
    const cat = detectCategory(phrase, past);
    return { base: head, rest: words.slice(2).join(' '), category: cat, openers: [...lead, past, ...synonymsFor(past, cat)], issues };
  }
  // "payroll processing for 350 employees" → "Processed payroll for 350 employees"
  for (let i = 1; i <= 2 && i < words.length - 1; i++) {
    const verb = DEVERBAL[words[i].toLowerCase()];
    const prep = words[i + 1]?.toLowerCase();
    if (!verb) continue;
    if (/^(for|across|in|at)$/.test(prep)) {
      const past = capitalize(toPast(verb));
      const cat = detectCategory(phrase, past);
      const obj = words.slice(0, i).join(' ');
      return { base: verb, rest: `${obj} ${words.slice(i + 1).join(' ')}`, category: cat, openers: [...lead, past, ...synonymsFor(past, cat)], issues };
    }
    // "bank reconciliation of 12 accounts" → "Performed bank reconciliation of 12 accounts"
    return { base: null, rest: phrase, category, openers: [...lead, 'Performed', 'Completed', 'Conducted', 'Carried out'], issues };
  }
  return { base: null, rest: phrase, category, openers: [...lead, ...ACTION_VERBS[category]], issues };
}

export function parseBullet(input: string): ParsedBullet {
  const issues = new Set<ParsedBullet['issues'] extends Set<infer U> ? U : never>();
  let t = stripTrailingPunct(stripMarker(input));
  t = fixGrammar({ text: t, language: 'en' }).text;
  t = stripTrailingPunct(t);

  // Wordy phrases.
  for (const [re, rep] of WEAK_PHRASES) {
    const next = t.replace(re, rep);
    if (next !== t) {
      issues.add('filler');
      t = clean(next);
    }
  }

  let helped = false;
  let weakKind: string | null = null;
  const stripPronoun = () => {
    const m = /^(i|we)\s+(have\s+|had\s+|also\s+)?/i.exec(t);
    if (m) {
      issues.add('pronoun');
      t = t.slice(m[0].length);
    }
  };
  stripPronoun();
  for (const w of WEAK_OPENERS) {
    const m = w.re.exec(t);
    if (m) {
      issues.add('weak-opener');
      weakKind = w.kind;
      helped = w.kind === 'helped';
      t = t.slice(m[0].length);
      break;
    }
  }
  if (FIRST_PERSON_RE.test(t)) issues.add('pronoun');
  t = t.replace(/\b(my|our)\s+/gi, 'the ').replace(/\s+(by )?myself\b/gi, '').trim();

  const firstWord = (t.split(/\s+/)[0] ?? '').replace(/[^A-Za-z'-]/g, '');
  const lw = firstWord.toLowerCase();
  const restAfterFirst = t.slice(t.indexOf(firstWord) + firstWord.length).trim();
  const info = lookupVerb(lw);

  // "Helped (to) build X" / "Helped with X" → honest contribution phrasing.
  if (helped) {
    if (info && (info.form === 'base' || info.form === 'gerund')) {
      const ger = toGerund(info.base);
      const category = detectCategory(t, toPast(info.base));
      return {
        base: null,
        rest: restAfterFirst,
        category,
        openers: [`Contributed to ${ger}`, `Collaborated to ${info.base}`, `Supported the team in ${ger}`, `Played a key role in ${ger}`],
        issues,
      };
    }
    return { base: null, rest: softLower(t), category: detectCategory(t), openers: ['Contributed to', 'Supported', 'Collaborated on'], issues };
  }

  // Weak opener followed by a gerund / base verb → use that verb directly.
  if (weakKind && info && (info.form === 'gerund' || info.form === 'base')) {
    const past = capitalize(toPast(info.base));
    const category = detectCategory(t, past);
    return { base: info.base, rest: restAfterFirst, category, openers: [past, ...synonymsFor(past, category)], issues };
  }

  // Weak opener followed by a noun phrase ("Responsible for payroll").
  if (weakKind) {
    const category = weakKind === 'worked' ? (detectCategory(t) === 'manage' ? 'build' : detectCategory(t)) : detectCategory(t);
    return fromNounPhrase(t, category, issues, weakKind === 'involved' ? ['Contributed to'] : []);
  }

  // "Was part of …", "Was promoted to …"
  if (/^(was|were)$/i.test(lw)) {
    issues.add('weak-opener');
    const r = restAfterFirst;
    if (/^part of\b/i.test(r)) return { base: null, rest: r.replace(/^part of\s+/i, ''), category: detectCategory(r), openers: ['Contributed to', 'Played a key role in', 'Supported'], issues };
    const v = lookupVerb(r.split(/\s+/)[0] ?? '');
    const restWords = r.split(/\s+/);
    const passive = PASSIVE_OPENERS[(restWords[0] ?? '').toLowerCase()];
    if (passive) return { base: null, rest: restWords.slice(1).join(' '), category: 'achieve', openers: passive, issues };
    if (v && v.form === 'past') {
      const past = capitalize(restWords[0]);
      return { base: v.base, rest: restWords.slice(1).join(' '), category: detectCategory(r, past), openers: [past, ...synonymsFor(past, detectCategory(r, past))], issues };
    }
    const category = detectCategory(r);
    return { base: null, rest: softLower(r), category, openers: ACTION_VERBS[category], issues };
  }

  // "Worked with" / weak past verbs.
  if (lw === 'worked' && /^with\b/i.test(restAfterFirst)) {
    issues.add('weak-opener');
    return { base: null, rest: restAfterFirst.replace(/^with\s+/i, ''), category: 'communicate', openers: WEAK_REPLACEMENTS['worked with'], issues };
  }
  if (WEAK_REPLACEMENTS[lw]) {
    issues.add('weak-opener');
    return { base: null, rest: restAfterFirst, category: detectCategory(t), openers: WEAK_REPLACEMENTS[lw], issues };
  }
  if (lw in WEAK_PAST_VERBS && !(lw === 'assisted')) {
    issues.add('weak-opener');
    const category = detectCategory(restAfterFirst) ?? WEAK_PAST_VERBS[lw];
    return { base: null, rest: restAfterFirst, category, openers: ACTION_VERBS[category], issues };
  }

  if (info) {
    if (info.form !== 'past') issues.add('tense');
    const past = capitalize(toPast(info.base));
    const category = detectCategory(t, past);
    return { base: info.base, rest: restAfterFirst, category, openers: [past, ...synonymsFor(past, category)], issues };
  }

  // No verb at all → noun phrase. Prefix a verb that suits the content.
  issues.add('no-verb');
  return fromNounPhrase(t, detectCategory(t), issues);
}

function compose(opener: string, rest: string): string {
  let r = rest.trim();
  // Avoid "Contributed to to …"
  if (/\bto$/i.test(opener)) r = r.replace(/^to\s+/i, '');
  const text = clean(`${opener} ${r}`);
  return stripTrailingPunct(capitalize(polish(text)));
}

/** Best single rewrite of a bullet using the user's own (strengthened) verb. */
export function polishBullet(text: string): string {
  if (!clean(text) || hasBangla(text)) return clean(text);
  const parsed = parseBullet(text);
  return compose(parsed.openers[0] ?? '', parsed.rest);
}

function placeholderFor(category: VerbCategory, rng: Rng): string {
  return rng.pick(PLACEHOLDER_SUFFIX[category]);
}

/* ------------------------------------------------------------------ */
/* Bangla                                                              */
/* ------------------------------------------------------------------ */

const BN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/^আমি\s+/u, ''],
  [/^আমরা\s+/u, ''],
  [/দায়িত্বে ছিলাম/gu, 'দায়িত্ব পালন করেছি'],
  [/সাহায্য করেছি/gu, 'সহায়তা করেছি'],
  [/(?:এর|-এর)? সাথে জড়িত ছিলাম/gu, '-এ সক্রিয় ভূমিকা রেখেছি'],
  [/করতাম(?=\s|$|।)/gu, 'করেছি'],
  [/করছি(?=\s|$|।)/gu, 'করেছি'],
  [/করি(?=\s*$|।)/gu, 'করেছি'],
  [/দেখতাম(?=\s|$|।)/gu, 'তত্ত্বাবধান করেছি'],
];

function enhanceBangla(text: string, rng: Rng): EnhanceBulletResult {
  let base = fixGrammar({ text: stripMarker(text), language: 'bn' }).text;
  const tips: string[] = [];
  const before = base;
  for (const [re, rep] of BN_REPLACEMENTS) base = base.replace(re, rep);
  base = base.replace(/[।.\s]+$/u, '').replace(/\s+/g, ' ').trim();
  if (before.startsWith('আমি')) tips.push('“আমি” বাদ দিন — রিজিউমের বুলেট সরাসরি কাজ দিয়ে শুরু করুন।');

  const variants: string[] = [base];
  // Nominal style ("৫০ জনের দল পরিচালনা") is common and crisp in Bangla CVs.
  const nominal = base.replace(/\s*(করেছি|করেছেন|করা হয়েছে)$/u, '');
  if (nominal !== base && nominal.length > 3) variants.push(nominal);
  if (!hasDigit(base)) variants.push(`${base}, যার ফলে [মেট্রিক] [X%] উন্নত হয়েছে`);
  variants.push(/^(সফলভাবে|দক্ষতার সাথে)/u.test(base) ? base.replace(/^(সফলভাবে|দক্ষতার সাথে)\s*/u, '') : `${rng.pick(['সফলভাবে', 'দক্ষতার সাথে'])} ${base}`);
  variants.push(`নির্ধারিত সময়ের মধ্যে ${base}`);
  const uniqueVariants = Array.from(new Set(variants.filter((v) => v.trim()))).slice(0, 3);
  while (uniqueVariants.length < 3) uniqueVariants.push(`${base} (${['মান বজায় রেখে', 'সময়মতো', 'দলের সাথে সমন্বয় করে'][uniqueVariants.length]})`);

  if (!hasDigit(base)) tips.push('একটি পরিমাপযোগ্য ফলাফল যোগ করুন (যেমন %, টাকা, সময় সাশ্রয়, গ্রাহক সংখ্যা)।');
  if (wordCount(base) > 30) tips.push('বুলেটটি ছোট করুন — এক লাইনে একটি অর্জন।');
  if (wordCount(base) < 4) tips.push('কী করেছেন, কীভাবে করেছেন এবং ফলাফল কী হয়েছে — তা যোগ করুন।');
  tips.push('শুরুতেই মূল কাজটি স্পষ্ট করুন এবং প্রাসঙ্গিক টুল বা দক্ষতার নাম উল্লেখ করুন।');
  return { variants: uniqueVariants, tips: tips.slice(0, 4) };
}

/* ------------------------------------------------------------------ */
/* Public                                                              */
/* ------------------------------------------------------------------ */

function buildTips(original: string, parsed: ParsedBullet, best: string, jobRole: string | undefined, lang: Lang): string[] {
  const tips: string[] = [];
  const bn = lang === 'bn';
  if (parsed.issues.has('weak-opener')) {
    const m = /^(?:i\s+)?(responsible for|worked on|helped with|helped|was involved in|involved in|duties included|in charge of|tasked with|participated in|handled|did|made|worked with|used)/i.exec(stripMarker(original));
    const phrase = m ? m[1].toLowerCase() : 'a weak opener';
    tips.push(bn ? `“${phrase}” এর বদলে শক্তিশালী অ্যাকশন ভার্ব দিয়ে শুরু করুন।` : `Start with a strong action verb instead of “${phrase}”.`);
  }
  if (parsed.issues.has('pronoun')) tips.push(bn ? 'I, my, we জাতীয় সর্বনাম বাদ দিন।' : 'Drop first-person pronouns (I, my, we) — resume bullets speak for you.');
  if (parsed.issues.has('tense')) tips.push(bn ? 'অতীত কাল ব্যবহার করুন (যেমন Managed, Built)।' : 'Use past tense for completed work (e.g. “Managed”, not “Manage”).');
  if (parsed.issues.has('no-verb')) tips.push(bn ? 'বুলেটটি একটি ক্রিয়াপদ দিয়ে শুরু করুন।' : 'Lead with what you did — begin the bullet with an action verb.');
  if (!hasDigit(original)) tips.push(bn ? 'একটি পরিমাপযোগ্য ফলাফল যোগ করুন (%, ৳, সময় সাশ্রয়, ব্যবহারকারী)।' : 'Add a measurable result (%, ৳, time saved, users or customers served).');
  const wc = wordCount(best);
  if (wc > 30) tips.push(bn ? 'বুলেট ৩০ শব্দের মধ্যে রাখুন — একটি বুলেটে একটি অর্জন।' : 'Trim to under 25–30 words; keep one achievement per bullet.');
  if (wc < 6) tips.push(bn ? 'কী, কীভাবে এবং ফলাফল — এই তিনটি যোগ করুন।' : 'Add context: what you did, how you did it and what changed as a result.');
  const role = jobRole ? matchRole(jobRole)?.role : null;
  if (role) {
    const lower = original.toLowerCase();
    const mentions = role.technical.some((s) => lower.includes(s.toLowerCase()));
    if (!mentions) {
      const examples = role.technical.slice(0, 3).join(', ');
      tips.push(bn ? `প্রাসঙ্গিক হলে একটি টুল বা দক্ষতার নাম যোগ করুন (যেমন ${examples})।` : `Mention a relevant tool or skill if you used one (e.g. ${examples}).`);
    }
  }
  if (!/\b(by|through|using|via|with)\b/i.test(original) && wc >= 6) tips.push(bn ? 'কীভাবে করেছেন তা উল্লেখ করুন (using/through …)।' : 'Show how you did it (“using…”, “by…”) to make the bullet more credible.');
  if (tips.length === 0) tips.push(bn ? 'ভালো বুলেট! ফলাফলটি শুরুতে আনার কথা ভাবতে পারেন।' : 'Strong bullet — consider leading with the result to make it even more scannable.');
  return tips.slice(0, 4);
}

/** Produces up to `count` distinct candidate rewrites (without placeholders). */
function candidates(parsed: ParsedBullet, count: number): string[] {
  const out: string[] = [];
  const restHead = parsed.rest.toLowerCase().split(/\s+/).slice(0, 5).join(' ');
  for (const opener of parsed.openers) {
    const stem = opener.split(' ')[0].toLowerCase().slice(0, 5);
    if (stem.length >= 4 && restHead.includes(stem) && parsed.openers.length > 3) continue;
    const v = compose(opener, parsed.rest);
    if (!out.includes(v)) out.push(v);
    if (out.length >= count) break;
  }
  return out;
}

export function enhanceBullet(input: EnhanceBulletInput): EnhanceBulletResult {
  const text = input?.text ?? '';
  const lang: Lang = input.language === 'bn' ? 'bn' : 'en';
  const rng = Rng.from(`bullet|${text}`, input.seed);
  if (!clean(text)) {
    return {
      variants: [],
      tips: [lang === 'bn' ? 'প্রথমে একটি বুলেট লিখুন — কী করেছেন এবং ফলাফল কী হয়েছে।' : 'Write a bullet first: what you did and what changed as a result.'],
    };
  }
  if (hasBangla(text)) return enhanceBangla(text, rng);
  if ((text.match(/[A-Za-z]{2,}/g) ?? []).length < 2) {
    return { variants: [], tips: ['Add more detail: what you did, how you did it and what changed as a result.'] };
  }

  const parsed = parseBullet(text);
  const pool = candidates(parsed, 6);
  // Variant 1: the user's own (strengthened) verb. Variants 2–3: seeded synonyms.
  const first = pool[0];
  const others = rng.shuffle(pool.slice(1));
  const variants: string[] = [first];
  for (const o of others) {
    if (variants.length >= 3) break;
    if (!variants.includes(o)) variants.push(o);
  }
  if (!hasDigit(text) && variants.length >= 1) {
    const withMetric = `${(variants[2] ?? variants[variants.length - 1]).replace(/\s*$/, '')}${placeholderFor(parsed.category, rng)}`;
    if (variants.length >= 3) variants[2] = withMetric;
    else variants.push(withMetric);
  }
  while (variants.length < 3) {
    const fallback = compose(ACTION_VERBS[parsed.category][variants.length + 3] ?? 'Delivered', parsed.rest);
    variants.push(variants.includes(fallback) ? `${fallback} [add result]` : fallback);
  }
  return { variants: variants.slice(0, 3), tips: buildTips(text, parsed, variants[0], input.jobRole, lang) };
}

export function enhanceBullets(input: { bullets: string[]; jobRole?: string; language: Lang }): string[] {
  const used = new Map<string, number>();
  return (input?.bullets ?? []).map((b) => {
    if (!clean(b)) return '';
    if (hasBangla(b)) return enhanceBangla(b, Rng.from(b)).variants[0];
    if ((b.match(/[A-Za-z]{2,}/g) ?? []).length < 2) return clean(b);
    const parsed = parseBullet(b);
    const pool = candidates(parsed, 8);
    const opener = (s: string) => s.split(/\s+/)[0].toLowerCase();
    const pick = pool.find((c) => !used.has(opener(c))) ?? pool.reduce((best, c) => ((used.get(opener(c)) ?? 0) < (used.get(opener(best)) ?? 0) ? c : best), pool[0]);
    used.set(opener(pick), (used.get(opener(pick)) ?? 0) + 1);
    return pick;
  });
}
