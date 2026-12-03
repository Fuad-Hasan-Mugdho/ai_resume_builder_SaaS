/**
 * Word lists used across the engine: action verbs, verb morphology,
 * weak phrases, clichés and stop words (English + Bangla).
 */

export type VerbCategory =
  | 'lead'
  | 'build'
  | 'improve'
  | 'analyze'
  | 'communicate'
  | 'manage'
  | 'support'
  | 'achieve';

/** Strong past-tense action verbs, grouped by the kind of work they describe. */
export const ACTION_VERBS: Record<VerbCategory, string[]> = {
  lead: ['Led', 'Directed', 'Spearheaded', 'Headed', 'Mentored', 'Guided', 'Supervised', 'Championed', 'Orchestrated', 'Coached'],
  build: ['Built', 'Developed', 'Designed', 'Engineered', 'Implemented', 'Created', 'Launched', 'Architected', 'Established', 'Introduced', 'Produced', 'Delivered'],
  improve: ['Improved', 'Optimized', 'Streamlined', 'Enhanced', 'Strengthened', 'Accelerated', 'Refined', 'Upgraded', 'Revamped', 'Modernized', 'Automated'],
  analyze: ['Analyzed', 'Evaluated', 'Assessed', 'Investigated', 'Researched', 'Audited', 'Identified', 'Forecasted', 'Measured', 'Examined', 'Reviewed', 'Tested'],
  communicate: ['Presented', 'Collaborated', 'Partnered', 'Liaised', 'Authored', 'Trained', 'Facilitated', 'Advised', 'Negotiated', 'Communicated', 'Documented', 'Educated'],
  manage: ['Managed', 'Oversaw', 'Administered', 'Organized', 'Planned', 'Coordinated', 'Executed', 'Maintained', 'Handled', 'Processed', 'Monitored', 'Scheduled'],
  support: ['Resolved', 'Addressed', 'Managed', 'Responded to', 'Handled'],
  achieve: ['Achieved', 'Exceeded', 'Secured', 'Generated', 'Delivered', 'Surpassed', 'Earned', 'Won', 'Grew', 'Increased', 'Reduced'],
};

/** Content cues used to guess what kind of work a bullet describes. */
export const CATEGORY_CUES: Record<VerbCategory, RegExp> = {
  lead: /\b(team|teams|mentor|junior|interns?|members|staff|squad|lead|leading|supervis\w*|direct reports?|volunteers)\b/i,
  build: /\b(develop\w*|build|built|creat\w*|design\w*|implement\w*|code|coding|api|apis|app|apps|application|website|web ?site|feature|features|system|module|dashboard|page|component|platform|tool|integrat\w*|launch\w*|prototype|database|pipeline|script|campaign|curriculum|content|drawing|model)\b/i,
  improve: /\b(improv\w*|optimi[sz]\w*|reduc\w*|increas\w*|faster|performance|efficien\w*|speed|streamlin\w*|automat\w*|boost\w*|refactor\w*|upgrad\w*|migrat\w*|cut|minimi[sz]\w*)\b/i,
  analyze: /\b(analy[sz]\w*|data|report|reports|reporting|research\w*|investigat\w*|audit\w*|forecast\w*|assess\w*|evaluat\w*|insights?|metrics?|kpis?|test\w*|survey\w*|reconcil\w*|study|studies)\b/i,
  communicate: /\b(present\w*|clients?|stakeholders?|train\w*|negotiat\w*|wr[io]te|writing|document\w*|communicat\w*|liais\w*|meetings?|workshops?|seminars?|parents?|buyers?|donors?|partners?)\b/i,
  manage: /\b(manag\w*|oversee\w*|oversaw|budgets?|schedul\w*|projects?|operations?|inventory|stock|process\w*|accounts?|vendors?|suppliers?|coordinat\w*|handl\w*|organi[sz]\w*|plan\w*|payroll|logistics|procurement|shipments?|orders?|records?|files?|events?)\b/i,
  support: /\b(support\w*|tickets?|complaints?|quer(y|ies)|issues?|resolv\w*|help\w*|assist\w*|patients?|students?|customers?|calls?|requests?|inquir(y|ies))\b/i,
  achieve: /\b(target|targets|quota|award\w*|revenue|sales|won|achiev\w*|exceed\w*|growth|profit|top performer|ranked)\b/i,
};

