/**
 * Career blog content. Articles are stored as typed blocks and rendered by
 * `src/app/(marketing)/blog/[slug]/page.tsx`. Inline text supports **bold**
 * and [links](/path).
 */

export type BlogCategory = 'Resume writing' | 'Cover letters' | 'ATS & tech' | 'Freshers' | 'Bangladesh jobs';

export type BlogBlock =
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; tone: 'tip' | 'warning' | 'info'; title?: string; text: string }
  | { type: 'compare'; title?: string; bad: string; good: string; note?: string }
  | { type: 'example'; label: string; lines: string[] };

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  category: BlogCategory;
  readMinutes: number;
  date: string; // ISO yyyy-mm-dd
  featured?: boolean;
  blocks: BlogBlock[];
};

export const BLOG_CATEGORIES: BlogCategory[] = ['Resume writing', 'Cover letters', 'ATS & tech', 'Freshers', 'Bangladesh jobs'];

export const slugify = (value: string) => value.toLowerCase().replace(/\*\*/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 64);

const h2 = (text: string): BlogBlock => ({ type: 'h2', text, id: slugify(text) });
const h3 = (text: string): BlogBlock => ({ type: 'h3', text });
const p = (text: string): BlogBlock => ({ type: 'p', text });
const ul = (...items: string[]): BlogBlock => ({ type: 'ul', items });
const ol = (...items: string[]): BlogBlock => ({ type: 'ol', items });
const tip = (text: string, title = 'Pro tip'): BlogBlock => ({ type: 'callout', tone: 'tip', title, text });
const warn = (text: string, title = 'Watch out'): BlogBlock => ({ type: 'callout', tone: 'warning', title, text });
const note = (text: string, title?: string): BlogBlock => ({ type: 'callout', tone: 'info', title, text });
const compare = (bad: string, good: string, title?: string, noteText?: string): BlogBlock => ({ type: 'compare', bad, good, title, note: noteText });
const example = (label: string, ...lines: string[]): BlogBlock => ({ type: 'example', label, lines });

/* -------------------------------------------------------------------------- */

const coverLetter: BlogPost = {
  slug: 'how-to-write-a-cover-letter',
  title: 'How to Write a Cover Letter That Actually Gets Read',
  description: 'A practical, paragraph-by-paragraph method for writing a short, specific cover letter — with a full example for a Bangladeshi job application.',
  category: 'Cover letters',
  readMinutes: 7,
  date: '2026-11-24',
  featured: true,
  blocks: [
    p('Most cover letters are skipped for the same reason: they say nothing the CV does not already say. "I am a hard-working, dynamic individual seeking a challenging position" could have been written by any of the 400 people who applied. Recruiters in Dhaka who handle a busy BDJobs posting can receive hundreds of applications in a few days, and they decide in seconds whether a letter is worth reading.'),
    p('The good news is that this makes the bar low. A letter that is short, specific to the company, and backed by one or two concrete results immediately stands out. This guide shows you exactly how to write one.'),
    h2('What a cover letter is really for'),
    p('Your CV is a record of what you have done. Your cover letter is an argument for why that record matters **to this particular employer, for this particular job**. It answers three questions the CV cannot:'),
    ul(
      '**Why this company?** Something that shows you looked beyond the job title.',
      '**Why you?** The two or three things from your background that match their biggest needs.',
      '**What happens next?** A clear, polite request for an interview.',
    ),
    p('If a sentence does not help answer one of those questions, cut it.'),
    h2('The structure: four short paragraphs'),
    p('Aim for 250–350 words. That fits comfortably in an email body or on a single page with space to spare. Use this structure:'),
    h3('1. The opening: name the role and give a reason'),
    p('State the exact job title (and the reference number if the advert has one), where you saw it, and one sentence on why you are interested. Make the reason specific. Mention a product, a recent expansion, a value the company publicly talks about, or a problem you know they are solving.'),
    compare(
      'I am writing to apply for the post advertised in your esteemed organisation. I believe I am the perfect candidate.',
      'I am applying for the Junior Data Analyst role (Ref: DA-114) posted on BDJobs. Your team’s work on merchant analytics for small shops outside Dhaka is exactly the kind of problem I want to spend my career on.',
      'Opening line',
    ),
    h3('2. The evidence: one strong example'),
    p('Pick the single most relevant achievement from your experience, internship, thesis or project and describe it with numbers. Use a compact version of the STAR method: the situation, what you did, and the result. Do not list everything — your CV does that.'),
    compare(
      'I have good analytical skills and experience with Excel and SQL.',
      'During my internship at a Chattogram logistics firm, I built an Excel and SQL report that tracked late deliveries by route. It helped the operations team cut late shipments by 18% in two months.',
      'Evidence paragraph',
    ),
    h3('3. The fit: connect your skills to their needs'),
    p('Re-read the job description and pick the two requirements that seem most important — usually the ones listed first or repeated. Show briefly that you meet them, and mention any soft skill only if you can attach proof to it (for example, "presented findings to the regional manager every Friday").'),
    h3('4. The close: ask for the next step'),
    p('Thank them, restate your interest in one line, and say you would welcome the chance to discuss the role. Include your phone number if the letter is in an email body. Avoid desperate phrasing like "I will be highly obliged if you kindly consider me."'),
    tip('Write the evidence paragraph first. Once you have one concrete, quantified story, the rest of the letter becomes easy to write around it.'),
    h2('A complete example'),
    p('Here is a full letter for a fresher applying to a marketing role at a fintech company. Notice how every paragraph is short and every claim is backed by something checkable.'),
    example(
      'Sample cover letter',
      'Dear Ms. Rahman,',
      'I am applying for the Marketing Executive position at your Dhaka office, advertised on your careers page. As a daily user of your app, I have watched your rural agent campaign grow over the past year, and I would love to help build the next stage of it.',
      'In my final year at North South University, I led social media for our university’s career fair. By running a two-week Facebook and LinkedIn campaign with short student testimonial videos, we increased registrations from 600 to 1,450 and brought in 38 employers — our highest ever.',
      'Your advert highlights content creation and campaign reporting. I write fluently in both Bangla and English, I am comfortable with Canva and Meta Business Suite, and I tracked weekly campaign results in Google Sheets for the fair committee.',
      'Thank you for your time. I would welcome the chance to discuss how I can contribute to your team, and I am available for an interview at your convenience on 01XXXXXXXXX.',
      'Sincerely,',
      'Nusrat Jahan',
    ),
    h2('Tailoring without starting from zero'),
    p('You do not need to write every letter from scratch. Keep a master document with three or four strong evidence paragraphs — one about teamwork, one about results with numbers, one about technical skill, one about leadership. For each application, change the opening completely, pick the evidence paragraph that fits best, and rewrite the fit paragraph around the job description’s keywords. This takes ten to fifteen minutes and produces a letter that feels personal.'),
    note('The AI cover letter generator in ResumeAI Pro follows this exact structure. Paste the job description and it drafts a letter from your CV that you can then edit in your own voice.', 'Save time'),
    h2('Formatting and sending'),
    ul(
      'Address a real person whenever possible. LinkedIn or the company website often shows the HR manager’s name. If you cannot find one, "Dear Hiring Manager" is fine.',
      'Use the same font and header as your CV so the two documents look like a set.',
      'If the advert asks you to apply by email, put a short version of the letter in the email body and attach both the CV and the letter as PDFs.',
      'Name your file clearly: **Nusrat-Jahan-Cover-Letter.pdf**, not **Document1.pdf**.',
      'Write a precise email subject: "Application: Marketing Executive (Ref MK-22) — Nusrat Jahan".',
    ),
    h2('Common mistakes to avoid'),
    ul(
      '**Repeating your CV line by line.** The letter should add context, not duplicate.',
      '**Overly formal, old-fashioned phrases.** "Esteemed organisation", "humbly beg to state" and "kindly oblige" make you sound dated. Polite and plain wins.',
      '**Talking only about what you want.** "This job will help me grow" is about you. Turn it around: what will you help them achieve?',
      '**Sending the wrong company name.** If you reuse letters, double-check every name and title before sending. It is the most common — and most fatal — error.',
      '**Going over one page.** Nobody reads a two-page letter for an entry-level role.',
    ),
    warn('Never invent achievements or numbers. Interviewers in Bangladesh frequently ask candidates to walk through the examples in their letter, and a made-up number is easy to expose.'),
    h2('Quick checklist before you hit send'),
    ol(
      'Correct company name, job title and reference number.',
      'At least one specific reason you want this company.',
      'At least one achievement with a number in it.',
      'Two of the job’s key requirements addressed directly.',
      'Under 350 words, no spelling mistakes, saved as PDF.',
    ),
    p('A focused cover letter will not rescue a weak CV, but it reliably lifts a good one above the pile. Spend the extra fifteen minutes — it is one of the highest-return things you can do in a job search.'),
  ],
};

