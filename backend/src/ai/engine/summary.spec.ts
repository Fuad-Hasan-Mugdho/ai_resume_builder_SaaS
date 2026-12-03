import { generateSummaries } from './index';
import { BUZZWORDS } from './lexicon';
import { yearsFromExperience } from './profile';
import { sentences } from './text';
import { accountant, banglaResume, freshGraduate, softwareEngineer } from './__fixtures__/resumes';

const sentenceCount = (s: string) => sentences(s).length;

describe('generateSummaries', () => {
  it('returns exactly 3 distinct 2–4 sentence summaries for an experienced engineer', () => {
    const out = generateSummaries({ resume: softwareEngineer, language: 'en' });
    expect(out).toHaveLength(3);
    expect(new Set(out).size).toBe(3);
    for (const s of out) {
      expect(sentenceCount(s)).toBeGreaterThanOrEqual(2);
      expect(sentenceCount(s)).toBeLessThanOrEqual(4);
      expect(s).toMatch(/Software Engineer/);
      expect(s).not.toMatch(/\s{2,}|\.\./);
      expect(s).not.toMatch(/\b(a [aeiou]\w+|an [bcdfgjklmnpqrstvwxz]\w+)\b/i);
    }
  });

  it('only mentions years and skills the user actually has', () => {
    const out = generateSummaries({ resume: softwareEngineer, language: 'en', seed: 3 });
    const joined = out.join(' ');
    // Never claims a different number of years than the dates support.
    const years = String(Math.floor(yearsFromExperience(softwareEngineer) ?? 0));
    const digits = joined.match(/\b\d+\b/g) ?? [];
    for (const d of digits) expect([years]).toContain(d);
    expect(joined).not.toMatch(/Kubernetes|Kafka|Java\b/);
  });

  it('is deterministic for a given seed and varies with the seed', () => {
    const a = generateSummaries({ resume: softwareEngineer, language: 'en', seed: 7 });
    const b = generateSummaries({ resume: softwareEngineer, language: 'en', seed: 7 });
    const c = generateSummaries({ resume: softwareEngineer, language: 'en', seed: 8 });
    expect(a).toEqual(b);
    expect(c).not.toEqual(a);
  });

  it('writes education/project-focused summaries for fresh graduates', () => {
    const out = generateSummaries({ resume: freshGraduate, language: 'en', tone: 'friendly' });
    expect(out).toHaveLength(3);
    const joined = out.join(' ');
    expect(joined).toMatch(/graduate|Entry-level|Early-career|newcomer|Aspiring|student|Frontend Developer/);
    expect(joined).not.toMatch(/\d+\+? years/);
  });

  it('never uses clichés the ATS check would flag', () => {
    for (const resume of [softwareEngineer, freshGraduate, accountant]) {
      for (const tone of ['professional', 'confident', 'friendly'] as const) {
        for (const seed of [0, 1, 2]) {
          const text = generateSummaries({ resume, language: 'en', tone, seed }).join(' ').toLowerCase();
          for (const b of BUZZWORDS) expect(text).not.toContain(b);
          expect(text).not.toMatch(/\b(i|my|me)\b/);
        }
      }
    }
  });

  it('uses the given role, years and skills without a resume', () => {
    const out = generateSummaries({ jobRole: 'hr executive', yearsExperience: 7, skills: ['Recruitment', 'Payroll'], language: 'en' });
    expect(out).toHaveLength(3);
    expect(out.join(' ')).toMatch(/HR Executive/);
    expect(out.some((s) => /seven years|7 years/.test(s))).toBe(true);
  });

  it('produces natural Bangla summaries', () => {
    const out = generateSummaries({ resume: banglaResume, language: 'bn' });
    expect(out).toHaveLength(3);
    expect(new Set(out).size).toBe(3);
    for (const s of out) {
      expect(s).toMatch(/[ঀ-৿]/);
      expect(s).toMatch(/।$/);
      expect(s).toMatch(/মার্কেটিং এক্সিকিউটিভ/);
    }
  });

  it('tolerates empty input', () => {
    const out = generateSummaries({ language: 'en' });
    expect(out).toHaveLength(3);
    out.forEach((s) => expect(s.length).toBeGreaterThan(40));
  });
});