/* ------------------------------------------------------------------ */
/* Verb morphology                                                     */
/* ------------------------------------------------------------------ */

const IRREGULAR_PAST: Record<string, string> = {
  build: 'built', lead: 'led', write: 'wrote', run: 'ran', make: 'made', teach: 'taught', drive: 'drove',
  sell: 'sold', oversee: 'oversaw', 'set': 'set', give: 'gave', bring: 'brought', hold: 'held', keep: 'kept',
  meet: 'met', take: 'took', grow: 'grew', win: 'won', find: 'found', speak: 'spoke', buy: 'bought',
  do: 'did', get: 'got', go: 'went', put: 'put', cut: 'cut', send: 'sent', spend: 'spent', begin: 'began',
  choose: 'chose', draw: 'drew', forecast: 'forecast', overcome: 'overcame', undertake: 'undertook',
  troubleshoot: 'troubleshot', rebuild: 'rebuilt', rewrite: 'rewrote', understand: 'understood', show: 'showed',
  see: 'saw', think: 'thought', seek: 'sought', fight: 'fought', feed: 'fed', deal: 'dealt',
};

/** Verbs whose final consonant doubles: plan → planned/planning. */
const DOUBLE_FINAL = new Set(['plan', 'stop', 'ship', 'admit', 'commit', 'control', 'refer', 'transfer', 'submit', 'drop', 'map', 'scan', 'chat', 'run', 'begin', 'set', 'cut', 'win', 'get', 'put', 'equip', 'occur', 'prefer', 'compel', 'propel', 'excel', 'patrol']);

/** Base forms of verbs commonly found in resume bullets. */
export const BASE_VERBS: string[] = [
  'accelerate', 'achieve', 'acquire', 'adapt', 'address', 'administer', 'advise', 'advocate', 'align', 'allocate', 'analyze', 'analyse',
  'answer', 'apply', 'approve', 'architect', 'arrange', 'assess', 'assist', 'attend', 'audit', 'author', 'automate', 'balance', 'begin',
  'boost', 'brief', 'build', 'calculate', 'campaign', 'champion', 'check', 'clean', 'close', 'coach', 'code', 'collaborate', 'collect',
  'communicate', 'compile', 'complete', 'compose', 'conduct', 'configure', 'consolidate', 'construct', 'consult', 'contribute', 'control',
  'convert', 'coordinate', 'counsel', 'create', 'cultivate', 'curate', 'customize', 'cut', 'deal', 'debug', 'decrease', 'define', 'deliver',
  'demonstrate', 'deploy', 'design', 'detect', 'develop', 'diagnose', 'direct', 'discover', 'distribute', 'do', 'document', 'draft', 'draw',
  'drive', 'edit', 'educate', 'eliminate', 'enable', 'encourage', 'engage', 'engineer', 'enhance', 'ensure', 'enter', 'establish',
  'evaluate', 'examine', 'execute', 'expand', 'expedite', 'facilitate', 'file', 'finalize', 'fix', 'forecast', 'formulate', 'foster',
  'gather', 'generate', 'get', 'give', 'grow', 'guide', 'handle', 'head', 'help', 'hire', 'host', 'identify', 'implement', 'improve',
  'increase', 'influence', 'initiate', 'innovate', 'inspect', 'install', 'instruct', 'integrate', 'interview', 'introduce', 'investigate',
  'issue', 'keep', 'launch', 'lead', 'learn', 'liaise', 'maintain', 'make', 'manage', 'market', 'maximize', 'measure', 'mentor', 'merge',
  'migrate', 'minimize', 'model', 'moderate', 'modernize', 'monitor', 'motivate', 'negotiate', 'nurse', 'observe', 'onboard', 'operate',
  'optimize', 'optimise', 'orchestrate', 'organize', 'organise', 'outperform', 'oversee', 'own', 'participate', 'partner', 'perform',
  'pilot', 'pioneer', 'plan', 'prepare', 'present', 'prioritize', 'process', 'procure', 'produce', 'program', 'promote', 'propose',
  'prototype', 'provide', 'publish', 'purchase', 'raise', 'rebuild', 'recommend', 'reconcile', 'record', 'recruit', 'redesign', 'reduce',
  'refactor', 'refine', 'register', 'renovate', 'reorganize', 'repair', 'report', 'represent', 'research', 'resolve', 'respond', 'restructure',
  'revamp', 'review', 'revise', 'rewrite', 'run', 'schedule', 'screen', 'secure', 'sell', 'serve', 'set', 'ship', 'simplify', 'solve',
  'source', 'spearhead', 'standardize', 'streamline', 'strengthen', 'structure', 'submit', 'supervise', 'supply', 'support', 'survey',
  'teach', 'test', 'track', 'train', 'transform', 'translate', 'treat', 'troubleshoot', 'tutor', 'undertake', 'unify', 'update', 'upgrade',
  'use', 'utilize', 'validate', 'verify', 'visualize', 'volunteer', 'win', 'work', 'write', 'grade', 'counsel', 'dispense', 'administer',
  'measure', 'supervise', 'inspect', 'survey', 'liaise', 'source', 'merchandise', 'sample', 'ship', 'book', 'answer', 'greet', 'invoice',
];

