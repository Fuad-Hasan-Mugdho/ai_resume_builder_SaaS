'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCheck, CircleAlert, CircleCheck, Clock, Info } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, timeAgo } from '@/lib/utils';

export type AppNotification = { id: string; type: string; title: string; message: string; link: string | null; readAt: string | null; createdAt: string };
type State = { items: AppNotification[]; unread: number };

const POLL_MS = 60_000;
const TOASTED_KEY = 'ra_toasted_notifications';

function toastedIds(): string[] {
  try { return JSON.parse(localStorage.getItem(TOASTED_KEY) || '[]'); } catch { return []; }
}

/** Loads the signed-in user's notifications, refreshing on focus and every minute. */
export function useNotifications(enabled: boolean) {
  const [state, setState] = useState<State>({ items: [], unread: 0 });
  const router = useRouter();

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<State>('/notifications');
      setState(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  const markRead = useCallback(async (id: string) => {
    setState((current) => ({
      items: current.items.map((item) => (item.id === id && !item.readAt ? { ...item, readAt: new Date().toISOString() } : item)),
      unread: Math.max(0, current.unread - (current.items.some((item) => item.id === id && !item.readAt) ? 1 : 0)),
    }));
    try { await api.patch(`/notifications/${id}/read`); } catch { void load(); }
  }, [load]);

  const markAllRead = useCallback(async () => {
    setState((current) => ({ items: current.items.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })), unread: 0 }));
    try { await api.post('/notifications/read-all'); } catch { void load(); }
  }, [load]);

  const open = useCallback((item: AppNotification) => {
    void markRead(item.id);
    if (item.link) router.push(item.link);
  }, [markRead, router]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const refresh = async () => {
      const data = await load();
      if (cancelled || !data) return;
      // Pop up each unread notification once, so users notice it right after logging in.
      const seen = toastedIds();
      const fresh = data.items.filter((item) => !item.readAt && !seen.includes(item.id)).slice(0, 3);
      fresh.forEach((item) => {
        const show = item.type === 'PAYMENT_REJECTED' ? toast.error : item.type === 'PAYMENT_APPROVED' ? toast.success : item.type === 'ADMIN_PAYMENTS_WAITING' ? toast.warning : toast.info;
        show(item.title, {
          id: item.id,
          description: item.message,
          duration: 10_000,
          action: item.link ? { label: item.type === 'PAYMENT_APPROVED' ? 'Download' : item.type === 'ADMIN_PAYMENTS_WAITING' ? 'Review' : 'Open', onClick: () => open(item) } : undefined,
        });
      });
      if (fresh.length) localStorage.setItem(TOASTED_KEY, JSON.stringify([...fresh.map((item) => item.id), ...seen].slice(0, 100)));
    };
    void refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => { cancelled = true; window.clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, [enabled, load, open]);

  return { ...state, markRead, markAllRead, open };
}

type Notifications = ReturnType<typeof useNotifications>;

export function NotificationBell({ notifications, align = 'end' }: { notifications: Notifications; align?: 'start' | 'end' }) {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { items, unread, markAllRead, open } = notifications;

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey); };
  }, [isOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={isOpen}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {isOpen && (
        <div className={cn('z-50 animate-scale-in overflow-hidden rounded-2xl border bg-card shadow-lift', align === 'end' ? 'fixed inset-x-3 top-14 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[22rem]' : 'absolute left-0 mt-2 w-[22rem]')}>
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={markAllRead} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Bell className="mx-auto h-6 w-6 text-muted-foreground/60" />
              <p className="mt-2 text-sm text-muted-foreground">No notifications yet.</p>
              <p className="mt-0.5 text-xs text-muted-foreground">We&apos;ll let you know when your payment is verified.</p>
            </div>
          ) : (
            <ul className="max-h-[22rem] divide-y overflow-y-auto">
              {items.map((item) => {
                const Icon = item.type === 'PAYMENT_APPROVED' ? CircleCheck : item.type === 'PAYMENT_REJECTED' ? CircleAlert : item.type === 'ADMIN_PAYMENTS_WAITING' ? Clock : Info;
                const tone = item.type === 'PAYMENT_APPROVED' ? 'text-success bg-success/10' : item.type === 'PAYMENT_REJECTED' ? 'text-danger bg-danger/10' : item.type === 'ADMIN_PAYMENTS_WAITING' ? 'text-warning bg-warning/10' : 'text-primary bg-primary-soft';
                return (
                  <li key={item.id}>
                    <button type="button" onClick={() => { setOpen(false); open(item); }} className={cn('flex w-full gap-3 px-4 py-3 text-left transition hover:bg-muted/60', !item.readAt && 'bg-primary-soft/40')}>
                      <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full', tone)}><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={cn('text-sm leading-snug', item.readAt ? 'font-medium' : 'font-semibold')}>{item.title}</span>
                          {!item.readAt && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{item.message}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground/80">{timeAgo(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