const freshGraduates: BlogPost = {
  slug: 'cv-for-fresh-graduates',
  title: 'CV for Fresh Graduates: How to Stand Out With No Experience',
  description: 'No full-time job yet? Learn what to put on a fresher CV in Bangladesh — projects, internships, thesis, clubs and skills — and how to order it.',
  category: 'Freshers',
  readMinutes: 8,
  date: '2026-11-18',
  blocks: [
    p('Every year, hundreds of thousands of graduates from public and private universities across Bangladesh enter the job market at the same time. Many of them have similar degrees, similar CGPAs and similar-looking CVs downloaded from the same template. If you are a fresher, your biggest challenge is not a lack of experience — it is looking exactly like everyone else.'),
    p('The fix is to show **evidence** of what you can do, even if none of it came from a paid job. This guide walks through what to include, in what order, and how to word it.'),
    h2('The right order for a fresher CV'),
    p('Recruiters read from the top, and they stop early. Put your strongest material first. For most fresh graduates, this order works well:'),
    ol(
      '**Header** — name, phone, professional email, city, LinkedIn (and GitHub or portfolio if relevant).',
      '**Career objective or summary** — two or three lines, tailored to the job.',
      '**Education** — degree, university, CGPA (if 3.00 or above), graduation year, relevant coursework or thesis.',
      '**Projects** — academic, personal or competition projects with results.',
      '**Internships and part-time work** — including tuition, freelancing and volunteering.',
      '**Skills** — grouped into technical, tools and languages.',
      '**Activities and achievements** — clubs, competitions, certifications.',
    ),
    p('Once you have a year or two of full-time experience, move experience above education. Until then, education and projects are your selling points.'),
    h2('Write an objective that is about the employer'),
    p('The classic fresher objective — "To build a career in a challenging environment where I can utilise my skills" — tells the reader nothing. Replace it with a short summary of who you are, what you are good at, and what role you want.'),
    compare(
      'Seeking a challenging position in a reputed organisation to utilise my knowledge and skills for the growth of the organisation.',
      'BBA (Finance) graduate from the University of Dhaka with hands-on experience in financial modelling and an internship at a commercial bank’s SME division. Looking to join a credit analysis team as a Management Trainee.',
      'Career objective',
    ),
    h2('Turn coursework into projects'),
    p('Your four years at university almost certainly involved real work: case studies, lab experiments, group assignments, a thesis or capstone. These count. Describe them like jobs — with a title, what you did and what came out of it.'),
    example(
      'Project entry (CSE)',
      'Bus Seat Booking App — Final-year project, BRAC University (2025)',
      '• Built an Android app with Kotlin and Firebase that lets students reserve university bus seats.',
      '• Designed the booking database and real-time seat map; reduced double bookings to zero in a 3-week pilot.',
      '• Pilot used by 220 students across 4 routes; presented to the transport office.',
    ),
    example(
      'Project entry (Business)',
      'Market Entry Plan for a Bangladeshi Snack Brand in Malaysia — Strategic Management course',
      '• Led a team of 5 to analyse market size, competitors and distribution options.',
      '• Built a 3-year revenue forecast in Excel; plan ranked 1st of 14 teams.',
    ),
    tip('If your thesis or project involved data, mention the size: "survey of 312 garment workers in Gazipur" sounds far more credible than "conducted a survey".'),
    h2('Count everything that resembles work'),
    p('Many freshers leave out experience because it was not a formal job. That is a mistake. These all show reliability, responsibility and real skills:'),
    ul(
      '**Private tuition** — "Tutored 6 SSC students in Mathematics and Physics over 3 years; 5 achieved GPA 5." This shows communication and consistency.',
      '**Freelancing** — Fiverr, Upwork or local clients. Mention the type of work, number of clients and rating.',
      '**Family business** — helping in a shop, managing stock or accounts is genuine operational experience.',
      '**Volunteering** — flood relief, blood donation drives, youth organisations. Focus on what you organised or managed.',
      '**Campus jobs and club roles** — treasurer, event secretary, IT lead.',
    ),
    h2('Make skills specific and honest'),
    p('"MS Office" is so common that it adds almost nothing. Be precise about the level and the tools. Group your skills so they are easy to scan:'),
    compare(
      'Skills: MS Office, Internet browsing, Communication, Hard working, Team player',
      'Tools: Excel (pivot tables, VLOOKUP, charts), Power BI (basic), Google Sheets · Technical: SQL (joins, aggregations), Python (pandas) · Languages: Bangla (native), English (IELTS 7.0)',
      'Skills section',
    ),
    p('Remove "internet browsing", "hard working" and similar filler. If a soft skill matters, demonstrate it in a project or activity bullet instead.'),
    h2('What to leave out'),
    ul(
      '**Father’s and mother’s names, religion, marital status, blood group.** Unless an employer explicitly asks — some government forms do — these do not belong on a modern CV.',
      '**SSC and HSC details in full.** One line each is enough once you have a degree. Many recruiters only check the result.',
      '**A long list of references.** "Available on request" is fine, or list two if the advert asks.',
      '**A photo**, unless the job posting asks for one. Many Bangladeshi employers still do; when they do, use a recent, plain-background, professional photo.',
      '**Hobbies like "reading, travelling, gossiping".** Only include interests that say something about you, such as competitive programming or running a photography page with 10k followers.',
    ),
    h2('Length, design and format'),
    p('A fresher CV should fit on **one page**. If yours runs to two, you are almost certainly including filler. Use a clean template with clear headings, one or two fonts, and no tables or text boxes for important information — these confuse the Applicant Tracking Systems used by larger employers. Read our [ATS-friendly resume guide](/blog/ats-friendly-resume-guide) for details.'),
    p('Always send your CV as a PDF unless the employer asks for Word. Name the file with your name and the role: **Rafiq-Hasan-CV-Management-Trainee.pdf**.'),
    h2('Tailor for each application'),
    p('Management trainee programmes at banks, roles at multinational FMCG companies, garment merchandising jobs and tech start-ups all value different things. Before applying, read the job description and adjust three parts of your CV:'),
    ol(
      'Rewrite the summary so it names the role and the most relevant strength.',
      'Reorder projects so the most relevant one appears first.',
      'Mirror the job description’s key terms in your skills section — honestly.',
    ),
    note('In ResumeAI Pro you can duplicate your CV for each application and let the AI suggest a tailored summary based on the job description.', 'Faster tailoring'),
    h2('Final check'),
    ul(
      'Professional email address (firstname.lastname@…), not a nickname.',
      'Phone number that you actually answer, with no typos.',
      'Every project and activity has at least one concrete result or number.',
      'One page, PDF, no spelling or grammar mistakes — ask a friend to proofread.',
    ),
    p('You do not need years of experience to write a strong CV. You need to show that you have already done useful things, and that you understand what the employer needs. Do that clearly, and you will be ahead of most of the competition.'),
  ],
};

