/**
 * Text utilities shared by the ResumeAI writing engine.
 * Everything here is pure, synchronous and dependency-free.
 */

export type Lang = 'en' | 'bn';

/* ------------------------------------------------------------------ */
/* Seeded randomness                                                   */
/* ------------------------------------------------------------------ */

/** mulberry32 PRNG — tiny, fast and good enough for template selection. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a string hash, used to derive per-input seeds. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export class Rng {
  private readonly next: () => number;

  constructor(seed: number) {
    this.next = mulberry32(seed);
  }

  /** Builds an RNG from a caller seed mixed with a content key. */
  static from(key: string, seed?: number): Rng {
    return new Rng(hashString(key) ^ Math.imul((seed ?? 0) + 1, 0x9e3779b1));
  }

  float(): number {
    return this.next();
  }

  int(maxExclusive: number): number {
    return Math.floor(this.next() * Math.max(1, maxExclusive));
  }

  pick<T>(items: readonly T[]): T {
    return items[this.int(items.length)];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /** Picks up to n distinct items. */
  pickN<T>(items: readonly T[], n: number): T[] {
    return this.shuffle(items).slice(0, n);
  }

  chance(p: number): boolean {
    return this.next() < p;
  }
}

/* ------------------------------------------------------------------ */
/* Script / language detection                                         */
/* ------------------------------------------------------------------ */

const BANGLA_RE = /[ঀ-৿]/;
const BANGLA_GLOBAL_RE = /[ঀ-৿]/g;

export function hasBangla(text: string): boolean {
  return BANGLA_RE.test(text);
}

