/**
 * Rule-based grammar & style fixer (English) plus whitespace/punctuation
 * normalisation for Bangla. Every change is reported.
 */
import { ABBREVIATIONS } from './lexicon';
import { articleFor, capitalize, Lang } from './text';

export interface GrammarChange {
  from: string;
  to: string;
  reason: string;
}

export interface GrammarResult {
  text: string;
  changes: GrammarChange[];
}

/** Common misspellings → correct spelling (lower-case keys). */
export const MISSPELLINGS: Record<string, string> = {
  recieve: 'receive', recieved: 'received', reciept: 'receipt', managment: 'management', mangement: 'management', managemnt: 'management',
  responsiblities: 'responsibilities', responsibilites: 'responsibilities', responsibilty: 'responsibility', resposibility: 'responsibility',
  responsable: 'responsible', acheive: 'achieve', acheived: 'achieved', acheivement: 'achievement', acheivements: 'achievements',
  achievment: 'achievement', achievments: 'achievements', devloped: 'developed', devlop: 'develop', develope: 'develop', developement: 'development',
  devlopment: 'development', enviroment: 'environment', enviornment: 'environment', sucessful: 'successful', succesful: 'successful',
  successfull: 'successful', sucessfully: 'successfully', succesfully: 'successfully', successfuly: 'successfully', seperate: 'separate',
  seperately: 'separately', occured: 'occurred', occurence: 'occurrence', occurance: 'occurrence', begining: 'beginning', untill: 'until',
  wich: 'which', teh: 'the', hte: 'the', adn: 'and', taht: 'that', becuase: 'because', becasue: 'because', beacuse: 'because',
  definately: 'definitely', definatly: 'definitely', accomodate: 'accommodate', accomodation: 'accommodation', adress: 'address',
  arguement: 'argument', basicly: 'basically', beleive: 'believe', belive: 'believe', buisness: 'business', bussiness: 'business',
  busines: 'business', calender: 'calendar', collegue: 'colleague', collegues: 'colleagues', comming: 'coming', commited: 'committed',
  commitee: 'committee', committe: 'committee', completly: 'completely', concious: 'conscious', curriculam: 'curriculum',
  dependant: 'dependent', desicion: 'decision', descision: 'decision', diffrent: 'different', differnt: 'different', dilema: 'dilemma',
  dissapoint: 'disappoint', embarass: 'embarrass', excercise: 'exercise', existance: 'existence', experiance: 'experience',
  experence: 'experience', expirience: 'experience', familar: 'familiar', finaly: 'finally', foriegn: 'foreign', fourty: 'forty',
  freind: 'friend', goverment: 'government', govt: 'government', gaurd: 'guard', grammer: 'grammar', harrass: 'harass', heirarchy: 'hierarchy',
  immediatly: 'immediately', independant: 'independent', intrested: 'interested', intresting: 'interesting', knowlege: 'knowledge',
  knowledgable: 'knowledgeable', liason: 'liaison', libary: 'library', lisence: 'licence', maintainance: 'maintenance', maintenence: 'maintenance',
  millenium: 'millennium', neccessary: 'necessary', necessery: 'necessary', neccesary: 'necessary', noticable: 'noticeable',
  occassion: 'occasion', occassionally: 'occasionally', oppurtunity: 'opportunity', opportunites: 'opportunities', oportunity: 'opportunity',
  organisaton: 'organisation', organizaton: 'organization', orginization: 'organization', paralel: 'parallel', particulary: 'particularly',
  perseverence: 'perseverance', persue: 'pursue', posession: 'possession', prefered: 'preferred', presense: 'presence', profesional: 'professional',
  proffesional: 'professional', professinal: 'professional', programing: 'programming', publically: 'publicly', recomend: 'recommend',
  reccomend: 'recommend', recommand: 'recommend', refered: 'referred', relevent: 'relevant', releveant: 'relevant', remeber: 'remember',
  resturant: 'restaurant', rythm: 'rhythm', schedual: 'schedule', sargent: 'sergeant', speach: 'speech',
  strenght: 'strength', strenghts: 'strengths', suprise: 'surprise', tommorow: 'tomorrow', tommorrow: 'tomorrow', tounge: 'tongue',
  truely: 'truly', unfortunatly: 'unfortunately', usefull: 'useful', vaccum: 'vacuum', wierd: 'weird', writting: 'writing', writen: 'written',
  analysys: 'analysis', anaylsis: 'analysis', anual: 'annual', aplication: 'application',
  applicaton: 'application', asssist: 'assist', assistent: 'assistant', attendence: 'attendance', availible: 'available', avaliable: 'available',
  benifit: 'benefit', benifits: 'benefits', candiate: 'candidate', catagory: 'category', challange: 'challenge', challanges: 'challenges',
  colaborate: 'collaborate', colaborated: 'collaborated', colaboration: 'collaboration', comunication: 'communication', communcation: 'communication',
  comunicate: 'communicate', competant: 'competent', comittee: 'committee', concensus: 'consensus', coordinatior: 'coordinator',
  coordinater: 'coordinator', cordinate: 'coordinate', cordinated: 'coordinated', costumer: 'customer', costumers: 'customers', custmer: 'customer',
  databse: 'database', deadine: 'deadline', developper: 'developer', devloper: 'developer', efficent: 'efficient', efficently: 'efficiently',
  employe: 'employee', enginner: 'engineer', engeneer: 'engineer', enginnering: 'engineering', engineerning: 'engineering', enthusiatic: 'enthusiastic',
  excelent: 'excellent', excellant: 'excellent', expereince: 'experience', facilitiate: 'facilitate', finacial: 'financial', financal: 'financial',
  guidence: 'guidance', implmented: 'implemented', implemeted: 'implemented', implementaion: 'implementation', improvment: 'improvement',
  improvemnt: 'improvement', increse: 'increase', infomation: 'information', informaiton: 'information', inital: 'initial',
  initaitive: 'initiative', intergrated: 'integrated', inventary: 'inventory', languge: 'language', leadersip: 'leadership', leaderhip: 'leadership',
  manger: 'manager', managament: 'management', marketting: 'marketing', mentorred: 'mentored', monitering: 'monitoring', negociate: 'negotiate',
  negotation: 'negotiation', oganized: 'organized', optimzed: 'optimized', perfomance: 'performance',
  performace: 'performance', persuit: 'pursuit', plannig: 'planning', practial: 'practical', priviledge: 'privilege', proccess: 'process',
  procces: 'process', proccessing: 'processing', productivty: 'productivity', projet: 'project', qualty: 'quality', quantitive: 'quantitative',
  realiable: 'reliable', recruitement: 'recruitment', reconcilation: 'reconciliation', refrence: 'reference', refrences: 'references',
  reponsible: 'responsible', reasearch: 'research', reserch: 'research', satisfation: 'satisfaction', skils: 'skills', stategy: 'strategy',
  startegy: 'strategy', stakholders: 'stakeholders', stakeholdes: 'stakeholders', sucess: 'success', succes: 'success', supervison: 'supervision',
  suport: 'support', suported: 'supported', technolgy: 'technology', techonology: 'technology', tecnical: 'technical', techincal: 'technical',
  thier: 'their', tranining: 'training', trainning: 'training', varios: 'various', verfied: 'verified', volunter: 'volunteer', youself: 'yourself',
  alot: 'a lot', infront: 'in front', aswell: 'as well', eachother: 'each other', incharge: 'in charge', inspite: 'in spite',
  everytime: 'every time', atleast: 'at least', dont: "don't", doesnt: "doesn't", didnt: "didn't",
  isnt: "isn't", wasnt: "wasn't", im: "I'm", ive: "I've",
};