const atsGuide: BlogPost = {
  slug: 'ats-friendly-resume-guide',
  title: 'The ATS-Friendly Resume Guide: Format, Keywords and File Types',
  description: 'How Applicant Tracking Systems read your CV, which formatting breaks them, and how to use keywords without stuffing — a clear, practical guide.',
  category: 'ATS & tech',
  readMinutes: 7,
  date: '2026-11-10',
  blocks: [
    p('If you apply to multinational companies, large banks, telecoms or fast-growing start-ups in Bangladesh, there is a good chance a computer reads your CV before a person does. These programs are called **Applicant Tracking Systems (ATS)**. They store applications, extract information from CVs, and help recruiters search and filter candidates.'),
    p('An ATS does not "reject" you out of spite, but a CV it cannot read properly may never show up when a recruiter searches for the skills you actually have. This guide explains how to make sure your CV is read correctly.'),
    h2('How an ATS reads a CV'),
    p('When you upload a CV, the ATS converts it to plain text and tries to split it into fields: name, contact details, job titles, employers, dates, education and skills. Recruiters then search that database, for example "credit analysis" AND "Excel", or filter by degree.'),
    p('Two things can go wrong:'),
    ul(
      '**Parsing failure** — the software cannot extract text correctly, so your job titles end up in the wrong field or your skills are missing entirely.',
      '**Keyword mismatch** — the text is read fine, but it does not contain the words the recruiter searches for.',
    ),
    p('Fixing the first problem is about formatting. Fixing the second is about language.'),
    h2('Formatting rules that keep parsing clean'),
    h3('Use a single-column layout for the main content'),
    p('Most modern parsers handle simple two-column designs, but complex grids, sidebars containing key information and text boxes still cause trouble. The safest approach is to keep your experience and education in one main column, read top to bottom.'),
    h3('Avoid tables, text boxes, headers and footers for important details'),
    p('Some systems skip the header and footer areas of a Word document completely. If your phone number and email are only in the header, the recruiter might not see them. Put contact details in the body.'),
    h3('Use standard section headings'),
    p('Parsers look for familiar labels. Creative headings like "My Journey" or "Where I’ve Been" can confuse them.'),
    compare('My Journey · Toolbox · Brag Sheet', 'Work Experience · Skills · Achievements', 'Section headings'),
    h3('Keep fonts and symbols simple'),
    p('Stick to common fonts such as Inter, Calibri, Arial, Lato or Georgia. Use standard round bullets. Avoid icons in place of words — a phone icon instead of the word "Phone" is fine for humans, but make sure the number itself is plain text.'),
    h3('Be consistent with dates'),
    p('Use one format everywhere, such as "Jan 2024 – Present" or "01/2024 – 06/2025". Mixed formats make it harder for the system to calculate your years of experience.'),
    h2('File type: PDF or Word?'),
    p('A text-based PDF (one exported from a word processor or a CV builder, not a scanned image) is read well by virtually all modern ATS and keeps your design intact. Send a .docx only when the employer specifically asks for it.'),
    warn('Never upload a scanned photo or an image-only PDF of your CV. To an ATS it is a blank page. A quick test: open your PDF and try to select and copy the text. If you can’t, neither can the software.', 'Image PDFs are invisible'),
    h2('Keywords: speak the employer’s language'),
    p('Recruiters search for the words used in their job description. If the advert asks for "financial modelling" and your CV says "built spreadsheets for forecasting", a human understands, but a keyword search may not match.'),
    ol(
      'Copy the job description into a document and highlight the skills, tools, qualifications and job titles it mentions.',
      'Note which ones appear more than once — these are usually the most important.',
      'For each keyword you genuinely have, make sure it appears in your CV, ideally in both your skills section and a bullet that shows you using it.',
    ),
    compare(
      'Responsible for social media.',
      'Planned and ran **Facebook Ads** and **Google Ads** campaigns with a ৳2 lakh monthly budget, improving **cost per lead** by 27%.',
      'Keywords in context',
      'The second version contains the tools and metrics a recruiter is likely to search for, and proves you used them.',
    ),
    h3('Include both the full term and the acronym'),
    p('Write "Search Engine Optimisation (SEO)" or "Enterprise Resource Planning (ERP)" once, then use the short form. This catches both search styles.'),
    h3('Do not stuff keywords'),
    p('Pasting the whole job description in white text, or repeating "Excel Excel Excel", is easily spotted and immediately discredits you once a human reads the CV. Use keywords naturally and truthfully.'),
    h2('Job titles matter more than you think'),
    p('Many recruiters search by title. If your official title was unusual — say, "Associate, Growth Ops" — consider adding a common equivalent in brackets: "Associate, Growth Ops (Digital Marketing Executive)". It stays honest and becomes searchable.'),
    h2('A quick ATS self-check'),
    ul(
      'Can you copy and paste all the text from your PDF into Notepad, and does it come out in a sensible order?',
      'Are your name, phone and email in the main body, not just the header?',
      'Are your section headings standard?',
      'Does each key skill in the job description appear somewhere in your CV (if you have it)?',
      'Are dates consistent and job titles clear?',
    ),
    note('ResumeAI Pro’s ATS checker scores your CV against a job description, highlights missing keywords and flags formatting risks — all our templates are designed to parse cleanly.', 'Check yours'),
    p('For a deeper look at how parsing works, with visual examples of good and bad formatting, read our full [guide to how ATS reads your CV](/ats-guide).'),
    h2('The bottom line'),
    p('An ATS-friendly CV is simply a clear CV: standard headings, simple layout, real text, consistent dates, and language that matches the job. Get those right and you remove a silent barrier between you and the recruiter — then your experience can do the talking.'),
  ],
};

