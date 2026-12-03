/* Realistic test fixtures for the writing engine. */
import type { ResumeData } from '../../../resumes/resume-data';

const design: ResumeData['design'] = {
  template: 'modern',
  accentColor: '#2563eb',
  font: 'inter',
  fontScale: 1,
  lineHeight: 1.4,
  margin: 16,
  showPhoto: false,
};

const base = (over: Partial<ResumeData>): ResumeData => ({
  version: 2,
  language: 'en',
  personal: { fullName: '', headline: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', photo: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  awards: [],
  languages: [],
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages'],
  hiddenSections: [],
  design,
  ...over,
});

export const softwareEngineer: ResumeData = base({
  personal: {
    fullName: 'Rahim Ahmed',
    headline: 'Software Engineer',
    email: 'rahim.ahmed@example.com',
    phone: '+880 1712-345678',
    location: 'Dhaka, Bangladesh',
    website: '',
    linkedin: 'https://linkedin.com/in/rahim-ahmed',
    github: 'https://github.com/rahimahmed',
    photo: '',
  },
  summary:
    'Software engineer with four years of experience building web platforms for logistics and fintech companies in Dhaka. Skilled in TypeScript, React, Node.js and PostgreSQL, with a focus on reliable APIs, clean code and fast, accessible interfaces. Enjoys mentoring junior developers and improving delivery pipelines.',
  experience: [
    {
      id: 'e1',
      position: 'Software Engineer',
      company: 'Pathao',
      location: 'Dhaka',
      startDate: '2024-06',
      endDate: '',
      current: true,
      bullets: [
        'Built a real-time order tracking service with Node.js, Redis and WebSockets used by 2 million monthly riders',
        'Reduced p95 API latency by 38% by adding Redis caching and optimising PostgreSQL queries',
        'Responsible for code reviews and mentoring 3 junior developers',
        'Worked on migrating the payment module to TypeScript and NestJS',
      ],
    },
    {
      id: 'e2',
      position: 'Junior Software Engineer',
      company: 'BJIT Limited',
      location: 'Dhaka',
      startDate: '2022-12',
      endDate: '2024-05',
      current: false,
      bullets: [
        'Developed 15+ reusable React components for a banking dashboard used by 40 branches',
        'Helped with setting up CI/CD pipelines using GitHub Actions and Docker',
        'Wrote unit tests with Jest, raising coverage from 45% to 80%',
      ],
    },
  ],
  education: [
    {
      id: 'ed1',
      institution: 'Khulna University of Engineering & Technology',
      degree: 'B.Sc.',
      field: 'Computer Science and Engineering',
      location: 'Khulna',
      startDate: '2018-01',
      endDate: '2022-10',
      grade: 'CGPA 3.61/4.00',
      details: '',
    },
  ],
  skills: [
    { id: 's1', name: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'SQL'] },
    { id: 's2', name: 'Frameworks', items: ['React', 'Next.js', 'NodeJS', 'NestJS', 'Express'] },
    { id: 's3', name: 'Tools', items: ['PostgreSQL', 'Redis', 'Docker', 'AWS', 'Git', 'REST APIs', 'Jest'] },
  ],
  projects: [],
  certifications: [{ id: 'c1', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2024-02', url: '' }],
  languages: [
    { id: 'l1', name: 'Bangla', level: 'Native' },
    { id: 'l2', name: 'English', level: 'Professional' },
  ],
});

export const freshGraduate: ResumeData = base({
  personal: {
    fullName: 'Nusrat Jahan',
    headline: '',
    email: 'nusrat.jahan@example.com',
    phone: '01811-223344',
    location: 'Dhaka',
    website: '',
    linkedin: '',
    github: 'https://github.com/nusratj',
    photo: '',
  },
  summary: '',
  education: [
    {
      id: 'ed1',
      institution: 'North South University',
      degree: 'B.Sc.',
      field: 'Computer Science and Engineering',
      location: 'Dhaka',
      startDate: '2021-01',
      endDate: '2025-06',
      grade: 'CGPA 3.72/4.00',
      details: '',
    },
  ],
  skills: [{ id: 's1', name: 'Technical', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Python', 'Git', 'Firebase'] }],
  projects: [
    {
      id: 'p1',
      name: 'Campus Marketplace',
      role: 'Frontend developer',
      url: '',
      repoUrl: '',
      technologies: ['React', 'Firebase', 'Tailwind CSS'],
      bullets: ['Built a marketplace web app where students buy and sell used books', 'Implemented authentication and real-time chat with Firebase'],
    },
    {
      id: 'p2',
      name: 'Bangla Sentiment Analyzer',
      role: 'Researcher',
      url: '',
      repoUrl: '',
      technologies: ['Python', 'Scikit-learn'],
      bullets: ['Trained a classifier on 10,000 Bangla product reviews'],
    },
  ],
});

export const accountant: ResumeData = base({
  personal: {
    fullName: 'Kamal Hossain',
    headline: 'Senior Accounts Officer',
    email: 'kamal.hossain@example.com',
    phone: '+8801911987654',
    location: 'Chattogram',
    website: '',
    linkedin: '',
    github: '',
    photo: 'data:image/png;base64,AAA',
  },
  summary: 'Hard-working and honest accountant. Team player.',
  experience: [
    {
      id: 'e1',
      position: 'Senior Accounts Officer',
      company: 'Square Pharmaceuticals PLC',
      location: 'Dhaka',
      startDate: '2021-02',
      endDate: '',
      current: true,
      bullets: [
        'Responsible for bank reconciliation of 12 accounts every month',
        'Prepare monthly VAT returns and income tax computations',
        'Handled accounts payable for over 200 suppliers',
        'I managed the month-end closing process in the ERP system',
      ],
    },
    {
      id: 'e2',
      position: 'Accounts Officer',
      company: 'Meghna Group',
      location: 'Dhaka',
      startDate: '2018-07',
      endDate: '2021-01',
      current: false,
      bullets: ['Maintained general ledger and prepared trial balance', 'duties included petty cash management and payroll support'],
    },
  ],
  education: [
    { id: 'ed1', institution: 'University of Dhaka', degree: 'MBA', field: 'Accounting', location: 'Dhaka', startDate: '2016-01', endDate: '2017-12', grade: '', details: '' },
  ],
  skills: [{ id: 's1', name: 'Skills', items: ['Tally', 'MS Excel', 'VAT', 'Income Tax', 'Bank Reconciliation'] }],
  design: { ...design, showPhoto: true },
});

export const banglaResume: ResumeData = base({
  language: 'bn',
  personal: {
    fullName: 'তানভীর হাসান',
    headline: 'মার্কেটিং এক্সিকিউটিভ',
    email: 'tanvir.hasan@example.com',
    phone: '01712000111',
    location: 'ঢাকা',
    website: '',
    linkedin: '',
    github: '',
    photo: '',
  },
  summary: '',
  experience: [
    {
      id: 'e1',
      position: 'মার্কেটিং এক্সিকিউটিভ',
      company: 'প্রাণ-আরএফএল গ্রুপ',
      location: 'ঢাকা',
      startDate: '2022-01',
      endDate: '',
      current: true,
      bullets: ['আমি ৩টি জেলায় নতুন পণ্যের বাজারজাতকরণ ক্যাম্পেইন পরিচালনা করেছি', 'ডিস্ট্রিবিউটরদের সাথে নিয়মিত যোগাযোগ রক্ষা করতাম'],
    },
  ],
  education: [{ id: 'ed1', institution: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়', degree: 'বিবিএ', field: 'মার্কেটিং', location: 'সাভার', startDate: '2016-01', endDate: '2020-12', grade: '', details: '' }],
  skills: [{ id: 's1', name: 'দক্ষতা', items: ['Digital Marketing', 'Market Research', 'Facebook Ads', 'Excel'] }],
});

export const emptyResume: ResumeData = base({});

export const softwareJd = `Senior Backend Engineer (Node.js)
Company: ShopUp

We are looking for a Software Engineer to join our logistics platform team in Dhaka.

Responsibilities:
- Design, build and maintain scalable REST APIs and microservices using Node.js and TypeScript
- Work with PostgreSQL and Redis to build high-performance data access layers
- Collaborate with frontend engineers working in React
- Own CI/CD pipelines, Docker images and deployments on AWS

Requirements:
- 3+ years of experience in backend development
- Strong knowledge of Node.js, TypeScript, NestJS and PostgreSQL
- Experience with Docker, AWS and CI/CD
- Familiarity with Kafka or RabbitMQ is a plus
- Experience with unit testing (Jest) and code reviews
- Strong communication skills and ability to mentor junior engineers
We are looking for a strong candidate with excellent ability to work in a fast-paced environment.`;

export const accountantJd = `Job Title: Senior Accountant
Organization: ACI Limited
Responsibilities: prepare financial statements in line with IFRS, bank reconciliation, VAT and income tax compliance, accounts payable and receivable, budgeting and variance analysis.
Requirements: MBA in Accounting, 5 years experience, proficiency in Tally, SAP and MS Excel, knowledge of IFRS and Bangladesh VAT law. CA (CC) preferred.`;
