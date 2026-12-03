import { enhanceBullet, enhanceBullets } from './index';
import { startsWithActionVerb } from './lexicon';
import { accountant, banglaResume } from './__fixtures__/resumes';

const digitsOf = (s: string) => (s.replace(/\[[^\]]*\]/g, '').match(/\d+/g) ?? []).sort();

describe('enhanceBullet', () => {
  const samples = [
    'responsible for managing social media accounts of the company',
    'I worked on the payment module',
    'helped with organizing the annual sales conference',
    'Develop new features for the mobile app using Flutter',
    'Handled customer complaints over phone and email',
    'was involved in preparing the quarterly budget report',
    'Payroll processing for 350 employees',
    'Reduced p95 API latency by 38% by adding Redis caching.',
    'duties included petty cash management and payroll support',
    'I helped build the new CRM in Laravel',
  ];

  it.each(samples)('returns 3 distinct strong variants for "%s"', (text) => {
    const { variants, tips } = enhanceBullet({ text, language: 'en', jobRole: 'Software Engineer' });
    expect(variants).toHaveLength(3);
    expect(new Set(variants).size).toBe(3);
    expect(tips.length).toBeGreaterThan(0);
    for (const v of variants) {
      expect(v).toMatch(/^[A-Z]/);
      expect(v).not.toMatch(/[.;]$/);
      expect(v).not.toMatch(/^(Responsible|Worked on|Helped with|Was involved|Duties|I )/i);
      expect(v).not.toMatch(/\b(I|my)\b/);
    }
  });

  it('never invents numbers: digits are preserved verbatim and placeholders are bracketed', () => {
    for (const text of samples) {
      const { variants } = enhanceBullet({ text, language: 'en' });
      for (const v of variants) expect(digitsOf(v)).toEqual(digitsOf(text));
    }
  });

  it('adds at most one metric placeholder, and only when the bullet has no number', () => {
    const noNum = enhanceBullet({ text: 'responsible for managing social media accounts', language: 'en' });
    expect(noNum.variants.filter((v) => /\[[^\]]+\]/.test(v))).toHaveLength(1);
    expect(noNum.tips.join(' ')).toMatch(/measurable/i);

    const withNum = enhanceBullet({ text: 'Reduced p95 API latency by 38% by adding Redis caching', language: 'en' });
    expect(withNum.variants.some((v) => /\[/.test(v))).toBe(false);
  });

  it('converts weak openers into matching past-tense verbs', () => {
    expect(enhanceBullet({ text: 'responsible for managing the payroll team', language: 'en' }).variants[0]).toBe('Managed the payroll team');
    expect(enhanceBullet({ text: 'Develop new features using Flutter', language: 'en' }).variants[0]).toBe('Developed new features using Flutter');
    expect(enhanceBullet({ text: 'Payroll processing for 350 employees', language: 'en' }).variants[0]).toBe('Processed payroll for 350 employees');
    expect(enhanceBullet({ text: 'helped build the new CRM', language: 'en' }).variants[0]).toBe('Contributed to building the new CRM');
  });

  it('keeps strong bullets and the user facts intact', () => {
    const { variants } = enhanceBullet({ text: 'Built a real-time tracking service with Node.js used by 2 million riders', language: 'en' });
    expect(variants[0]).toBe('Built a real-time tracking service with Node.js used by 2 million riders');
    variants.forEach((v) => expect(v).toContain('Node.js used by 2 million riders'));
  });

  it('is deterministic per seed', () => {
    const a = enhanceBullet({ text: 'worked on the reporting dashboard', language: 'en', seed: 4 });
    const b = enhanceBullet({ text: 'worked on the reporting dashboard', language: 'en', seed: 4 });
    expect(a).toEqual(b);
  });

  it('handles Bangla bullets naturally', () => {
    const { variants, tips } = enhanceBullet({ text: banglaResume.experience[0].bullets[0], language: 'bn' });
    expect(variants).toHaveLength(3);
    expect(new Set(variants).size).toBe(3);
    expect(variants[0].startsWith('আমি')).toBe(false);
    variants.forEach((v) => expect(v).toContain('৩টি জেলায়'));
    expect(tips.join(' ')).toMatch(/আমি/);
  });

  it('returns a tip for empty input', () => {
    expect(enhanceBullet({ text: '  ', language: 'en' })).toEqual({ variants: [], tips: [expect.any(String)] });
  });
});

describe('enhanceBullets', () => {
  it('rewrites every bullet with action verbs and varied openers', () => {
    const input = accountant.experience.flatMap((e) => e.bullets);
    const out = enhanceBullets({ bullets: input, language: 'en' });
    expect(out).toHaveLength(input.length);
    out.forEach((b) => expect(startsWithActionVerb(b)).toBe(true));
    const openers = out.map((b) => b.split(' ')[0]);
    expect(new Set(openers).size).toBe(openers.length);
    out.forEach((b, i) => expect(digitsOf(b)).toEqual(digitsOf(input[i])));
    expect(out.some((b) => /\[/.test(b))).toBe(false);
  });

  it('varies repeated verbs across the list', () => {
    const out = enhanceBullets({
      bullets: ['Managed the vendor list', 'Managed office inventory', 'Managed the travel budget'],
      language: 'en',
    });
    expect(new Set(out.map((b) => b.split(' ')[0])).size).toBe(3);
  });
});
