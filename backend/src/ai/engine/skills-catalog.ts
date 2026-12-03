/**
 * Role catalogue for the Bangladesh job market: technical + soft skills,
 * related titles and aliases (English and common Bangla role names).
 */
import { clean, termRegex } from './text';

export type RoleFamily =
  | 'software'
  | 'data'
  | 'design'
  | 'product'
  | 'marketing'
  | 'sales'
  | 'support'
  | 'hr'
  | 'finance'
  | 'education'
  | 'health'
  | 'engineering'
  | 'operations'
  | 'admin'
  | 'development'
  | 'garments'
  | 'writing';

export interface RoleProfile {
  id: string;
  title: string;
  titleBn: string;
  family: RoleFamily;
  aliases: string[];
  technical: string[];
  soft: string[];
  jobTitles: string[];
}

export interface FamilyFocus {
  /** Noun-phrase strengths, used as "with a focus on {x}" / "experienced in {x}". */
  en: string[];
  /** Value statements, used as "committed to {x}". */
  value: string[];
  bn: string[];
  bnValue: string[];
}

export const FAMILY_FOCUS: Record<RoleFamily, FamilyFocus> = {
  software: {
    en: ['building reliable, maintainable software', 'turning product requirements into well-tested features', 'clean code and thoughtful system design', 'shipping scalable web applications'],
    value: ['writing code that is easy to maintain and extend', 'delivering stable releases on schedule', 'building products that users enjoy', 'continuous learning and solid engineering practices'],
    bn: ['নির্ভরযোগ্য ও রক্ষণাবেক্ষণযোগ্য সফটওয়্যার তৈরি', 'প্রয়োজনীয়তাকে ভালোভাবে পরীক্ষিত ফিচারে রূপ দেওয়া', 'পরিচ্ছন্ন কোড ও সুচিন্তিত সিস্টেম ডিজাইন'],
    bnValue: ['মানসম্মত ও সময়মতো ডেলিভারি', 'ব্যবহারকারীবান্ধব পণ্য তৈরি', 'নিয়মিত শেখা ও ভালো ইঞ্জিনিয়ারিং চর্চা'],
  },
  data: {
    en: ['turning raw data into clear, actionable insight', 'building dashboards and reports that decision-makers rely on', 'statistical analysis and data storytelling', 'data modelling and experimentation'],
    value: ['helping teams make decisions backed by evidence', 'accurate, well-documented analysis', 'making complex data easy to understand', 'practical, business-focused insight'],
    bn: ['কাঁচা ডেটা থেকে কার্যকর অন্তর্দৃষ্টি বের করা', 'সিদ্ধান্ত গ্রহণে সহায়ক ড্যাশবোর্ড ও রিপোর্ট তৈরি', 'পরিসংখ্যানগত বিশ্লেষণ ও ডেটা উপস্থাপন'],
    bnValue: ['তথ্যভিত্তিক সিদ্ধান্ত গ্রহণে সহায়তা', 'নির্ভুল ও সুসংগঠিত বিশ্লেষণ', 'জটিল ডেটাকে সহজভাবে উপস্থাপন'],
  },
  design: {
    en: ['user-centred design and visual storytelling', 'crafting intuitive, accessible interfaces', 'brand-consistent visual design', 'research-driven design decisions'],
    value: ['designs that are both beautiful and usable', 'close collaboration with developers and stakeholders', 'consistent, accessible user experiences', 'clear visual communication'],
    bn: ['ব্যবহারকারীকেন্দ্রিক ডিজাইন', 'সহজ ও আকর্ষণীয় ইন্টারফেস তৈরি', 'ব্র্যান্ডের সাথে সামঞ্জস্যপূর্ণ ভিজ্যুয়াল ডিজাইন'],
    bnValue: ['সুন্দর ও ব্যবহারযোগ্য ডিজাইন', 'ডেভেলপার ও স্টেকহোল্ডারদের সাথে ঘনিষ্ঠ সমন্বয়', 'স্পষ্ট ভিজ্যুয়াল যোগাযোগ'],
  },
  product: {
    en: ['aligning teams around clear priorities and roadmaps', 'delivering projects on time and within scope', 'translating business goals into actionable plans', 'stakeholder management and structured delivery'],
    value: ['predictable delivery and transparent communication', 'outcomes that matter to customers and the business', 'keeping cross-functional teams focused', 'data-informed prioritisation'],
    bn: ['স্পষ্ট অগ্রাধিকার ও রোডম্যাপ নির্ধারণ', 'সময়মতো ও নির্ধারিত পরিসরে প্রকল্প সম্পন্ন করা', 'ব্যবসায়িক লক্ষ্যকে কার্যকর পরিকল্পনায় রূপ দেওয়া'],
    bnValue: ['স্বচ্ছ যোগাযোগ ও নির্ভরযোগ্য ডেলিভারি', 'গ্রাহক ও প্রতিষ্ঠানের জন্য অর্থবহ ফলাফল', 'বিভিন্ন টিমের মধ্যে সমন্বয়'],
  },
  marketing: {
    en: ['planning and running campaigns that grow reach and revenue', 'brand building across digital and offline channels', 'audience research and performance marketing', 'content-led growth and campaign analytics'],
    value: ['measurable, data-backed marketing', 'building brands customers trust', 'creative ideas grounded in audience insight', 'growing qualified leads and conversions'],
    bn: ['রিচ ও বিক্রি বাড়ানোর মতো ক্যাম্পেইন পরিকল্পনা ও বাস্তবায়ন', 'ডিজিটাল ও অফলাইন চ্যানেলে ব্র্যান্ড তৈরি', 'অডিয়েন্স রিসার্চ ও পারফরম্যান্স মার্কেটিং'],
    bnValue: ['পরিমাপযোগ্য ও তথ্যভিত্তিক মার্কেটিং', 'গ্রাহকের আস্থা অর্জনকারী ব্র্যান্ড তৈরি', 'সৃজনশীল কিন্তু ফলাফলমুখী উদ্যোগ'],
  },
  sales: {
    en: ['building client relationships and closing deals', 'pipeline management and consistent target achievement', 'consultative selling and account growth', 'market development and negotiation'],
    value: ['long-term client relationships', 'consistently meeting and exceeding targets', 'understanding customer needs before selling', 'growing revenue in competitive markets'],
    bn: ['ক্লায়েন্টের সাথে সম্পর্ক তৈরি ও বিক্রয় সম্পন্ন করা', 'নিয়মিত টার্গেট অর্জন', 'নতুন বাজার তৈরি ও দরকষাকষি'],
    bnValue: ['দীর্ঘমেয়াদি ক্লায়েন্ট সম্পর্ক', 'ধারাবাহিকভাবে লক্ষ্য অর্জন', 'গ্রাহকের প্রয়োজন বুঝে সমাধান দেওয়া'],
  },
  support: {
    en: ['resolving customer issues quickly and courteously', 'clear communication across phone, email and chat', 'customer retention and service quality', 'handling high volumes without losing the personal touch'],
    value: ['customers who feel heard and helped', 'first-contact resolution and service quality', 'calm, empathetic problem-solving', 'turning complaints into loyalty'],
    bn: ['দ্রুত ও সৌজন্যের সাথে গ্রাহকের সমস্যা সমাধান', 'ফোন, ইমেইল ও চ্যাটে স্পষ্ট যোগাযোগ', 'গ্রাহক সন্তুষ্টি ও সেবার মান বজায় রাখা'],
    bnValue: ['গ্রাহকের সন্তুষ্টি', 'ধৈর্যশীল ও সহমর্মী সমস্যা সমাধান', 'মানসম্মত সেবা'],
  },
  hr: {
    en: ['end-to-end recruitment and employee relations', 'building fair, compliant HR processes', 'talent acquisition and onboarding', 'performance management and employee engagement'],
    value: ['a positive, fair workplace culture', 'hiring the right people for the right roles', 'compliance with Bangladesh Labour Law and company policy', 'employee growth and retention'],
    bn: ['সম্পূর্ণ নিয়োগ প্রক্রিয়া ও কর্মী সম্পর্ক ব্যবস্থাপনা', 'ন্যায্য ও নিয়মসম্মত এইচআর প্রক্রিয়া তৈরি', 'কর্মী মূল্যায়ন ও সম্পৃক্ততা'],
    bnValue: ['ইতিবাচক কর্মপরিবেশ', 'সঠিক পদে সঠিক মানুষ নিয়োগ', 'শ্রম আইন ও নীতিমালা মেনে চলা'],
  },
  finance: {
    en: ['accurate financial reporting and reconciliation', 'budgeting, compliance and internal controls', 'financial analysis that supports sound decisions', 'tax, VAT and audit readiness'],
    value: ['accuracy, integrity and timely reporting', 'strong internal controls and compliance', 'clear numbers that management can act on', 'disciplined cost and cash management'],
    bn: ['নির্ভুল আর্থিক প্রতিবেদন ও হিসাব মিলানো', 'বাজেট, কমপ্লায়েন্স ও অভ্যন্তরীণ নিয়ন্ত্রণ', 'ভ্যাট, ট্যাক্স ও অডিট প্রস্তুতি'],
    bnValue: ['নির্ভুলতা, সততা ও সময়মতো রিপোর্টিং', 'শক্তিশালী অভ্যন্তরীণ নিয়ন্ত্রণ', 'ব্যবস্থাপনার সিদ্ধান্তে সহায়ক তথ্য'],
  },
  education: {
    en: ['student-centred teaching and lesson planning', 'creating engaging, inclusive classrooms', 'assessment design and student progress tracking', 'curriculum delivery and mentoring'],
    value: ['helping every student reach their potential', 'a supportive, disciplined learning environment', 'close communication with parents and colleagues', 'continuous improvement in teaching practice'],
    bn: ['শিক্ষার্থীকেন্দ্রিক পাঠদান ও পাঠ পরিকল্পনা', 'আকর্ষণীয় ও অন্তর্ভুক্তিমূলক শ্রেণিকক্ষ তৈরি', 'মূল্যায়ন ও শিক্ষার্থীর অগ্রগতি পর্যবেক্ষণ'],
    bnValue: ['প্রত্যেক শিক্ষার্থীর সম্ভাবনা বিকাশ', 'সহায়ক ও শৃঙ্খলাপূর্ণ শিক্ষার পরিবেশ', 'অভিভাবক ও সহকর্মীদের সাথে নিবিড় যোগাযোগ'],
  },
  health: {
    en: ['safe, compassionate patient care', 'accurate clinical assessment and documentation', 'working closely with multidisciplinary teams', 'evidence-based practice and patient education'],
    value: ['patient safety and dignity', 'high standards of clinical care', 'calm, reliable work under pressure', 'clear communication with patients and families'],
    bn: ['নিরাপদ ও সহমর্মী রোগীসেবা', 'নির্ভুল ক্লিনিক্যাল মূল্যায়ন ও নথিভুক্তি', 'বহুমুখী স্বাস্থ্যসেবা দলের সাথে সমন্বয়'],
    bnValue: ['রোগীর নিরাপত্তা ও মর্যাদা', 'উচ্চমানের চিকিৎসাসেবা', 'চাপের মধ্যেও শান্ত ও নির্ভরযোগ্য কাজ'],
  },
  engineering: {
    en: ['safe, cost-effective design and site execution', 'technical drawings, estimation and quality control', 'delivering projects to specification and schedule', 'compliance with codes and safety standards'],
    value: ['quality, safety and on-time delivery', 'practical solutions that respect budget and code', 'careful planning and supervision', 'coordination between design and execution teams'],
    bn: ['নিরাপদ ও সাশ্রয়ী ডিজাইন এবং সাইট বাস্তবায়ন', 'টেকনিক্যাল ড্রয়িং, প্রাক্কলন ও মাননিয়ন্ত্রণ', 'নির্ধারিত মান ও সময়ে প্রকল্প সম্পন্ন করা'],
    bnValue: ['মান, নিরাপত্তা ও সময়মতো কাজ শেষ করা', 'বাজেট ও নীতিমালা মেনে বাস্তবসম্মত সমাধান', 'সুষ্ঠু পরিকল্পনা ও তদারকি'],
  },
  operations: {
    en: ['efficient operations and process improvement', 'supply chain coordination and inventory control', 'vendor management and cost control', 'keeping day-to-day operations running smoothly'],
    value: ['lean, well-documented processes', 'on-time delivery at the right cost', 'clear coordination between teams and vendors', 'continuous operational improvement'],
    bn: ['দক্ষ অপারেশন ও প্রক্রিয়া উন্নয়ন', 'সাপ্লাই চেইন সমন্বয় ও ইনভেন্টরি নিয়ন্ত্রণ', 'ভেন্ডর ব্যবস্থাপনা ও ব্যয় নিয়ন্ত্রণ'],
    bnValue: ['সুশৃঙ্খল ও কার্যকর প্রক্রিয়া', 'সঠিক খরচে সময়মতো ডেলিভারি', 'টিম ও ভেন্ডরের মধ্যে সুষ্ঠু সমন্বয়'],
  },
  admin: {
    en: ['organised office administration and documentation', 'coordinating schedules, meetings and logistics', 'record keeping and correspondence', 'supporting management with reliable follow-through'],
    value: ['accuracy, confidentiality and reliability', 'keeping offices organised and running smoothly', 'prompt, professional communication', 'well-maintained records and processes'],
    bn: ['সুসংগঠিত অফিস প্রশাসন ও নথি ব্যবস্থাপনা', 'সভা, সময়সূচি ও লজিস্টিকস সমন্বয়', 'রেকর্ড সংরক্ষণ ও চিঠিপত্র ব্যবস্থাপনা'],
    bnValue: ['নির্ভুলতা, গোপনীয়তা ও নির্ভরযোগ্যতা', 'সুশৃঙ্খল অফিস পরিচালনা', 'দ্রুত ও পেশাদার যোগাযোগ'],
  },
  development: {
    en: ['community-focused programme delivery', 'monitoring, evaluation and donor reporting', 'stakeholder engagement and field coordination', 'project cycle management in the development sector'],
    value: ['measurable impact for the communities served', 'transparent, donor-compliant reporting', 'inclusive and participatory approaches', 'strong partnerships with local stakeholders'],
    bn: ['কমিউনিটিভিত্তিক কর্মসূচি বাস্তবায়ন', 'মনিটরিং, মূল্যায়ন ও দাতা সংস্থার রিপোর্টিং', 'স্টেকহোল্ডার সম্পৃক্ততা ও মাঠপর্যায়ের সমন্বয়'],
    bnValue: ['সুবিধাভোগী জনগোষ্ঠীর জন্য পরিমাপযোগ্য পরিবর্তন', 'স্বচ্ছ ও নিয়মসম্মত রিপোর্টিং', 'স্থানীয় অংশীদারদের সাথে দৃঢ় সম্পর্ক'],
  },
  garments: {
    en: ['buyer communication and order follow-up', 'costing, sampling and production planning', 'on-time shipment in the RMG sector', 'quality and compliance across the supply chain'],
    value: ['on-time, right-first-time shipments', 'strong, trusted buyer relationships', 'tight coordination between merchandising, production and QA', 'cost-conscious, compliant sourcing'],
    bn: ['বায়ার যোগাযোগ ও অর্ডার ফলো-আপ', 'কস্টিং, স্যাম্পলিং ও প্রোডাকশন পরিকল্পনা', 'আরএমজি খাতে সময়মতো শিপমেন্ট'],
    bnValue: ['সময়মতো ও নির্ভুল শিপমেন্ট', 'বায়ারের সাথে আস্থার সম্পর্ক', 'মার্চেন্ডাইজিং, প্রোডাকশন ও কিউএ-র মধ্যে সমন্বয়'],
  },
  writing: {
    en: ['clear, engaging writing for web and print', 'SEO-friendly content and editorial planning', 'adapting tone for different audiences', 'research-backed storytelling'],
    value: ['content that informs, engages and converts', 'meeting deadlines without compromising quality', 'a consistent brand voice', 'accuracy and careful editing'],
    bn: ['ওয়েব ও প্রিন্টের জন্য স্পষ্ট ও আকর্ষণীয় লেখা', 'এসইও-বান্ধব কনটেন্ট ও সম্পাদকীয় পরিকল্পনা', 'বিভিন্ন পাঠকের জন্য উপযুক্ত ভাষা ব্যবহার'],
    bnValue: ['তথ্যবহুল ও আকর্ষণীয় কনটেন্ট', 'মান বজায় রেখে সময়মতো কাজ', 'ধারাবাহিক ব্র্যান্ড ভয়েস'],
  },
};