const actionVerbs: BlogPost = {
  slug: 'action-verbs-for-resume',
  title: '120+ Action Verbs for Your Resume (and How to Use Them)',
  description: 'Replace "responsible for" with strong, specific action verbs. Grouped lists for leadership, sales, finance, tech, operations and more, with before-and-after examples.',
  category: 'Resume writing',
  readMinutes: 6,
  date: '2026-11-03',
  blocks: [
    p('Look at the bullet points on most CVs and you will see the same few phrases again and again: "responsible for", "worked on", "handled", "helped with". They describe duties, not achievements, and they make capable people sound passive.'),
    p('Starting each bullet with a strong, specific action verb is one of the fastest ways to improve a CV. It forces you to say what you actually did, and it makes your experience easier to scan.'),
    h2('Why weak verbs hurt you'),
    p('"Responsible for customer complaints" tells the reader that complaints existed and were somehow your problem. It does not say whether you resolved them, how many, or whether anything improved. Compare:'),
    compare(
      'Responsible for handling customer complaints.',
      'Resolved an average of 45 customer complaints per day and cut repeat complaints by 20% by creating a shared FAQ for the call centre team.',
      'Same job, different impact',
    ),
    p('The second bullet starts with an action, shows scale, and ends with a result. That is the pattern: **Action verb + what you did + measurable result.**'),
    h2('Leadership and management'),
    p('Use these when you guided people, owned a project, or made decisions.'),
    ul(
      'Led, Directed, Supervised, Managed, Coordinated, Oversaw, Headed, Mentored',
      'Coached, Delegated, Mobilised, Spearheaded, Championed, Chaired, Recruited, Onboarded',
      'Aligned, Prioritised, Steered, Unified',
    ),
    example('Example', '• Supervised a team of 12 sewing operators and raised line efficiency from 58% to 71% in one quarter.'),
    h2('Achievement and improvement'),
    ul(
      'Achieved, Exceeded, Surpassed, Delivered, Improved, Increased, Boosted, Accelerated',
      'Reduced, Cut, Lowered, Saved, Streamlined, Simplified, Optimised, Upgraded',
      'Transformed, Revitalised, Strengthened, Maximised',
    ),
    example('Example', '• Reduced month-end closing time from 7 days to 4 by automating bank reconciliations in Excel.'),
    h2('Sales, marketing and customer work'),
    ul(
      'Sold, Negotiated, Closed, Secured, Acquired, Converted, Retained, Expanded',
      'Launched, Promoted, Pitched, Grew, Generated, Captured, Positioned, Branded',
      'Engaged, Partnered, Persuaded, Cultivated',
    ),
    example('Example', '• Acquired 85 new merchant accounts in Sylhet division in six months, 140% of target.'),
    h2('Finance, banking and analysis'),
    ul(
      'Analysed, Audited, Assessed, Budgeted, Calculated, Forecast, Modelled, Reconciled',
      'Evaluated, Allocated, Appraised, Verified, Reviewed, Quantified, Projected, Valued',
      'Underwrote, Monitored, Recovered',
    ),
    example('Example', '• Appraised 60+ SME loan proposals and maintained a 0% default rate in the assigned portfolio over 18 months.'),
    h2('Technology and engineering'),
    ul(
      'Built, Developed, Engineered, Designed, Architected, Programmed, Deployed, Automated',
      'Integrated, Migrated, Debugged, Refactored, Tested, Configured, Secured, Scaled',
      'Containerised, Instrumented, Prototyped, Shipped',
    ),
    example('Example', '• Migrated a Laravel monolith to a Node.js API, cutting average response time from 900 ms to 220 ms.'),
    h2('Operations, supply chain and manufacturing'),
    ul(
      'Coordinated, Scheduled, Sourced, Procured, Dispatched, Inspected, Maintained, Standardised',
      'Implemented, Organised, Planned, Tracked, Consolidated, Expedited, Inventoried, Executed',
    ),
    example('Example', '• Sourced trims from 9 local suppliers and cut average lead time by 6 days for a European buyer’s orders.'),
    h2('Communication and people'),
    ul(
      'Presented, Wrote, Authored, Edited, Translated, Briefed, Trained, Facilitated',
      'Mediated, Advised, Consulted, Collaborated, Liaised, Documented, Published, Moderated',
    ),
    example('Example', '• Trained 30 new branch staff on the core banking system through weekly hands-on workshops.'),
    h2('Research and creativity'),
    ul(
      'Researched, Investigated, Surveyed, Explored, Discovered, Identified, Measured, Tested',
      'Created, Conceived, Illustrated, Produced, Curated, Pioneered, Composed, Visualised',
    ),
    h2('How to use action verbs well'),
    h3('Use past tense for past roles, present tense for current ones'),
    p('"Managed" for a previous job; "Manage" for the one you hold now. Be consistent within each role.'),
    h3('Do not repeat the same verb'),
    p('If three bullets in a row start with "Managed", vary them: "Led", "Coordinated", "Oversaw". It reads better and signals range.'),
    h3('Match the verb to the scale'),
    p('"Spearheaded" suggests you started and drove something significant. If you contributed as part of a large team, "Contributed to" or "Supported" is more honest — and honesty holds up in interviews.'),
    h3('Always add the result'),
    p('A strong verb with no outcome is only half a bullet. Ask yourself "so what?" after every line, and answer with a number, a time saved, money earned, or a quality improvement. Our guide on [quantifying achievements](/blog/quantify-achievements) shows how to find numbers even when you think you have none.'),
    tip('Read your bullets aloud. If one sounds like a job advert ("responsible for ensuring timely delivery"), rewrite it as something you did ("Delivered 98% of orders on time across 3 export seasons").'),
    h2('Verbs for students and freshers'),
    p('No full-time experience yet? These verbs fit university projects, clubs, tuition, internships and volunteering — and they still sound professional:'),
    ul(
      'Organised, Hosted, Founded, Represented, Volunteered, Fundraised, Campaigned, Competed',
      'Tutored, Taught, Surveyed, Interviewed, Compiled, Drafted, Assisted, Shadowed',
    ),
    example('Example', '• Organised a 2-day inter-university business case competition with 32 teams and 4 corporate sponsors.'),
    example('Example', '• Tutored 5 HSC students in Physics for two years; all passed with GPA 5.'),
    h2('Build a bullet in three steps'),
    p('If you are staring at a weak bullet and do not know how to fix it, work through it step by step. Take this original: "Was in charge of the branch’s customer database."'),
    ol(
      '**Choose the verb that describes what you really did.** Did you clean it, build it, migrate it, or maintain it? Say "Cleaned and restructured".',
      '**Add the object and scale.** "the branch’s database of 14,000 customer records".',
      '**Finish with the result.** "enabling the first targeted SMS campaign, which brought 600 dormant accounts back into use".',
    ),
    p('Final version: "Cleaned and restructured the branch’s database of 14,000 customer records, enabling the first targeted SMS campaign, which reactivated 600 dormant accounts." Same job, but now the recruiter can see your contribution.'),
    h2('Phrases to retire'),
    ul(
      '**Responsible for** → say what you did instead.',
      '**Worked on** → Built, Designed, Analysed, Wrote…',
      '**Helped / Assisted with** → Supported, Contributed to, Co-ordinated — and state your part.',
      '**Duties included** → delete; start with the verb.',
      '**Hard-working / dynamic / go-getter** → prove it with results instead.',
    ),
    p('Changing your verbs will not invent experience you do not have, but it will make the experience you do have visible. Go through your CV bullet by bullet — it is an hour well spent.'),
  ],
};

