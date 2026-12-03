import { analyzeAts, extractKeywords } from './index';
import { JD_GENERIC_WORDS, STOP_WORDS_EN } from './lexicon';
import { accountant, accountantJd, emptyResume, freshGraduate, softwareEngineer, softwareJd } from './__fixtures__/resumes';

describe('analyzeAts', () => {
  it('scores a well-filled resume against a matching JD in the 75–92 band', () => {
    const r = analyzeAts({ resume: softwareEngineer, jobDescription: softwareJd });
    expect(r.overallScore).toBeGreaterThanOrEqual(75);
    expect(r.overallScore).toBeLessThanOrEqual(92);
    expect(['Excellent', 'Good']).toContain(r.grade);
    expect(r.matchedKeywords).toEqual(expect.arrayContaining(['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'AWS']));
    expect(r.missingKeywords).toEqual(expect.arrayContaining(['Kafka', 'RabbitMQ']));
    expect(r.missingKeywords).not.toContain('Node.js');
  });

  it('scores an empty resume below 20', () => {
    const r = analyzeAts({ resume: emptyResume });
    expect(r.overallScore).toBeLessThan(20);
    expect(r.grade).toBe('Needs work');
    expect(r.wordCount).toBe(0);
    expect(r.suggestions.length).toBeGreaterThan(0);
    expect(r.suggestions.length).toBeLessThanOrEqual(8);
  });

  it('keeps every breakdown value within 0–100', () => {
    for (const resume of [softwareEngineer, freshGraduate, accountant, emptyResume]) {
      const r = analyzeAts({ resume, jobDescription: softwareJd });
      for (const v of Object.values(r.breakdown)) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(100);
      }
      expect(r.overallScore).toBeGreaterThanOrEqual(0);
      expect(r.overallScore).toBeLessThanOrEqual(100);
    }
  });

  it('missing keywords are real skills, never generic JD words', () => {
    const r = analyzeAts({ resume: freshGraduate, jobDescription: softwareJd });
    expect(r.missingKeywords.length).toBeGreaterThan(0);
    expect(r.missingKeywords.length).toBeLessThanOrEqual(15);
    for (const k of r.missingKeywords) {
      const lower = k.toLowerCase();
      expect(STOP_WORDS_EN.has(lower)).toBe(false);
      expect(JD_GENERIC_WORDS.has(lower)).toBe(false);
      expect(['looking', 'candidate', 'strong', 'ability', 'excellent', 'environment']).not.toContain(lower);
    }
  });

  it('flags the weak accountant resume with concrete checks', () => {
    const r = analyzeAts({ resume: accountant, jobDescription: accountantJd });
    const byId = Object.fromEntries(r.checks.map((c) => [c.id, c]));
    expect(byId.buzzwords.status).toBe('warn');
    expect(byId.pronouns.status).toBe('warn');
    expect(byId.photo.status).toBe('warn');
    expect(byId['summary-length'].status).toBe('warn');
    expect(byId.linkedin.status).toBe('warn');
    expect(byId['contact-email'].status).toBe('pass');
    expect(byId['contact-phone'].status).toBe('pass');
    expect(r.missingKeywords).toEqual(expect.arrayContaining(['IFRS', 'SAP']));
    expect(r.overallScore).toBeLessThan(75);
    expect(r.overallScore).toBeGreaterThan(40);
    expect(r.suggestions[0]).toMatch(/IFRS/);
  });

  it('includes ~15 checks with valid statuses', () => {
    const r = analyzeAts({ resume: softwareEngineer });
    expect(r.checks.length).toBeGreaterThanOrEqual(15);
    for (const c of r.checks) {
      expect(['pass', 'warn', 'fail']).toContain(c.status);
      expect(c.message.length).toBeGreaterThan(5);
    }
    const ids = r.checks.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(['contact-email', 'contact-phone', 'linkedin', 'summary-length', 'experience-dates', 'date-order', 'bullets-per-role', 'action-verbs', 'quantified', 'pronouns', 'buzzwords', 'bullet-length', 'skills-count', 'word-count', 'photo', 'date-format']));
  });

  it('uses the inferred role catalog when no JD is given', () => {
    const r = analyzeAts({ resume: softwareEngineer });
    expect(r.overallScore).toBeGreaterThanOrEqual(70);
    expect(r.missingKeywords.every((k) => !/^(react|node\.js|typescript)$/i.test(k))).toBe(true);
  });

  it('detects future and inverted dates', () => {
    const resume = {
      ...softwareEngineer,
      experience: [{ ...softwareEngineer.experience[0], startDate: '2031-01', endDate: '2030-01', current: false }],
    };
    const r = analyzeAts({ resume });
    expect(r.checks.find((c) => c.id === 'date-order')?.status).toBe('warn');
  });
});

describe('extractKeywords', () => {
  it('ranks real skills and phrases from a JD', () => {
    const k = extractKeywords(softwareJd);
    expect(k.slice(0, 10)).toEqual(expect.arrayContaining(['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'AWS']));
    expect(k).toEqual(expect.arrayContaining(['CI/CD', 'Kafka', 'RabbitMQ', 'Microservices', 'REST APIs']));
    for (const w of k) expect(JD_GENERIC_WORDS.has(w.toLowerCase())).toBe(false);
    expect(k).not.toContain('ShopUp');
  });

  it('detects multi-word phrases', () => {
    const k = extractKeywords('We need a mobile developer with React Native experience and solid project management and stakeholder management skills.');
    expect(k).toEqual(expect.arrayContaining(['React Native', 'Project Management', 'Stakeholder Management']));
    expect(k).not.toContain('React');
  });

  it('respects the limit and handles empty input', () => {
    expect(extractKeywords(softwareJd, 5)).toHaveLength(5);
    expect(extractKeywords('')).toEqual([]);
  });
});
