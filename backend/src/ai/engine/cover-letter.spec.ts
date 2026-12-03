import { generateCoverLetter } from './index';
import { wordCount } from './text';
import { accountant, accountantJd, banglaResume, emptyResume, freshGraduate, softwareEngineer, softwareJd } from './__fixtures__/resumes';

const tones = ['professional', 'friendly', 'formal', 'creative'] as const;
const paragraphs = (t: string) => t.split(/\n\n/).slice(1, -1); // drop greeting and sign-off

describe('generateCoverLetter', () => {
  it.each(tones)('writes a %s letter with the real name, company and 250–380 words', (tone) => {
    const letter = generateCoverLetter({ resume: softwareEngineer, jobDescription: softwareJd, companyName: 'ShopUp', tone, language: 'en' });
    const wc = wordCount(letter);
    expect(wc).toBeGreaterThanOrEqual(250);
    expect(wc).toBeLessThanOrEqual(380);
    expect(paragraphs(letter).length).toBeGreaterThanOrEqual(4);
    expect(paragraphs(letter).length).toBeLessThanOrEqual(5);
    expect(letter).toContain('ShopUp');
    expect(letter.trim().endsWith('Rahim Ahmed')).toBe(true);
    expect(letter).toContain('Pathao');
    expect(letter).toMatch(/2 million|38%/); // a real achievement from the resume
  });

  it('gives each tone a distinct voice', () => {
    const letters = tones.map((tone) => generateCoverLetter({ resume: softwareEngineer, jobDescription: softwareJd, tone, language: 'en' }));
    expect(new Set(letters.map((l) => l.split('\n')[0])).size).toBeGreaterThanOrEqual(3); // greetings differ
    expect(letters[2]).toMatch(/Yours faithfully|Yours sincerely/);
    expect(letters[1]).toMatch(/I'd|I'm|Thanks|!/);
    const firstParas = letters.map((l) => paragraphs(l)[0]);
    expect(new Set(firstParas).size).toBe(4);
  });

  it('extracts the job title and company from the JD when not given', () => {
    const letter = generateCoverLetter({ resume: accountant, jobDescription: accountantJd, tone: 'professional', language: 'en' });
    expect(letter).toContain('Senior Accountant');
    expect(letter).toContain('ACI Limited');
    expect(letter).toContain('Kamal Hossain');
  });

  it('does not invent numbers', () => {
    const letter = generateCoverLetter({ resume: softwareEngineer, jobDescription: softwareJd, tone: 'creative', language: 'en', seed: 5 });
    const source = JSON.stringify(softwareEngineer) + softwareJd;
    for (const d of letter.match(/\d+/g) ?? []) expect(source).toContain(d);
  });

  it('uses projects and education for fresh graduates', () => {
    const letter = generateCoverLetter({ resume: freshGraduate, jobTitle: 'Junior Frontend Developer', companyName: 'Brain Station 23', hiringManager: 'Ms. Farhana Rahman', tone: 'professional', language: 'en' });
    expect(letter).toMatch(/^Dear Ms\. Farhana Rahman,/);
    expect(letter).toContain('Campus Marketplace');
    expect(letter).toContain('North South University');
    expect(wordCount(letter)).toBeGreaterThanOrEqual(250);
    expect(wordCount(letter)).toBeLessThanOrEqual(380);
  });

  it('is deterministic per seed', () => {
    const a = generateCoverLetter({ resume: softwareEngineer, tone: 'friendly', language: 'en', seed: 2 });
    const b = generateCoverLetter({ resume: softwareEngineer, tone: 'friendly', language: 'en', seed: 2 });
    expect(a).toBe(b);
  });

  it('writes a formal Bangla application letter', () => {
    const letter = generateCoverLetter({ resume: banglaResume, companyName: 'স্কয়ার গ্রুপ', jobTitle: 'সিনিয়র মার্কেটিং এক্সিকিউটিভ', tone: 'formal', language: 'bn' });
    expect(letter).toMatch(/^বরাবর/);
    expect(letter).toContain('বিষয়:');
    expect(letter).toContain('স্কয়ার গ্রুপ');
    expect(letter).toContain('তানভীর হাসান');
    expect(letter).toContain('বিনীত নিবেদক');
    expect(letter).not.toMatch(/“আমি/); // pronoun-led bullets are cleaned
  });

  it('tolerates an empty resume', () => {
    const letter = generateCoverLetter({ resume: emptyResume, tone: 'professional', language: 'en' });
    expect(letter).toMatch(/^Dear Hiring Manager,/);
    expect(wordCount(letter)).toBeGreaterThan(150);
  });
});
