/**
 * Keyword extraction from job descriptions: catalogue skills, multi-word
 * phrases and technology-looking tokens, ranked by importance.
 */
import { JD_GENERIC_WORDS, STOP_WORDS_EN } from './lexicon';
import { canonKey, findSkillsInText, matchRole, SKILL_DISPLAY } from './skills-catalog';
import { clean, escapeRegExp, titleCase } from './text';

const PHRASE_TRIGGERS =
  /(?:experience (?:with|in|of)|knowledge (?:of|in)|proficien(?:t|cy) (?:in|with)|familiar(?:ity)? with|expertise in|skilled in|skills in|hands-on (?:experience )?(?:with|in)|working knowledge of|understanding of|competen(?:t|cy) in|exposure to|background in|certification in|certified in)\s+([^.;:\n()]+)/gi;

const LEADING_JUNK = /^(the|a|an|any|one|some|modern|popular|common|strong|good|basic|solid|deep|excellent|at least|minimum|relevant|related|various|other|similar|latest|best|industry[- ]standard|tools? like|tools? such as|such as|e\.g\.?|including|like)\s+/i;

const ACRONYM_BLOCK = new Set([
  'CV', 'BD', 'BDT', 'USA', 'UK', 'CEO', 'NB', 'PS', 'AM', 'PM', 'OK', 'ID', 'FAQ', 'ASAP', 'TBD', 'I', 'A', 'TK', 'NID', 'DOB', 'SSC',
  'HSC', 'JD', 'WE', 'YOU', 'OUR', 'AND', 'OR', 'THE', 'IN', 'TO', 'OF', 'FOR', 'ON', 'AT', 'BY', 'IS', 'IT', 'AN', 'BE', 'US', 'EOE',
  'LTD', 'PLC', 'INC', 'CO', 'HQ', 'GPA', 'CGPA', 'MBA', 'BBA', 'BSC', 'MSC', 'PHD', 'HR', 'IT', 'NO', 'NOTE', 'N/A', 'ETC', 'VS',
]);

/** Two-letter acronyms that are meaningful keywords on their own. */
const SHORT_ACRONYMS = new Set(['QA', 'UI', 'UX', 'AI', 'ML', 'BI', 'PR', 'CA', 'QC', 'VR', 'AR', 'GA']);

const SOFT_SKILL_PATTERNS: Array<[RegExp, string]> = [
  [/\bcommunication\b/i, 'Communication'],
  [/\bleadership\b/i, 'Leadership'],
  [/\bproblem[- ]solving\b/i, 'Problem Solving'],
  [/\bteam ?work\b|\bcollaborat\w*/i, 'Teamwork'],
  [/\btime management\b/i, 'Time Management'],
  [/\bcritical thinking\b/i, 'Critical Thinking'],
  [/\battention to detail\b|\bdetail[- ]oriented\b/i, 'Attention to Detail'],
  [/\bnegotiation\b/i, 'Negotiation'],
  [/\bpresentation\b/i, 'Presentation'],
  [/\banalytical\b/i, 'Analytical Thinking'],
  [/\badaptab\w+|\bflexib\w+/i, 'Adaptability'],
  [/\bstakeholder management\b/i, 'Stakeholder Management'],
  [/\bcustomer[- ]focus\w*|\bcustomer[- ]centric\b/i, 'Customer Focus'],
  [/\bmentor\w*/i, 'Mentoring'],
];

export function extractSoftSkills(text: string): string[] {
  return SOFT_SKILL_PATTERNS.filter(([re]) => re.test(text)).map(([, name]) => name);
}

function isGeneric(word: string): boolean {
  const w = word.toLowerCase();
  return STOP_WORDS_EN.has(w) || JD_GENERIC_WORDS.has(w) || /^\d+$/.test(w) || w.length < 2;
}