export function toPast(base: string): string {
  const b = base.toLowerCase();
  if (IRREGULAR_PAST[b]) return IRREGULAR_PAST[b];
  if (DOUBLE_FINAL.has(b)) return `${b}${b.slice(-1)}ed`;
  if (b.endsWith('e')) return `${b}d`;
  if (/[^aeiou]y$/.test(b)) return `${b.slice(0, -1)}ied`;
  return `${b}ed`;
}

export function toGerund(base: string): string {
  const b = base.toLowerCase();
  if (b.endsWith('ie')) return `${b.slice(0, -2)}ying`;
  if (DOUBLE_FINAL.has(b)) return `${b}${b.slice(-1)}ing`;
  if (b.endsWith('ee') || b.endsWith('ye') || b.endsWith('oe')) return `${b}ing`;
  if (b.endsWith('e') && b.length > 2) return `${b.slice(0, -1)}ing`;
  return `${b}ing`;
}

export function toThirdPerson(base: string): string {
  const b = base.toLowerCase();
  if (b === 'do') return 'does';
  if (/(s|sh|ch|x|z|o)$/.test(b)) return `${b}es`;
  if (/[^aeiou]y$/.test(b)) return `${b.slice(0, -1)}ies`;
  return `${b}s`;
}

export interface VerbForms {
  base: string;
  past: string;
  gerund: string;
  third: string;
}

const VERB_INDEX: Map<string, { base: string; form: 'base' | 'past' | 'gerund' | 'third' }> = new Map();
for (const base of BASE_VERBS) {
  const forms: Array<[string, 'base' | 'past' | 'gerund' | 'third']> = [
    [base, 'base'],
    [toPast(base), 'past'],
    [toGerund(base), 'gerund'],
    [toThirdPerson(base), 'third'],
  ];
  for (const [word, form] of forms) {
    // Prefer the first registration ("set" base before "set" past).
    if (!VERB_INDEX.has(word)) VERB_INDEX.set(word, { base, form });
  }
}

/** Looks a word up as a known verb in any form. */
export function lookupVerb(word: string): { base: string; form: 'base' | 'past' | 'gerund' | 'third' } | null {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  return VERB_INDEX.get(w) ?? null;
}

/** Strong-verb set (lower-case first word) for ATS "starts with an action verb" checks. */
export const STRONG_VERB_SET: Set<string> = new Set(
  Object.values(ACTION_VERBS)
    .flat()
    .map((v) => v.split(' ')[0].toLowerCase()),
);

/** Past-tense words that start a bullet but carry little impact. */
export const WEAK_PAST_VERBS: Record<string, VerbCategory> = {
  did: 'manage',
  made: 'build',
  handled: 'manage',
  worked: 'build',
  helped: 'support',
  assisted: 'support',
  participated: 'communicate',
  got: 'achieve',
  used: 'build',
  utilized: 'build',
  tried: 'improve',
  went: 'manage',
  dealt: 'support',
  gave: 'communicate',
  was: 'manage',
  were: 'manage',
};

