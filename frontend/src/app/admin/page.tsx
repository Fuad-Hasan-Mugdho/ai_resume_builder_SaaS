'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getApiErrorMessage } from '@/lib/api';
import { Badge, Button, Card, EmptyState, Input, PageHeading, Textarea } from '@/components/ui';

type ManualPayment = { id: string; provider: string; senderNumber: string; transactionId: string; amount: number; status: 'PENDING' | 'APPROVED' | 'REJECTED'; createdAt: string; rejectionNote?: string; user: { name: string; email: string }; resume?: { id: string; title: string } };
type AdminUser = { id: string; name: string; email: string; role: 'USER' | 'ADMIN'; createdAt: string; _count: { resumes: number; aiUsage: number } };
type Template = { id: string; name: string; thumbnail: string; htmlStructure: string; isPremium: boolean };
type Analytics = { users: number; resumes: number; aiRequests: number; coverLetters: number; approvedPayments: number; totalRevenue: number; pendingPayments: number; resumeExports: number; newUsers30Days: number; conversionRate: number };
type ModeratedContent = { resumes: Array<{ id: string; title: string; updatedAt: string; user: { name: string; email: string } }>; coverLetters: Array<{ id: string; content: string; createdAt: string; user: { name: string; email: string } }> };
type Tab = 'overview' | 'payments' | 'users' | 'content' | 'templates';