function cleanPhrase(raw: string): string {
  let p = clean(raw).replace(/^[-•*\s]+/, '');
  for (let i = 0; i < 3; i++) p = p.replace(LEADING_JUNK, '');
  p = p.replace(/\s+(is|are|will|would|should|preferred|required|a plus|an advantage|is a plus)\b.*$/i, '');
  p = p.replace(/\s+(tools?|technologies|frameworks?|concepts?|principles?|platforms?|systems?|software)$/i, (m) => (p.split(' ').length > 2 ? '' : m));
  return p.replace(/[^\w+#./&\s-]/g, '').trim();
}

interface Scored {
  key: string;
  display: string;
  score: number;
}

/**
 * Ranked skill / phrase keywords from a job description.
 * Catalogue skills and multi-word phrases rank highest; generic words never appear.
 */
export function extractKeywords(text: string, limit = 20): string[] {
  const jd = text ?? '';
  if (!clean(jd)) return [];
  const scored = new Map<string, Scored>();
  const requirementBlock = /(requirement|qualification|must have|must-have|skills|what you|you have|you bring|we expect)[\s\S]*/i.exec(jd)?.[0] ?? '';

  const add = (key: string, display: string, score: number) => {
    const prev = scored.get(key);
    if (prev) prev.score += score;
    else scored.set(key, { key, display, score });
  };

  // 1. Catalogue skills.
  const found = findSkillsInText(jd);
  const entries = Array.from(found.entries());
  for (const [key, info] of entries) {
    // Skip a short skill if every mention is inside a longer detected phrase ("React" in "React Native").
    const covering = entries.find(([k2, i2]) => k2 !== key && i2.display.length > info.display.length && new RegExp(`\\b${escapeRegExp(info.display.toLowerCase())}\\b`).test(i2.display.toLowerCase()));
    if (covering && covering[1].count >= info.count) continue;
    const inReq = requirementBlock && new RegExp(escapeRegExp(info.display), 'i').test(requirementBlock) ? 0.6 : 0;
    const early = info.firstIndex < jd.length * 0.6 ? 0.3 : 0;
    add(key, info.display, 2 + Math.min(info.count, 4) * 1.0 + (info.multiword ? 0.8 : 0) + inReq + early);
  }

  // 2. Phrases after trigger words ("experience with X, Y and Z").
  let m: RegExpExecArray | null;
  const triggerRe = new RegExp(PHRASE_TRIGGERS.source, 'gi');
  while ((m = triggerRe.exec(jd))) {
    const parts = m[1].split(/,|\band\/or\b|\band\b|\bor\b|\/|;|\bas well as\b/i);
    for (const part of parts.slice(0, 6)) {
      const phrase = cleanPhrase(part);
      if (!phrase) continue;
      const words = phrase.split(/\s+/);
      if (words.length > 4 || words.every(isGeneric)) continue;
      if (isGeneric(words[0]) || isGeneric(words[words.length - 1])) continue;
      const key = canonKey(phrase);
      if (scored.has(key) || found.has(key)) continue;
      if (phrase.length < 3) continue;
      const display = SKILL_DISPLAY.get(key) ?? (phrase === phrase.toLowerCase() ? titleCase(phrase) : phrase);
      add(key, display, 1.4 + (words.length > 1 ? 0.4 : 0));
    }
  }

  // 3. Technology-looking tokens not in the catalogue (CamelCase, ALLCAPS acronyms, *.js).
  const company = /(?:company(?:\s*name)?|organi[sz]ation|employer)\s*[:\-–]\s*([^\n|]{2,60})/i.exec(jd)?.[1] ?? '';
  const companyWords = new Set(company.split(/\s+/).map((w) => w.toLowerCase()));
  const tokenRe = /\b([A-Z][a-z]+[A-Z][A-Za-z]+|[A-Z]{2,6}\d?|[A-Za-z]+\.js|[A-Za-z]+\d{1,2})\b/g;
  while ((m = tokenRe.exec(jd))) {
    const tok = m[1];
    if (ACRONYM_BLOCK.has(tok.toUpperCase()) || isGeneric(tok) || companyWords.has(tok.toLowerCase())) continue;
    if (/^[A-Z]{2}$/.test(tok) && !SHORT_ACRONYMS.has(tok)) continue;
    if (jd[m.index - 1] === '/' || jd[m.index + tok.length] === '/') continue;
    const key = canonKey(tok);
    if (found.has(key)) continue;
    add(key, SKILL_DISPLAY.get(key) ?? tok, 0.9);
  }

  return Array.from(scored.values())
    .filter((s) => !isGeneric(s.display))
    .sort((a, b) => b.score - a.score || a.display.localeCompare(b.display))
    .slice(0, limit)
    .map((s) => s.display);
}

/** Tries to read the advertised job title from a job description. */
export function extractJobTitle(jd: string | undefined | null): string | null {
  const text = jd ?? '';
  if (!clean(text)) return null;
  const labelled = /(?:job title|position|role|designation|post)\s*[:\-–]\s*([^\n|]{3,60})/i.exec(text);
  if (labelled) return cleanTitle(labelled[1]);
  const firstLine = clean(text.split('\n').find((l) => clean(l)) ?? '');
  if (firstLine && firstLine.split(' ').length <= 7 && matchRole(firstLine)) return cleanTitle(firstLine);
  const hiring = /(?:looking for|hiring|seeking|recruit(?:ing)?|requires?|need)\s+(?:an?\s+|our next\s+|a\s+talented\s+|an?\s+experienced\s+|a\s+skilled\s+)?((?:[A-Z][\w/&+.-]*\s?){1,5})/.exec(text);
  if (hiring && matchRole(hiring[1])) return cleanTitle(hiring[1]);
  return null;
}

function cleanTitle(raw: string): string {
  return clean(raw)
    .replace(/\s*[([][^)\]]*[)\]]\s*$/, '')
    .replace(/\s+(to|who|with|at|for|in|that|which)\b.*$/i, '')
    .replace(/[.,;:!]+$/, '')
    .trim();
}