/** True when the majority of letters are Bangla script. */
export function isMostlyBangla(text: string): boolean {
  const bn = (text.match(BANGLA_GLOBAL_RE) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  return bn > 0 && bn >= en * 0.5;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function hasDigit(text: string): boolean {
  return /[0-9০-৯]/.test(text);
}

/* ------------------------------------------------------------------ */
/* Basic string helpers                                                */
/* ------------------------------------------------------------------ */

export function clean(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

export function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function lowerFirst(text: string): string {
  if (!text) return text;
  // Keep acronyms / proper casing like "API", "iOS", "React".
  const first = text.split(/\s+/)[0];
  if (/^[A-Z0-9]{2,}/.test(first) || /[A-Z]/.test(first.slice(1))) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

const SPECIAL_CASE: Record<string, string> = {
  hr: 'HR', it: 'IT', qa: 'QA', sqa: 'SQA', ui: 'UI', ux: 'UX', 'ui/ux': 'UI/UX', seo: 'SEO', ngo: 'NGO', mis: 'MIS', bi: 'BI', ml: 'ML',
  ai: 'AI', rmg: 'RMG', crm: 'CRM', erp: 'ERP', sap: 'SAP', ios: 'iOS', devops: 'DevOps', '.net': '.NET', sre: 'SRE', mern: 'MERN',
  mean: 'MEAN', php: 'PHP', 'm&e': 'M&E', bde: 'BDE', kam: 'KAM', cto: 'CTO', ceo: 'CEO', cfo: 'CFO', vp: 'VP', avp: 'AVP', mto: 'MTO',
  'node.js': 'Node.js', 'react.js': 'React.js', 'vue.js': 'Vue.js', 'next.js': 'Next.js', sdet: 'SDET', ii: 'II', iii: 'III', 'b2b': 'B2B',
};

export function titleCase(text: string): string {
  const small = new Set(['and', 'or', 'of', 'the', 'in', 'for', 'to', 'a', 'an', 'at', 'on', '&']);
  return clean(text)
    .split(' ')
    .map((w, i) => {
      const special = SPECIAL_CASE[w.toLowerCase()];
      if (special) return special;
      if (/[A-Z]/.test(w.slice(1)) || /^[A-Z]{2,}$/.test(w)) return w; // keep "UI/UX", "iOS", "QA"
      const lw = w.toLowerCase();
      if (i > 0 && small.has(lw)) return lw;
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    })
    .join(' ');
}

export function stripTrailingPunct(text: string): string {
  return text.replace(/[\s.;,:।]+$/u, '');
}

export function wordCount(text: string): number {
  const t = clean(text);
  if (!t) return 0;
  return t.split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function words(text: string): string[] {
  return clean(text).split(' ').filter(Boolean);
}

export function uniq<T>(items: readonly T[]): T[] {
  return Array.from(new Set(items));
}

/** Case-insensitive de-duplication that keeps the first spelling. */
export function uniqCi(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const v = clean(item);
    const key = v.toLowerCase();
    if (!v || seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Regex that matches a term on "word" boundaries, working for terms that
 * start or end with symbols such as "c++", ".net", "node.js" or "c#".
 */
export function termRegex(term: string, flags = 'i'): RegExp {
  const body = escapeRegExp(term.toLowerCase()).replace(/\\ |\s+/g, '[\\s\\-/]+');
  return new RegExp(`(^|[^a-z0-9+#])${body}(?=$|[^a-z0-9+#])`, flags);
}

/** "A", "A and B", "A, B and C" (Oxford comma off — common in BD/UK English). */
export function joinList(items: readonly string[], lang: Lang = 'en', conj?: string): string {
  const list = items.filter(Boolean);
  const and = conj ?? (lang === 'bn' ? 'ও' : 'and');
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} ${and} ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} ${and} ${list[list.length - 1]}`;
}

const AN_EXCEPTIONS = /^(uni|use|usu|ura|ure|uti|eu|one|once|ubi)/i;
const AN_SILENT_H = /^(hour|honest|honou?r|heir)/i;

/** Returns "a" or "an" for the word that follows. */
export function articleFor(word: string): 'a' | 'an' {
  const w = word.replace(/^[^A-Za-z0-9]+/, '');
  if (!w) return 'a';
  if (/^[0-9]/.test(w)) return /^(8|11|18)/.test(w) ? 'an' : 'a';
  const head = w.split(/[\s\-/]/)[0];
  // Acronyms are read letter by letter: "an MBA", "an SEO", "a UX".
  if (/^[A-Z]{2,5}s?$/.test(head) && !/^(NASA|SaaS)$/.test(head)) {
    return /^[AEFHILMNORSX]/.test(head) ? 'an' : 'a';
  }
  if (AN_SILENT_H.test(w)) return 'an';
  if (AN_EXCEPTIONS.test(w)) return 'a';
  return /^[aeiou]/i.test(w) ? 'an' : 'a';
}

export function withArticle(phrase: string): string {
  return `${articleFor(phrase)} ${phrase}`;
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

export function numberWord(n: number): string {
  return Number.isInteger(n) && n >= 0 && n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n);
}

export function pluralize(n: number, singular: string, plural = `${singular}s`): string {
  return n === 1 ? singular : plural;
}

/** Splits text into sentences (English and Bangla terminators). */
export function sentences(text: string): string[] {
  return clean(text)
    .split(/(?<=[.!?।])\s+(?=[A-Z0-9ঀ-৿"“(])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Final tidy-up for generated prose: spacing, doubled punctuation, a/an. */
export function polish(text: string): string {
  let t = text
    .replace(/[ \t]+/g, ' ')
    .replace(/ +([,.;:!?।])/g, '$1')
    .replace(/([,;:])(?=[A-Za-z])/g, '$1 ')
    .replace(/\.{2,}/g, '.')
    .replace(/,\s*,/g, ',')
    .replace(/,\s*\./g, '.')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')');
  t = t.replace(/\b(a|an|A|An) ([A-Za-z][\w+#.-]*)/g, (m, art: string, next: string) => {
    const correct = articleFor(next);
    const fixed = art[0] === 'A' ? capitalize(correct) : correct;
    return `${fixed} ${next}`;
  });
  return t.trim();
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

export interface YearMonth {
  year: number;
  month: number; // 1-12
}

export function parseYearMonth(value: string | null | undefined): YearMonth | null {
  const v = clean(value);
  const m = /^(\d{4})-(\d{1,2})$/.exec(v) || /^(\d{4})$/.exec(v);
  if (!m) return null;
  const year = Number(m[1]);
  const month = m[2] ? Number(m[2]) : 1;
  if (year < 1950 || year > 2100 || month < 1 || month > 12) return null;
  return { year, month };
}

export function monthIndex(ym: YearMonth): number {
  return ym.year * 12 + (ym.month - 1);
}

export function currentMonthIndex(now: Date = new Date()): number {
  return now.getFullYear() * 12 + now.getMonth();
}
