import type { Metadata } from 'next';
import { Check, Clock, CreditCard, Download, Minus, ShieldCheck } from 'lucide-react';
import { ButtonLink } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Pricing — free to build, ৳20 per CV download',
  description: 'Build unlimited resumes with free AI writing and ATS checks. Pay just ৳20 by bKash or Nagad to download a watermark-free PDF with 7 days of re-downloads.',
};

const ROWS: Array<[string, boolean, boolean]> = [
  ['Unlimited resumes & all templates', true, true],
  ['AI summary, bullet & skills writer', true, true],
  ['ATS score & job keyword matching', true, true],
  ['Cover letter generator & career coach', true, true],
  ['Live preview', true, true],
  ['Watermark-free A4 PDF', false, true],
  ['ATS-readable selectable text', false, true],
  ['Unlimited re-downloads for 7 days', false, true],
];

const STEPS = [
  { icon: CreditCard, title: 'Send ৳20', text: 'Use bKash or Nagad “Send Money” to our merchant number shown at checkout.' },
  { icon: ShieldCheck, title: 'Submit the TrxID', text: 'Paste the Transaction ID from your SMS. We never ask for your PIN or OTP.' },
  { icon: Clock, title: 'We verify', text: 'Usually within an hour (9am–11pm). You get an email the moment it’s approved.' },
  { icon: Download, title: 'Download', text: 'Download as often as you like for 7 days — edits included.' },
];

export default function PricingPage() {
  return (
    <>
      <section className="bg-hero-glow">
        <div className="container py-16 text-center sm:py-20">
          <p className="eyebrow">Pricing</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">Pay for the CV, <span className="gradient-text">not a subscription</span></h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">Everything is free while you build. When your CV is ready to send, unlock its PDF for ৳20 — less than a cup of coffee.</p>
        </div>
      </section>
      <section className="container -mt-4 pb-20">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-lift">
          <div className="grid grid-cols-[1.6fr_1fr_1fr] border-b">
            <div className="p-6" />
            <div className="border-l p-6 text-center"><p className="font-semibold">Free</p><p className="mt-2 font-display text-4xl font-extrabold">৳0</p><p className="text-xs text-muted-foreground">forever</p></div>
            <div className="border-l bg-gradient-to-b from-primary-soft to-transparent p-6 text-center"><p className="font-semibold text-primary">Per CV</p><p className="mt-2 font-display text-4xl font-extrabold">৳20</p><p className="text-xs text-muted-foreground">one-time</p></div>
          </div>
          {ROWS.map(([label, free, paid]) => (
            <div key={label} className="grid grid-cols-[1.6fr_1fr_1fr] border-b text-sm last:border-0">
              <div className="p-4 pl-6">{label}</div>
              <div className="grid place-items-center border-l p-4">{free ? <Check className="h-5 w-5 text-success" /> : <Minus className="h-5 w-5 text-muted-foreground/50" />}</div>
              <div className="grid place-items-center border-l bg-primary-soft/30 p-4">{paid ? <Check className="h-5 w-5 text-success" /> : <Minus className="h-5 w-5" />}</div>
            </div>
          ))}
          <div className="grid gap-3 border-t bg-muted/30 p-6 sm:grid-cols-2">
            <ButtonLink href="/auth/register" variant="secondary" size="lg">Start for free</ButtonLink>
            <ButtonLink href="/auth/register" size="lg">Build & download my CV</ButtonLink>
          </div>
        </div>

        <div className="mx-auto mt-24 max-w-5xl">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">How payment works</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div key={step.title} className="surface p-6">
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary"><step.icon className="h-5 w-5" /></span><span className="font-display text-3xl font-extrabold text-muted">{index + 1}</span></div>
                <h3 className="mt-4 font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="rounded-full bg-[#e2136e] px-4 py-1.5 font-bold text-white">bKash</span>
            <span className="rounded-full bg-[#f6921e] px-4 py-1.5 font-bold text-white">Nagad</span>
            <span className="text-muted-foreground">Payment not approved? Contact support and we’ll sort it out or refund you.</span>
          </div>
        </div>
      </section>
    </>
  );
}