const summaryExamples: BlogPost = {
  slug: 'resume-summary-examples',
  title: 'Resume Summary Examples That Make Recruiters Keep Reading',
  description: 'A simple formula for writing a 3-line professional summary, plus 12 examples for freshers, bankers, engineers, marketers, garment professionals and career changers.',
  category: 'Resume writing',
  readMinutes: 7,
  date: '2026-10-27',
  blocks: [
    p('The professional summary sits at the very top of your CV, right under your name. It is the first thing a recruiter reads and often the only thing they read before deciding whether to continue. Yet many CVs either skip it or fill it with generic phrases that could describe anyone.'),
    p('A good summary is a three-line pitch: who you are professionally, what you are best at, and the value you bring. Here is how to write one, with examples you can adapt.'),
    h2('Summary vs. objective: which one do you need?'),
    p('A **career objective** focuses on what you want ("seeking a role in…"). A **professional summary** focuses on what you offer. Employers care more about the second. Freshers can still write a summary — it just leans on education, projects and internships instead of years of experience.'),
    note('If you are changing careers or are a fresher targeting a specific role, a hybrid works well: two lines about what you offer, and a final line naming the role you are targeting.', 'Hybrid option'),
    h2('The three-part formula'),
    ol(
      '**Identity** — your professional title and experience level. "Chartered Accountant with 6 years in audit and tax."',
      '**Strengths** — two or three specialities or skills most relevant to the job. "Specialised in VAT compliance and IFRS reporting for manufacturing companies."',
      '**Proof** — one standout result or credential. "Led the audit of a BDT 900 crore apparel group with zero material findings."',
    ),
    p('Keep it to 40–70 words. Avoid "I" and "my"; CV summaries are traditionally written in a compressed, implied first person.'),
    compare(
      'Highly motivated, result-oriented professional with excellent communication skills seeking a challenging role in a dynamic organisation.',
      'Digital marketer with 4 years’ experience growing e-commerce brands in Bangladesh. Specialised in Facebook Ads, SEO and conversion tracking. Scaled a fashion brand’s online revenue from ৳8 lakh to ৳35 lakh per month in 14 months.',
      'Generic vs specific',
    ),
    h2('Examples for freshers'),
    example('Fresh CSE graduate', 'Computer Science graduate (CGPA 3.62) from Khulna University of Engineering & Technology with internship experience in backend development. Comfortable with Node.js, PostgreSQL and Docker; built a university club management app used by 1,200 students. Seeking a Junior Software Engineer role.'),
    example('Fresh BBA graduate', 'BBA graduate majoring in Marketing from East West University. Completed a 3-month internship in brand activation at an FMCG company, coordinating 25 in-store campaigns across Dhaka. Strong in market research, Excel reporting and bilingual presentations. Targeting a Management Trainee position.'),
    example('Fresh English graduate', 'English graduate with two years of part-time content writing for local and international clients (40+ published articles). Skilled in SEO writing, editing and social media copy in English and Bangla. Looking to grow as a Content Executive in a digital agency.'),
    h2('Examples for experienced professionals'),
    example('Banking — relationship manager', 'Relationship Manager with 7 years in retail and SME banking at two private commercial banks. Manage a portfolio of ৳120 crore with consistently below 2% NPL. Known for cross-selling and branch deposit growth; achieved 132% of deposit target in 2025.'),
    example('Software engineer', 'Full-stack engineer with 5 years building fintech products used by millions of customers. Specialised in React, TypeScript and Go microservices. Led the payment reconciliation rewrite that reduced settlement errors by 85%.'),
    example('Garments — merchandiser', 'Senior Merchandiser with 8 years managing knitwear orders for European buyers. Handle end-to-end order follow-up, costing and sampling for accounts worth USD 12M per year. Consistently achieve 97%+ on-time shipment.'),
    example('Accountant', 'Accounts Executive with 4 years in manufacturing finance. Experienced in Tally ERP, VAT returns and monthly reconciliations. Reduced month-end closing from 8 days to 5 by standardising journal templates.'),
    example('Sales', 'Area Sales Manager with 6 years in telecom and FMCG distribution across Rajshahi and Rangpur divisions. Lead a team of 18 sales officers and 40 distributors. Grew territory revenue 41% in two years while cutting market credit days from 21 to 12.'),
    example('HR', 'HR professional with 5 years in talent acquisition and employee relations for organisations of 2,000+ staff. Built a campus hiring programme that reduced time-to-hire from 45 to 24 days. Familiar with Bangladesh Labour Act compliance.'),
    example('Teacher moving to corporate training', 'English language teacher with 6 years of classroom experience and IELTS training, now transitioning to corporate learning and development. Designed and delivered 300+ hours of training; 85% of IELTS students reached band 6.5 or above. Seeking a Training Executive role.'),
    example('NGO / development sector', 'Programme Officer with 5 years in livelihood and WASH projects in coastal Bangladesh, funded by international donors. Experienced in M&E frameworks, KoboToolbox surveys and donor reporting. Managed a USD 400,000 project reaching 9,000 households.'),
    example('Customer service', 'Customer support specialist with 3 years in a high-volume fintech contact centre. Handle 60+ queries per shift across phone, chat and social media in Bangla and English, with a 94% satisfaction score. Trained 15 new agents on dispute resolution.'),
    h2('How to tailor your summary to each job'),
    p('Your summary is the easiest part of the CV to customise, and the highest-impact. Before you apply:'),
    ul(
      'Use the job title from the advert (if it honestly matches your experience).',
      'Swap your listed strengths for the two that the job description emphasises most.',
      'Choose the proof point most relevant to that employer — a bank cares about portfolio quality, a start-up about growth.',
    ),
    tip('Write three or four versions of your summary for the types of role you apply to most, and save them. Tailoring then takes two minutes.'),
    h2('Mistakes to avoid'),
    ul(
      '**Buzzword soup** — "dynamic, passionate, synergistic team player". Every word should carry information.',
      '**Too long** — more than five lines and it stops being a summary.',
      '**No numbers** — one figure turns a claim into evidence.',
      '**Mismatch** — summarising yourself as a marketer while applying for a finance role confuses the reader.',
      '**Exaggeration** — if you write "expert", expect expert-level interview questions.',
    ),
    note('Stuck? The AI summary writer in ResumeAI Pro reads your experience and drafts three summaries in different tones. Pick one and edit it until it sounds like you.', 'Let AI draft it'),
    p('Spend real time on these three lines. A strong summary sets the frame for everything below it — recruiters read the rest of your CV looking for evidence of what you claimed at the top.'),
  ],
};

