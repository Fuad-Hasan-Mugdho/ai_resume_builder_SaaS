'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Check, CheckCircle2, Clock, Copy, Download, ShieldCheck, Smartphone, XCircle } from 'lucide-react';
import { downloadResumePdf } from '@/components/builder/download';
import type { SavedResume } from '@/components/builder/use-resume-editor';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { Button, ButtonLink, Card, EmptyState, Field, Input, Skeleton } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cn, formatDate } from '@/lib/utils';

const PROVIDERS = {
  BKASH: { name: 'bKash', color: '#e2136e', soft: 'rgba(226,19,110,.08)', steps: ['Open the bKash app (or dial *247#)', 'Tap “Send Money”', 'Enter the number below and the exact amount', 'Confirm with your PIN — the app shows a Transaction ID (TrxID)'] },
  NAGAD: { name: 'Nagad', color: '#f7941d', soft: 'rgba(247,148,29,.09)', steps: ['Open the Nagad app (or dial *167#)', 'Tap “Send Money”', 'Enter the number below and the exact amount', 'Confirm with your PIN — note the Transaction ID'] },
} as const;
type Provider = keyof typeof PROVIDERS;

export default function CheckoutPage() {
  const { resumeId } = useParams<{ resumeId: string }>();
  const { config } = useAuth();
  const [resume, setResume] = useState<SavedResume | null>(null);
  const [missing, setMissing] = useState(false);
  const [provider, setProvider] = useState<Provider>('BKASH');
  const [sender, setSender] = useState('');
  const [trx, setTrx] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await api.get<SavedResume>(`/resumes/${resumeId}`);
      setResume(response.data);
    } catch {
      setMissing(true);
    }
  }, [resumeId]);

  useEffect(() => { void load(); }, [load]);
  // While a payment is pending, poll so the page flips to "unlocked" by itself.
  useEffect(() => {
    if (resume?.access.status !== 'PENDING') return;
    const timer = setInterval(() => void load(), 5000);
    return () => clearInterval(timer);
  }, [resume?.access.status, load]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post<{ status: string }>('/payments/manual', { resumeId, provider, senderNumber: sender, transactionId: trx });
      if (data.status === 'APPROVED') toast.success('Payment verified — your CV is unlocked!');
      else toast.success('Payment submitted! We’ll verify it shortly.');
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  if (missing) return <EmptyState title="Resume not found" description="It may have been deleted." action={<ButtonLink href="/dashboard">Back to dashboard</ButtonLink>} />;
  if (!resume) return <div className="grid gap-6 lg:grid-cols-[1fr_340px]"><Skeleton className="h-[520px]" /><Skeleton className="h-[420px]" /></div>;

  const status = resume.access.status;
  const info = PROVIDERS[provider];
  const payTo = config.paymentNumbers?.[provider] || config.paymentNumber;
  const copy = (value: string) => navigator.clipboard.writeText(value).then(() => toast.success('Copied'));

  return (
    <div className="grid gap-6">
      <Link href={`/resume-builder/${resumeId}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to editor</Link>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          {status === 'ACTIVE' ? (
            <Card className="p-8 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-success/10 text-success"><CheckCircle2 className="h-8 w-8" /></div>
              <h1 className="mt-5 text-2xl font-bold">Your CV is unlocked 🎉</h1>
              <p className="mt-2 text-muted-foreground">Download as many times as you like until <b className="text-foreground">{formatDate(resume.access.expiresAt, true)}</b>. Edits you make are included in every download.</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={() => downloadResumePdf(resume.id, resume.resumeDataJson.personal.fullName || resume.title)}><Download className="h-4 w-4" /> Download PDF</Button>
                <ButtonLink href={`/resume-builder/${resume.id}`} size="lg" variant="secondary">Keep editing</ButtonLink>
              </div>
            </Card>
          ) : status === 'PENDING' ? (
            <Card className="p-8">
              <div className="flex flex-col items-center text-center">
                <div className="relative grid h-16 w-16 place-items-center rounded-2xl bg-warning/10 text-warning"><Clock className="h-8 w-8" /><span className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-ping rounded-full bg-warning/60" /></div>
                <h1 className="mt-5 text-2xl font-bold">We’re verifying your payment</h1>
                <p className="mt-2 max-w-md text-muted-foreground">Transaction ID <b className="font-mono text-foreground">{resume.access.transactionId}</b> has been received. {config.autoVerify ? 'Most payments are verified automatically within a minute. If yours takes longer, our team will check it by hand.' : 'Verification usually takes less than an hour (9am–11pm).'} This page updates automatically and we’ll email you too.</p>
              </div>
              <ol className="mx-auto mt-8 grid max-w-sm gap-4">
                {[['Payment submitted', true], ['Verification by our team', false], ['Download unlocked', false]].map(([label, done], index) => (
                  <li key={label as string} className="flex items-center gap-3">
                    <span className={cn('grid h-8 w-8 place-items-center rounded-full text-sm font-bold', done ? 'bg-success text-white' : index === 1 ? 'bg-warning/15 text-warning ring-2 ring-warning/40' : 'bg-muted text-muted-foreground')}>{done ? <Check className="h-4 w-4" /> : index + 1}</span>
                    <span className={cn('text-sm font-medium', !done && index !== 1 && 'text-muted-foreground')}>{label as string}</span>
                  </li>
                ))}
              </ol>
            </Card>
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="border-b p-6 sm:p-8">
                <p className="eyebrow">Unlock download</p>
                <h1 className="mt-2 text-2xl font-bold">Pay ৳{config.price} with mobile banking</h1>
                <p className="mt-1.5 text-muted-foreground">One-time payment for this CV. No subscription, no hidden charges.</p>
                {status === 'REJECTED' && <p className="mt-4 flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger"><XCircle className="mt-0.5 h-4 w-4 shrink-0" /> Your previous payment (TrxID {resume.access.transactionId}) couldn’t be verified: {resume.access.rejectionNote}. Please check and submit again.</p>}
              </div>
              <form onSubmit={submit} className="grid gap-7 p-6 sm:p-8">
                <div>
                  <p className="mb-3 text-sm font-semibold">1. Choose payment method</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(Object.keys(PROVIDERS) as Provider[]).map((key) => (
                      <button type="button" key={key} aria-pressed={provider === key} onClick={() => setProvider(key)} className={cn('flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition', provider === key ? 'shadow-soft' : 'border-border hover:bg-muted/60')} style={provider === key ? { borderColor: PROVIDERS[key].color, background: PROVIDERS[key].soft } : undefined}>
                        <span className="grid h-10 w-10 place-items-center rounded-xl text-sm font-black text-white" style={{ background: PROVIDERS[key].color }}>{PROVIDERS[key].name.charAt(0)}</span>
                        <span><span className="block font-bold">{PROVIDERS[key].name}</span><span className="text-xs text-muted-foreground">Send Money</span></span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-semibold">2. Send exactly ৳{config.price}</p>
                  <div className="rounded-2xl border p-5" style={{ background: info.soft }}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl bg-card p-3.5 shadow-soft">
                        <p className="text-xs text-muted-foreground">{info.name} personal number</p>
                        <div className="mt-1 flex items-center justify-between gap-2"><span className="font-mono text-lg font-bold tracking-wide">{payTo || '—'}</span><button type="button" onClick={() => copy(payTo)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted" aria-label="Copy number"><Copy className="h-4 w-4" /></button></div>
                      </div>
                      <div className="rounded-xl bg-card p-3.5 shadow-soft">
                        <p className="text-xs text-muted-foreground">Amount</p>
                        <div className="mt-1 flex items-center justify-between gap-2"><span className="font-mono text-lg font-bold">৳{config.price}.00</span><button type="button" onClick={() => copy(String(config.price))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted" aria-label="Copy amount"><Copy className="h-4 w-4" /></button></div>
                      </div>
                    </div>
                    <ol className="mt-4 grid gap-1.5 text-sm text-muted-foreground">{info.steps.map((stepText, index) => <li key={stepText} className="flex gap-2"><span className="font-semibold text-foreground">{index + 1}.</span>{stepText}</li>)}</ol>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-semibold">3. Enter payment details</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Your bKash/Nagad number" hint="The exact number you sent money from — it must match for instant verification"><div className="relative"><Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input required inputMode="tel" value={sender} onChange={(event) => setSender(event.target.value)} placeholder="01XXXXXXXXX" className="pl-9" maxLength={14} /></div></Field>
                    <Field label="Transaction ID (TrxID)" hint="Found in the confirmation SMS"><Input required value={trx} onChange={(event) => setTrx(event.target.value.toUpperCase().replace(/\s/g, ''))} placeholder="e.g. BGT7K2LM9Q" className="font-mono uppercase tracking-wide" maxLength={30} /></Field>
                  </div>
                </div>

                {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">{error}</p>}
                <Button type="submit" size="lg" loading={submitting} className="w-full">Submit for verification</Button>
                <p className="-mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-success" /> We will never ask for your PIN, OTP or password.</p>
              </form>
            </Card>
          )}
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-8">
          <Card className="overflow-hidden p-0">
            <div className="bg-muted/60 px-8 pt-6"><ResumeThumbnail data={resume.resumeDataJson} width={260} watermark={status !== 'ACTIVE'} className="mx-auto rounded-t shadow-soft" /></div>
            <div className="border-t p-5">
              <p className="font-semibold">{resume.title}</p>
              <p className="text-sm text-muted-foreground">{resume.resumeDataJson.personal.fullName}</p>
              <div className="mt-4 grid gap-2 border-t pt-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">CV download access</span><span>{config.accessDays} days</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Re-downloads</span><span>Unlimited</span></div>
                <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>৳{config.price}</span></div>
              </div>
            </div>
          </Card>
          <p className="px-1 text-xs leading-relaxed text-muted-foreground">Need help? Email <a className="font-medium text-foreground" href="mailto:support@resumeai.pro">support@resumeai.pro</a> with your TrxID. Payments that can’t be verified are not charged twice.</p>
        </aside>
      </div>
    </div>
  );
}
