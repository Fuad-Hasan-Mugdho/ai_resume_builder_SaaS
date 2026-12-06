'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  Activity, BadgeCheck, Ban, Bot, Check, CheckCircle2, Clock, Copy, Crown, Download, FileText, KeyRound, LayoutTemplate,
  Mail, MoreHorizontal, Percent, RefreshCw, Search, ShieldCheck, ShieldOff, Trash2, TrendingUp, UserPlus, Users, Wallet, X,
} from 'lucide-react';
import {
  Badge, Button, Card, ConfirmDialog, Dialog, EmptyState, Field, Input, Menu, MenuItem, PageHeader, Select, Skeleton, Switch, Tabs, Textarea,
} from '@/components/ui';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { api, errorMessage } from '@/lib/api';
import { useRequireUser } from '@/lib/auth';
import { sampleFor } from '@/lib/sample-resumes';
import { cn, formatDate, timeAgo } from '@/lib/utils';
import type { TemplateId } from '@/types/resume';

/* ------------------------------------------------------------------ Types */

type TabKey = 'overview' | 'payments' | 'users' | 'content' | 'templates';
const TAB_KEYS: TabKey[] = ['overview', 'payments', 'users', 'content', 'templates'];

type Analytics = {
  users: number;
  resumes: number;
  aiRequests: number;
  coverLetters: number;
  approvedPayments: number;
  totalRevenue: number;
  resumeExports: number;
  pendingPayments: number;
  newUsers30Days: number;
  conversionRate: number;
  price: number;
  daily: Array<{ date: string; signups: number; revenue: number }>;
  featureUsage: Array<{ feature: string; count: number }>;
};

type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
type PaymentSms = { id: string; provider: 'BKASH' | 'NAGAD' | null; sender: string | null; body: string; transactionId: string | null; amount: number | null; payerNumber: string | null; matchedPaymentId: string | null; createdAt: string };
type Payment = {
  id: string;
  userId: string;
  resumeId: string | null;
  provider: 'BKASH' | 'NAGAD';
  senderNumber: string;
  transactionId: string;
  amount: number;
  status: PaymentStatus;
  rejectionNote: string | null;
  reviewedAt: string | null;
  accessExpiresAt: string | null;
  exportCount: number;
  autoVerified?: boolean;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
  resume: { id: string; title: string } | null;
};

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  lastLoginAt: string | null;
  emailVerifiedAt: string | null;
  _count: { resumes: number; aiUsage: number; paymentRequests: number };
};

type ContentOwner = { name: string; email: string } | null;
type AdminContent = {
  resumes: Array<{ id: string; title: string; updatedAt: string; atsScore: number | null; user: ContentOwner }>;
  coverLetters: Array<{ id: string; title: string; content: string; createdAt: string; user: ContentOwner }>;
};

type Template = { id: string; name: string; thumbnail: string; htmlStructure: string; isPremium: boolean; createdAt: string };

const LAYOUTS: TemplateId[] = ['classic', 'modern', 'executive', 'minimal', 'creative', 'compact'];

const taka = (value: number) => `৳${value.toLocaleString('en-IN')}`;

async function copyText(value: string, label = 'Copied') {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(label);
  } catch {
    toast.error('Could not copy — select the text and copy it manually.');
  }
}

/* ------------------------------------------------------------------ Page */

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminConsole />
    </Suspense>
  );
}

function AdminConsole() {
  const user = useRequireUser('ADMIN');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get('tab');
  const tab: TabKey = TAB_KEYS.includes(raw as TabKey) ? (raw as TabKey) : 'overview';
  const [pending, setPending] = useState<number | undefined>(undefined);

  const setTab = useCallback((next: TabKey) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'overview') params.delete('tab'); else params.set('tab', next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  useEffect(() => {
    if (!user) return;
    api.get<Analytics>('/admin/analytics').then((response) => setPending(response.data.pendingPayments)).catch(() => undefined);
  }, [user]);

  if (!user) return null;

  return (
    <div className="grid gap-6 sm:gap-8">
      <PageHeader
        eyebrow="Administration"
        title="Admin console"
        description="Verify payments, manage people and content, and keep an eye on how ResumeAI Pro is growing."
      />
      <Tabs<TabKey>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'payments', label: 'Payments', count: pending || undefined },
          { value: 'users', label: 'Users' },
          { value: 'content', label: 'Content' },
          { value: 'templates', label: 'Templates' },
        ]}
      />
      <div className="animate-fade-up" key={tab}>
        {tab === 'overview' && <OverviewTab onPending={setPending} onOpenPayments={() => setTab('payments')} />}
        {tab === 'payments' && <PaymentsTab onPending={setPending} />}
        {tab === 'users' && <UsersTab currentUserId={user.id} />}
        {tab === 'content' && <ContentTab />}
        {tab === 'templates' && <TemplatesTab />}
      </div>
    </div>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <EmptyState
      icon={<Ban className="h-5 w-5" />}
      title="Couldn't load this section"
      description={message}
      action={<Button variant="secondary" onClick={onRetry}><RefreshCw className="h-4 w-4" /> Try again</Button>}
    />
  );
}