const quantify: BlogPost = {
  slug: 'quantify-achievements',
  title: 'How to Quantify Achievements on Your CV (Even Without Sales Numbers)',
  description: 'Numbers make your CV believable. Learn six ways to find metrics in any job — from admin and teaching to engineering — with before-and-after rewrites.',
  category: 'Resume writing',
  readMinutes: 7,
  date: '2026-10-20',
  blocks: [
    p('"Improved customer satisfaction" is a claim. "Raised customer satisfaction from 78% to 91% in six months" is evidence. Recruiters trust numbers because they are specific, checkable and easy to compare. A CV with quantified achievements also simply reads as more confident.'),
    p('People in sales or finance usually have numbers to hand. But what if you work in admin, HR, teaching, operations or support? You still have numbers — you just have to look for them. This guide shows how.'),
    h2('The six types of numbers every job has'),
    h3('1. Volume — how much or how many'),
    p('Count the things you handled: customers, files, orders, students, tickets, invoices, events, products, lines of code, suppliers. Volume shows the scale of your responsibility.'),
    compare('Processed purchase orders.', 'Processed 250+ purchase orders per month for 3 factories with a 99.5% accuracy rate.', 'Volume'),
    h3('2. Money — earned, saved or managed'),
    p('Any budget you managed, revenue you influenced or cost you cut counts. If you are not sure of the exact figure, use a reasonable estimate and round it down.'),
    compare('Managed office supplies.', 'Managed a ৳6 lakh annual office supply budget and saved 15% by consolidating vendors.', 'Money'),
    h3('3. Time — faster, sooner, more often'),
    p('Time savings are everywhere: shorter processing time, fewer days to close the books, quicker response to customers, faster onboarding.'),
    compare('Improved the recruitment process.', 'Cut average time-to-hire from 38 to 21 days by introducing structured phone screening.', 'Time'),
    h3('4. Percentages — growth and improvement'),
    p('Percentages are powerful when absolute numbers are small or confidential. "Grew Instagram followers by 240%" works even if the starting number was modest.'),
    h3('5. Rankings and comparisons'),
    p('Were you the top performer in your team? First in a competition? Ranked in the top 10% of your batch? Comparisons give context without needing large numbers.'),
    compare('Good sales performance.', 'Ranked #2 of 26 sales officers in the Chattogram region for FY 2025.', 'Ranking'),
    h3('6. Frequency and scope'),
    p('How often you did something, and how far it reached: weekly reports to senior management, training delivered across 12 branches, a policy rolled out to 3,000 employees.'),
    h2('Finding numbers when you think you have none'),
    p('Try answering these questions about each role:'),
    ul(
      'How many people did I serve, support, teach or manage each day, week or month?',
      'What did I make faster, cheaper, more accurate or more reliable?',
      'What was the size of the budget, portfolio, territory or project I was involved in?',
      'Did anything get recognised — awards, promotions, selection for a special project?',
      'What would have gone wrong if I had not been there?',
      'What did my manager praise me for in reviews?',
    ),
    tip('Look at old emails, performance reviews, monthly reports and WhatsApp updates to your manager. They are full of numbers you have forgotten.', 'Dig into your records'),
    h2('Before-and-after examples across roles'),
    h3('Teacher'),
    compare('Taught mathematics to secondary students.', 'Taught mathematics to 160 students across 4 sections of Class 9–10; 92% achieved A or A+ in SSC 2025, up from 81% the previous year.'),
    h3('Administrative officer'),
    compare('Handled office administration.', 'Coordinated logistics for a 70-person office, including travel for 25 staff per month, reducing travel costs 12% through advance booking policy.'),
    h3('Software developer'),
    compare('Worked on the company website.', 'Rebuilt the company website in Next.js, improving page load speed from 6.1s to 1.4s and increasing organic sign-ups by 35%.'),
    h3('Quality inspector (garments)'),
    compare('Checked garments for quality.', 'Inspected 3,000+ pieces per day across 6 lines; reduced buyer rejections from 4.2% to 1.1% by introducing an inline defect log.'),
    h3('Customer service'),
    compare('Answered customer calls.', 'Resolved 55 calls per shift with an average handling time of 4 minutes and a 95% first-call resolution rate.'),
    h2('Make the number meaningful'),
    p('A number without context can be confusing. "Handled 50 accounts" — is that a lot? Add a comparison, a timeframe or an outcome:'),
    ul(
      '**Timeframe**: "in 6 months", "per quarter", "annually".',
      '**Baseline**: "from 12% to 4%", "up from 300".',
      '**Target**: "118% of target".',
      '**Outcome**: "…which led to the client renewing a 2-year contract".',
    ),
    h2('Estimate honestly'),
    p('If you do not have an exact figure, it is acceptable to give a careful estimate — with words like "approximately", "over" or "around". The rule: you must be able to explain how you arrived at it in an interview. Never invent numbers; experienced interviewers will probe them.'),
    warn('A good test: could your former manager confirm this number if a recruiter called them? If not, rephrase it.', 'The reference test'),
    h2('Where to put numbers'),
    ul(
      '**Experience bullets** — the main place. Aim for at least half your bullets to include a figure.',
      '**Summary** — one headline number works well here.',
      '**Projects** — users, data size, accuracy, performance improvements.',
      '**Activities** — members recruited, funds raised, attendees at events you organised.',
    ),
    p('Write numbers as digits ("12", not "twelve") — they catch the eye when a recruiter is scanning. Use ৳ or BDT for local currency, and keep the format consistent throughout.'),
    h2('Put it together'),
    p('Combine a strong [action verb](/blog/action-verbs-for-resume), a clear description of what you did, and a number that shows the result. Do that for each bullet and your CV transforms from a list of duties into a record of impact — which is exactly what recruiters are hoping to find.'),
  ],
};