const SOFT_TECH = ['Problem Solving', 'Communication', 'Teamwork', 'Time Management', 'Critical Thinking', 'Adaptability', 'Attention to Detail'];

export const ROLES: RoleProfile[] = [
  {
    id: 'software-engineer', title: 'Software Engineer', titleBn: 'সফটওয়্যার ইঞ্জিনিয়ার', family: 'software',
    aliases: ['software engineer', 'software developer', 'programmer', 'developer', 'sde', 'swe', 'application developer', 'সফটওয়্যার ইঞ্জিনিয়ার', 'সফটওয়্যার ডেভেলপার', 'প্রোগ্রামার'],
    technical: ['JavaScript', 'TypeScript', 'Python', 'Java', 'Git', 'REST APIs', 'SQL', 'Data Structures', 'Algorithms', 'Object-Oriented Programming', 'Unit Testing', 'Docker', 'Linux', 'System Design', 'Agile', 'CI/CD'],
    soft: SOFT_TECH,
    jobTitles: ['Software Engineer', 'Software Developer', 'Senior Software Engineer', 'Full Stack Developer', 'Backend Engineer', 'Associate Software Engineer', 'Application Developer'],
  },
  {
    id: 'frontend-developer', title: 'Frontend Developer', titleBn: 'ফ্রন্টএন্ড ডেভেলপার', family: 'software',
    aliases: ['frontend developer', 'front end developer', 'front-end developer', 'frontend engineer', 'front-end engineer', 'react developer', 'web developer', 'ui developer', 'angular developer', 'vue developer', 'ফ্রন্টএন্ড ডেভেলপার', 'ওয়েব ডেভেলপার'],
    technical: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Redux', 'Tailwind CSS', 'Responsive Design', 'REST APIs', 'Git', 'Web Performance', 'Accessibility', 'Jest', 'Vue.js', 'Figma'],
    soft: SOFT_TECH,
    jobTitles: ['Frontend Developer', 'Frontend Engineer', 'React Developer', 'UI Engineer', 'Web Developer', 'JavaScript Developer', 'Full Stack Developer'],
  },
  {
    id: 'backend-developer', title: 'Backend Developer', titleBn: 'ব্যাকএন্ড ডেভেলপার', family: 'software',
    aliases: ['backend developer', 'back end developer', 'back-end developer', 'backend engineer', 'node developer', 'node.js developer', 'php developer', 'laravel developer', 'django developer', 'java developer', 'python developer', '.net developer', 'golang developer', 'ব্যাকএন্ড ডেভেলপার'],
    technical: ['Node.js', 'TypeScript', 'NestJS', 'Express.js', 'Python', 'Django', 'PHP', 'Laravel', 'Java', 'Spring Boot', 'REST APIs', 'GraphQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Microservices', 'AWS'],
    soft: SOFT_TECH,
    jobTitles: ['Backend Developer', 'Backend Engineer', 'API Developer', 'Node.js Developer', 'Software Engineer (Backend)', 'Platform Engineer'],
  },
  {
    id: 'fullstack-developer', title: 'Full Stack Developer', titleBn: 'ফুল স্ট্যাক ডেভেলপার', family: 'software',
    aliases: ['full stack developer', 'fullstack developer', 'full-stack developer', 'full stack engineer', 'mern stack developer', 'mern developer', 'mean stack developer', 'ফুল স্ট্যাক ডেভেলপার'],
    technical: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'REST APIs', 'GraphQL', 'HTML', 'CSS', 'Tailwind CSS', 'Docker', 'Git', 'AWS'],
    soft: SOFT_TECH,
    jobTitles: ['Full Stack Developer', 'Full Stack Engineer', 'MERN Stack Developer', 'Software Engineer', 'Web Application Developer'],
  },
  {
    id: 'mobile-developer', title: 'Mobile App Developer', titleBn: 'মোবাইল অ্যাপ ডেভেলপার', family: 'software',
    aliases: ['mobile developer', 'mobile app developer', 'android developer', 'ios developer', 'flutter developer', 'react native developer', 'app developer', 'মোবাইল অ্যাপ ডেভেলপার', 'অ্যান্ড্রয়েড ডেভেলপার'],
    technical: ['Flutter', 'Dart', 'Kotlin', 'Java', 'Swift', 'React Native', 'Android SDK', 'iOS', 'Firebase', 'REST APIs', 'State Management', 'Git', 'Play Store Publishing', 'App Store Publishing', 'SQLite'],
    soft: SOFT_TECH,
    jobTitles: ['Mobile App Developer', 'Android Developer', 'iOS Developer', 'Flutter Developer', 'React Native Developer'],
  },
  {
    id: 'devops-engineer', title: 'DevOps Engineer', titleBn: 'ডেভঅপস ইঞ্জিনিয়ার', family: 'software',
    aliases: ['devops engineer', 'devops', 'site reliability engineer', 'sre', 'cloud engineer', 'infrastructure engineer', 'system administrator', 'sysadmin', 'network engineer', 'ডেভঅপস ইঞ্জিনিয়ার'],
    technical: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Terraform', 'Ansible', 'CI/CD', 'Jenkins', 'GitHub Actions', 'Nginx', 'Bash', 'Prometheus', 'Grafana', 'Networking', 'Monitoring'],
    soft: ['Problem Solving', 'Ownership', 'Communication', 'Calm Under Pressure', 'Documentation', 'Collaboration'],
    jobTitles: ['DevOps Engineer', 'Site Reliability Engineer', 'Cloud Engineer', 'Platform Engineer', 'Infrastructure Engineer', 'System Administrator'],
  },
  {
    id: 'qa-engineer', title: 'QA Engineer', titleBn: 'কিউএ ইঞ্জিনিয়ার', family: 'software',
    aliases: ['qa engineer', 'sqa engineer', 'software tester', 'test engineer', 'quality assurance engineer', 'automation tester', 'qa analyst', 'sdet', 'কিউএ ইঞ্জিনিয়ার', 'সফটওয়্যার টেস্টার'],
    technical: ['Manual Testing', 'Test Automation', 'Selenium', 'Cypress', 'Playwright', 'Test Cases', 'Bug Tracking', 'Jira', 'API Testing', 'Postman', 'Regression Testing', 'Performance Testing', 'SQL', 'Agile', 'JMeter'],
    soft: ['Attention to Detail', 'Analytical Thinking', 'Communication', 'Curiosity', 'Documentation', 'Teamwork'],
    jobTitles: ['QA Engineer', 'SQA Engineer', 'Test Automation Engineer', 'Software Tester', 'QA Analyst', 'SDET'],
  },
  {
    id: 'data-analyst', title: 'Data Analyst', titleBn: 'ডেটা অ্যানালিস্ট', family: 'data',
    aliases: ['data analyst', 'business intelligence analyst', 'bi analyst', 'reporting analyst', 'mis executive', 'mis analyst', 'analytics', 'ডেটা অ্যানালিস্ট', 'ডাটা অ্যানালিস্ট'],
    technical: ['SQL', 'Excel', 'Power BI', 'Tableau', 'Python', 'Pandas', 'Data Visualization', 'Data Cleaning', 'Statistics', 'Dashboards', 'Google Sheets', 'Looker Studio', 'A/B Testing', 'Reporting'],
    soft: ['Analytical Thinking', 'Attention to Detail', 'Storytelling', 'Communication', 'Business Acumen', 'Curiosity'],
    jobTitles: ['Data Analyst', 'Business Intelligence Analyst', 'Reporting Analyst', 'MIS Executive', 'Insights Analyst', 'Junior Data Scientist'],
  },
  {
    id: 'data-scientist', title: 'Data Scientist', titleBn: 'ডেটা সায়েন্টিস্ট', family: 'data',
    aliases: ['data scientist', 'data science', 'ডেটা সায়েন্টিস্ট'],
    technical: ['Python', 'R', 'SQL', 'Machine Learning', 'Statistics', 'Pandas', 'NumPy', 'Scikit-learn', 'Data Visualization', 'Feature Engineering', 'A/B Testing', 'Jupyter', 'Deep Learning', 'Big Data', 'Spark'],
    soft: ['Analytical Thinking', 'Problem Solving', 'Communication', 'Curiosity', 'Business Acumen', 'Storytelling'],
    jobTitles: ['Data Scientist', 'Senior Data Scientist', 'Machine Learning Engineer', 'Data Analyst', 'Research Scientist'],
  },
  {
    id: 'ml-engineer', title: 'Machine Learning Engineer', titleBn: 'মেশিন লার্নিং ইঞ্জিনিয়ার', family: 'data',
    aliases: ['machine learning engineer', 'ml engineer', 'ai engineer', 'deep learning engineer', 'nlp engineer', 'computer vision engineer', 'মেশিন লার্নিং ইঞ্জিনিয়ার'],
    technical: ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'NLP', 'Computer Vision', 'MLOps', 'Docker', 'SQL', 'Model Deployment', 'Hugging Face', 'Data Pipelines', 'AWS'],
    soft: ['Problem Solving', 'Research Mindset', 'Communication', 'Collaboration', 'Curiosity', 'Ownership'],
    jobTitles: ['Machine Learning Engineer', 'AI Engineer', 'Data Scientist', 'NLP Engineer', 'Computer Vision Engineer', 'MLOps Engineer'],
  },
  {
    id: 'ui-ux-designer', title: 'UI/UX Designer', titleBn: 'ইউআই/ইউএক্স ডিজাইনার', family: 'design',
    aliases: ['ui/ux designer', 'ui ux designer', 'ux designer', 'ui designer', 'product designer', 'interaction designer', 'ux researcher', 'web designer', 'ইউআই/ইউএক্স ডিজাইনার', 'ইউএক্স ডিজাইনার'],
    technical: ['Figma', 'Adobe XD', 'Wireframing', 'Prototyping', 'User Research', 'Usability Testing', 'Design Systems', 'Information Architecture', 'Interaction Design', 'Visual Design', 'Responsive Design', 'Accessibility', 'User Flows', 'HTML', 'CSS'],
    soft: ['Empathy', 'Communication', 'Collaboration', 'Creativity', 'Presentation', 'Attention to Detail'],
    jobTitles: ['UI/UX Designer', 'Product Designer', 'UX Designer', 'UI Designer', 'UX Researcher', 'Interaction Designer'],
  },
  {
    id: 'graphic-designer', title: 'Graphic Designer', titleBn: 'গ্রাফিক ডিজাইনার', family: 'design',
    aliases: ['graphic designer', 'visual designer', 'motion designer', 'motion graphics designer', 'creative designer', 'video editor', 'illustrator', 'গ্রাফিক ডিজাইনার', 'গ্রাফিক্স ডিজাইনার'],
    technical: ['Adobe Photoshop', 'Adobe Illustrator', 'Adobe InDesign', 'Adobe After Effects', 'Adobe Premiere Pro', 'Canva', 'Figma', 'Branding', 'Typography', 'Layout Design', 'Social Media Design', 'Print Design', 'Motion Graphics', 'Color Theory'],
    soft: ['Creativity', 'Attention to Detail', 'Time Management', 'Communication', 'Receptiveness to Feedback', 'Collaboration'],
    jobTitles: ['Graphic Designer', 'Visual Designer', 'Senior Graphic Designer', 'Motion Graphics Designer', 'Creative Designer', 'Brand Designer'],
  },
  {
    id: 'product-manager', title: 'Product Manager', titleBn: 'প্রোডাক্ট ম্যানেজার', family: 'product',
    aliases: ['product manager', 'product owner', 'associate product manager', 'apm', 'pm', 'প্রোডাক্ট ম্যানেজার'],
    technical: ['Product Roadmapping', 'Product Strategy', 'User Stories', 'Agile', 'Scrum', 'Jira', 'Market Research', 'A/B Testing', 'Product Analytics', 'Wireframing', 'Prioritization', 'Go-to-Market Strategy', 'SQL', 'Stakeholder Management'],
    soft: ['Leadership', 'Communication', 'Decision Making', 'Strategic Thinking', 'Empathy', 'Negotiation'],
    jobTitles: ['Product Manager', 'Product Owner', 'Associate Product Manager', 'Senior Product Manager', 'Technical Product Manager'],
  },
  {
    id: 'project-manager', title: 'Project Manager', titleBn: 'প্রজেক্ট ম্যানেজার', family: 'product',
    aliases: ['project manager', 'project coordinator', 'scrum master', 'program manager', 'project officer', 'delivery manager', 'প্রজেক্ট ম্যানেজার', 'প্রকল্প ব্যবস্থাপক', 'প্রকল্প সমন্বয়কারী'],
    technical: ['Project Management', 'Project Planning', 'Risk Management', 'Budgeting', 'Agile', 'Scrum', 'Jira', 'MS Project', 'Stakeholder Management', 'Resource Planning', 'Gantt Charts', 'Reporting', 'PMP', 'Change Management'],
    soft: ['Leadership', 'Communication', 'Negotiation', 'Problem Solving', 'Organization', 'Decision Making'],
    jobTitles: ['Project Manager', 'Project Coordinator', 'Scrum Master', 'Program Manager', 'Delivery Manager', 'Project Officer'],
  },
  {
    id: 'business-analyst', title: 'Business Analyst', titleBn: 'বিজনেস অ্যানালিস্ট', family: 'product',
    aliases: ['business analyst', 'ba', 'systems analyst', 'business systems analyst', 'বিজনেস অ্যানালিস্ট'],
    technical: ['Requirements Gathering', 'Business Process Modeling', 'BRD', 'User Stories', 'UML', 'SQL', 'Excel', 'Power BI', 'Jira', 'Gap Analysis', 'Stakeholder Management', 'Process Improvement', 'Documentation', 'UAT'],
    soft: ['Analytical Thinking', 'Communication', 'Facilitation', 'Problem Solving', 'Attention to Detail', 'Negotiation'],
    jobTitles: ['Business Analyst', 'Systems Analyst', 'Product Analyst', 'Business Systems Analyst', 'Process Analyst'],
  },
  {
    id: 'marketing-executive', title: 'Marketing Executive', titleBn: 'মার্কেটিং এক্সিকিউটিভ', family: 'marketing',
    aliases: ['marketing executive', 'marketing officer', 'marketing manager', 'brand executive', 'brand manager', 'trade marketing', 'marketing', 'মার্কেটিং এক্সিকিউটিভ', 'মার্কেটিং অফিসার', 'বিপণন কর্মকর্তা'],
    technical: ['Marketing Strategy', 'Brand Management', 'Market Research', 'Campaign Management', 'Digital Marketing', 'Trade Marketing', 'Event Management', 'Budgeting', 'Google Analytics', 'Content Planning', 'Competitor Analysis', 'BTL Activation', 'Excel'],
    soft: ['Creativity', 'Communication', 'Negotiation', 'Teamwork', 'Strategic Thinking', 'Presentation'],
    jobTitles: ['Marketing Executive', 'Brand Executive', 'Marketing Manager', 'Assistant Brand Manager', 'Trade Marketing Officer', 'Marketing Officer'],
  },
  {
    id: 'digital-marketer', title: 'Digital Marketing Specialist', titleBn: 'ডিজিটাল মার্কেটার', family: 'marketing',
    aliases: ['digital marketer', 'digital marketing', 'digital marketing executive', 'digital marketing specialist', 'social media manager', 'social media executive', 'performance marketer', 'facebook marketer', 'ডিজিটাল মার্কেটার', 'ডিজিটাল মার্কেটিং'],
    technical: ['Facebook Ads', 'Google Ads', 'Meta Business Suite', 'Social Media Marketing', 'SEO', 'Content Marketing', 'Email Marketing', 'Google Analytics', 'Campaign Management', 'Copywriting', 'Conversion Rate Optimization', 'Canva', 'Marketing Automation', 'A/B Testing'],
    soft: ['Creativity', 'Analytical Thinking', 'Communication', 'Adaptability', 'Time Management', 'Curiosity'],
    jobTitles: ['Digital Marketing Executive', 'Digital Marketing Specialist', 'Social Media Manager', 'Performance Marketing Executive', 'Growth Marketer', 'Paid Ads Specialist'],
  },
  {
    id: 'seo-specialist', title: 'SEO Specialist', titleBn: 'এসইও স্পেশালিস্ট', family: 'marketing',
    aliases: ['seo specialist', 'seo expert', 'seo executive', 'seo analyst', 'seo', 'এসইও এক্সপার্ট', 'এসইও স্পেশালিস্ট'],
    technical: ['SEO', 'Keyword Research', 'On-Page SEO', 'Off-Page SEO', 'Technical SEO', 'Link Building', 'Google Search Console', 'Google Analytics', 'Ahrefs', 'SEMrush', 'WordPress', 'Content Optimization', 'Local SEO', 'Site Audits'],
    soft: ['Analytical Thinking', 'Attention to Detail', 'Patience', 'Communication', 'Curiosity', 'Time Management'],
    jobTitles: ['SEO Specialist', 'SEO Executive', 'SEO Analyst', 'Digital Marketing Executive', 'Content Marketing Specialist'],
  },
  {
    id: 'content-writer', title: 'Content Writer', titleBn: 'কনটেন্ট রাইটার', family: 'writing',
    aliases: ['content writer', 'copywriter', 'content creator', 'technical writer', 'blogger', 'journalist', 'editor', 'content strategist', 'কনটেন্ট রাইটার', 'কপিরাইটার', 'সাংবাদিক'],
    technical: ['Copywriting', 'Content Writing', 'SEO Writing', 'Editing', 'Proofreading', 'WordPress', 'Content Strategy', 'Research', 'Social Media Content', 'Bangla Writing', 'Storytelling', 'Grammarly', 'Content Calendar'],
    soft: ['Creativity', 'Attention to Detail', 'Time Management', 'Adaptability', 'Research', 'Communication'],
    jobTitles: ['Content Writer', 'Copywriter', 'Content Strategist', 'Technical Writer', 'Content Editor', 'Social Media Content Creator'],
  },
  {
    id: 'sales-executive', title: 'Sales Executive', titleBn: 'সেলস এক্সিকিউটিভ', family: 'sales',
    aliases: ['sales executive', 'sales officer', 'sales manager', 'sales representative', 'business development executive', 'business development manager', 'bde', 'territory officer', 'area manager', 'key account manager', 'relationship officer', 'সেলস এক্সিকিউটিভ', 'বিক্রয় প্রতিনিধি', 'বিক্রয় কর্মকর্তা'],
    technical: ['B2B Sales', 'B2C Sales', 'Lead Generation', 'CRM', 'Sales Pipeline Management', 'Negotiation', 'Account Management', 'Market Research', 'Sales Forecasting', 'Cold Calling', 'Presentation', 'Distribution Management', 'Excel'],
    soft: ['Persuasion', 'Relationship Building', 'Resilience', 'Communication', 'Self-Discipline', 'Listening'],
    jobTitles: ['Sales Executive', 'Business Development Executive', 'Sales Officer', 'Key Account Manager', 'Territory Sales Officer', 'Relationship Manager'],
  },
  {
    id: 'customer-service', title: 'Customer Service Executive', titleBn: 'কাস্টমার সার্ভিস এক্সিকিউটিভ', family: 'support',
    aliases: ['customer service', 'customer service executive', 'customer support', 'customer support executive', 'call center agent', 'call centre agent', 'customer care', 'customer success', 'contact center', 'front desk', 'receptionist', 'কাস্টমার সার্ভিস', 'কাস্টমার কেয়ার', 'কল সেন্টার'],
    technical: ['Customer Support', 'CRM', 'Ticketing Systems', 'Zendesk', 'Live Chat Support', 'Complaint Handling', 'Call Handling', 'Data Entry', 'MS Office', 'Product Knowledge', 'Customer Retention', 'SLA Management'],
    soft: ['Empathy', 'Patience', 'Active Listening', 'Communication', 'Problem Solving', 'Positive Attitude'],
    jobTitles: ['Customer Service Executive', 'Customer Support Executive', 'Customer Success Associate', 'Call Center Executive', 'Front Desk Officer', 'Client Service Officer'],
  },
  {
    id: 'hr-executive', title: 'HR Executive', titleBn: 'এইচআর এক্সিকিউটিভ', family: 'hr',
    aliases: ['hr executive', 'hr officer', 'hr manager', 'human resources', 'hr', 'recruiter', 'talent acquisition', 'hr business partner', 'hr generalist', 'এইচআর এক্সিকিউটিভ', 'মানবসম্পদ কর্মকর্তা', 'মানব সম্পদ'],
    technical: ['Recruitment', 'Talent Acquisition', 'Onboarding', 'Payroll', 'HRIS', 'Performance Management', 'Employee Relations', 'Bangladesh Labour Law', 'Compensation and Benefits', 'Training and Development', 'HR Policies', 'Attendance Management', 'Excel', 'Job Descriptions'],
    soft: ['Interpersonal Skills', 'Confidentiality', 'Communication', 'Conflict Resolution', 'Empathy', 'Organization'],
    jobTitles: ['HR Executive', 'HR Officer', 'Talent Acquisition Specialist', 'HR Business Partner', 'HR Generalist', 'Recruitment Officer'],
  },
  {
    id: 'accountant', title: 'Accountant', titleBn: 'হিসাবরক্ষক', family: 'finance',
    aliases: ['accountant', 'accounts officer', 'accounts executive', 'junior accountant', 'senior accountant', 'accounts assistant', 'bookkeeper', 'audit officer', 'auditor', 'হিসাবরক্ষক', 'একাউন্টেন্ট', 'অ্যাকাউন্টেন্ট', 'হিসাব কর্মকর্তা'],
    technical: ['Bookkeeping', 'Financial Reporting', 'Bank Reconciliation', 'Accounts Payable', 'Accounts Receivable', 'General Ledger', 'VAT', 'Income Tax', 'Tally', 'QuickBooks', 'Excel', 'IFRS', 'Budgeting', 'Payroll', 'Audit', 'ERP'],
    soft: ['Attention to Detail', 'Integrity', 'Time Management', 'Analytical Thinking', 'Organization', 'Confidentiality'],
    jobTitles: ['Accountant', 'Accounts Officer', 'Senior Accountant', 'Accounts Executive', 'Audit Officer', 'Finance Executive'],
  },
  {
    id: 'finance-analyst', title: 'Financial Analyst', titleBn: 'ফাইন্যান্সিয়াল অ্যানালিস্ট', family: 'finance',
    aliases: ['financial analyst', 'finance analyst', 'finance executive', 'finance manager', 'finance officer', 'investment analyst', 'credit analyst', 'treasury', 'ফাইন্যান্স অফিসার', 'আর্থিক বিশ্লেষক'],
    technical: ['Financial Modeling', 'Financial Analysis', 'Budgeting', 'Forecasting', 'Excel', 'Valuation', 'Variance Analysis', 'Financial Reporting', 'IFRS', 'Power BI', 'Cash Flow Management', 'Cost Analysis', 'ERP'],
    soft: ['Analytical Thinking', 'Attention to Detail', 'Communication', 'Integrity', 'Business Acumen', 'Presentation'],
    jobTitles: ['Financial Analyst', 'Finance Executive', 'Finance Manager', 'Investment Analyst', 'Credit Analyst', 'FP&A Analyst'],
  },
  {
    id: 'banker', title: 'Banking Officer', titleBn: 'ব্যাংক কর্মকর্তা', family: 'finance',
    aliases: ['banker', 'banking officer', 'bank officer', 'relationship manager', 'management trainee officer', 'mto', 'probationary officer', 'cash officer', 'credit officer', 'branch manager', 'ব্যাংকার', 'ব্যাংক কর্মকর্তা', 'প্রবেশনারি অফিসার'],
    technical: ['Customer Relationship Management', 'Credit Analysis', 'KYC', 'AML Compliance', 'Account Opening', 'Cash Management', 'Loan Processing', 'Core Banking Systems', 'Trade Finance', 'Foreign Exchange', 'Bangladesh Bank Regulations', 'Financial Products', 'Excel'],
    soft: ['Integrity', 'Customer Focus', 'Communication', 'Attention to Detail', 'Sales Orientation', 'Composure'],
    jobTitles: ['Banking Officer', 'Relationship Manager', 'Management Trainee Officer', 'Credit Officer', 'Probationary Officer', 'Branch Operations Officer'],
  },
  {
    id: 'teacher', title: 'Teacher', titleBn: 'শিক্ষক', family: 'education',
    aliases: ['teacher', 'lecturer', 'instructor', 'tutor', 'assistant teacher', 'senior teacher', 'school teacher', 'trainer', 'educator', 'professor', 'assistant professor', 'শিক্ষক', 'শিক্ষিকা', 'প্রভাষক', 'সহকারী শিক্ষক'],
    technical: ['Lesson Planning', 'Classroom Management', 'Curriculum Development', 'Student Assessment', 'Differentiated Instruction', 'Educational Technology', 'Google Classroom', 'Microsoft Office', 'Online Teaching', 'Report Writing', 'Exam Preparation', 'Parent Communication'],
    soft: ['Patience', 'Communication', 'Empathy', 'Leadership', 'Creativity', 'Organization'],
    jobTitles: ['Teacher', 'Assistant Teacher', 'Lecturer', 'Subject Teacher', 'Academic Coordinator', 'Instructor'],
  },
  {
    id: 'nurse', title: 'Staff Nurse', titleBn: 'নার্স', family: 'health',
    aliases: ['nurse', 'staff nurse', 'registered nurse', 'senior staff nurse', 'nursing officer', 'midwife', 'নার্স', 'সেবিকা', 'স্টাফ নার্স'],
    technical: ['Patient Care', 'Medication Administration', 'Vital Signs Monitoring', 'Infection Control', 'Wound Care', 'IV Cannulation', 'Patient Documentation', 'BLS', 'Emergency Care', 'Patient Education', 'ICU Care', 'Clinical Assessment'],
    soft: ['Compassion', 'Communication', 'Teamwork', 'Composure Under Pressure', 'Attention to Detail', 'Time Management'],
    jobTitles: ['Staff Nurse', 'Senior Staff Nurse', 'Registered Nurse', 'Nursing Officer', 'ICU Nurse', 'Nurse Supervisor'],
  },
  {
    id: 'doctor', title: 'Medical Officer', titleBn: 'চিকিৎসক', family: 'health',
    aliases: ['doctor', 'medical officer', 'physician', 'mbbs', 'resident medical officer', 'rmo', 'consultant', 'general practitioner', 'gp', 'ডাক্তার', 'চিকিৎসক', 'মেডিকেল অফিসার'],
    technical: ['Clinical Diagnosis', 'Patient Management', 'Emergency Medicine', 'Prescription Writing', 'Medical Documentation', 'Ward Rounds', 'BLS', 'ACLS', 'Telemedicine', 'Preventive Care', 'Clinical Research', 'Infection Control'],
    soft: ['Empathy', 'Decision Making', 'Communication', 'Composure Under Pressure', 'Teamwork', 'Ethics'],
    jobTitles: ['Medical Officer', 'Resident Medical Officer', 'General Practitioner', 'Emergency Medical Officer', 'Clinical Research Physician'],
  },
  {
    id: 'pharmacist', title: 'Pharmacist', titleBn: 'ফার্মাসিস্ট', family: 'health',
    aliases: ['pharmacist', 'pharmacy', 'medical representative', 'mpo', 'medical promotion officer', 'production pharmacist', 'qc officer pharma', 'regulatory affairs', 'ফার্মাসিস্ট', 'মেডিকেল রিপ্রেজেন্টেটিভ'],
    technical: ['Dispensing', 'Pharmacology', 'GMP', 'Quality Control', 'Regulatory Affairs', 'Inventory Management', 'Drug Interactions', 'Patient Counselling', 'Documentation', 'Product Detailing', 'Pharmacovigilance', 'SOP Compliance'],
    soft: ['Attention to Detail', 'Communication', 'Integrity', 'Customer Focus', 'Teamwork', 'Responsibility'],
    jobTitles: ['Pharmacist', 'Production Officer', 'Quality Control Officer', 'Regulatory Affairs Officer', 'Medical Promotion Officer', 'Product Executive'],
  },
  {
    id: 'civil-engineer', title: 'Civil Engineer', titleBn: 'সিভিল ইঞ্জিনিয়ার', family: 'engineering',
    aliases: ['civil engineer', 'site engineer', 'structural engineer', 'construction engineer', 'quantity surveyor', 'সিভিল ইঞ্জিনিয়ার', 'সাইট ইঞ্জিনিয়ার', 'পুরকৌশলী'],
    technical: ['AutoCAD', 'ETABS', 'SAP2000', 'Structural Analysis', 'Site Supervision', 'Quantity Estimation', 'BOQ', 'BNBC', 'Project Scheduling', 'MS Project', 'Quality Control', 'Surveying', 'Construction Management', 'Revit'],
    soft: ['Leadership', 'Problem Solving', 'Communication', 'Safety Awareness', 'Teamwork', 'Attention to Detail'],
    jobTitles: ['Civil Engineer', 'Site Engineer', 'Structural Engineer', 'Project Engineer', 'Quantity Surveyor', 'Construction Manager'],
  },
  {
    id: 'electrical-engineer', title: 'Electrical Engineer', titleBn: 'ইলেকট্রিক্যাল ইঞ্জিনিয়ার', family: 'engineering',
    aliases: ['electrical engineer', 'eee engineer', 'electronics engineer', 'power engineer', 'maintenance engineer electrical', 'substation engineer', 'ইলেকট্রিক্যাল ইঞ্জিনিয়ার', 'তড়িৎ প্রকৌশলী'],
    technical: ['AutoCAD Electrical', 'Power Systems', 'PLC', 'SCADA', 'Electrical Design', 'Substation Maintenance', 'Load Calculation', 'Preventive Maintenance', 'MATLAB', 'Circuit Design', 'Generator Maintenance', 'Electrical Safety', 'BNBC'],
    soft: ['Problem Solving', 'Safety Awareness', 'Teamwork', 'Attention to Detail', 'Communication', 'Analytical Thinking'],
    jobTitles: ['Electrical Engineer', 'Maintenance Engineer', 'Power Engineer', 'Project Engineer (Electrical)', 'Substation Engineer', 'Electronics Engineer'],
  },
  {
    id: 'mechanical-engineer', title: 'Mechanical Engineer', titleBn: 'মেকানিক্যাল ইঞ্জিনিয়ার', family: 'engineering',
    aliases: ['mechanical engineer', 'production engineer', 'maintenance engineer', 'hvac engineer', 'industrial engineer', 'মেকানিক্যাল ইঞ্জিনিয়ার', 'যন্ত্রকৌশলী'],
    technical: ['AutoCAD', 'SolidWorks', 'HVAC', 'Preventive Maintenance', 'Production Planning', 'Lean Manufacturing', 'Root Cause Analysis', 'Quality Control', 'Thermodynamics', 'ANSYS', 'Machine Design', 'Boiler Operation', 'Six Sigma'],
    soft: ['Problem Solving', 'Teamwork', 'Safety Awareness', 'Attention to Detail', 'Communication', 'Planning'],
    jobTitles: ['Mechanical Engineer', 'Maintenance Engineer', 'Production Engineer', 'HVAC Engineer', 'Industrial Engineer', 'Plant Engineer'],
  },
  {
    id: 'architect', title: 'Architect', titleBn: 'স্থপতি', family: 'engineering',
    aliases: ['architect', 'junior architect', 'interior designer', 'architectural designer', 'স্থপতি', 'আর্কিটেক্ট', 'ইন্টেরিয়র ডিজাইনার'],
    technical: ['AutoCAD', 'Revit', 'SketchUp', 'Lumion', '3ds Max', 'V-Ray', 'Architectural Design', 'Construction Drawings', 'BIM', 'Adobe Photoshop', 'Space Planning', 'BNBC', 'Site Analysis'],
    soft: ['Creativity', 'Communication', 'Attention to Detail', 'Client Management', 'Teamwork', 'Presentation'],
    jobTitles: ['Architect', 'Junior Architect', 'Architectural Designer', 'Interior Designer', 'BIM Modeler', 'Design Architect'],
  },
  {
    id: 'supply-chain', title: 'Supply Chain Executive', titleBn: 'সাপ্লাই চেইন এক্সিকিউটিভ', family: 'operations',
    aliases: ['supply chain', 'supply chain executive', 'supply chain manager', 'procurement officer', 'procurement executive', 'purchase officer', 'logistics officer', 'logistics executive', 'warehouse manager', 'inventory officer', 'store officer', 'commercial officer', 'সাপ্লাই চেইন', 'ক্রয় কর্মকর্তা', 'লজিস্টিকস'],
    technical: ['Procurement', 'Inventory Management', 'Vendor Management', 'Logistics', 'Warehouse Management', 'Demand Planning', 'ERP', 'SAP', 'Import and Export', 'LC Processing', 'Negotiation', 'Excel', 'Cost Reduction'],
    soft: ['Negotiation', 'Organization', 'Problem Solving', 'Communication', 'Attention to Detail', 'Planning'],
    jobTitles: ['Supply Chain Executive', 'Procurement Officer', 'Logistics Executive', 'Inventory Controller', 'Commercial Officer', 'Warehouse Manager'],
  },
  {
    id: 'operations', title: 'Operations Executive', titleBn: 'অপারেশনস এক্সিকিউটিভ', family: 'operations',
    aliases: ['operations executive', 'operations manager', 'operations officer', 'operations', 'business operations', 'outlet manager', 'store manager', 'অপারেশনস এক্সিকিউটিভ', 'অপারেশনস ম্যানেজার'],
    technical: ['Process Improvement', 'Operations Management', 'KPI Tracking', 'Vendor Management', 'Inventory Management', 'Reporting', 'Excel', 'ERP', 'SOP Development', 'Budgeting', 'Quality Assurance', 'Resource Planning'],
    soft: ['Leadership', 'Problem Solving', 'Organization', 'Communication', 'Decision Making', 'Multitasking'],
    jobTitles: ['Operations Executive', 'Operations Manager', 'Business Operations Analyst', 'Operations Officer', 'Store Manager', 'Process Improvement Officer'],
  },
  {
    id: 'admin-officer', title: 'Admin Officer', titleBn: 'প্রশাসনিক কর্মকর্তা', family: 'admin',
    aliases: ['admin officer', 'admin executive', 'administrative officer', 'office administrator', 'office assistant', 'executive assistant', 'personal assistant', 'admin', 'data entry operator', 'computer operator', 'office manager', 'প্রশাসনিক কর্মকর্তা', 'অফিস সহকারী', 'এডমিন অফিসার', 'কম্পিউটার অপারেটর'],
    technical: ['Office Administration', 'MS Office', 'Excel', 'Record Keeping', 'Correspondence', 'Scheduling', 'Data Entry', 'Procurement', 'Facility Management', 'Event Coordination', 'Document Management', 'Bangla Typing', 'English Typing'],
    soft: ['Organization', 'Communication', 'Confidentiality', 'Multitasking', 'Reliability', 'Attention to Detail'],
    jobTitles: ['Admin Officer', 'Admin Executive', 'Office Administrator', 'Executive Assistant', 'Office Manager', 'Front Desk Executive'],
  },
  {
    id: 'garments-merchandiser', title: 'Merchandiser', titleBn: 'মার্চেন্ডাইজার', family: 'garments',
    aliases: ['merchandiser', 'garments merchandiser', 'apparel merchandiser', 'senior merchandiser', 'assistant merchandiser', 'textile engineer', 'production planner rmg', 'quality controller garments', 'মার্চেন্ডাইজার', 'গার্মেন্টস মার্চেন্ডাইজার', 'টেক্সটাইল ইঞ্জিনিয়ার'],
    technical: ['Merchandising', 'Costing', 'Sampling', 'Tech Packs', 'Order Follow-up', 'Fabric Sourcing', 'Trims Sourcing', 'Production Planning', 'Time and Action Plan', 'Buyer Communication', 'LC Processing', 'Quality Control', 'Compliance', 'ERP'],
    soft: ['Negotiation', 'Communication', 'Time Management', 'Problem Solving', 'Attention to Detail', 'Composure Under Pressure'],
    jobTitles: ['Merchandiser', 'Senior Merchandiser', 'Assistant Merchandiser', 'Production Planner', 'Sourcing Executive', 'Product Developer'],
  },
  {
    id: 'ngo-development', title: 'Program Officer', titleBn: 'প্রোগ্রাম অফিসার', family: 'development',
    aliases: ['program officer', 'programme officer', 'ngo', 'development sector', 'field officer', 'project officer ngo', 'monitoring and evaluation officer', 'm&e officer', 'community mobilizer', 'humanitarian', 'program manager ngo', 'প্রোগ্রাম অফিসার', 'মাঠ কর্মকর্তা', 'এনজিও কর্মী', 'উন্নয়ন কর্মী'],
    technical: ['Project Cycle Management', 'Monitoring and Evaluation', 'Proposal Writing', 'Donor Reporting', 'Community Mobilization', 'Data Collection', 'KoboToolbox', 'Baseline Surveys', 'Stakeholder Engagement', 'Budget Management', 'Capacity Building', 'Logframe', 'Safeguarding'],
    soft: ['Empathy', 'Communication', 'Facilitation', 'Cultural Sensitivity', 'Teamwork', 'Adaptability'],
    jobTitles: ['Program Officer', 'Project Officer', 'M&E Officer', 'Field Coordinator', 'Program Manager', 'Community Development Officer'],
  },
  {
    id: 'cybersecurity', title: 'Cybersecurity Analyst', titleBn: 'সাইবার সিকিউরিটি অ্যানালিস্ট', family: 'software',
    aliases: ['cybersecurity analyst', 'security analyst', 'information security', 'cyber security', 'penetration tester', 'soc analyst', 'security engineer', 'সাইবার সিকিউরিটি'],
    technical: ['Network Security', 'SIEM', 'Vulnerability Assessment', 'Penetration Testing', 'Incident Response', 'Firewalls', 'Linux', 'ISO 27001', 'OWASP', 'Wireshark', 'Burp Suite', 'Risk Assessment', 'Python'],
    soft: ['Analytical Thinking', 'Attention to Detail', 'Integrity', 'Communication', 'Calm Under Pressure', 'Curiosity'],
    jobTitles: ['Cybersecurity Analyst', 'SOC Analyst', 'Security Engineer', 'Penetration Tester', 'Information Security Officer'],
  },
];