/* --------------------------------------------------------------- Overview */

function OverviewTab({ onPending, onOpenPayments }: { onPending: (value: number) => void; onOpenPayments: () => void }) {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await api.get<Analytics>('/admin/analytics');
      setData(response.data);
      onPending(response.data.pendingPayments);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [onPending]);

  useEffect(() => { void load(); }, [load]);

  if (error) return <ErrorCard message={error} onRetry={load} />;
  if (!data) {
    return (
      <div className="grid gap-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-[104px]" />)}</div>
        <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
      </div>
    );
  }

  const totalSignups = data.daily.reduce((sum, day) => sum + day.signups, 0);
  const totalRevenue30 = data.daily.reduce((sum, day) => sum + day.revenue, 0);
  const maxFeature = Math.max(1, ...data.featureUsage.map((item) => item.count));

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <Kpi icon={<Users />} label="Total users" value={data.users.toLocaleString()} />
        <Kpi icon={<UserPlus />} label="New users (30d)" value={data.newUsers30Days.toLocaleString()} />
        <Kpi icon={<FileText />} label="Resumes" value={data.resumes.toLocaleString()} />
        <Kpi icon={<Wallet />} label="Revenue" value={taka(data.totalRevenue)} hint={`${taka(data.price)} per CV`} />
        <Kpi icon={<CheckCircle2 />} label="Approved payments" value={data.approvedPayments.toLocaleString()} />
        <Kpi
          icon={<Clock />}
          label="Pending payments"
          value={data.pendingPayments.toLocaleString()}
          highlight={data.pendingPayments > 0}
          hint={data.pendingPayments > 0 ? 'Review now →' : 'All caught up'}
          onClick={onOpenPayments}
        />
        <Kpi icon={<Download />} label="PDF downloads" value={data.resumeExports.toLocaleString()} />
        <Kpi icon={<Percent />} label="Conversion" value={`${data.conversionRate}%`} hint="Users who paid at least once" />
        <Kpi icon={<Bot />} label="AI requests" value={data.aiRequests.toLocaleString()} />
        <Kpi icon={<Mail />} label="Cover letters" value={data.coverLetters.toLocaleString()} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart
          title="Signups"
          subtitle="Last 30 days"
          total={totalSignups.toLocaleString()}
          data={data.daily.map((day) => ({ date: day.date, value: day.signups }))}
          format={(value) => `${value} signup${value === 1 ? '' : 's'}`}
          barClass="bg-primary"
        />
        <BarChart
          title="Revenue"
          subtitle="Approved payments, last 30 days"
          total={taka(totalRevenue30)}
          data={data.daily.map((day) => ({ date: day.date, value: day.revenue }))}
          format={taka}
          barClass="bg-success"
        />
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">AI feature usage</h2>
            <p className="text-sm text-muted-foreground">All-time requests per AI feature</p>
          </div>
          <Activity className="h-5 w-5 text-muted-foreground" />
        </div>
        {data.featureUsage.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No AI requests yet.</p>
        ) : (
          <ul className="mt-5 grid gap-3.5">
            {data.featureUsage.map((item) => (
              <li key={item.feature} className="grid gap-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{prettyFeature(item.feature)}</span>
                  <span className="tabular-nums text-muted-foreground">{item.count.toLocaleString()}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${(item.count / maxFeature) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function prettyFeature(value: string) {
  return value.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/^\w/, (char) => char.toUpperCase());
}

function Kpi({ icon, label, value, hint, highlight, onClick }: { icon: ReactNode; label: string; value: string; hint?: string; highlight?: boolean; onClick?: () => void }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
        <span className={cn('grid h-8 w-8 place-items-center rounded-lg [&>svg]:h-4 [&>svg]:w-4', highlight ? 'bg-warning/15 text-warning' : 'bg-primary-soft text-primary')}>{icon}</span>
      </div>
      <div className="mt-2 font-display text-2xl font-bold tabular-nums tracking-tight">{value}</div>
      {hint && <div className={cn('mt-0.5 text-xs', highlight ? 'font-semibold text-warning' : 'text-muted-foreground')}>{hint}</div>}
    </>
  );
  const className = cn('surface p-4 text-left transition', highlight && 'border-warning/50 bg-warning/[0.06] ring-1 ring-warning/30');
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(className, 'hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25')}>
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}

function BarChart({ title, subtitle, total, data, format, barClass }: { title: string; subtitle: string; total: string; data: Array<{ date: string; value: number }>; format: (value: number) => string; barClass: string }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  const label = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5 font-display text-xl font-bold tabular-nums"><TrendingUp className="h-4 w-4 text-muted-foreground" />{total}</div>
      </div>
      <div className="relative mt-6 h-40" role="img" aria-label={`${title} per day for the last 30 days, total ${total}`}>
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
          {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-border/80" />)}
        </div>
        <div className="absolute right-0 top-0 -translate-y-1/2 rounded bg-card px-1 text-[10px] tabular-nums text-muted-foreground" aria-hidden>{format(max)}</div>
        <div className="relative flex h-full items-end gap-[3px]">
          {data.map((item) => (
            <div key={item.date} title={`${label(item.date)}: ${format(item.value)}`} className="group flex h-full flex-1 items-end">
              <div
                className={cn('w-full rounded-t-[3px] transition-all group-hover:opacity-80', item.value ? barClass : 'bg-muted')}
                style={{ height: item.value ? `${Math.max(4, (item.value / max) * 100)}%` : '3px' }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-muted-foreground" aria-hidden>
        <span>{data[0] && label(data[0].date)}</span>
        <span>{data[14] && label(data[14].date)}</span>
        <span>{data.length > 0 && label(data[data.length - 1].date)}</span>
      </div>
    </Card>
  );
}

/* --------------------------------------------------------------- Payments */

type PaymentFilter = PaymentStatus | 'ALL';
const FILTERS: Array<{ value: PaymentFilter; label: string }> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'ALL', label: 'All' },
];
const QUICK_REASONS = ['Transaction ID not found', 'Amount does not match', 'Sent to a different number', 'Duplicate payment'];

function PaymentsTab({ onPending }: { onPending: (value: number) => void }) {
  const [filter, setFilter] = useState<PaymentFilter>('PENDING');
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [approving, setApproving] = useState<Payment | null>(null);
  const [rejecting, setRejecting] = useState<Payment | null>(null);
  const [reason, setReason] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async (silent = false) => {
    const id = ++requestId.current;
    if (!silent) { setPayments(null); setError(null); }
    setRefreshing(true);
    try {
      const response = await api.get<Payment[]>('/admin/manual-payments', { params: filter === 'ALL' ? {} : { status: filter } });
      if (id !== requestId.current) return;
      setPayments(response.data);
      setError(null);
      if (filter === 'PENDING') onPending(response.data.length);
      else if (filter === 'ALL') onPending(response.data.filter((item) => item.status === 'PENDING').length);
    } catch (err) {
      if (id !== requestId.current) return;
      if (!silent) setError(errorMessage(err));
    } finally {
      if (id === requestId.current) setRefreshing(false);
    }
  }, [filter, onPending]);

  useEffect(() => { void load(); }, [load]);

  // Keep the pending queue fresh while an admin is working through it.
  useEffect(() => {
    if (filter !== 'PENDING') return;
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void load(true); }, 30000);
    return () => window.clearInterval(timer);
  }, [filter, load]);

  const review = async (payment: Payment, status: 'APPROVED' | 'REJECTED', note?: string) => {
    const previous = payments;
    setBusy((value) => ({ ...value, [payment.id]: true }));
    // Optimistic update: drop it from the pending queue / mark it reviewed elsewhere.
    setPayments((list) => {
      if (!list) return list;
      if (filter === 'PENDING') return list.filter((item) => item.id !== payment.id);
      return list.map((item) => (item.id === payment.id ? { ...item, status, rejectionNote: note ?? null, reviewedAt: new Date().toISOString() } : item));
    });
    const pendingAfter = (previous || []).filter((item) => item.status === 'PENDING' && item.id !== payment.id).length;
    if (filter === 'PENDING' || filter === 'ALL') onPending(pendingAfter);
    try {
      const response = await api.patch<Omit<Payment, 'user' | 'resume'>>(`/admin/manual-payments/${payment.id}`, { status, rejectionNote: note });
      setPayments((list) => list && list.map((item) => (item.id === payment.id ? { ...item, ...response.data } : item)));
      if (status === 'APPROVED') toast.success(`Approved — ${payment.user?.name || 'the user'} has been e-mailed`, { description: `TrxID ${payment.transactionId} · ${taka(payment.amount)}` });
      else toast.success('Payment rejected', { description: 'The user has been told why and can resubmit.' });
    } catch (err) {
      setPayments(previous);
      if (filter === 'PENDING' || filter === 'ALL') onPending((previous || []).filter((item) => item.status === 'PENDING').length);
      toast.error(errorMessage(err));
    } finally {
      setBusy((value) => { const next = { ...value }; delete next[payment.id]; return next; });
    }
  };

  const closeReject = () => { setRejecting(null); setReason(''); };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter payments by status">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25',
                filter === item.value ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {filter === 'PENDING' && <span className="hidden sm:inline">Auto-refreshes every 30s</span>}
          <Button variant="secondary" size="sm" onClick={() => load(true)} disabled={refreshing} aria-label="Refresh payments">
            <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} /> Refresh
          </Button>
        </div>
      </div>

      {error ? <ErrorCard message={error} onRetry={() => load()} /> : !payments ? (
        <div className="grid gap-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5" />}
          title={filter === 'PENDING' ? 'No payments waiting' : 'No payments here'}
          description={filter === 'PENDING' ? 'New bKash and Nagad submissions will appear here automatically.' : 'Try another filter.'}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_auto] gap-4 border-b bg-muted/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
            <span>Customer &amp; CV</span><span>Payment</span><span>Transaction</span><span className="w-[188px] text-right">Status</span>
          </div>
          <ul className="divide-y">
            {payments.map((payment) => (
              <PaymentRow
                key={payment.id}
                payment={payment}
                busy={!!busy[payment.id]}
                onApprove={() => setApproving(payment)}
                onReject={() => setRejecting(payment)}
              />
            ))}
          </ul>
        </Card>
      )}

      <SmsLog refreshKey={payments} />

      <ConfirmDialog
        open={!!approving}
        onClose={() => setApproving(null)}
        title="Approve this payment?"
        confirmLabel="Approve & unlock CV"
        description={approving && (
          <span>
            Confirm you received <b className="text-foreground">{taka(approving.amount)}</b> via {approving.provider === 'BKASH' ? 'bKash' : 'Nagad'} from{' '}
            <b className="font-mono text-foreground">{approving.senderNumber}</b> with TrxID <b className="font-mono text-foreground">{approving.transactionId}</b>.
            The CV will be unlocked for download and {approving.user?.name || 'the user'} will be e-mailed.
          </span>
        )}
        onConfirm={() => { const target = approving; setApproving(null); if (target) void review(target, 'APPROVED'); }}
      />

      <Dialog
        open={!!rejecting}
        onClose={closeReject}
        title="Reject payment"
        description={rejecting ? `TrxID ${rejecting.transactionId} · ${taka(rejecting.amount)} from ${rejecting.senderNumber}` : undefined}
        footer={(
          <>
            <Button variant="secondary" onClick={closeReject}>Cancel</Button>
            <Button
              variant="danger"
              disabled={!reason.trim()}
              onClick={() => { const target = rejecting; const note = reason.trim(); closeReject(); if (target) void review(target, 'REJECTED', note); }}
            >
              Reject payment
            </Button>
          </>
        )}
      >
        <div className="grid gap-4">
          <div>
            <p className="mb-2 text-[13px] font-medium text-foreground/85">Quick reasons</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  aria-pressed={reason === item}
                  className={cn('rounded-lg border px-2.5 py-1.5 text-xs font-medium transition', reason === item ? 'border-primary/50 bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <Field label="Reason shown to the user" htmlFor="reject-reason" hint={`${reason.length}/300 · sent by e-mail so they can fix it and resubmit`}>
            <Textarea id="reject-reason" value={reason} maxLength={300} onChange={(event) => setReason(event.target.value)} placeholder="e.g. We couldn't find this TrxID in our bKash statement." />
          </Field>
        </div>
      </Dialog>
    </div>
  );
}