const mistakes: BlogPost = {
  slug: 'cv-mistakes-to-avoid',
  title: '15 CV Mistakes That Cost You Interviews (and How to Fix Them)',
  description: 'From the wrong email address to unnecessary personal details, these common CV mistakes in Bangladesh quietly kill applications. Here is how to fix each one.',
  category: 'Bangladesh jobs',
  readMinutes: 8,
  date: '2026-10-13',
  blocks: [
    p('Recruiters often spend less than ten seconds on a first look at a CV. In that time, small mistakes create a big impression: careless, outdated or unprofessional. The good news is that almost all of them are easy to fix. Here are the fifteen we see most often in CVs from Bangladeshi job seekers, grouped by type.'),
    h2('Contact and personal details'),
    h3('1. An unprofessional email address'),
    p('"cool.boy420@…" or "princess_rina@…" will be noticed. Create a simple address with your name. It takes two minutes.'),
    compare('sexyrafi99@yahoo.com', 'rafiul.islam@gmail.com', 'Email address'),
    h3('2. Too much personal information'),
    p('Father’s name, mother’s name, religion, marital status, height, weight, blood group, national ID number and permanent address with village and post office are still common on Bangladeshi CVs. Unless the employer specifically asks for them (some government and NGO forms do), they take up space and can invite bias. Your name, phone, email, city and LinkedIn are enough.'),
    warn('Never put your NID number, passport number or date of birth on a CV you post publicly or upload to job sites. It exposes you to identity fraud.', 'Protect your identity'),
    h3('3. A wrong or unreachable phone number'),
    p('It sounds obvious, but one wrong digit means you will never get the call. Double-check it, and make sure it is a number you answer — including from unknown numbers during the hiring period.'),
    h3('4. A casual or edited photo'),
    p('If an employer asks for a photo, use a recent, well-lit passport-style picture with a plain background and formal clothes. No selfies, filters, sunglasses or group shots cropped down. If no photo is requested, leaving it out is perfectly fine.'),
    h2('Content mistakes'),
    h3('5. A generic objective'),
    p('"To work in a challenging and dynamic environment…" appears on thousands of CVs. Replace it with a specific summary. See our [resume summary examples](/blog/resume-summary-examples).'),
    h3('6. Listing duties instead of achievements'),
    p('Your job description says what you were supposed to do. Your CV should say what you actually achieved. Each bullet should answer "so what?" — ideally with a number.'),
    compare('Responsible for maintaining accounts.', 'Maintained accounts for 3 sister concerns and cleared a 9-month reconciliation backlog in 10 weeks.', 'Duties vs achievements'),
    h3('7. Writing one CV for every job'),
    p('A management trainee application at a bank and a sales role at an FMCG company need different emphasis. Tailor at least your summary, skills order and top bullets for each application.'),
    h3('8. Unexplained gaps'),
    p('Gaps are normal — session jams, family responsibilities, illness, preparing for BCS. Recruiters are more concerned by mystery than by the gap itself. A short line is enough: "2023–2024: Full-time preparation for the 45th BCS; completed Google Data Analytics Certificate."'),
    h3('9. Vague skills'),
    p('"Computer literate" and "MS Office" are assumed for most office jobs. List specific tools and your level: "Excel (pivot tables, Power Query)", "Tally ERP 9", "AutoCAD 2D".'),
    h3('10. Exaggeration'),
    p('Claiming "fluent" French after one course, or "expert" Python after a YouTube series, backfires quickly in interviews. Be accurate; it builds trust.'),
    h2('Format and presentation mistakes'),
    h3('11. Spelling and grammar errors'),
    p('"Responsiblities", "attension to detail", "I am belong to…" — errors like these suggest carelessness, especially in roles that involve writing or client contact. Read your CV aloud, use a spell checker, and ask a friend with strong English to review it.'),
    h3('12. Too long — or too cramped'),
    p('Freshers: one page. Experienced professionals: two pages at most, unless you are applying for academic or senior technical roles that expect more. Do not solve length by shrinking the font to 8pt and removing margins — cut weaker content instead.'),
    h3('13. Over-designed templates'),
    p('Skill bars ("Excel: 4 out of 5 stars"), heavy colours, photos in circles with borders, and multi-column layouts packed with icons may look striking, but they are hard to read and often break Applicant Tracking Systems. Clean and simple wins. Read the [ATS-friendly resume guide](/blog/ats-friendly-resume-guide) for details.'),
    h3('14. Sending a Word file with tracked changes or a strange name'),
    p('Always export to PDF unless asked otherwise, and name the file properly: **Firstname-Lastname-CV.pdf**. "final_cv_new(2)_updated.docx" does not inspire confidence.'),
    h3('15. Outdated information'),
    p('An old phone number, a job you left a year ago still listed as "present", or HSC results more prominent than your master’s degree. Review your CV fully every time you apply.'),
    h2('A 5-minute pre-send checklist'),
    ol(
      'Name, phone and professional email are correct and in the main body.',
      'No unnecessary personal details or ID numbers.',
      'Summary is tailored to this job.',
      'Most bullets start with an action verb and include a result.',
      'No spelling mistakes; consistent dates and formatting.',
      'Fits on one or two pages; saved as a well-named PDF.',
    ),
    tip('Print your CV or view it on your phone. Mistakes that you miss on a laptop screen often jump out on a different medium.', 'Change the view'),
    note('ResumeAI Pro’s ATS check flags many of these issues automatically — missing contact details, weak bullets, inconsistent dates and more.', 'Automate the check'),
    p('None of these fixes require more experience or qualifications. They just require care — and that care is exactly what recruiters are looking for.'),
  ],
};

