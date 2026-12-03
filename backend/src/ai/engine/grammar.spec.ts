import { fixGrammar } from './index';
import { MISSPELLINGS } from './grammar';

describe('fixGrammar (English)', () => {
  it('fixes common misspellings and reports each change', () => {
    const { text, changes } = fixGrammar({
      text: 'I recieved an acheivement award for sucessful managment of teh enviroment project wich occured untill the begining.',
      language: 'en',
    });
    expect(text).toBe('I received an achievement award for successful management of the environment project which occurred until the beginning.');
    expect(changes.filter((c) => c.reason === 'Spelling').length).toBe(10);
  });

  it('has a large misspelling dictionary', () => {
    expect(Object.keys(MISSPELLINGS).length).toBeGreaterThanOrEqual(150);
    expect(MISSPELLINGS.responsiblities).toBe('responsibilities');
    expect(MISSPELLINGS.devloped).toBe('developed');
    expect(MISSPELLINGS.seperate).toBe('separate');
  });

  it('preserves capitalisation of corrected words', () => {
    expect(fixGrammar({ text: 'Managment team', language: 'en' }).text).toBe('Management team');
  });

  it('fixes spacing, doubled punctuation and repeated words', () => {
    const { text } = fixGrammar({ text: 'we  completed the the project ,on time!!  it was great..', language: 'en' });
    expect(text).toBe('We completed the project, on time! It was great.');
  });

  it('capitalises sentences and the pronoun "i"', () => {
    expect(fixGrammar({ text: 'i am a developer. i have built apps.he helped.', language: 'en' }).text).toBe('I am a developer. I have built apps. He helped.');
  });

  it('corrects a/an including acronyms and silent h', () => {
    const { text } = fixGrammar({ text: 'He is a honest person, an useful member of a NGO and holds a MBA. A user story. Plan A and B.', language: 'en' });
    expect(text).toBe('He is an honest person, a useful member of an NGO and holds an MBA. A user story. Plan A and B.');
  });

  it('fixes Bangladeshi-English constructions', () => {
    const cases: Array<[string, string]> = [
      ['We will discuss about the plan.', 'We will discuss the plan.'],
      ['Please revert back to me.', 'Please respond to me.'],
      ['He will return back tomorrow.', 'He will return tomorrow.'],
      ['I passed out from BUET in 2018.', 'I graduated from BUET in 2018.'],
      ['I can cope up with pressure.', 'I can cope with pressure.'],
      ['Kindly do the needful.', 'Take the necessary action.'],
      ['I have 3 years of experiences.', 'I have 3 years of experience.'],
      ['We bought new equipments and softwares.', 'We bought new equipment and software.'],
      ['I am working here since 2 years.', 'I am working here for 2 years.'],
    ];
    for (const [input, expected] of cases) expect(fixGrammar({ text: input, language: 'en' }).text).toBe(expected);
  });

  it('leaves URLs, emails and tech names alone', () => {
    const t = 'Built APIs in Node.js and Next.js. Contact me at rahim.ahmed@example.com or visit www.example.com/portfolio.';
    expect(fixGrammar({ text: t, language: 'en' }).text).toBe(t);
  });

  it('returns no changes for clean text', () => {
    const r = fixGrammar({ text: 'Led a team of five engineers to deliver the billing platform.', language: 'en' });
    expect(r.changes).toEqual([]);
  });
});

describe('fixGrammar (Bangla)', () => {
  it('only normalises whitespace and punctuation (dari)', () => {
    const r = fixGrammar({ text: 'আমি একজন দক্ষ কর্মী .আমি কাজ করি।।  ভালো ভাবে ,', language: 'bn' });
    expect(r.text).toBe('আমি একজন দক্ষ কর্মী। আমি কাজ করি। ভালো ভাবে,');
    expect(r.changes.length).toBeGreaterThan(0);
  });

  it('does not touch Bangla words', () => {
    const t = 'আমি তিন বছর ধরে হিসাবরক্ষক হিসেবে কাজ করছি।';
    expect(fixGrammar({ text: t, language: 'bn' })).toEqual({ text: t, changes: [] });
  });
});