/** Returns true when the bullet starts with a recognised action verb (any past tense). */
export function startsWithActionVerb(text: string): boolean {
  const first = text.trim().replace(/^[•\-*–\s]+/, '').split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? '';
  if (!first) return false;
  if (STRONG_VERB_SET.has(first)) return true;
  const v = lookupVerb(first);
  return !!v && v.form === 'past' && !(first in WEAK_PAST_VERBS);
}

/* ------------------------------------------------------------------ */
/* Phrase-level replacements                                           */
/* ------------------------------------------------------------------ */

/** Wordy / weak phrases inside a bullet, replaced with tighter wording. */
export const WEAK_PHRASES: Array<[RegExp, string]> = [
  [/\bin order to\b/gi, 'to'],
  [/\ba (large )?number of\b/gi, 'several'],
  [/\b(a lot of|lots of|plenty of)\b/gi, 'numerous'],
  [/\bon a (daily|weekly|monthly|regular) basis\b/gi, '$1'],
  [/\bvarious different\b/gi, 'various'],
  [/\bdifferent types of\b/gi, 'various'],
  [/\b(utilize|utilise)\b/gi, 'use'],
  [/\b(utilized|utilised)\b/gi, 'used'],
  [/\b(utilizing|utilising)\b/gi, 'using'],
  [/\bwas able to\s+/gi, ''],
  [/\bwere able to\s+/gi, ''],
  [/\b(very|really|quite|basically|actually)\s+/gi, ''],
  [/\bat this point in time\b/gi, 'now'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bin a timely manner\b/gi, 'on time'],
  [/\bwith the help of\b/gi, 'using'],
  [/\bfor the purpose of\b/gi, 'for'],
  [/\bin the process of\s+/gi, ''],
  [/\bmake (a )?decisions?\b/gi, 'decide'],
  [/\bprovide(d)? assistance (to|with)\b/gi, 'assisted'],
  [/\s*,?\s*\b(etc\.?|and so on)\s*$/gi, ''],
  [/\bmy team\b/gi, 'the team'],
  [/\bmy (company|organization|organisation|department|office|manager|supervisor|clients?)\b/gi, 'the $1'],
  [/\bour (company|organization|organisation|department|office|team|clients?|customers?)\b/gi, 'the $1'],
];

/** Openers that signal a duty rather than an achievement. Order matters. */
export const WEAK_OPENERS: Array<{ re: RegExp; kind: 'duty' | 'helped' | 'involved' | 'worked' | 'tasked' }> = [
  { re: /^(?:i\s+was\s+|was\s+|i\s+am\s+|am\s+)?(?:solely\s+|mainly\s+|primarily\s+)?responsible\s+(?:for|of)\s+/i, kind: 'duty' },
  { re: /^(?:my\s+)?(?:main\s+|key\s+|daily\s+)?(?:duties|responsibilities|tasks|job)\s+(?:included|include|includes|were|was|involved)\s*:?\s*/i, kind: 'duty' },
  { re: /^(?:i\s+was\s+|was\s+)?in\s+charge\s+of\s+/i, kind: 'duty' },
  { re: /^(?:my\s+)?(?:role|job)\s+was\s+to\s+/i, kind: 'tasked' },
  { re: /^(?:i\s+was\s+|was\s+)?(?:tasked|assigned|required)\s+(?:with|to)\s+/i, kind: 'tasked' },
  { re: /^(?:i\s+was\s+|was\s+|were\s+|i\s+have\s+been\s+)?(?:actively\s+)?(?:involved|engaged)\s+(?:in|with)\s+/i, kind: 'involved' },
  { re: /^(?:i\s+)?(?:actively\s+)?participated\s+in\s+/i, kind: 'involved' },
  { re: /^(?:i\s+)?(?:helped|assisted)\s+(?:with|in)\s+/i, kind: 'helped' },
  { re: /^(?:i\s+)?(?:helped|assisted)\s+(?:to\s+)?(?=[a-z])/i, kind: 'helped' },
  { re: /^(?:i\s+)?(?:have\s+)?worked\s+(?:on|in)\s+/i, kind: 'worked' },
];