function headers() {
  return { Authorization: `Bearer ${localStorage.getItem('token') || ''}` };
}

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [payments, setPayments] = useState<ManualPayment[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>();
  const [content, setContent] = useState<ModeratedContent>({ resumes: [], coverLetters: [] });
  const [templateForm, setTemplateForm] = useState({ name: '', thumbnail: '', htmlStructure: 'minimal', isPremium: false });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAdmin = useCallback(async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('resumeai-user');
    const user = storedUser ? JSON.parse(storedUser) : null;
    if (!token) return router.replace('/auth/login');
    if (user?.role !== 'ADMIN') return router.replace('/dashboard');
    setLoading(true);
    setError('');
    try {
      const [paymentResponse, userResponse, templateResponse, analyticsResponse, contentResponse] = await Promise.all([
        api.get('/admin/manual-payments', { headers: headers() }),
        api.get('/admin/users', { headers: headers() }),
        api.get('/admin/templates', { headers: headers() }),
        api.get('/admin/analytics', { headers: headers() }),
        api.get('/admin/content', { headers: headers() }),
      ]);
      setPayments(paymentResponse.data);
      setUsers(userResponse.data);
      setTemplates(templateResponse.data);
      setAnalytics(analyticsResponse.data);
      setContent(contentResponse.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { loadAdmin(); }, [loadAdmin]);

  async function reviewPayment(id: string, status: 'APPROVED' | 'REJECTED') {
    const rejectionNote = status === 'REJECTED' ? window.prompt('Rejection reason')?.trim() || 'Payment could not be verified' : undefined;
    setBusyId(id);
    try {
      await api.patch(`/admin/manual-payments/${id}`, { status, rejectionNote }, { headers: headers() });
      setMessage(status === 'APPROVED' ? 'Payment approved; this CV can now be downloaded for seven days.' : 'Payment rejected.');
      await loadAdmin();
    } finally { setBusyId(''); }
  }

  async function toggleRole(user: AdminUser) {
    setBusyId(user.id);
    try {
      await api.put(`/admin/users/${user.id}`, { role: user.role === 'ADMIN' ? 'USER' : 'ADMIN' }, { headers: headers() });
      await loadAdmin();
    } finally { setBusyId(''); }
  }

  async function deleteUser(user: AdminUser) {
    if (!window.confirm(`Delete ${user.email} and all related data?`)) return;
    await api.delete(`/admin/users/${user.id}`, { headers: headers() });
    await loadAdmin();
  }

  async function createResetToken(user: AdminUser) {
    const response = await api.post(`/admin/users/${user.id}/reset-token`, {}, { headers: headers() });
    await navigator.clipboard.writeText(response.data.token).catch(() => undefined);
    window.alert(`One-time reset token for ${user.email} (valid 30 minutes):\n\n${response.data.token}\n\nThe token has also been copied to your clipboard.`);
  }

  async function createTemplate() {
    if (!templateForm.name.trim() || !templateForm.thumbnail.trim()) return setError('Template name and thumbnail path are required.');
    await api.post('/admin/templates', templateForm, { headers: headers() });
    setTemplateForm({ name: '', thumbnail: '', htmlStructure: 'minimal', isPremium: false });
    setMessage('Template created.');
    await loadAdmin();
  }

  async function deleteTemplate(template: Template) {
    if (!window.confirm(`Delete template “${template.name}”?`)) return;
    await api.delete(`/admin/templates/${template.id}`, { headers: headers() });
    await loadAdmin();
  }

  async function removeContent(kind: 'resumes' | 'cover-letters', id: string) {
    if (!window.confirm('Permanently remove this user content?')) return;
    await api.delete(`/admin/content/${kind}/${id}`, { headers: headers() });
    await loadAdmin();
  }

  const pendingCount = payments.filter((item) => item.status === 'PENDING').length;
  const nav: Array<[Tab, string, string]> = [['overview', 'Overview', '⌁'], ['payments', `Payments${pendingCount ? ` · ${pendingCount}` : ''}`, '৳'], ['users', 'Users', '◉'], ['content', 'Content', '▤'], ['templates', 'Templates', '◇']];
  return <div className="space-y-7">
    <PageHeading eyebrow="Operations" title="Admin command center" description="Review payments, monitor growth and keep the ResumeAI workspace healthy." actions={<Button variant="secondary" disabled={loading} onClick={loadAdmin}>{loading ? 'Syncing…' : '↻ Refresh data'}</Button>} />
    <Card className="flex flex-wrap gap-2 p-2">{nav.map(([value, label, icon]) => <button key={value} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition sm:flex-none ${tab === value ? 'bg-slate-950 text-white shadow-lg dark:bg-white dark:text-slate-950' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'}`} onClick={() => setTab(value)}><span>{icon}</span>{label}</button>)}</Card>
    {message && <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"><span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white">✓</span>{message}</div>}{error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{error}</div>}

    {tab === 'overview' && analytics && <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
      ['Users', analytics.users], ['New users (30d)', analytics.newUsers30Days], ['Saved CVs', analytics.resumes], ['PDF exports', analytics.resumeExports], ['Free AI requests', analytics.aiRequests], ['Cover letters', analytics.coverLetters], ['Approved payments', analytics.approvedPayments], ['Payment conversion', `${analytics.conversionRate}%`], ['Pending payments', analytics.pendingPayments], ['Revenue collected', `৳${analytics.totalRevenue}`], ['Price per CV', '৳20'],
    ].map(([label, value], index) => <Card key={label} className={index === 9 ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white' : ''}><p className={`text-xs font-bold uppercase tracking-[.14em] ${index === 9 ? 'text-blue-100' : 'text-slate-500'}`}>{label}</p><p className="mt-3 font-display text-3xl font-extrabold">{value}</p></Card>)}</div><div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><Card><div className="flex items-center justify-between"><div><p className="eyebrow">Business pulse</p><h2 className="font-display text-xl font-bold">Conversion snapshot</h2></div><Badge tone={analytics.conversionRate >= 20 ? 'success' : 'warning'}>{analytics.conversionRate}% conversion</Badge></div><div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600" style={{ width: `${Math.min(100, analytics.conversionRate)}%` }} /></div><p className="mt-3 text-sm text-slate-500">{analytics.approvedPayments} approved from {analytics.approvedPayments + analytics.pendingPayments} tracked payment requests.</p></Card><Card><p className="eyebrow">Model</p><h2 className="font-display text-xl font-bold">Simple, transparent pricing</h2><p className="mt-3 text-sm leading-6 text-slate-500">Unlimited building and local AI remain free. Users pay only ৳20 to unlock one CV download.</p></Card></div></div>}

    {tab === 'payments' && <Card><div className="flex items-center justify-between"><div><p className="eyebrow">Verification queue</p><h2 className="font-display text-xl font-bold">Manual bKash/Nagad payments</h2></div><Badge tone={pendingCount ? 'warning' : 'success'}>{pendingCount} pending</Badge></div><div className="mt-5 space-y-3">{payments.length === 0 && <EmptyState title="No payment requests" description="New ৳20 CV payment submissions will appear here." />}{payments.map((payment) => <div key={payment.id} className="grid gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50/30 md:grid-cols-[1fr_auto] md:items-center dark:border-slate-700"><div className="flex gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-pink-50 font-black text-pink-600">৳</span><div><div className="flex flex-wrap items-center gap-2"><p className="font-bold">{payment.resume?.title || 'Deleted/legacy CV'} · ৳{payment.amount}</p><Badge tone={payment.status === 'APPROVED' ? 'success' : payment.status === 'REJECTED' ? 'danger' : 'warning'}>{payment.status}</Badge></div><p className="mt-1 text-sm text-slate-600">{payment.user.name} · {payment.user.email}</p><p className="mt-1 text-sm"><b>{payment.provider}</b> · {payment.senderNumber} · TrxID <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold">{payment.transactionId}</code></p><p className="mt-1 text-xs text-slate-400">{new Date(payment.createdAt).toLocaleString()}</p>{payment.rejectionNote && <p className="mt-2 text-sm text-red-700">{payment.rejectionNote}</p>}</div></div>{payment.status === 'PENDING' && <div className="flex gap-2"><Button disabled={busyId === payment.id} onClick={() => reviewPayment(payment.id, 'APPROVED')}>✓ Approve</Button><Button className="bg-red-600 hover:bg-red-700" disabled={busyId === payment.id} onClick={() => reviewPayment(payment.id, 'REJECTED')}>Reject</Button></div>}</div>)}</div></Card>}

    {tab === 'users' && <Card className="overflow-hidden p-0"><div className="border-b border-slate-200 px-6 py-5 dark:border-slate-700"><p className="eyebrow">Accounts</p><h2 className="font-display text-xl font-bold">User management</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900"><tr><th className="px-6 py-3">User</th><th>Role</th><th>CVs</th><th>AI requests</th><th>Joined</th><th>Actions</th></tr></thead><tbody>{users.map((user) => <tr className="border-t border-slate-100 transition hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50" key={user.id}><td className="px-6 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white">{user.name.charAt(0).toUpperCase()}</span><div><b>{user.name}</b><p className="text-xs text-slate-500">{user.email}</p></div></div></td><td><Badge tone={user.role === 'ADMIN' ? 'brand' : 'neutral'}>{user.role}</Badge></td><td>{user._count.resumes}</td><td>{user._count.aiUsage}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><div className="flex flex-wrap gap-3 text-xs font-bold"><button className="text-blue-600" disabled={busyId === user.id} onClick={() => toggleRole(user)}>Make {user.role === 'ADMIN' ? 'user' : 'admin'}</button><button className="text-blue-600" onClick={() => createResetToken(user)}>Reset token</button><button className="text-red-600" onClick={() => deleteUser(user)}>Delete</button></div></td></tr>)}</tbody></table></div></Card>}

    {tab === 'content' && <div className="grid gap-5 lg:grid-cols-2"><ContentPanel title="Recent CVs" count={content.resumes.length}>{content.resumes.length === 0 ? <EmptyState title="No CV content" description="Recently edited CVs will appear here." /> : content.resumes.map((resume) => <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700" key={resume.id}><div><b>{resume.title}</b><p className="text-xs text-slate-500">{resume.user.name} · {resume.user.email}</p></div><button className="text-xs font-bold text-red-600" onClick={() => removeContent('resumes', resume.id)}>Remove</button></div>)}</ContentPanel><ContentPanel title="Recent cover letters" count={content.coverLetters.length}>{content.coverLetters.length === 0 ? <EmptyState title="No cover letters" description="Generated letters will appear here for moderation." /> : content.coverLetters.map((letter) => <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700" key={letter.id}><div className="flex justify-between gap-3"><p className="text-xs font-bold">{letter.user.name} · {letter.user.email}</p><button className="text-xs font-bold text-red-600" onClick={() => removeContent('cover-letters', letter.id)}>Remove</button></div><p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{letter.content}</p></div>)}</ContentPanel></div>}

    {tab === 'templates' && <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><Card className="h-fit space-y-4"><div><p className="eyebrow">New design</p><h2 className="font-display text-xl font-bold">Add template</h2></div><label><span className="mb-2 block text-sm font-semibold">Template name</span><Input placeholder="e.g. Executive Blue" value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} /></label><label><span className="mb-2 block text-sm font-semibold">Thumbnail path</span><Input placeholder="/templates/executive.svg" value={templateForm.thumbnail} onChange={(e) => setTemplateForm({ ...templateForm, thumbnail: e.target.value })} /></label><label><span className="mb-2 block text-sm font-semibold">Structure</span><Textarea rows={4} placeholder="minimal, modern or creative" value={templateForm.htmlStructure} onChange={(e) => setTemplateForm({ ...templateForm, htmlStructure: e.target.value })} /></label><label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm font-semibold dark:bg-slate-900"><input type="checkbox" checked={templateForm.isPremium} onChange={(e) => setTemplateForm({ ...templateForm, isPremium: e.target.checked })} />Highlight this template</label><Button className="w-full" onClick={createTemplate}>Create template</Button></Card><Card><div className="flex items-center justify-between"><div><p className="eyebrow">Design system</p><h2 className="font-display text-xl font-bold">Template library</h2></div><Badge tone="neutral">{templates.length} templates</Badge></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{templates.map((template) => <div className="group rounded-2xl border border-slate-200 p-4 transition hover:border-blue-300 hover:shadow-md dark:border-slate-700" key={template.id}><div className="mb-4 h-28 overflow-hidden rounded-xl bg-gradient-to-br from-slate-100 to-blue-50 p-4"><div className="mx-auto h-full w-20 rounded-sm bg-white p-2 shadow"><div className="h-2 w-10 rounded bg-blue-500" /><div className="mt-2 h-1 w-full bg-slate-200" /><div className="mt-1 h-1 w-4/5 bg-slate-200" /></div></div><div className="flex items-end justify-between gap-3"><div><b>{template.name}</b><p className="text-xs text-slate-500">{template.htmlStructure}</p></div><button className="text-xs font-bold text-red-600 opacity-70 group-hover:opacity-100" onClick={() => deleteTemplate(template)}>Delete</button></div></div>)}</div></Card></div>}
  </div>;
}

function ContentPanel({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return <Card><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{title}</h2><Badge tone="neutral">{count}</Badge></div><div className="mt-4 space-y-3">{children}</div></Card>;
}