const banglaVsEnglish: BlogPost = {
  slug: 'bangla-vs-english-cv',
  title: 'Bangla vs English CV: Which Should You Use in Bangladesh?',
  description: 'When to write your CV in English, when a Bangla CV is the better choice, and how to prepare both — for private companies, government jobs, NGOs and garments.',
  category: 'Bangladesh jobs',
  readMinutes: 6,
  date: '2026-10-06',
  blocks: [
    p('Most job seekers in Bangladesh assume a CV must be in English. For many roles, that is right. But a growing number of employers — local businesses, some government and semi-government bodies, small and medium enterprises, and front-line roles in garments, retail and services — are perfectly happy with, or even prefer, a well-written Bangla CV.'),
    p('Choosing the right language is a small decision that signals you understand the employer. Here is how to decide, and how to do each version well.'),
    h2('When an English CV is the right choice'),
    ul(
      '**Multinational companies** — FMCG, telecom, pharmaceuticals, consulting and tech firms work in English and often share CVs with regional teams abroad.',
      '**Private commercial banks and financial institutions** — especially for management trainee and officer roles.',
      '**International NGOs and UN agencies** — reports, donor communication and HR systems are English-based.',
      '**Export-oriented garments, buying houses and supply chain roles** — you will communicate with foreign buyers daily.',
      '**Tech, start-ups and fintech** — job descriptions, documentation and tools are in English.',
      '**Any job advert written in English** — the safest default is to match the language of the advert.',
    ),
    note('If the job description is in English, send an English CV. If it is in Bangla, a Bangla CV is usually welcome — and sometimes preferred.', 'The simple rule'),
    h2('When a Bangla CV makes sense'),
    ul(
      '**Local businesses and SMEs** where day-to-day work is in Bangla.',
      '**Front-line roles** — retail, field sales, delivery supervision, production floor positions — where the hiring manager may prefer Bangla.',
      '**Some government, semi-government and local-government positions** that publish circulars in Bangla. Always follow the specific format required in the circular; many government jobs use their own application forms rather than CVs.',
      '**Community-focused NGO roles** at field level.',
      '**Teaching roles** in Bangla-medium schools and madrasas.',
    ),
    p('A Bangla CV is not a "lesser" document. A clean, well-organised Bangla CV is far more impressive than an English CV full of grammatical errors.'),
    h2('Government jobs and BCS: a different process'),
    p('For BCS and most government posts, you do not submit a designed CV at all — you complete the official online application (for example through the Teletalk portal) with the information requested. Read the circular carefully. A CV becomes relevant later for some positions, or for semi-government bodies, autonomous institutions and public universities, which may ask for a "জীবন বৃত্তান্ত". In those cases, follow any format they specify exactly.'),
    h2('Writing a strong English CV'),
    ul(
      'Use simple, direct English. Clarity beats complicated vocabulary.',
      'Avoid outdated phrases like "I am belonging to a respectable family" or "humbly submit".',
      'Start bullets with action verbs and include numbers. See our list of [action verbs](/blog/action-verbs-for-resume).',
      'Check grammar carefully — or ask someone with strong English to review it.',
    ),
    h2('Writing a strong Bangla CV'),
    p('The principles are the same: clear structure, achievements over duties, and concise writing. A few Bangla-specific tips:'),
    ul(
      '**Use a proper Unicode Bangla font** (such as Noto Sans Bengali, Hind Siliguri or SolaimanLipi) so the text displays correctly on any computer and can be read by software. Avoid old ANSI/Bijoy-only fonts for digital CVs — they can turn into unreadable characters on other machines.',
      '**Use standard section headings** — পেশাগত সারসংক্ষেপ, কর্ম অভিজ্ঞতা, শিক্ষাগত যোগ্যতা, দক্ষতা, ভাষা, প্রশিক্ষণ.',
      '**Be consistent with numerals** — use either Bangla (২০২৫) or English (2025) digits throughout, not a mix.',
      '**Keep technical terms recognisable** — writing "Microsoft Excel" or "AutoCAD" in English inside a Bangla CV is perfectly acceptable and often clearer.',
      '**Avoid overly formal or archaic language** — modern, plain Bangla reads best.',
    ),
    example(
      'Bangla bullet example',
      '• চট্টগ্রাম অঞ্চলের ১৮টি দোকানে নতুন পণ্য বিপণন পরিচালনা করেছি; তিন মাসে বিক্রি ২৬% বৃদ্ধি পেয়েছে।',
      '• দৈনিক ৪০+ গ্রাহকের অভিযোগ সমাধান করেছি এবং পুনরাবৃত্ত অভিযোগ ১৫% কমিয়েছি।',
    ),
    h2('Should you prepare both?'),
    p('If you apply to a mix of employers, yes. Keep an English master CV and a Bangla version with the same structure and content. When a role clearly calls for one, send that one. Do not send both unless asked — it makes the recruiter’s job harder.'),
    tip('Write the English version first if your experience includes technical or international work; translating technical content into Bangla is easier than the other way round. For local, field or community roles, start with Bangla.'),
    h2('What about mixing languages?'),
    p('A CV written mostly in one language with occasional terms from the other (like brand names, software or degree names) is fine. What you should avoid is switching languages section by section — for example, an English summary followed by Bangla experience. It looks unfinished.'),
    h2('Language skills section'),
    p('Whichever language you write in, include a short languages section with honest levels: "Bangla — native; English — professional working proficiency (IELTS 6.5); Hindi — conversational". If you have a test score, mention it.'),
    note('ResumeAI Pro supports full Bangla CVs with proper Unicode fonts and Bangla section headings — switch the language in the design panel and your headings, dates and numerals update automatically.', 'Build both in minutes'),
    h2('The bottom line'),
    p('Match the employer. English is the default for multinationals, banks, export industries and tech; Bangla is a strong and respectable choice for local businesses, field roles and Bangla-language circulars. Whichever you choose, the same rules apply: clear structure, specific achievements and no errors.'),
  ],
};

export const BLOG_POSTS: BlogPost[] = [coverLetter, freshGraduates, atsGuide, actionVerbs, summaryExamples, quantify, mistakes, banglaVsEnglish]
  .sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function relatedPosts(post: BlogPost, count = 3) {
  const others = BLOG_POSTS.filter((item) => item.slug !== post.slug);
  const same = others.filter((item) => item.category === post.category);
  const rest = others.filter((item) => item.category !== post.category);
  return [...same, ...rest].slice(0, count);
}

export function categorySlug(category: BlogCategory) {
  return slugify(category.replace('&', 'and'));
}

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Tailwind classes per category: a soft chip and a gradient cover, both theme-aware. */
export const CATEGORY_STYLES: Record<BlogCategory, { chip: string; cover: string; emoji: string }> = {
  'Resume writing': { chip: 'bg-primary-soft text-primary', cover: 'from-indigo-500/20 via-violet-500/10 to-transparent dark:from-indigo-400/25', emoji: '✍️' },
  'Cover letters': { chip: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300', cover: 'from-sky-500/20 via-cyan-500/10 to-transparent dark:from-sky-400/25', emoji: '✉️' },
  'ATS & tech': { chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300', cover: 'from-emerald-500/20 via-teal-500/10 to-transparent dark:from-emerald-400/25', emoji: '🤖' },
  Freshers: { chip: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300', cover: 'from-amber-500/25 via-orange-500/10 to-transparent dark:from-amber-400/25', emoji: '🎓' },
  'Bangladesh jobs': { chip: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300', cover: 'from-rose-500/20 via-pink-500/10 to-transparent dark:from-rose-400/25', emoji: '🇧🇩' },
};