/* ------------------------------------------------------------------ */
/* Skill normalisation                                                 */
/* ------------------------------------------------------------------ */

/** Alias key → canonical key. Keys are produced by `rawKey`. */
const KEY_ALIASES: Record<string, string> = {
  reactjs: 'react', 'react.js': 'react', nodejs: 'node.js', node: 'node.js', 'node js': 'node.js', nextjs: 'next.js', next: 'next.js',
  vuejs: 'vue.js', vue: 'vue.js', expressjs: 'express.js', express: 'express.js', nestjs: 'nestjs', 'nest.js': 'nestjs', js: 'javascript',
  ts: 'typescript', postgres: 'postgresql', psql: 'postgresql', mongo: 'mongodb', 'ms excel': 'excel', 'microsoft excel': 'excel',
  'advanced excel': 'excel', 'ms office': 'ms office', 'microsoft office': 'ms office', 'microsoft office suite': 'ms office', k8s: 'kubernetes',
  'amazon web services': 'aws', gcp: 'google cloud', 'google cloud platform': 'google cloud', tf: 'tensorflow', sklearn: 'scikit-learn',
  'scikit learn': 'scikit-learn', ml: 'machine learning', dl: 'deep learning', 'ui ux': 'ui/ux', 'ux/ui': 'ui/ux', photoshop: 'adobe photoshop',
  illustrator: 'adobe illustrator', indesign: 'adobe indesign', 'after effects': 'adobe after effects', 'premiere pro': 'adobe premiere pro',
  premiere: 'adobe premiere pro', xd: 'adobe xd', 'rest api': 'rest apis', restful: 'rest apis', 'restful apis': 'rest apis', 'restful api': 'rest apis',
  'rest': 'rest apis', 'ci cd': 'ci/cd', cicd: 'ci/cd', 'github action': 'github actions', 'power bi': 'power bi', powerbi: 'power bi',
  'oop': 'object-oriented programming', 'object oriented programming': 'object-oriented programming', 'dsa': 'data structures',
  tailwind: 'tailwind css', tailwindcss: 'tailwind css', html5: 'html', css3: 'css', 'facebook ads manager': 'facebook ads', 'meta ads': 'facebook ads',
  'google adwords': 'google ads', adwords: 'google ads', 'ga4': 'google analytics', 'tally erp': 'tally', 'tally erp 9': 'tally', 'tally prime': 'tally',
  'quick books': 'quickbooks', 'm&e': 'monitoring and evaluation', 'monitoring & evaluation': 'monitoring and evaluation', 'auto cad': 'autocad',
  'react native': 'react native', 'reactnative': 'react native', 'golang': 'go', 'c sharp': 'c#', 'cpp': 'c++', 'dotnet': '.net', 'asp.net': '.net',
  'project mgmt': 'project management', 'pm tools': 'project management', 'labour law': 'bangladesh labour law', 'labor law': 'bangladesh labour law',
  'vat & tax': 'vat', 'bookkeeping': 'bookkeeping', 'book keeping': 'bookkeeping', 'customer service': 'customer support', 'ms word': 'ms office',
  'microsoft word': 'ms office', 'figma design': 'figma', 'wordpress cms': 'wordpress', 'search engine optimization': 'seo', 'search engine optimisation': 'seo',
  'social media': 'social media marketing', 'smm': 'social media marketing', 'ppc': 'google ads', 'crm software': 'crm', 'salesforce crm': 'salesforce',
};

