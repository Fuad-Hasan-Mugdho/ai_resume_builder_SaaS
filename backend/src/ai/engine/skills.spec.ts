import { recommendSkills, ROLES } from './index';
import { canonKey, matchRole } from './skills-catalog';
import { accountant, softwareJd } from './__fixtures__/resumes';

describe('skills catalog', () => {
  it('covers at least 35 roles with technical/soft skills, titles and aliases', () => {
    expect(ROLES.length).toBeGreaterThanOrEqual(35);
    for (const r of ROLES) {
      expect(r.technical.length).toBeGreaterThanOrEqual(10);
      expect(r.soft.length).toBeGreaterThanOrEqual(5);
      expect(r.jobTitles.length).toBeGreaterThanOrEqual(5);
      expect(r.aliases.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('fuzzy-matches role names in English and Bangla', () => {
    expect(matchRole('backend dev')?.role.id).toBe('backend-developer');
    expect(matchRole('Sr. Software Engineer')?.role.id).toBe('software-engineer');
    expect(matchRole('Jr. Accountant')?.role.id).toBe('accountant');
    expect(matchRole('হিসাবরক্ষক')?.role.id).toBe('accountant');
    expect(matchRole('গার্মেন্টস মার্চেন্ডাইজার')?.role.id).toBe('garments-merchandiser');
    expect(matchRole('digital markting executive')?.role.id).toBe('digital-marketer');
    expect(matchRole('xyz qwerty')).toBeNull();
  });

  it('normalises skill spellings', () => {
    expect(canonKey('NodeJS')).toBe(canonKey('node.js'));
    expect(canonKey('Node JS')).toBe(canonKey('Node.js'));
    expect(canonKey('ReactJS')).toBe(canonKey('React'));
    expect(canonKey('MS Excel')).toBe(canonKey('Excel'));
  });
});

describe('recommendSkills', () => {
  it('excludes skills the user already has (normalising spellings)', () => {
    const r = recommendSkills({ jobRole: 'Backend Developer', currentSkills: ['nodejs', 'POSTGRES', 'docker'] });
    expect(r.matchedRole).toBe('Backend Developer');
    const keys = r.technical.map(canonKey);
    expect(keys).not.toContain('node.js');
    expect(keys).not.toContain('postgresql');
    expect(keys).not.toContain('docker');
    expect(r.technical.length).toBeGreaterThan(5);
    expect(r.soft.length).toBeGreaterThan(0);
    expect(r.jobTitles.length).toBeGreaterThan(0);
  });

  it('prioritises skills mentioned in the job description', () => {
    const r = recommendSkills({ jobRole: 'backend dev', currentSkills: ['Express'], jobDescription: softwareJd });
    const top = r.technical.slice(0, 8);
    expect(top).toEqual(expect.arrayContaining(['TypeScript', 'NestJS', 'PostgreSQL']));
    expect(r.technical).toEqual(expect.arrayContaining(['Kafka']));
  });

  it('infers the role from a resume and Bangla role names', () => {
    expect(recommendSkills({ resume: accountant }).matchedRole).toBe('Accountant');
    const bn = recommendSkills({ jobRole: 'হিসাবরক্ষক', currentSkills: ['Tally'] });
    expect(bn.matchedRole).toBe('Accountant');
    expect(bn.technical).not.toContain('Tally');
  });

  it('still answers for unknown roles', () => {
    const r = recommendSkills({ jobRole: 'xyz' });
    expect(r.matchedRole).toBeNull();
    expect(r.technical.length).toBeGreaterThan(0);
    expect(r.soft.length).toBeGreaterThan(0);
  });
});
