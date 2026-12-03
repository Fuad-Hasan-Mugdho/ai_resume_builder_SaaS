import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Receipt } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms for using ResumeAI Pro: accounts, the ৳20 per-CV payment, 7-day download access, refunds, acceptable use and governing law.',
  alternates: { canonical: '/terms' },
};

const UPDATED = '3 December 2026';

const SECTIONS = [
  ['acceptance', 'Accepting these terms'],
  ['service', 'The service'],
  ['accounts', 'Your account'],
  ['pricing', 'Pricing and payment'],
  ['access', 'Download access'],
  ['refunds', 'Refunds'],
  ['content', 'Your content'],
  ['ai', 'AI-generated content'],
  ['acceptable-use', 'Acceptable use'],
  ['ip', 'Our intellectual property'],
  ['availability', 'Availability and changes'],
  ['termination', 'Suspension and deletion'],
  ['liability', 'Disclaimers and liability'],
  ['law', 'Governing law'],
  ['contact', 'Contact'],
] as const;

export default function TermsPage() {
  return (
    <>
      <section className="border-b bg-hero-glow">
        <div className="container py-14 sm:py-20">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Terms of Service</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">The agreement between you and ResumeAI Pro. We have kept it as short and plain as we can.</p>
          <p className="mt-6 text-sm text-muted-foreground">Last updated: <time dateTime="2026-12-03">{UPDATED}</time></p>
        </div>
      </section>

      <div className="container py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Contents">
            <nav className="sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Contents</p>
              <ol className="mt-4 grid gap-0.5 border-l">
                {SECTIONS.map(([id, label]) => (
                  <li key={id}><a href={`#${id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground">{label}</a></li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="prose prose-slate max-w-[72ch] dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:text-2xl prose-p:leading-[1.8] prose-a:text-primary prose-a:underline-offset-2 prose-strong:text-foreground prose-li:marker:text-primary/70">
            <div className="not-prose grid gap-3 rounded-2xl border bg-card p-6 shadow-soft sm:grid-cols-3">
              {[
                ['Free to build', 'Create unlimited CVs and use AI writing and ATS checks for free.'],
                ['৳20 per CV', 'A one-time payment unlocks a watermark-free PDF of one CV.'],
                ['7 days of downloads', 'Re-download that CV as often as you like for 7 days, edits included.'],
              ].map(([title, text]) => (
                <div key={title}>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>

            <h2 id="acceptance">1. Accepting these terms</h2>
            <p>By creating an account or using ResumeAI Pro (the “<strong>Service</strong>”), you agree to these Terms of Service and our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the Service. You must be at least 16 years old to use ResumeAI Pro.</p>

            <h2 id="service">2. The service</h2>
            <p>ResumeAI Pro is an online tool for writing, designing and exporting CVs and cover letters. It includes templates, AI writing suggestions, ATS (Applicant Tracking System) scoring and a career assistant. We help you present yourself well, but we are not a recruitment agency and we do not guarantee interviews, job offers or any particular ATS outcome.</p>

            <h2 id="accounts">3. Your account</h2>
            <ul>
              <li>Provide accurate information and keep your e-mail address up to date — we use it for verification, password resets and payment notifications.</li>
              <li>Keep your password confidential. You are responsible for activity under your account.</li>
              <li>Tell us promptly at <a href="mailto:support@resumeai.pro">support@resumeai.pro</a> if you suspect unauthorised access.</li>
              <li>One person per account. Accounts may not be sold or transferred.</li>
            </ul>

            <h2 id="pricing">4. Pricing and payment</h2>
            <p>Building and editing CVs is free. To download a CV as a watermark-free PDF, you pay a <strong>one-time fee of ৳20 (twenty taka) per CV</strong>. There is no subscription and no automatic renewal. The price shown at checkout is the price you pay; we may change prices in future, but changes never affect payments already submitted.</p>
            <h3>How manual payment works</h3>
            <ol>
              <li>Send the exact amount from your own bKash or Nagad account to the number shown at checkout.</li>
              <li>Submit the sender number and the Transaction ID (TrxID) from your confirmation SMS.</li>
              <li>We verify the payment against our merchant records — usually within an hour between 9 am and 11 pm (Bangladesh time), and in any case within 24 hours.</li>
              <li>Once approved, the CV is unlocked and we e-mail you. If we cannot verify the payment, we e-mail you the reason so you can correct it and resubmit.</li>
            </ol>
            <div className="not-prose my-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning/[0.07] p-5 text-[15px] leading-relaxed">
              <Receipt className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <p>Submitting a TrxID you did not pay, or one belonging to someone else, is fraud. It will be rejected and may lead to account suspension. <b>We will never ask for your PIN or OTP.</b></p>
            </div>
            <p>Any charges your mobile financial service provider applies (such as Send Money or cash-out fees) are your responsibility.</p>

            <h2 id="access">5. Download access</h2>
            <ul>
              <li>Each payment unlocks <strong>one specific CV</strong> — the one you paid for.</li>
              <li>From the moment the payment is approved, you can edit and download that CV as a watermark-free PDF as many times as you like for <strong>7 days</strong>.</li>
              <li>After 7 days, the CV stays in your account and you can keep editing it for free. Downloading a watermark-free PDF again requires a new payment.</li>
              <li>PDFs you have already downloaded are yours to keep and use forever.</li>
            </ul>

            <h2 id="refunds">6. Refunds</h2>
            <p>Because a paid CV is delivered digitally and immediately after approval, payments for approved and downloaded CVs are generally non-refundable. We will, however, refund you in these cases:</p>
            <ul>
              <li><strong>Unverified payments:</strong> if you sent money to our number but we cannot match it to a CV unlock (for example, due to an incorrect TrxID that we later confirm), and you do not want to resubmit, we will refund the amount to the sender number once we have confirmed receipt.</li>
              <li><strong>Duplicate payments:</strong> if you accidentally pay twice for the same CV during the same access period, we will refund the extra payment.</li>
              <li><strong>Overpayments:</strong> if you sent more than the price shown, we will refund the difference.</li>
              <li><strong>Service failure:</strong> if a technical fault on our side prevents you from downloading a paid CV during its access period and we cannot fix it, we will refund you or extend your access.</li>
            </ul>
            <p>To request a refund, e-mail <a href="mailto:support@resumeai.pro">support@resumeai.pro</a> within <strong>14 days</strong> of the payment with your sender number, TrxID and the e-mail address on your account. Approved refunds are sent to the original bKash or Nagad sender number within 7 working days. We may deduct any transfer fee charged by the provider for sending the refund.</p>

            <h2 id="content">7. Your content</h2>
            <p>You own everything you write and upload — your CVs, cover letters and photos (“<strong>Your Content</strong>”). You give us a limited permission to store, process and display Your Content only as needed to provide the Service to you (including sending relevant parts to our AI provider when you use AI features). We do not publish Your Content or share it with employers.</p>
            <p>You are responsible for Your Content. Make sure it is truthful, that you have the right to use any photos, and that it does not include anyone else’s personal data without permission.</p>

            <h2 id="ai">8. AI-generated content</h2>
            <p>AI suggestions are generated automatically and may contain errors, exaggerations or wording that does not fit your situation. You are responsible for reviewing and editing anything you choose to use. Never include claims in your CV that are not true. Fair-use limits apply to AI features to keep the Service fast and affordable for everyone.</p>

            <h2 id="acceptable-use">9. Acceptable use</h2>
            <p>Please do not:</p>
            <ul>
              <li>Use the Service to create fraudulent documents, impersonate another person, or misrepresent qualifications in a way intended to deceive.</li>
              <li>Upload unlawful, hateful, harassing or sexually explicit content.</li>
              <li>Attempt to bypass the payment, watermark or download-access controls.</li>
              <li>Scrape, overload, reverse engineer or probe the Service for vulnerabilities, or access other users’ data.</li>
              <li>Resell the Service or use automated means to create accounts or call AI features in bulk.</li>
            </ul>

            <h2 id="ip">10. Our intellectual property</h2>
            <p>The ResumeAI Pro name, logo, website, software and template designs belong to us. You may use our templates to create and distribute CVs for your own job applications. You may not copy, resell or redistribute the templates or the software itself.</p>

            <h2 id="availability">11. Availability and changes</h2>
            <p>We work hard to keep ResumeAI Pro available and your data safe, but the Service is provided “as is” and may occasionally be unavailable for maintenance or reasons beyond our control. We may add, change or remove features over time. If we make a change that significantly affects paid access you have already bought, we will make it right — for example, by extending access or refunding you.</p>
            <p>We may update these Terms. We will change the “Last updated” date and, for material changes, notify you by e-mail or in the app. Continuing to use the Service after changes take effect means you accept them.</p>

            <h2 id="termination">12. Suspension and deletion</h2>
            <p>You can stop using ResumeAI Pro at any time and permanently delete your account in <strong>Settings → Delete account</strong>. Deletion removes your profile, CVs and cover letters and cannot be undone, so download anything you need first.</p>
            <p>We may suspend or close accounts that seriously or repeatedly break these Terms — for example, payment fraud or abuse of the Service. Where reasonable, we will warn you first and explain why.</p>

            <h2 id="liability">13. Disclaimers and liability</h2>
            <p>To the maximum extent permitted by law, ResumeAI Pro is not liable for indirect or consequential losses, such as lost job opportunities, lost income or lost data, arising from your use of the Service. Our total liability to you for any claim relating to the Service is limited to the amount you paid us in the 12 months before the claim. Nothing in these Terms limits any rights you have under the consumer protection laws of Bangladesh that cannot be excluded.</p>

            <h2 id="law">14. Governing law</h2>
            <p>These Terms are governed by the laws of the People’s Republic of Bangladesh. We would always prefer to resolve any concern informally — please contact us first. If a dispute cannot be resolved, it will be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh.</p>

            <h2 id="contact">15. Contact</h2>
            <div className="not-prose mt-4 flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><Mail className="h-5 w-5" /></span>
                <div>
                  <p className="font-semibold">Questions about these terms or a payment?</p>
                  <a href="mailto:support@resumeai.pro" className="text-sm text-primary hover:underline">support@resumeai.pro</a>
                </div>
              </div>
              <Link href="/privacy" className="text-sm font-medium text-muted-foreground hover:text-foreground">Read our Privacy Policy →</Link>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
