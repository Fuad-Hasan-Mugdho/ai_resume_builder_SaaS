import type { ResumeData, TemplateId } from '@/types/resume';
import { emptyResume } from './resume';

/** Realistic, clearly fictional example resumes used for previews and "start from example". */

const engineer: ResumeData = {
  ...emptyResume('en', 'modern'),
  personal: {
    fullName: 'Tanvir Rahman',
    headline: 'Senior Software Engineer',
    email: 'tanvir.rahman@example.com',
    phone: '+880 1712-345678',
    location: 'Dhaka, Bangladesh',
    website: 'tanvir.dev',
    linkedin: 'linkedin.com/in/tanvir-rahman',
    github: 'github.com/tanvir-dev',
    photo: '',
  },
  summary:
    'Senior software engineer with 6 years of experience building fast, reliable web platforms for fintech and e-commerce. Strong in TypeScript, React and Node.js, with a track record of shipping features used by millions of customers and mentoring growing teams.',
  experience: [
    {
      id: 'e1', position: 'Senior Software Engineer', company: 'Kite Payments Ltd.', location: 'Dhaka', startDate: '2022-03', endDate: '', current: true,
      bullets: [
        'Led a team of 5 engineers to rebuild the merchant dashboard in Next.js, cutting average page load time from 4.1s to 1.3s',
        'Designed an event-driven settlement service in Node.js and PostgreSQL that processes 1.2M transactions per day',
        'Introduced automated testing and CI pipelines, reducing production incidents by 38% within two quarters',
        'Mentored 4 junior developers through structured code reviews and weekly pairing sessions',
      ],
    },
    {
      id: 'e2', position: 'Software Engineer', company: 'ShopBD', location: 'Dhaka', startDate: '2019-07', endDate: '2022-02', current: false,
      bullets: [
        'Built the checkout and order-tracking flows in React used by 300k monthly customers',
        'Integrated bKash and Nagad payment gateways, increasing successful payments by 22%',
        'Optimised slow SQL queries and added Redis caching, lowering API response time by 45%',
      ],
    },
  ],
  education: [
    { id: 'ed1', institution: 'Bangladesh University of Engineering and Technology (BUET)', degree: 'B.Sc. in Engineering', field: 'Computer Science and Engineering', location: 'Dhaka', startDate: '2015', endDate: '2019', grade: 'CGPA 3.71 / 4.00', details: '' },
  ],
  skills: [
    { id: 's1', name: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL'] },
    { id: 's2', name: 'Frameworks', items: ['React', 'Next.js', 'Node.js', 'NestJS', 'Express'] },
    { id: 's3', name: 'Cloud & Tools', items: ['PostgreSQL', 'Redis', 'Docker', 'AWS', 'GitHub Actions'] },
  ],
  projects: [
    { id: 'p1', name: 'OpenTaka', role: 'Creator', url: 'opentaka.dev', repoUrl: 'github.com/tanvir-dev/opentaka', technologies: ['TypeScript', 'React Native'], bullets: ['Open-source personal finance app with 8k+ downloads and 600 GitHub stars'] },
  ],
  certifications: [
    { id: 'c1', name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: '2023-05', url: '' },
  ],
  awards: [
    { id: 'a1', title: 'Champion, ICT Division Hackathon', issuer: 'Government of Bangladesh', date: '2018', description: '' },
  ],
  languages: [
    { id: 'l1', name: 'Bangla', level: 'Native' },
    { id: 'l2', name: 'English', level: 'Professional' },
  ],
};

const graduate: ResumeData = {
  ...emptyResume('en', 'classic'),
  personal: {
    fullName: 'Nusrat Jahan',
    headline: 'Business Graduate · Aspiring Marketing Analyst',
    email: 'nusrat.jahan@example.com',
    phone: '+880 1819-223344',
    location: 'Chattogram, Bangladesh',
    website: '',
    linkedin: 'linkedin.com/in/nusrat-jahan',
    github: '',
    photo: '',
  },
  summary:
    'Recent BBA graduate in Marketing with hands-on experience in digital campaigns, market research and data analysis. Comfortable turning survey data into clear insights using Excel and Power BI, and eager to grow as a marketing analyst in a fast-moving team.',
  experience: [
    {
      id: 'g1', position: 'Marketing Intern', company: 'Pran-RFL Group', location: 'Dhaka', startDate: '2024-06', endDate: '2024-11', current: false,
      bullets: [
        'Analysed survey responses from 1,200 retailers and presented findings to the brand team',
        'Created weekly social media performance reports in Excel and Power BI',
        'Coordinated two product sampling campaigns across 15 supermarkets in Chattogram',
      ],
    },
  ],
  education: [
    { id: 'g2', institution: 'University of Chittagong', degree: 'Bachelor of Business Administration (BBA)', field: 'Marketing', location: 'Chattogram', startDate: '2020', endDate: '2024', grade: 'CGPA 3.62 / 4.00', details: 'Thesis: Consumer trust in mobile financial services' },
    { id: 'g3', institution: 'Chittagong College', degree: 'Higher Secondary Certificate (HSC)', field: 'Business Studies', location: 'Chattogram', startDate: '2017', endDate: '2019', grade: 'GPA 5.00', details: '' },
  ],
  skills: [
    { id: 'g4', name: 'Skills', items: ['Market Research', 'Digital Marketing', 'Excel', 'Power BI', 'Canva', 'Presentation'] },
  ],
  projects: [
    { id: 'g5', name: 'Campus Brand Ambassador Programme', role: 'Team Lead', url: '', repoUrl: '', technologies: [], bullets: ['Recruited and led 12 ambassadors, growing event sign-ups by 40% in one semester'] },
  ],
  certifications: [
    { id: 'g6', name: 'Google Digital Marketing & E-commerce', issuer: 'Google / Coursera', date: '2024-02', url: '' },
  ],
  awards: [],
  languages: [
    { id: 'g7', name: 'Bangla', level: 'Native' },
    { id: 'g8', name: 'English', level: 'Fluent' },
  ],
};

const banglaAccountant: ResumeData = {
  ...emptyResume('bn', 'executive'),
  personal: {
    fullName: 'মোঃ আরিফ হোসেন',
    headline: 'সিনিয়র অ্যাকাউন্টস অফিসার',
    email: 'arif.hossain@example.com',
    phone: '০১৯১১-৫৫৬৬৭৭',
    location: 'মিরপুর, ঢাকা',
    website: '',
    linkedin: '',
    github: '',
    photo: '',
  },
  summary:
    'হিসাবরক্ষণ ও আর্থিক প্রতিবেদন তৈরিতে ৫ বছরের অভিজ্ঞ একজন দায়িত্বশীল পেশাজীবী। ভ্যাট ও ট্যাক্স রিটার্ন, ব্যাংক রিকনসিলিয়েশন এবং Tally ও Excel ব্যবহারে দক্ষ। নির্ভুল কাজ ও সময়মতো প্রতিবেদন জমা দেওয়ার মাধ্যমে প্রতিষ্ঠানের আর্থিক শৃঙ্খলা বজায় রাখতে প্রতিশ্রুতিবদ্ধ।',
  experience: [
    {
      id: 'b1', position: 'সিনিয়র অ্যাকাউন্টস অফিসার', company: 'আলম টেক্সটাইল লিমিটেড', location: 'গাজীপুর', startDate: '2021-01', endDate: '', current: true,
      bullets: [
        'মাসিক আর্থিক প্রতিবেদন ও ব্যালান্স শিট প্রস্তুত করে ব্যবস্থাপনা পর্ষদে উপস্থাপন',
        'ভ্যাট ও আয়কর রিটার্ন নির্ধারিত সময়ে দাখিল নিশ্চিত করা',
        'ব্যাংক রিকনসিলিয়েশন প্রক্রিয়া সহজ করে প্রতি মাসে দুই কর্মদিবস সময় সাশ্রয়',
      ],
    },
    {
      id: 'b2', position: 'অ্যাকাউন্টস অফিসার', company: 'নিউ এরা ট্রেডিং', location: 'ঢাকা', startDate: '2019-02', endDate: '2020-12', current: false,
      bullets: ['দৈনিক লেনদেন Tally সফটওয়্যারে হালনাগাদ রাখা', 'সরবরাহকারীদের বিল যাচাই ও পরিশোধ ব্যবস্থাপনা'],
    },
  ],
  education: [
    { id: 'b3', institution: 'জাতীয় বিশ্ববিদ্যালয়', degree: 'এম.কম', field: 'হিসাববিজ্ঞান', location: 'ঢাকা', startDate: '2016', endDate: '2018', grade: 'প্রথম শ্রেণি', details: '' },
  ],
  skills: [
    { id: 'b4', name: 'দক্ষতা', items: ['Tally ERP', 'MS Excel', 'ভ্যাট ও ট্যাক্স', 'ব্যাংক রিকনসিলিয়েশন', 'আর্থিক প্রতিবেদন'] },
  ],
  projects: [],
  certifications: [{ id: 'b5', name: 'প্রফেশনাল ডিপ্লোমা ইন অ্যাকাউন্টিং', issuer: 'ICAB', date: '2020', url: '' }],
  awards: [],
  languages: [
    { id: 'b6', name: 'বাংলা', level: 'মাতৃভাষা' },
    { id: 'b7', name: 'ইংরেজি', level: 'ভালো' },
  ],
};

export const SAMPLE_RESUMES = { engineer, graduate, banglaAccountant };

export function sampleFor(template: TemplateId, accentColor?: string): ResumeData {
  const base = template === 'classic' || template === 'compact' || template === 'minimal' ? graduate : engineer;
  return { ...base, design: { ...base.design, template, ...(accentColor ? { accentColor } : {}) } };
}