/** Words that are legitimately repeated ("had had", "that that"). */
const REPEAT_OK = new Set(['had', 'that', 'is', 'do', 'bye', 'very', 'so', 'no', 'ha', 'xo']);

/** Bangladeshi-English / Indian-English constructions. Order matters (longest first). */
const PHRASE_FIXES: Array<{ re: RegExp; to: string; reason: string }> = [
  { re: /\b(kindly )?do the needful\b/gi, to: 'take the necessary action', reason: '"Do the needful" is regional; use plain English' },
  { re: /\bdiscuss(ed|es|ing)? about\b/gi, to: 'discuss$1', reason: '"Discuss" does not take "about"' },
  { re: /\bmention(ed|s|ing)? about\b/gi, to: 'mention$1', reason: '"Mention" does not take "about"' },
  { re: /\bexplain(ed|s|ing)? about\b/gi, to: 'explain$1', reason: '"Explain" does not take "about"' },
  { re: /\bemphasi([sz]e[sd]?|[sz]ing) on\b/gi, to: 'emphasi$1', reason: '"Emphasise" does not take "on"' },
  { re: /\breturn(ed|s|ing)? back\b/gi, to: 'return$1', reason: 'Redundant: "return" already means "go back"' },
  { re: /\brevert(ed|s|ing)? back( to)?\b/gi, to: 'respond$1$2', reason: '"Revert back" is non-standard; use "respond" or "reply"' },
  { re: /\brepeat(ed|s|ing)? again\b/gi, to: 'repeat$1', reason: 'Redundant: "repeat" already means "again"' },
  { re: /\bcope(d|s)? up with\b/gi, to: 'cope$1 with', reason: 'The idiom is "cope with"' },
  { re: /\bcoping up with\b/gi, to: 'coping with', reason: 'The idiom is "cope with"' },
  { re: /\bpass(ed)? out (from|of)\b/gi, to: 'graduated from', reason: '"Passed out" means fainted; use "graduated"' },
  { re: /\bpassed out\b/gi, to: 'graduated', reason: '"Passed out" means fainted; use "graduated"' },
  { re: /\bprepone(d|s)?\b/gi, to: 'brought forward', reason: '"Prepone" is not standard English' },
  { re: /\bout of station\b/gi, to: 'out of town', reason: '"Out of station" is regional; use "out of town"' },
  { re: /\bcomprise(d|s)? of\b/gi, to: 'comprise$1', reason: '"Comprise" does not take "of" (or use "consist of")' },
  { re: /\beach and every\b/gi, to: 'every', reason: 'Wordy: "each and every" → "every"' },
  { re: /\byears of experiences\b/gi, to: 'years of experience', reason: '"Experience" (time spent) is uncountable here' },
  { re: /\b(informations)\b/gi, to: 'information', reason: '"Information" is uncountable' },
  { re: /\b(knowledges)\b/gi, to: 'knowledge', reason: '"Knowledge" is uncountable' },
  { re: /\b(equipments)\b/gi, to: 'equipment', reason: '"Equipment" is uncountable' },
  { re: /\b(softwares)\b/gi, to: 'software', reason: '"Software" is uncountable' },
  { re: /\b(feedbacks)\b/gi, to: 'feedback', reason: '"Feedback" is uncountable' },
  { re: /\b(furnitures)\b/gi, to: 'furniture', reason: '"Furniture" is uncountable' },
  { re: /\b(advices)\b/gi, to: 'advice', reason: '"Advice" is uncountable' },
  { re: /\b(staffs)\b/gi, to: 'staff', reason: '"Staff" is already plural' },
  { re: /\b(luggages|baggages)\b/gi, to: 'luggage', reason: '"Luggage" is uncountable' },
  { re: /\bI am having\b/g, to: 'I have', reason: 'Use simple present for possession' },
  { re: /\bsince last (\w+) (years|months)\b/gi, to: 'for the last $1 $2', reason: 'Use "for" with a period of time' },
  { re: /\bsince (\d+) (years|months)\b/gi, to: 'for $1 $2', reason: 'Use "for" with a period of time' },
  { re: /\bmore better\b/gi, to: 'better', reason: 'Double comparative' },
  { re: /\bmore easier\b/gi, to: 'easier', reason: 'Double comparative' },
  { re: /\bmost best\b/gi, to: 'best', reason: 'Double superlative' },
  { re: /\baccording to me\b/gi, to: 'in my opinion', reason: '"According to me" is non-standard' },
  { re: /\bmy good name\b/gi, to: 'my name', reason: '"Good name" is regional' },
  { re: /\bcan able to\b/gi, to: 'can', reason: '"Can able to" → "can" (or "am able to")' },
  { re: /\bdid not went\b/gi, to: 'did not go', reason: 'Use the base verb after "did"' },
  { re: /\bdid (not |n't )?(worked|faced|completed|joined|attended|managed|developed|received|reached|finished|passed|wanted|needed|called|visited|studied)\b/gi, to: 'did $1$2', reason: 'Use the base verb after "did"' },
  { re: /\bhereby (apply|applying)\b/gi, to: 'am applying', reason: '"Hereby apply" is outdated; keep it simple' },
  { re: /\bwork experiences\b/gi, to: 'work experience', reason: '"Work experience" is usually uncountable' },
  { re: /\bin a timely manner\b/gi, to: 'on time', reason: 'Concise wording' },
];

const PLACEHOLDER = '\u0000';

/** Right-hand sides of "x.y" that are file extensions / domains / libraries, not sentence breaks. */
const FILE_EXT = new Set(['js', 'ts', 'jsx', 'tsx', 'net', 'com', 'io', 'org', 'py', 'md', 'json', 'html', 'css', 'ai', 'dev', 'bd', 'edu', 'gov', 'xyz', 'app', 'me', 'co', 'sh', 'php', 'rb', 'go', 'java', 'txt', 'pdf', 'docx', 'xlsx', 'png', 'jpg', 'info', 'biz', 'uk', 'us', 'in', 'yml', 'yaml', 'env', 'sql', 'csv', 'cs', 'cpp', 'kt', 'swift', 'vue', 'svelte', 'mjs', 'cjs']);

function preserveCase(original: string, replacement: string): string {
  if (original === original.toUpperCase() && original.length > 1 && /[A-Z]/.test(original)) return replacement.toUpperCase();
  if (/^[A-Z]/.test(original)) return capitalize(replacement);
  return replacement;
}

/** Protects URLs, emails and code-ish tokens from edits. */
function protect(text: string): { text: string; slots: string[] } {
  const slots: string[] = [];
  const out = text.replace(/\b(?:https?:\/\/|www\.)\S+|\b[\w.+-]+@[\w-]+\.[\w.]+\b|\b[\w-]+\.(?:com|net|org|io|dev|bd|ai|app|js|ts|py)\b(?:\/\S*)?/gi, (m) => {
    slots.push(m);
    return `${PLACEHOLDER}${slots.length - 1}${PLACEHOLDER}`;
  });
  return { text: out, slots };
}

function restore(text: string, slots: string[]): string {
  return text.replace(new RegExp(`${PLACEHOLDER}(\\d+)${PLACEHOLDER}`, 'g'), (_, i) => slots[Number(i)]);
}

function fixBangla(input: string): GrammarResult {
  const changes: GrammarChange[] = [];
  let t = input;
  const rule = (re: RegExp, to: string | ((...a: string[]) => string), reason: string) => {
    t = t.replace(re, (...args: unknown[]) => {
      const m = String(args[0]);
      const groups = args.slice(1).filter((x) => typeof x === 'string' || x === undefined) as Array<string | undefined>;
      const rep = typeof to === 'string' ? to.replace(/\$(\d)/g, (_x, d) => groups[Number(d) - 1] ?? '') : (to as (...a: string[]) => string)(...(args as string[]));
      if (rep !== m) changes.push({ from: m, to: rep, reason });
      return rep;
    });
  };
  rule(/[ \t]{2,}/g, ' ', 'Extra spaces');
  rule(/ +([,;:!?।.])/g, '$1', 'No space before punctuation');
  rule(/।{2,}/g, '।', 'Repeated dari (।)');
  rule(/([ঀ-৿])\.(?=\s|$|[ঀ-৿])/g, '$1।', 'Use dari (।) to end a Bangla sentence');
  rule(/([,;!?])\1+/g, '$1', 'Repeated punctuation');
  rule(/([।,;!?])(?=[ঀ-৿A-Za-z])/g, '$1 ', 'Missing space after punctuation');
  rule(/^\s+|\s+$/g, '', 'Leading/trailing spaces');
  return { text: t, changes };
}

export function fixGrammar(input: { text: string; language: Lang }): GrammarResult {
  const original = input?.text ?? '';
  if (!original.trim()) return { text: original.trim(), changes: [] };
  if (input.language === 'bn') return fixBangla(original);

  const changes: GrammarChange[] = [];
  const { text: protectedText, slots } = protect(original);
  let t = protectedText;

  const apply = (re: RegExp, replacer: (m: string, ...g: string[]) => string, reason: string) => {
    t = t.replace(re, (m: string, ...rest: unknown[]) => {
      const groups = rest.filter((x) => typeof x === 'string') as string[];
      const rep = replacer(m, ...groups);
      if (rep !== m) changes.push({ from: m, to: rep, reason });
      return rep;
    });
  };

  // 1. Whitespace.
  apply(/[ \t]{2,}/g, () => ' ', 'Extra spaces');
  apply(/[ \t]+([,.;:!?)])/g, (_m, p) => p, 'No space before punctuation');
  apply(/\(\s+/g, () => '(', 'No space after an opening bracket');
  apply(/([,;:])(?=[A-Za-z])/g, (_m, p) => `${p} `, 'Missing space after punctuation');
  apply(/([a-z]{2,}|\d{2,})([.!?])(?=[A-Z][a-z])/g, (m, w, p) => (ABBREVIATIONS.has(w.toLowerCase()) ? m : `${w}${p} `), 'Missing space after sentence end');
  apply(/\b([a-z]{3,})\.([a-z]{2,})\b/g, (m, left, right) => {
    if (FILE_EXT.has(right.toLowerCase()) || ABBREVIATIONS.has(left.toLowerCase())) return m;
    return `${left}. ${right}`;
  }, 'Missing space after sentence end');

  // 2. Doubled punctuation (keep ellipses).
  apply(/([!?,;:])\1+/g, (_m, p) => p, 'Repeated punctuation');
  apply(/(?<!\.)\.\.(?!\.)/g, () => '.', 'Double full stop');
  apply(/,\./g, () => '.', 'Comma before full stop');
  apply(/\.,/g, () => '.', 'Full stop followed by comma');

  // 3. Repeated words.
  apply(/\b([A-Za-z]+)(\s+)\1\b/gi, (m, w) => (REPEAT_OK.has(w.toLowerCase()) ? m : w), 'Repeated word');

  // 4. Misspellings.
  apply(/\b[A-Za-z]+\b/g, (m) => {
    const fix = MISSPELLINGS[m.toLowerCase()];
    if (!fix || fix === m.toLowerCase()) return m;
    return preserveCase(m, fix);
  }, 'Spelling');

  // 5. Regional phrasing.
  for (const p of PHRASE_FIXES) {
    t = t.replace(p.re, (...args: unknown[]) => {
      const m = String(args[0]);
      const groups = args.slice(1).filter((x) => typeof x === 'string' || x === undefined) as Array<string | undefined>;
      let rep = p.to.replace(/\$(\d)/g, (_x, d) => groups[Number(d) - 1] ?? '');
      rep = preserveCase(m, rep);
      if (rep !== m) changes.push({ from: m, to: rep, reason: p.reason });
      return rep;
    });
  }

  // 6. Standalone "i".
  apply(/(^|[^\w'.])i(?!\.\w)(?=(\s|'m|'ve|'ll|'d|[,.;:!?]|$))/g, (_m, pre) => `${pre}I`, 'Capitalise "I"');

  // 7. a / an. A capital "A" only counts as an article at the start of a sentence ("Plan A and B" stays).
  t = t.replace(/(^|[^\w-])(a|an|A|An)\s+([A-Za-z][\w'+#-]*)/g, (m: string, pre: string, art: string, next: string, offset: number, whole: string) => {
    if (/^(lot|few|little|couple)$/i.test(next) && art.toLowerCase() === 'a') return m;
    if (art === 'A') {
      const before = whole.slice(0, offset + pre.length).trimEnd();
      if (before && !/[.!?:\n•\-*]$/.test(before)) return m;
    }
    const correct = articleFor(next);
    if (correct === art.toLowerCase()) return m;
    const fixed = art[0] === 'A' ? capitalize(correct) : correct;
    const rep = `${pre}${fixed} ${next}`;
    changes.push({ from: m.trim(), to: rep.trim(), reason: 'Use "a" before consonant sounds and "an" before vowel sounds' });
    return rep;
  });

  // 8. Sentence capitalisation (start of text, after . ! ? and at the start of each line/bullet).
  apply(/(^|\n)(\s*(?:[-•*●▪]\s+)?)([a-z])/g, (_m, nl, lead, ch) => `${nl}${lead}${ch.toUpperCase()}`, 'Capitalise the start of a sentence');
  apply(/(\b\w[\w.]*)([.!?])(\s+)([a-z])(\w*)/g, (m, prev, p, sp, ch, rest) => {
    const word = `${ch}${rest}`;
    if (p === '.' && (ABBREVIATIONS.has(prev.toLowerCase().replace(/\.$/, '')) || /^([a-z]\.)+[a-z]?$/i.test(prev) || prev.length === 1)) return m;
    if (/^(js|ts|net|com|io|e\.g|i\.e)$/i.test(word) || /[A-Z]/.test(rest)) return m;
    return `${prev}${p}${sp}${ch.toUpperCase()}${rest}`;
  }, 'Capitalise the start of a sentence');

  t = restore(t.replace(/^\s+|\s+$/g, ''), slots);
  return { text: t, changes };
}
