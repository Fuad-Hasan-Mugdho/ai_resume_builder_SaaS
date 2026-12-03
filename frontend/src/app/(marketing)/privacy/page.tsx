import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, Mail, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How ResumeAI Pro collects, uses and protects your account, CV and payment verification data. We never ask for your bKash or Nagad PIN or OTP.',
  alternates: { canonical: '/privacy' },
};

const UPDATED = '3 December 2026';

const SECTIONS = [
  ['summary', 'The short version'],
  ['who-we-are', 'Who we are'],
  ['data-we-collect', 'Information we collect'],
  ['how-we-use', 'How we use your information'],
  ['ai', 'AI features'],
  ['payments', 'Payments'],
  ['sharing', 'Who we share it with'],
  ['cookies', 'Cookies'],
  ['retention', 'How long we keep it'],
  ['security', 'Security'],
  ['your-rights', 'Your choices and rights'],
  ['children', 'Children'],
  ['changes', 'Changes to this policy'],
  ['contact', 'Contact us'],
] as const;

export default function PrivacyPage() {
  return (
    <>
      <section className="border-b bg-hero-glow">
        <div className="container py-14 sm:py-20">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Your CV contains personal information. This page explains, in plain language, what we collect, why, and how you stay in control.</p>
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
            <div id="summary" className="not-prose scroll-mt-24 rounded-2xl border bg-card p-6 shadow-soft">
              <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-success" /> The short version</p>
              <ul className="mt-4 grid gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
                <li>• We collect only what we need to run the service: your account, the CVs and cover letters you create, and the details needed to verify your payments.</li>
                <li>• <b className="text-foreground">We never ask for your bKash or Nagad PIN or OTP</b> — not in the app, by e-mail, by phone or on social media.</li>
                <li>• We do not sell your data and we do not show you third-party ads.</li>
                <li>• We use one essential session cookie to keep you signed in. No advertising cookies.</li>
                <li>• You can download your CVs and delete your account at any time from Settings.</li>
              </ul>
            </div>

            <h2 id="who-we-are">1. Who we are</h2>
            <p>ResumeAI Pro (“<strong>ResumeAI Pro</strong>”, “<strong>we</strong>”, “<strong>us</strong>”) is an online CV and cover letter builder for job seekers in Bangladesh. We are responsible for the personal information processed through our website and apps. You can reach us at <a href="mailto:support@resumeai.pro">support@resumeai.pro</a>.</p>

            <h2 id="data-we-collect">2. Information we collect</h2>
            <h3>Information you give us</h3>
            <ul>
              <li><strong>Account details:</strong> your name, e-mail address and a securely hashed password. If you sign in with Google, we receive your name, e-mail address and Google account identifier — never your Google password.</li>
              <li><strong>CV and cover letter content:</strong> everything you type into the builder, such as contact details, work history, education, skills, photo (if you add one) and job descriptions you paste in for tailoring or ATS checks.</li>
              <li><strong>Payment verification details:</strong> when you pay for a CV via bKash or Nagad, you give us the provider, the mobile number you paid <em>from</em> (sender number), the Transaction ID (TrxID) and the amount. We use these only to match your payment against our merchant statement.</li>
              <li><strong>Support messages:</strong> anything you send us by e-mail.</li>
            </ul>
            <h3>Information collected automatically</h3>
            <ul>
              <li><strong>Usage records:</strong> for example when you created or updated a CV, which AI features you used and how often (to enforce fair-use limits), and how many times a paid CV was downloaded.</li>
              <li><strong>Technical data:</strong> IP address, browser type and basic request logs, kept for security, abuse prevention and debugging.</li>
              <li><strong>Analytics:</strong> if enabled, we use privacy-respecting aggregate analytics (such as page views) to understand which pages are useful. These do not identify you personally.</li>
            </ul>
            <p>We do <strong>not</strong> collect your bKash or Nagad PIN, OTP, account balance, card numbers or national ID numbers.</p>

            <h2 id="how-we-use">3. How we use your information</h2>
            <ul>
              <li>To create and maintain your account and keep you signed in.</li>
              <li>To store, display, and export your CVs and cover letters as PDFs.</li>
              <li>To provide AI writing, ATS scoring and career coaching features you request.</li>
              <li>To verify manual payments and unlock the CV you paid for.</li>
              <li>To send service e-mails — such as e-mail verification, password reset, and payment approval or rejection notices. We do not send marketing e-mails without your consent.</li>
              <li>To keep the service secure, prevent fraud and duplicate payments, and enforce our <Link href="/terms">Terms of Service</Link>.</li>
              <li>To fix bugs and improve the product using aggregated, non-identifying statistics.</li>
            </ul>

            <h2 id="ai">4. AI features</h2>
            <p>When you use an AI feature (for example, “improve this bullet point” or “write a summary”), we send the relevant text from your CV — and any job description you supply — to our AI processing provider to generate a response. We send only what is needed for that request. Our providers process this data on our behalf and are not permitted to use it to train their models or for their own purposes.</p>
            <p>AI suggestions can be inaccurate. Always review generated text before using it in an application.</p>

            <h2 id="payments">5. Payments</h2>
            <p>ResumeAI Pro charges a one-time fee (currently <strong>৳20 per CV</strong>) to download a watermark-free PDF. Payments are made directly through your own bKash or Nagad app using “Send Money” or “Payment” to the number shown at checkout. We are not a payment processor and we never have access to your mobile wallet.</p>
            <p>To verify a payment, an administrator compares the TrxID, sender number and amount you submit with our merchant account records. Administrators can see your name, e-mail address, CV title and these payment details — nothing else from your wallet.</p>
            <div className="not-prose my-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning/[0.07] p-5 text-[15px] leading-relaxed">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <p><b>We will never ask for your PIN or OTP.</b> If anyone claiming to be ResumeAI Pro asks for them, do not share them and report it to <a className="font-medium text-primary underline underline-offset-2" href="mailto:support@resumeai.pro">support@resumeai.pro</a>.</p>
            </div>

            <h2 id="sharing">6. Who we share it with</h2>
            <p>We do not sell or rent your personal information. We share it only with:</p>
            <ul>
              <li><strong>Service providers</strong> that help us run ResumeAI Pro — cloud hosting and database providers, an e-mail delivery service, an AI processing provider, and (if you choose it) Google for sign-in. They may process data only on our instructions.</li>
              <li><strong>Authorities</strong>, when we are legally required to do so under the laws of Bangladesh, or to protect the rights, safety and property of our users or the public.</li>
              <li><strong>A successor</strong>, if ResumeAI Pro is merged or acquired, in which case this policy will continue to apply to your data.</li>
            </ul>
            <p>Your CV is private. It is never shown publicly or shared with employers unless you download it and send it yourself.</p>

            <h2 id="cookies">7. Cookies</h2>
            <p>We use <strong>one essential cookie</strong> (<code>ra_session</code>) to keep you signed in securely. It is HTTP-only, so scripts on the page cannot read it, and it expires after 14 days or as soon as you sign out. Because it is strictly necessary for the service to work, it does not require consent.</p>
            <p>If you choose “Continue with Google”, a short-lived security cookie (valid for 10 minutes) protects the sign-in round trip against forgery and is then discarded.</p>
            <p>We also store your light/dark theme preference in your browser’s local storage. This never leaves your device. We do not use advertising or cross-site tracking cookies.</p>

            <h2 id="retention">8. How long we keep it</h2>
            <ul>
              <li><strong>Account and CV content:</strong> for as long as your account is active. When you delete your account, your profile, CVs and cover letters are deleted from our live systems immediately.</li>
              <li><strong>Payment records:</strong> we may retain the TrxID, amount, date and status of payments for up to 5 years after the payment, where needed for accounting, fraud prevention and to resolve disputes.</li>
              <li><strong>Logs and backups:</strong> technical logs are kept for a short period (usually up to 90 days). Encrypted backups are overwritten on a rolling schedule within 30 days.</li>
            </ul>

            <h2 id="security">9. Security</h2>
            <p>We protect your information with HTTPS encryption in transit, hashed passwords, HTTP-only session cookies, role-based access for administrators, rate limiting and regular updates. No online service can be perfectly secure, so please use a strong, unique password and sign out on shared computers. If we become aware of a breach affecting your personal data, we will notify you without undue delay.</p>

            <h2 id="your-rights">10. Your choices and rights</h2>
            <ul>
              <li><strong>Access and correction:</strong> you can view and edit your profile and CVs at any time in the app.</li>
              <li><strong>Export:</strong> you can download your CVs as PDF (paid) and copy your content at any time.</li>
              <li><strong>Deletion:</strong> you can permanently delete your account in <strong>Settings → Delete account</strong>. You can also e-mail us to request deletion.</li>
              <li><strong>Questions or objections:</strong> contact us and we will respond within 30 days.</li>
            </ul>

            <h2 id="children">11. Children</h2>
            <p>ResumeAI Pro is intended for people aged 16 and over. We do not knowingly collect information from younger children. If you believe a child has created an account, please contact us and we will delete it.</p>

            <h2 id="changes">12. Changes to this policy</h2>
            <p>We may update this policy as the service evolves or the law changes. We will change the “Last updated” date above, and for significant changes we will notify you by e-mail or in the app before they take effect.</p>

            <h2 id="contact">13. Contact us</h2>
            <p>Questions, requests or concerns about your privacy? We are happy to help.</p>
            <div className="not-prose mt-4 flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><Mail className="h-5 w-5" /></span>
                <div>
                  <p className="font-semibold">ResumeAI Pro Support</p>
                  <a href="mailto:support@resumeai.pro" className="text-sm text-primary hover:underline">support@resumeai.pro</a>
                </div>
              </div>
              <Link href="/terms" className="text-sm font-medium text-muted-foreground hover:text-foreground">Read our Terms of Service →</Link>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