/* ------------------------------------------------------------------ */
/* Clichés, pronouns, stop words                                       */
/* ------------------------------------------------------------------ */

export const BUZZWORDS: string[] = [
  'hard-working', 'hardworking', 'hard worker', 'team player', 'go-getter', 'synergy', 'synergize', 'think outside the box',
  'out of the box', 'self-starter', 'self starter', 'results-driven', 'result-oriented', 'results-oriented', 'go-to person',
  'best of breed', 'value add', 'dynamic individual', 'highly motivated', 'self-motivated', 'detail oriented', 'detail-oriented',
  'proactive', 'passionate about', 'ninja', 'rockstar', 'guru', 'wizard', 'thought leader', 'move the needle', 'game changer',
  'game-changer', 'seasoned professional', 'excellent communication skills', 'works well under pressure', 'jack of all trades',
  'smart worker', 'honest and sincere', 'punctual', 'perfectionist',
];

export const FIRST_PERSON_RE = /\b(i|me|my|mine|myself|we|our|us)\b/i;

export const STOP_WORDS_EN: Set<string> = new Set(
  `a about above after again against all also am an and any are as at be because been before being below between both but by can
  could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if
  in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same
  she should so some such than that the their theirs them themselves then there these they this those through to too under until up
  very was we were what when where which while who whom why will with would you your yours yourself yourselves etc via per within across
  among upon onto whether shall may might must ought let lets get gets got make makes made take takes etc. e.g. i.e. us use using used
  one two three four five six seven eight nine ten first second new well also including include includes like plus`.split(/\s+/),
);

/** Words common in job descriptions that are never useful as keywords. */
export const JD_GENERIC_WORDS: Set<string> = new Set(
  `looking candidate candidates strong ability abilities able excellent good great required requirement requirements responsibilities
  responsibility responsible role roles position positions job jobs work working works worked team teams company companies year years
  experience experienced experiences skill skills knowledge understanding preferred plus must should will apply applicant applicants
  opportunity opportunities join joining hiring hire seeking seek ideal including include etc salary benefits benefit competitive
  degree bachelor bachelors master masters minimum least relevant related field fields environment environments based office location
  full time part fast paced fast-paced dynamic highly high level levels day days new across within world class leading growing grow
  culture passion passionate motivated self starter excellent strong proven track record demonstrated familiarity familiar proficiency
  proficient hands hands-on solid deep good basic advanced expert expertise similar equivalent other others ensure ensuring support
  supporting help helping make making take taking various multiple different key core main primary candidate's we're you'll you're
  we'll who what when where why how able apply send cv resume email deadline please interested applicants female male age years'
  dhaka bangladesh chittagong remote onsite hybrid month months week weeks per day bdt tk taka negotiable attractive package`.split(/\s+/),
);

export const STOP_WORDS_BN: Set<string> = new Set(
  `এবং ও আর বা কিন্তু তবে যে যা যেটি এই সেই ওই একটি একটা এক জন জন্য থেকে হতে হয় হবে হয়েছে হয়েছিল করা করে করেছে করেছি করেন
  করবে আমি আমার আমরা আমাদের তুমি তোমার আপনি আপনার তিনি তার তাদের সে তারা এর এটি এটা কে কি কী না নয় নেই আছে ছিল ছিলেন সাথে
  সঙ্গে মধ্যে উপর নিচে পরে আগে দিয়ে দ্বারা প্রতি সব সকল অনেক কিছু খুব আরও যদি তাহলে তখন এখন যখন কোন কোনো`.split(/\s+/),
);

/** Common abbreviations that end in a period but do not end a sentence. */
export const ABBREVIATIONS: Set<string> = new Set([
  'e.g', 'i.e', 'etc', 'vs', 'mr', 'mrs', 'ms', 'dr', 'prof', 'st', 'jr', 'sr', 'no', 'approx', 'dept', 'inc', 'ltd', 'co', 'b.sc',
  'm.sc', 'b.a', 'm.a', 'ph.d', 'u.s', 'u.k', 'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
]);
