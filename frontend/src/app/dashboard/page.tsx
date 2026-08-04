'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Badge, Button, Card, EmptyState, Input, PageHeading } from '@/components/ui';
import { useRequireAuth } from '@/hooks/use-require-auth';

type SavedResume = {
  id: string;
  title: string;
  updatedAt: string;
  resumeDataJson?: { personal?: { fullName?: string; email?: string } };
  atsScore?: number;
};

type ResumePayment = {
  id: string;
  resumeId?: string;
  transactionId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  accessExpiresAt?: string;
  exportUsedAt?: string;
  createdAt: string;
};

export default function DashboardPage() {
  const authReady = useRequireAuth();
  const [data, setData] = useState<any>(null);
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [payments, setPayments] = useState<ResumePayment[]>([]);
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      api.get('/dashboard', { headers }),
      api.get('/resumes', { headers }),
      api.get('/payments/manual/status', { headers }),
    ]).then(([dashboardResponse, resumesResponse, paymentsResponse]) => {
      setData(dashboardResponse.data);
      setResumes(resumesResponse.data);
      setPayments(paymentsResponse.data);
      setProfile({ name: dashboardResponse.data.userName, email: dashboardResponse.data.userEmail });
    });
  }, []);

  async function saveProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const response = await api.patch('/auth/profile', profile, { headers: { Authorization: `Bearer ${token}` } });
    localStorage.setItem('resumeai-user', JSON.stringify(response.data));
    window.dispatchEvent(new Event('resumeai:auth-changed'));
    setData((old: any) => ({ ...old, userName: response.data.name, userEmail: response.data.email }));
    setProfileMessage('Profile updated.');
  }

  if (!authReady || !data) return <div className="space-y-5"><div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200" /><div className="grid gap-4 md:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />)}</div></div>;

  const activeDownloads = payments.filter((payment) =>
    payment.status === 'APPROVED' &&
    payment.accessExpiresAt &&
    new Date(payment.accessExpiresAt) > new Date(),
  ).length;
  const pendingPayments = payments.filter((payment) => payment.status === 'PENDING').length;

  return (
    <div className="space-y-8">
      <PageHeading eyebrow="Your workspace" title={`Good to see you, ${data.userName.split(' ')[0]}`} description="Manage saved CVs, payment access and free career tools from one place." actions={<Link className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20" href="/resume-builder">＋ Create new CV</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
        ['Saved CVs', data.totalResumes, 'All drafts and completed CVs', 'bg-blue-50 text-blue-700', '#saved-resumes'],
        ['Average ATS', `${Math.round(data.atsScoreAverage || 0)}/100`, 'Across analyzed CVs', 'bg-indigo-50 text-indigo-700', '/ats-check'],
        ['Active downloads', activeDownloads, 'Approved within seven days', 'bg-emerald-50 text-emerald-700', '#saved-resumes'],
        ['Pending review', pendingPayments, 'Waiting for admin approval', 'bg-amber-50 text-amber-700', '/pricing'],
      ].map(([label, value, description, tone, href]) => <Link href={String(href)} key={String(label)}><Card className="metric-card h-full transition duration-300 hover:-translate-y-1 hover:shadow-lg"><span className={`relative z-10 inline-flex rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${tone}`}>{label}</span><p className="relative z-10 mt-4 text-4xl font-black tracking-tight text-slate-950">{value}</p><p className="relative z-10 mt-2 text-xs font-semibold text-slate-500">{description}</p></Card></Link>)}</div>

      <section><div className="mb-4"><p className="eyebrow">Free career toolkit</p><h2 className="text-2xl font-black tracking-tight text-slate-950">Make the next application stronger</h2></div><div className="grid gap-4 md:grid-cols-3">{[
        ['/ats-check', '◎', 'ATS check & optimizer', 'Compare any CV against a target job and find missing keywords.'],
        ['/cover-letter', '✎', 'Cover letter generator', 'Create a focused English or Bangla draft from a saved CV.'],
        ['/ai-assistant', '✦', 'Career assistant', 'Get concise guidance on skills, titles and achievement writing.'],
      ].map(([href, icon, title, description]) => <Link href={href} key={href}><Card className="group h-full transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"><div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl transition group-hover:bg-blue-600 group-hover:text-white">{icon}</span><span className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600">→</span></div><h3 className="mt-5 font-black text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p></Card></Link>)}</div></section>

      <Card id="saved-resumes" className="scroll-mt-28 p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Your documents</p><h2 className="text-2xl font-black tracking-tight text-slate-950">Saved CVs</h2><p className="mt-1 text-sm text-slate-500">Continue editing, check access or submit a payment.</p></div><Link className="rounded-xl border bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm hover:border-blue-300" href="/resume-builder">＋ New CV</Link></div><div className="mt-6 grid gap-4 lg:grid-cols-2">
          {resumes.length === 0 && <div className="lg:col-span-2"><EmptyState title="Your workspace is empty" description="Create the first CV for free and preview the complete result before paying." action={<Link className="inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white" href="/resume-builder">Create first CV</Link>} /></div>}
          {resumes.map((resume) => {
            const payment = payments.find((item) => item.resumeId === resume.id);
            const expired = Boolean(payment?.accessExpiresAt && new Date(payment.accessExpiresAt) <= new Date());
            const paymentLabel = !payment ? 'NOT PAID' : payment.status === 'PENDING' ? 'PENDING APPROVAL' : payment.status === 'REJECTED' ? 'REJECTED' : expired ? 'PAYMENT EXPIRED' : 'PAID - DOWNLOAD ACTIVE';
            const paidReady = paymentLabel === 'PAID - DOWNLOAD ACTIVE';
            return (
            <div key={resume.id} className="rounded-2xl border bg-slate-50/60 p-5 transition hover:border-blue-200 hover:bg-white hover:shadow-md"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><h3 className="truncate text-lg font-black text-slate-900">{resume.title}</h3>{resume.resumeDataJson?.personal?.fullName && <p className="mt-1 text-sm font-semibold text-slate-500">{resume.resumeDataJson.personal.fullName}</p>}</div><Badge className={paidReady ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : payment?.status === 'PENDING' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-500'}>{paymentLabel}</Badge></div><div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border bg-white p-3"><div><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Last updated</p><p className="mt-1 text-xs font-bold text-slate-700">{new Date(resume.updatedAt).toLocaleDateString()}</p></div><div><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">ATS score</p><p className="mt-1 text-xs font-bold text-slate-700">{typeof resume.atsScore === 'number' ? `${resume.atsScore}/100` : 'Not checked'}</p></div></div>{paidReady && payment?.accessExpiresAt && <p className="mt-3 text-xs font-semibold text-emerald-700">✓ Download access until {new Date(payment.accessExpiresAt).toLocaleString()}</p>}{payment && <p className="mt-2 text-[11px] text-slate-400">TrxID: {payment.transactionId}</p>}<div className="mt-5 flex flex-wrap gap-2"><Link className="rounded-xl border bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-blue-300" href={`/resume-builder?resumeId=${encodeURIComponent(resume.id)}`}>Open editor</Link>{!paidReady && payment?.status !== 'PENDING' && <Link className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white" href={`/pricing?resumeId=${encodeURIComponent(resume.id)}`}>Pay ৳20</Link>}{payment?.status === 'PENDING' && <Link className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white" href={`/pricing?resumeId=${encodeURIComponent(resume.id)}`}>View payment</Link>}</div>
            </div>
          );})}
        </div></Card>

      <details className="rounded-2xl border bg-white shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between p-5 font-black text-slate-900 sm:px-7"><span>Profile settings</span><span className="text-blue-600">＋</span></summary><div className="border-t p-5 sm:p-7"><div className="grid gap-4 md:grid-cols-2"><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Full name</span><Input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} placeholder="Full name" /></label><label><span className="mb-1.5 block text-sm font-bold text-slate-700">Email address</span><Input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} placeholder="Email" /></label></div><Button className="mt-4" onClick={saveProfile}>Save changes</Button>{profileMessage && <p className="mt-3 text-sm font-bold text-emerald-700">✓ {profileMessage}</p>}</div></details>
    </div>
  );
}