/** Lower-cases, trims and unifies spacing/punctuation for comparison. */
function rawKey(skill: string): string {
  return clean(skill)
    .toLowerCase()
    .replace(/[\s_]+/g, ' ')
    .replace(/\s*([/&])\s*/g, '$1')
    .replace(/^[-•*\s]+|[\s,.;:]+$/g, '');
}

/** Canonical comparison key: "NodeJS", "node js" and "Node.js" → "node.js". */
export function canonKey(skill: string): string {
  const k = rawKey(skill);
  if (KEY_ALIASES[k]) return KEY_ALIASES[k];
  const squashed = k.replace(/[\s.\-]/g, '');
  if (KEY_ALIASES[squashed]) return KEY_ALIASES[squashed];
  return k;
}

/** canonical key → display form (from the catalogue). */
export const SKILL_DISPLAY: Map<string, string> = new Map();

/** Extra skills/phrases worth detecting in job descriptions (not role-specific). */
export const EXTRA_SKILLS: string[] = [
  'C', 'C++', 'C#', '.NET', 'Go', 'Rust', 'Ruby', 'Ruby on Rails', 'Angular', 'Svelte', 'jQuery', 'Bootstrap', 'Sass', 'Webpack', 'Vite',
  'Firebase', 'Supabase', 'Prisma', 'Sequelize', 'TypeORM', 'Oracle', 'SQL Server', 'Elasticsearch', 'RabbitMQ', 'Kafka', 'Google Cloud',
  'Microservices', 'Serverless', 'WebSockets', 'OAuth', 'JWT', 'Unit Testing', 'Integration Testing', 'TDD', 'Design Patterns', 'SOLID',
  'Clean Architecture', 'Scrum', 'Kanban', 'Confluence', 'Trello', 'Asana', 'Slack', 'Notion', 'Salesforce', 'HubSpot', 'SAP',
  'Microsoft Dynamics', 'Zoho', 'Shopify', 'WooCommerce', 'Magento', 'Data Analysis', 'Data Entry', 'Public Speaking', 'Leadership',
  'Team Management', 'People Management', 'Strategic Planning', 'Business Development', 'Customer Relationship Management', 'Report Writing',
  'English Communication', 'Bangla', 'English', 'Presentation Skills', 'Negotiation', 'Problem Solving', 'Critical Thinking', 'Time Management',
  'Project Management', 'Product Management', 'Change Management', 'Quality Assurance', 'Six Sigma', 'Lean', 'ISO 9001', 'GMP',
  'Financial Statements', 'Cost Accounting', 'Management Accounting', 'Internal Audit', 'Taxation', 'Payroll Management', 'MS Office',
  'Google Workspace', 'Microsoft Teams', 'Zoom', 'Video Editing', 'Photography', 'Copy Editing', 'Email Marketing', 'Influencer Marketing',
  'Affiliate Marketing', 'Marketing Analytics', 'Brand Strategy', 'Content Creation', 'Community Management', 'Event Management',
  'Customer Experience', 'Retail Management', 'Merchandise Planning', 'Fleet Management', 'Import', 'Export', 'Customs Clearance',
  'Training Delivery', 'Mentoring', 'Coaching', 'Counseling', 'Research', 'Statistics', 'SPSS', 'STATA', 'R', 'MATLAB', 'LaTeX',
  'Microsoft Power Automate', 'Power Apps', 'Zapier', 'Agile', 'DevOps', 'Cloud Computing', 'Networking', 'CCNA', 'Mikrotik', 'Windows Server',
  'Active Directory', 'Virtualization', 'VMware', 'Data Warehousing', 'ETL', 'Airflow', 'dbt', 'BigQuery', 'Snowflake', 'Hadoop', 'LLM',
  'Generative AI', 'Prompt Engineering', 'OpenCV', 'Keras', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Excel VBA', 'VBA', 'Pivot Tables',
  'VLOOKUP', 'Storybook', 'Redux Toolkit', 'React Query', 'Zustand', 'GraphQL', 'Apollo', 'Socket.io', 'Jest', 'Mocha', 'Cypress',
  'Responsive Design', 'Cross-browser Compatibility', 'SEO', 'WordPress', 'Elementor', 'PHP', 'Laravel', 'CodeIgniter', 'Django', 'Flask',
  'FastAPI', 'Spring Boot', 'Hibernate', 'Kotlin', 'Swift', 'Objective-C', 'Unity', 'Game Development', 'Blockchain', 'Solidity',
];

