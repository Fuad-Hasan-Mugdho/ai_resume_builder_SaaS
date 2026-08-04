'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, getApiErrorMessage } from '@/lib/api';
import { Badge, Button, Card, EmptyState, Input, PageHeading } from '@/components/ui';

type SavedResume = { id: string; title: string };
type Payment = {
  id: string;
  resumeId?: string;
  provider: string;
  transactionId: string;
  amount: number;
  status: string;
  rejectionNote?: string;
  exportUsedAt?: string;
  accessExpiresAt?: string;
  resume?: SavedResume;
};

export default function PricingPage() {
  const [provider, setProvider] = useState<'BKASH' | 'NAGAD'>('BKASH');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [savedResumeCount, setSavedResumeCount] = useState(0);
  const [resumeId, setResumeId] = useState('');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectionNotice, setSelectionNotice] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const merchantNumber = process.env.NEXT_PUBLIC_PAYMENT_NUMBER || '01551806306';

  async function loadPage() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [resumeResponse, paymentResponse] = await Promise.all([
        api.get('/resumes', { headers }),
        api.get('/payments/manual/status', { headers }),
      ]);
      const allResumes = resumeResponse.data as SavedResume[];
      const allPayments = paymentResponse.data as Payment[];
      const now = new Date();
      const eligibleResumes = allResumes.filter((resume) => {
        const latestPayment = allPayments.find((payment) => payment.resumeId === resume.id);
        if (!latestPayment) return true;
        if (latestPayment.status === 'PENDING') return false;
        const approvedAndActive = latestPayment.status === 'APPROVED' &&
          (!latestPayment.accessExpiresAt || new Date(latestPayment.accessExpiresAt) > now);
        return !approvedAndActive;
      });

      setSavedResumeCount(allResumes.length);
      setResumes(eligibleResumes);
      setPayments(allPayments);
      const requestedId = new URLSearchParams(window.location.search).get('resumeId');
      const requestedResume = allResumes.find((resume) => resume.id === requestedId);
      const requestedIsEligible = eligibleResumes.some((resume) => resume.id === requestedId);
      const requestedPayment = allPayments.find((payment) => payment.resumeId === requestedId);
      setSelectionNotice(requestedResume && !requestedIsEligible
        ? requestedPayment?.status === 'PENDING'
          ? `${requestedResume.title} already has a payment waiting for admin approval.`
          : `${requestedResume.title} already has active download access. No new payment is needed.`
        : '');
      setResumeId((current) => {
        if (eligibleResumes.some((resume) => resume.id === current)) return current;
        return (requestedIsEligible ? requestedId : eligibleResumes[0]?.id) || '';
      });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  useEffect(() => { loadPage(); }, []);

  async function submitPayment() {
    const token = localStorage.getItem('token');
    if (!token) return setError('Please login first');
    if (!resumeId || !senderNumber.trim() || !transactionId.trim()) return setError('Select a CV and enter the sender number and Transaction ID');
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await api.post('/payments/manual', { resumeId, provider, senderNumber, transactionId }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Payment submitted for this CV. Admin approval is pending.');
      setTransactionId('');
      await loadPage();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading eyebrow="One-time CV access" title="Pay only for the CV you download" description="No subscription and no automatic charge. Submit one ৳20 bKash or Nagad payment for one selected CV." actions={<Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">Secure manual verification</Badge>} />

      <div className="grid gap-5 lg:grid-cols-[.72fr_1.28fr]">
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white shadow-2xl shadow-slate-950/15 sm:p-8"><div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl" /><div className="relative"><p className="text-xs font-black uppercase tracking-[.18em] text-blue-300">Per selected CV</p><p className="mt-3 text-7xl font-black tracking-tight">৳20</p><p className="mt-2 text-sm text-slate-300">Seven days of watermark-free download access after approval.</p><div className="my-7 h-px bg-white/10" /><ol className="space-y-5">{[['1', 'Choose a saved CV'], ['2', `Send ৳20 to ${merchantNumber}`], ['3', 'Submit sender number & TrxID'], ['4', 'Download after admin approval']].map(([number, text]) => <li className="flex items-center gap-3" key={number}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-black text-blue-200">{number}</span><span className="text-sm font-semibold text-slate-200">{text}</span></li>)}</ol><div className="mt-8 rounded-2xl border border-amber-300/15 bg-amber-300/10 p-4 text-xs leading-5 text-amber-100"><b>Safety:</b> ResumeAI never asks for your PIN, OTP or account password.</div></div></section>

        <Card className="p-6 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow">Submit payment</p><h2 className="text-2xl font-black tracking-tight text-slate-950">Unlock a CV download</h2></div><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-xl">↗</span></div>
          {savedResumeCount === 0 ? <div className="mt-7"><EmptyState title="No saved CV yet" description="Create and save your CV first. You can preview everything before paying." action={<Link className="inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white" href="/resume-builder">Create a CV</Link>} /></div>
          : resumes.length === 0 ? <div className="mt-7"><EmptyState title="Nothing needs payment" description="Every saved CV already has active access or a payment waiting for approval." action={<Link className="font-bold text-blue-700" href="/dashboard">Return to dashboard →</Link>} /></div>
          : <div className="mt-7 space-y-5"><label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">CV to unlock</span><select className="min-h-12 w-full rounded-xl border px-3.5 py-2.5 text-sm" value={resumeId} onChange={(event) => setResumeId(event.target.value)}>{resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.title}</option>)}</select></label><div><span className="mb-2 block text-sm font-bold text-slate-700">Payment method</span><div className="grid grid-cols-2 gap-3">{(['BKASH', 'NAGAD'] as const).map((item) => <button key={item} className={`rounded-xl border p-3 text-sm font-black transition ${provider === item ? 'border-blue-500 bg-blue-50 text-blue-700 ring-4 ring-blue-500/10' : 'bg-white text-slate-600 hover:border-slate-300'}`} onClick={() => setProvider(item)}>{item === 'BKASH' ? 'bKash' : 'Nagad'}</button>)}</div></div><div className="grid gap-4 sm:grid-cols-2"><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Sender mobile</span><Input placeholder="01XXXXXXXXX" value={senderNumber} onChange={(event) => setSenderNumber(event.target.value)} /></label><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Transaction ID</span><Input placeholder="Example: AB12CD34" value={transactionId} onChange={(event) => setTransactionId(event.target.value)} /></label></div><Button className="w-full" disabled={loading} onClick={submitPayment}>{loading ? 'Submitting for review…' : 'Submit for admin approval'} <span>→</span></Button></div>}
          {selectionNotice && <p className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm font-semibold text-blue-800">{selectionNotice}</p>}{message && <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">✓ {message}</p>}{error && <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        </Card>
      </div>

      {payments.length > 0 && <Card><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Payment activity</p><h2 className="text-xl font-black text-slate-950">Your submissions</h2></div><button className="rounded-xl border bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50" onClick={loadPage}>↻ Refresh</button></div><div className="mt-5 grid gap-3 md:grid-cols-2">{payments.map((payment) => { const expired = payment.status === 'APPROVED' && Boolean(payment.accessExpiresAt && new Date(payment.accessExpiresAt) <= new Date()); const statusLabel = expired ? 'EXPIRED' : payment.status === 'APPROVED' ? 'DOWNLOAD ACTIVE' : payment.status; const statusClass = statusLabel === 'DOWNLOAD ACTIVE' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : statusLabel === 'PENDING' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-red-200 bg-red-50 text-red-700'; return <div key={payment.id} className="rounded-2xl border bg-slate-50/60 p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-black text-slate-900">{payment.resume?.title || 'Legacy payment'}</p><p className="mt-1 text-xs text-slate-500">{payment.provider} · ৳{payment.amount} · {payment.transactionId}</p></div><Badge className={statusClass}>{statusLabel}</Badge></div>{payment.accessExpiresAt && <p className="mt-3 text-xs font-semibold text-emerald-700">Access until {new Date(payment.accessExpiresAt).toLocaleString()}</p>}{payment.rejectionNote && <p className="mt-3 text-xs font-semibold text-red-600">{payment.rejectionNote}</p>}</div>;})}</div></Card>}
    </div>
  );
}
