import { chatReply, detectIntent } from './index';
import { accountant, freshGraduate, softwareEngineer, softwareJd } from './__fixtures__/resumes';

describe('detectIntent', () => {
  const cases: Array<[string, string]> = [
    ['hi there', 'greeting'],
    ['thanks a lot!', 'thanks'],
    ['How can I improve my summary?', 'summary'],
    ['rewrite my weak bullets', 'bullets'],
    ['help me quantify my achievements', 'quantify'],
    ['which skills should I highlight?', 'skills'],
    ['what job titles should I apply for', 'jobTitles'],
    ['I want to switch career to data analyst', 'careerChange'],
    ['I am a fresher with no experience', 'fresher'],
    ['how do I explain an employment gap', 'gap'],
    ['any cover letter tips?', 'coverLetter'],
    ['how to prepare for an interview', 'interview'],
    ['how should I negotiate salary', 'salary'],
    ['improve my linkedin profile', 'linkedin'],
    ['what is my ATS score', 'ats'],
    ['how many pages should my resume be', 'length'],
    ['should I add a photo on my CV', 'photo'],
    ['should I include references', 'references'],
    ['আমার সামারি কীভাবে ভালো করব?', 'summary'],
    ['বেতন নিয়ে কীভাবে আলোচনা করব?', 'salary'],
    ['what is the weather today', 'unknown'],
  ];
  it.each(cases)('"%s" → %s', (msg, intent) => {
    expect(detectIntent(msg)).toBe(intent);
  });
});

describe('chatReply', () => {
  it('always returns a reply and exactly 3 follow-up suggestions', () => {
    for (const message of ['hello', 'summary help', 'gibberish qwerty', '']) {
      const r = chatReply({ message, resume: softwareEngineer });
      expect(r.reply.length).toBeGreaterThan(20);
      expect(r.suggestions).toHaveLength(3);
    }
  });

  it('lists the user’s actual weak bullets with rewrites', () => {
    const r = chatReply({ message: 'Can you improve my bullet points?', resume: accountant });
    expect(r.reply).toContain('Responsible for bank reconciliation of 12 accounts every month');
    expect(r.reply).toMatch(/→ \*\*Performed bank reconciliation of 12 accounts every month\*\*/);
  });

  it('recommends missing skills for the user’s role', () => {
    const r = chatReply({ message: 'which skills should I add?', resume: accountant });
    expect(r.reply).toMatch(/IFRS|QuickBooks|General Ledger/);
    expect(r.reply).not.toMatch(/- Tally\n/);
  });

  it('suggests job titles from the catalog', () => {
    const r = chatReply({ message: 'what job titles fit me?', resume: softwareEngineer });
    expect(r.reply).toMatch(/Software Developer|Backend Engineer/);
  });

  it('runs a real ATS check, using a JD from context when present', () => {
    const r = chatReply({ message: 'what is my ATS score?', resume: softwareEngineer, context: softwareJd });
    expect(r.reply).toMatch(/ATS score: \d+\/100/);
    expect(r.reply).toMatch(/Kafka|RabbitMQ/);
  });

  it('maps transferable skills for a career change', () => {
    const r = chatReply({ message: 'I want to switch career to data analyst', resume: accountant });
    expect(r.reply).toMatch(/Data Analyst/);
    expect(r.reply).toMatch(/Excel/);
    expect(r.reply).toMatch(/SQL/);
  });

  it('mentions fresher projects', () => {
    const r = chatReply({ message: 'I have no experience, I am a fresh graduate', resume: freshGraduate });
    expect(r.reply).toContain('Campus Marketplace');
  });

  it('gives BD-specific photo advice reflecting the resume setting', () => {
    const r = chatReply({ message: 'Should I put a photo on my CV?', resume: accountant });
    expect(r.reply).toMatch(/Bangladeshi/);
    expect(r.reply).toMatch(/currently shows a photo/);
  });

  it('answers in Bangla for Bangla messages or language=bn', () => {
    const r1 = chatReply({ message: 'আমার সামারি কীভাবে ভালো করব?', resume: accountant });
    expect(r1.reply).toMatch(/[ঀ-৿]/);
    expect(r1.suggestions.join(' ')).toMatch(/[ঀ-৿]/);
    const r2 = chatReply({ message: 'interview tips', language: 'bn' });
    expect(r2.reply).toMatch(/ইন্টারভিউ/);
  });

  it('works without a resume', () => {
    const r = chatReply({ message: 'how long should my resume be?' });
    expect(r.reply).toMatch(/1 page/);
  });
});