export interface SkillEntry {
  key: string;
  display: string;
  multiword: boolean;
  regex: RegExp;
}

function buildSkillIndex(): SkillEntry[] {
  const all = [...ROLES.flatMap((r) => r.technical), ...EXTRA_SKILLS];
  const seen = new Map<string, SkillEntry>();
  for (const display of all) {
    const key = canonKey(display);
    if (seen.has(key)) continue;
    SKILL_DISPLAY.set(key, display);
    seen.set(key, { key, display, multiword: /[\s/]/.test(display), regex: termRegex(display) });
  }
  // Also register alias spellings so we detect "ReactJS", "NodeJS", "Tailwind", "MS Excel" in free text.
  const out = Array.from(seen.values());
  for (const [alias, key] of Object.entries(KEY_ALIASES)) {
    const display = SKILL_DISPLAY.get(key);
    if (!display || alias.length < 2 || ['next', 'node', 'rest', 'express', 'vue', 'ts', 'js', 'ml', 'dl', 'tf', 'xd', 'premiere'].includes(alias)) continue;
    out.push({ key, display, multiword: /\s/.test(alias), regex: termRegex(alias) });
  }
  return out;
}

/** Every detectable skill (catalogue + extras + alias spellings). */
export const SKILL_INDEX: SkillEntry[] = buildSkillIndex();