function ProviderBadge({ provider }: { provider: Payment['provider'] }) {
  const bkash = provider === 'BKASH';
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white"
      style={{ backgroundColor: bkash ? '#e2136e' : '#f7941d' }}
    >
      {bkash ? 'bKash' : 'Nagad'}
    </span>
  );
}

/** Recent bKash/Nagad SMS forwarded from the payment phone, for checking unmatched payments. */
function SmsLog({ refreshKey }: { refreshKey: unknown }) {
  const [items, setItems] = useState<PaymentSms[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    api.get<PaymentSms[]>('/admin/manual-payments/sms').then((response) => { if (!cancelled) setItems(response.data); }).catch(() => { if (!cancelled) setItems([]); });
    return () => { cancelled = true; };
  }, [refreshKey]);
  const unmatched = items?.filter((item) => item.transactionId && !item.matchedPaymentId).length ?? 0;
  return (
    <details className="group rounded-2xl border bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-sm font-semibold">
        <span>Incoming payment SMS {unmatched > 0 && <Badge tone="warning" className="ml-2">{unmatched} not matched</Badge>}</span>
        <span className="text-xs font-normal text-muted-foreground group-open:hidden">Show</span>
        <span className="hidden text-xs font-normal text-muted-foreground group-open:inline">Hide</span>
      </summary>
      <div className="border-t px-5 py-4">
        <p className="mb-3 text-xs text-muted-foreground">When a bKash/Nagad SMS matches a submitted TrxID and the amount is enough, the payment is approved automatically. Unmatched SMS usually mean the customer typed the TrxID wrong — find it here and approve by hand.</p>
        {!items ? <Skeleton className="h-16" /> : items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No SMS received yet. Set up the SMS forwarder on the payment phone (see README).</p>
        ) : (
          <ul className="divide-y text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                {item.provider ? <ProviderBadge provider={item.provider} /> : <Badge>{item.sender || 'Unknown'}</Badge>}
                {item.transactionId ? <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-[13px] font-semibold">{item.transactionId}</code> : <span className="max-w-md truncate text-muted-foreground" title={item.body}>{item.body}</span>}
                {item.amount != null && <span className="font-semibold tabular-nums">{taka(item.amount)}</span>}
                {item.payerNumber && <span className="font-mono text-muted-foreground">{item.payerNumber}</span>}
                <span className="ml-auto flex items-center gap-2">
                  {item.transactionId && (item.matchedPaymentId ? <Badge tone="success" dot>Matched</Badge> : <Badge tone="warning" dot>Not matched</Badge>)}
                  <span className="text-xs text-muted-foreground" title={formatDate(item.createdAt, true)}>{timeAgo(item.createdAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  if (status === 'APPROVED') return <Badge tone="success" dot>Approved</Badge>;
  if (status === 'REJECTED') return <Badge tone="danger" dot>Rejected</Badge>;
  return <Badge tone="warning" dot>Pending</Badge>;
}

function PaymentRow({ payment, busy, onApprove, onReject }: { payment: Payment; busy: boolean; onApprove: () => void; onReject: () => void }) {
  const expired = payment.accessExpiresAt ? new Date(payment.accessExpiresAt).getTime() < Date.now() : false;
  return (
    <li className={cn('grid gap-4 p-4 transition sm:p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_auto] lg:items-center', busy && 'opacity-60')}>
      <div className="min-w-0">
        <p className="truncate font-semibold">{payment.user?.name || 'Deleted user'}</p>
        <p className="truncate text-sm text-muted-foreground">{payment.user?.email || '—'}</p>
        <p className="mt-1.5 flex items-center gap-1.5 truncate text-sm"><FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><span className="truncate">{payment.resume?.title || <span className="italic text-muted-foreground">CV deleted</span>}</span></p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:block">
        <div className="flex items-center gap-2">
          <ProviderBadge provider={payment.provider} />
          <span className="font-display text-lg font-bold tabular-nums">{taka(payment.amount)}</span>
        </div>
        <p className="text-sm text-muted-foreground lg:mt-1">From <span className="font-mono text-foreground">{payment.senderNumber}</span></p>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <code className="truncate rounded-md bg-muted px-2 py-1 font-mono text-[13px] font-semibold tracking-wide">{payment.transactionId}</code>
          <Button variant="ghost" size="icon-sm" aria-label={`Copy transaction ID ${payment.transactionId}`} onClick={() => copyText(payment.transactionId, 'Transaction ID copied')}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground" title={formatDate(payment.createdAt, true)}>Submitted {timeAgo(payment.createdAt)}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:w-[188px] lg:flex-col lg:items-end">
        {payment.status === 'PENDING' ? (
          <div className="flex w-full gap-2 sm:w-auto">
            <Button size="sm" variant="secondary" className="flex-1 text-danger sm:flex-none" disabled={busy} onClick={onReject}><X className="h-4 w-4" /> Reject</Button>
            <Button size="sm" className="flex-1 sm:flex-none" loading={busy} onClick={onApprove}>{!busy && <Check className="h-4 w-4" />} Approve</Button>
          </div>
        ) : (
          <>
            <StatusBadge status={payment.status} />
            {payment.autoVerified && <Badge tone="primary">Auto-verified by SMS</Badge>}
            {payment.status === 'APPROVED' && payment.accessExpiresAt && (
              <span className={cn('text-xs', expired ? 'text-muted-foreground line-through' : 'text-muted-foreground')}>
                {expired ? 'Expired' : 'Access until'} {formatDate(payment.accessExpiresAt)}
              </span>
            )}
            {payment.status === 'APPROVED' && <span className="text-xs text-muted-foreground">{payment.exportCount} download{payment.exportCount === 1 ? '' : 's'}</span>}
            {payment.status === 'REJECTED' && payment.rejectionNote && (
              <span className="max-w-[260px] text-xs text-muted-foreground lg:text-right" title={payment.rejectionNote}>“{payment.rejectionNote}”</span>
            )}
          </>
        )}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ Users */

function UsersTab({ currentUserId }: { currentUserId: string }) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetLink, setResetLink] = useState<{ email: string; resetUrl: string; expiresInMinutes: number } | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await api.get<AdminUser[]>('/admin/users', { params: debounced ? { q: debounced } : {} });
      setUsers(response.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [debounced]);

  useEffect(() => { void load(); }, [load]);

  const changeRole = async (target: AdminUser, role: AdminUser['role']) => {
    setBusyId(target.id);
    try {
      await api.put(`/admin/users/${target.id}`, { role });
      setUsers((list) => list && list.map((item) => (item.id === target.id ? { ...item, role } : item)));
      toast.success(role === 'ADMIN' ? `${target.name} is now an admin` : `${target.name} is now a regular user`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const createResetLink = async (target: AdminUser) => {
    setBusyId(target.id);
    try {
      const response = await api.post<{ email: string; resetUrl: string; expiresInMinutes: number }>(`/admin/users/${target.id}/reset-token`);
      setResetLink(response.data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.delete(`/admin/users/${deleting.id}`);
      setUsers((list) => list && list.filter((item) => item.id !== deleting.id));
      toast.success(`${deleting.email} was deleted`);
      setDeleting(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search users by name or e-mail" placeholder="Search by name or e-mail…" value={query} onChange={(event) => setQuery(event.target.value)} className="pl-10" />
        </div>
        {users && <p className="text-sm text-muted-foreground">{users.length.toLocaleString()} {users.length === 1 ? 'user' : 'users'}{users.length >= 500 ? ' (first 500)' : ''}</p>}
      </div>

      {error ? <ErrorCard message={error} onRetry={load} /> : !users ? (
        <div className="grid gap-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : users.length === 0 ? (
        <EmptyState icon={<Users className="h-5 w-5" />} title="No users found" description={debounced ? `Nobody matches “${debounced}”.` : 'No one has signed up yet.'} />
      ) : (
        <Card className="overflow-hidden">
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2.5 sm:px-5">User</th>
                  <th scope="col" className="hidden px-4 py-2.5 md:table-cell">Role</th>
                  <th scope="col" className="hidden px-4 py-2.5 text-right lg:table-cell">Resumes</th>
                  <th scope="col" className="hidden px-4 py-2.5 text-right lg:table-cell">Payments</th>
                  <th scope="col" className="hidden px-4 py-2.5 sm:table-cell">Joined</th>
                  <th scope="col" className="hidden px-4 py-2.5 xl:table-cell">Last login</th>
                  <th scope="col" className="w-12 px-4 py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((item) => {
                  const self = item.id === currentUserId;
                  return (
                    <tr key={item.id} className={cn('transition hover:bg-muted/30', busyId === item.id && 'opacity-60')}>
                      <td className="max-w-0 px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary">{item.name.charAt(0).toUpperCase()}</div>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate font-semibold">
                              <span className="truncate">{item.name}</span>
                              {self && <span className="shrink-0 text-xs font-normal text-muted-foreground">(you)</span>}
                              {item.role === 'ADMIN' && <Crown className="h-3.5 w-3.5 shrink-0 text-warning md:hidden" aria-label="Admin" />}
                            </p>
                            <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                              <span className="truncate">{item.email}</span>
                              {item.emailVerifiedAt
                                ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-success" aria-label="E-mail verified" />
                                : <span className="shrink-0 rounded bg-warning/10 px-1.5 text-[10px] font-semibold text-warning">Unverified</span>}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">{item.role === 'ADMIN' ? <Badge tone="primary"><Crown className="h-3 w-3" /> Admin</Badge> : <Badge>User</Badge>}</td>
                      <td className="hidden px-4 py-3 text-right tabular-nums lg:table-cell">{item._count.resumes}</td>
                      <td className="hidden px-4 py-3 text-right tabular-nums lg:table-cell">{item._count.paymentRequests}</td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground sm:table-cell">{formatDate(item.createdAt)}</td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground xl:table-cell">{item.lastLoginAt ? timeAgo(item.lastLoginAt) : 'Never'}</td>
                      <td className="px-4 py-3 text-right">
                        <Menu trigger={(props) => (
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.name}`} aria-haspopup="menu" {...props}><MoreHorizontal className="h-4 w-4" /></Button>
                        )}>
                          {item.role === 'ADMIN'
                            ? <MenuItem icon={<ShieldOff />} disabled={self} onClick={() => changeRole(item, 'USER')}>Make regular user</MenuItem>
                            : <MenuItem icon={<ShieldCheck />} onClick={() => changeRole(item, 'ADMIN')}>Make admin</MenuItem>}
                          <MenuItem icon={<KeyRound />} onClick={() => createResetLink(item)}>Password reset link</MenuItem>
                          <MenuItem icon={<Copy />} onClick={() => copyText(item.email, 'E-mail copied')}>Copy e-mail</MenuItem>
                          <div className="my-1 border-t" />
                          <MenuItem icon={<Trash2 />} danger disabled={self} onClick={() => setDeleting(item)}>Delete user</MenuItem>
                        </Menu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog
        open={!!resetLink}
        onClose={() => setResetLink(null)}
        title="Password reset link"
        description={resetLink ? `Send this link to ${resetLink.email}. It works once and expires in ${resetLink.expiresInMinutes} minutes.` : undefined}
        footer={<Button onClick={() => setResetLink(null)}>Done</Button>}
      >
        {resetLink && (
          <div className="grid gap-3">
            <div className="flex gap-2">
              <Input readOnly aria-label="Password reset URL" value={resetLink.resetUrl} onFocus={(event) => event.currentTarget.select()} className="font-mono text-xs" />
              <Button variant="secondary" onClick={() => copyText(resetLink.resetUrl, 'Reset link copied')}><Copy className="h-4 w-4" /> Copy</Button>
            </div>
            <p className="text-xs text-muted-foreground">Generating a new link invalidates any earlier unused reset links for this user. Share it only with the account owner.</p>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        danger
        loading={deleteBusy}
        title="Delete this user?"
        confirmLabel="Delete permanently"
        description={deleting && <span><b className="text-foreground">{deleting.name}</b> ({deleting.email}) and all of their resumes, cover letters and payment records will be permanently removed. This cannot be undone.</span>}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- Content */

type ContentTarget = { kind: 'resume' | 'cover'; id: string; title: string };

function ContentTab() {
  const [data, setData] = useState<AdminContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'resumes' | 'covers'>('resumes');
  const [target, setTarget] = useState<ContentTarget | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await api.get<AdminContent>('/admin/content');
      setData(response.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const remove = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await api.delete(target.kind === 'resume' ? `/admin/content/resumes/${target.id}` : `/admin/content/cover-letters/${target.id}`);
      setData((current) => current && (target.kind === 'resume'
        ? { ...current, resumes: current.resumes.filter((item) => item.id !== target.id) }
        : { ...current, coverLetters: current.coverLetters.filter((item) => item.id !== target.id) }));
      toast.success(`${target.kind === 'resume' ? 'Resume' : 'Cover letter'} deleted`);
      setTarget(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <ErrorCard message={error} onRetry={load} />;
  if (!data) return <div className="grid gap-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<'resumes' | 'covers'>
          value={view}
          onChange={setView}
          items={[{ value: 'resumes', label: 'Resumes', count: data.resumes.length }, { value: 'covers', label: 'Cover letters', count: data.coverLetters.length }]}
        />
        <p className="text-sm text-muted-foreground">Showing the 100 most recent items</p>
      </div>

      {view === 'resumes' ? (
        data.resumes.length === 0 ? <EmptyState icon={<FileText className="h-5 w-5" />} title="No resumes yet" /> : (
          <Card className="divide-y overflow-hidden">
            {data.resumes.map((item) => (
              <div key={item.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><FileText className="h-[18px] w-[18px]" /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{item.title || 'Untitled resume'}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.user ? `${item.user.name} · ${item.user.email}` : 'Unknown owner'} · updated {timeAgo(item.updatedAt)}</p>
                </div>
                {typeof item.atsScore === 'number' && (
                  <Badge tone={item.atsScore >= 80 ? 'success' : item.atsScore >= 60 ? 'primary' : 'warning'} className="hidden sm:inline-flex">ATS {item.atsScore}</Badge>
                )}
                <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-danger" aria-label={`Delete resume ${item.title}`} onClick={() => setTarget({ kind: 'resume', id: item.id, title: item.title || 'Untitled resume' })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </Card>
        )
      ) : data.coverLetters.length === 0 ? <EmptyState icon={<Mail className="h-5 w-5" />} title="No cover letters yet" /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.coverLetters.map((item) => (
            <Card key={item.id} className="flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.title || 'Untitled cover letter'}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.user ? `${item.user.name} · ${item.user.email}` : 'Unknown owner'} · {timeAgo(item.createdAt)}</p>
                </div>
                <Button variant="ghost" size="icon-sm" className="-mr-1.5 -mt-1 text-muted-foreground hover:text-danger" aria-label={`Delete cover letter ${item.title}`} onClick={() => setTarget({ kind: 'cover', id: item.id, title: item.title || 'Untitled cover letter' })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.content}</p>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        danger
        loading={busy}
        title={target?.kind === 'resume' ? 'Delete this resume?' : 'Delete this cover letter?'}
        confirmLabel="Delete"
        description={target && <span><b className="text-foreground">“{target.title}”</b> will be permanently removed from the owner&apos;s account. This cannot be undone.</span>}
        onConfirm={remove}
      />
    </div>
  );
}

/* -------------------------------------------------------------- Templates */

function TemplatesTab() {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await api.get<Template[]>('/admin/templates');
      setTemplates(response.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (error) return <ErrorCard message={error} onRetry={load} />;
  if (!templates) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[420px]" />)}</div>;
  if (templates.length === 0) return <EmptyState icon={<LayoutTemplate className="h-5 w-5" />} title="No templates in the database" description="Templates are seeded when the backend starts." />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard key={template.id} template={template} onSaved={(saved) => setTemplates((list) => list && list.map((item) => (item.id === saved.id ? saved : item)))} />
      ))}
    </div>
  );
}

function TemplateCard({ template, onSaved }: { template: Template; onSaved: (template: Template) => void }) {
  const [name, setName] = useState(template.name);
  const [premium, setPremium] = useState(template.isPremium);
  const [layout, setLayout] = useState(template.htmlStructure);
  const [saving, setSaving] = useState(false);
  const layoutId: TemplateId = LAYOUTS.includes(layout as TemplateId) ? (layout as TemplateId) : 'modern';
  const sample = useMemo(() => sampleFor(layoutId), [layoutId]);
  const dirty = name.trim() !== template.name || premium !== template.isPremium || layout !== template.htmlStructure;
  const valid = name.trim().length >= 2 && name.trim().length <= 60;

  const save = async () => {
    setSaving(true);
    try {
      const response = await api.put<Template>(`/admin/templates/${template.id}`, { name: name.trim(), isPremium: premium, htmlStructure: layout });
      onSaved(response.data);
      setName(response.data.name);
      toast.success(`“${response.data.name}” saved`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const nameId = `template-name-${template.id}`;
  const layoutSelectId = `template-layout-${template.id}`;

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative flex justify-center overflow-hidden border-b bg-muted/60 px-6 pt-6">
        <ResumeThumbnail data={sample} width={200} className="rounded-t-lg shadow-lift ring-1 ring-black/5" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-muted/90 to-transparent" />
        {premium && <Badge tone="warning" className="absolute right-3 top-3 shadow-soft"><Crown className="h-3 w-3" /> Premium</Badge>}
      </div>
      <div className="grid flex-1 gap-4 p-5">
        <Field label="Display name" htmlFor={nameId} error={!valid ? 'Use 2–60 characters' : undefined}>
          <Input id={nameId} value={name} maxLength={60} onChange={(event) => setName(event.target.value)} invalid={!valid} />
        </Field>
        <Field label="Layout" htmlFor={layoutSelectId}>
          <Select id={layoutSelectId} value={layout} onChange={(event) => setLayout(event.target.value)}>
            {LAYOUTS.map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
          </Select>
        </Field>
        <Switch checked={premium} onChange={setPremium} label="Premium template" description="Shown with a premium badge in the gallery" />
        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-4">
          <span className="text-xs text-muted-foreground">{dirty ? 'Unsaved changes' : `Added ${formatDate(template.createdAt)}`}</span>
          <div className="flex gap-2">
            {dirty && <Button variant="ghost" size="sm" onClick={() => { setName(template.name); setPremium(template.isPremium); setLayout(template.htmlStructure); }}>Reset</Button>}
            <Button size="sm" disabled={!dirty || !valid} loading={saving} onClick={save}>Save</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
