export type ResumeLanguage = 'en' | 'bn';

export type Experience = {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string;
  achievements: string;
};

export type Education = {
  institute: string;
  degree: string;
  subject: string;
  gpa: string;
  startYear: string;
  endYear: string;
};

export type Project = {
  title: string;
  description: string;
  technologies: string;
  githubUrl: string;
  liveUrl: string;
};

export type ResumeData = {
  language: ResumeLanguage;
  personal: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    linkedinUrl: string;
    portfolioUrl: string;
    githubUrl: string;
    profileImage: string;
  };
  summary: string;
  experiences: Experience[];
  education: Education[];
  skills: {
    technical: string;
    soft: string;
    languages: string;
  };
  projects: Project[];
  certifications: Array<{ name: string; issuer: string; date: string }>;
  awards: string;
  sectionOrder: string[];
  design: {
    template: 'minimal' | 'modern' | 'creative';
    font: 'serif' | 'sans' | 'mono';
    fontSize: number;
    themeColor: string;
    spacing: number;
  };
};

export const emptyResume: ResumeData = {
  language: 'en',
  personal: {
    fullName: '', email: '', phone: '', address: '', linkedinUrl: '',
    portfolioUrl: '', githubUrl: '', profileImage: '',
  },
  summary: '',
  experiences: [],
  education: [],
  skills: { technical: '', soft: '', languages: '' },
  projects: [],
  certifications: [],
  awards: '',
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'awards'],
  design: { template: 'minimal', font: 'sans', fontSize: 14, themeColor: '#1d4ed8', spacing: 16 },
};

export function resumeToText(data: ResumeData) {
  return [
    `Summary\n${data.summary}`,
    `Experience\n${data.experiences.map((item) => `${item.position} ${item.company}\n${item.responsibilities}\n${item.achievements}`).join('\n')}`,
    `Education\n${data.education.map((item) => `${item.degree} ${item.subject} ${item.institute}`).join('\n')}`,
    `Skills\n${data.skills.technical}\n${data.skills.soft}\n${data.skills.languages}`,
    `Projects\n${data.projects.map((item) => `${item.title} ${item.description} ${item.technologies}`).join('\n')}`,
    `Certifications\n${data.certifications.map((item) => `${item.name} ${item.issuer}`).join('\n')}`,
    `Awards\n${data.awards}`,
  ].join('\n').trim();
}