/** Short skill names that are also ordinary words; only matched with their exact casing. */
const CASE_SENSITIVE_SKILLS = new Set(['go', 'r', 'c', 'lean', 'swift', 'spark', 'zoom', 'slack', 'notion', 'import', 'export', 'apollo', 'unity']);

/** Finds catalogue skills mentioned in free text. Returns canonical keys mapped to display + count. */
export function findSkillsInText(text: string): Map<string, { display: string; count: number; multiword: boolean; firstIndex: number }> {
  const found = new Map<string, { display: string; count: number; multiword: boolean; firstIndex: number }>();
  if (!text) return found;
  const lower = text.toLowerCase();
  for (const entry of SKILL_INDEX) {
    const isCs = CASE_SENSITIVE_SKILLS.has(entry.key);
    const re = new RegExp(entry.regex.source, isCs ? 'g' : 'gi');
    const target = isCs ? text : lower;
    if (isCs) {
      // Require original capitalisation ("Go", "R", "Excel") to avoid matching ordinary words.
      const csRe = new RegExp(`(^|[^A-Za-z0-9+#])${entry.display.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^A-Za-z0-9+#])`, 'g');
      const m = target.match(csRe);
      if (!m) continue;
      if (entry.key.length <= 2 && !/\b(language|programming|golang|r studio|rstudio)\b/i.test(text) && m.length < 2) {
        // A lone "Go"/"R"/"C" is too ambiguous unless context supports it.
        if (!new RegExp(`(^|[,(/|•\\-]\\s*)${entry.display}(\\s*[,)/|]|\\s+(and|or)\\s)`).test(text)) continue;
      }
      const idx = text.search(csRe);
      const prev = found.get(entry.key);
      found.set(entry.key, { display: entry.display, count: (prev?.count ?? 0) + m.length, multiword: entry.multiword, firstIndex: Math.min(prev?.firstIndex ?? Infinity, idx) });
      continue;
    }
    const matches = target.match(re);
    if (!matches) continue;
    const idx = target.search(entry.regex);
    const prev = found.get(entry.key);
    found.set(entry.key, {
      display: SKILL_DISPLAY.get(entry.key) ?? entry.display,
      count: (prev?.count ?? 0) + matches.length,
      multiword: entry.multiword || !!prev?.multiword,
      firstIndex: Math.min(prev?.firstIndex ?? Infinity, idx),
    });
  }
  // Drop sub-phrases already covered by a longer match ("SQL" inside "SQL Server" is fine, but
  // "Testing" inside "Unit Testing" etc. would be double counting).
  return found;
}

/* ------------------------------------------------------------------ */
/* Role matching                                                       */
/* ------------------------------------------------------------------ */

function normRole(text: string): string {
  return clean(text)
    .toLowerCase()
    .replace(/\b(sr|snr)\.?\b/g, 'senior')
    .replace(/\b(jr)\.?\b/g, 'junior')
    .replace(/[()[\],|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ROLE_NOISE = new Set(['senior', 'junior', 'lead', 'head', 'principal', 'associate', 'assistant', 'trainee', 'intern', 'chief', 'staff', 'executive', 'officer', 'manager', 'specialist', 'of', 'and', 'the', '-', '&', 'i', 'ii', 'iii']);

function tokens(text: string): string[] {
  return normRole(text).split(/[\s/\-]+/).filter((t) => t && !ROLE_NOISE.has(t));
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

/** Fuzzy-matches free text (title, headline, Bangla role name) to a catalogue role. */
export function matchRole(text: string | null | undefined): { role: RoleProfile; score: number } | null {
  const q = normRole(text ?? '');
  if (!q) return null;
  const qTokens = tokens(q);
  let best: { role: RoleProfile; score: number } | null = null;
  for (const role of ROLES) {
    for (const aliasRaw of [role.title, ...role.aliases]) {
      const alias = normRole(aliasRaw);
      let score = 0;
      if (q === alias) score = 100;
      else if (` ${q} `.includes(` ${alias} `)) score = 70 + Math.min(alias.length, 25);
      else if (alias.length > 3 && ` ${alias} `.includes(` ${q} `)) score = 55 + Math.min(q.length, 15);
      else {
        const aTokens = tokens(alias);
        if (aTokens.length && qTokens.length) {
          let hits = 0;
          for (const t of aTokens) {
            if (qTokens.some((qt) => qt === t || (t.length > 4 && similarity(qt, t) >= 0.8) || (qt.length >= 3 && t.length > 4 && t.startsWith(qt)))) hits++;
          }
          score = (hits / aTokens.length) * 55 + (hits / qTokens.length) * 10;
        }
        const sim = similarity(q, alias);
        if (sim >= 0.8) score = Math.max(score, sim * 75);
      }
      if (!best || score > best.score) best = { role, score };
    }
  }
  return best && best.score >= 35 ? best : null;
}

/** Picks the role whose technical skills overlap most with the given skills. */
export function roleFromSkills(skills: string[]): RoleProfile | null {
  const keys = new Set(skills.map(canonKey));
  if (keys.size === 0) return null;
  let best: { role: RoleProfile; score: number } | null = null;
  for (const role of ROLES) {
    const hits = role.technical.filter((s) => keys.has(canonKey(s))).length;
    const score = hits / Math.sqrt(role.technical.length);
    if (hits >= 2 && (!best || score > best.score)) best = { role, score };
  }
  return best?.role ?? null;
}

export function getRole(id: string): RoleProfile | undefined {
  return ROLES.find((r) => r.id === id);
}
