'use client';

import axios from 'axios';
import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Clock, Download, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { Button, ButtonLink, Dialog } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { downloadBlob, formatDate } from '@/lib/utils';
import type { Access } from './use-resume-editor';

export async function downloadResumePdf(id: string, fallbackName: string) {
  const toastId = toast.loading('Preparing your PDF…', { description: 'Rendering a print-quality A4 document.' });
  try {
    const response = await axios.get(`/api/resumes/${id}/pdf`, { responseType: 'blob', withCredentials: true, timeout: 60000 });
    const disposition = String(response.headers['content-disposition'] || '');
    const encoded = /filename\*=UTF-8''([^;]+)/.exec(disposition)?.[1];
    const filename = encoded ? decodeURIComponent(encoded) : `${fallbackName.replace(/[^\w\- ]+/g, '').trim() || 'Resume'}.pdf`;
    downloadBlob(response.data, filename);
    toast.success('Downloaded! Good luck with your application 🍀', { id: toastId, description: filename });
    return true;
  } catch (error) {
    let message = 'Could not generate the PDF. Please try again.';
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try { message = JSON.parse(await error.response.data.text()).message || message; } catch { /* ignore */ }
    }
    toast.error(message, { id: toastId });
    return false;
  }
}

/** Download button that unlocks, explains pending state, or downloads the PDF. */
export function DownloadButton({ resumeId, title, access, beforeDownload, size = 'sm', className }: { resumeId: string; title: string; access: Access; beforeDownload?: () => Promise<void>; size?: 'sm' | 'md'; className?: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { config } = useAuth();

  async function onClick() {
    if (access.status !== 'ACTIVE') return setOpen(true);
    setBusy(true);
    await beforeDownload?.();
    await downloadResumePdf(resumeId, title);
    setBusy(false);
  }

  return (
    <>
      <Button size={size} onClick={onClick} loading={busy} className={className}>
        {!busy && (access.status === 'ACTIVE' ? <Download className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />)}
        Download PDF
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} size="md">
        {access.status === 'PENDING' ? (
          <div className="py-2 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-warning/10 text-warning"><Clock className="h-7 w-7" /></div>
            <h2 className="mt-5 text-xl font-bold">Payment is being verified</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">We’re checking Transaction ID <b className="text-foreground">{access.transactionId}</b>. This usually takes less than an hour during the day. You’ll get an email as soon as your download is unlocked.</p>
            <div className="mt-6 flex justify-center gap-2"><ButtonLink href={`/checkout/${resumeId}`} variant="secondary">View payment status</ButtonLink><Button onClick={() => setOpen(false)}>Keep editing</Button></div>
          </div>
        ) : (
          <div className="py-1">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-glow"><Sparkles className="h-7 w-7" /></div>
            <h2 className="mt-5 text-center text-xl font-bold">Your CV looks great! Unlock the download</h2>
            <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted-foreground">One-time payment of <b className="text-foreground">৳{config.price}</b> for this CV — no subscription.</p>
            {access.status === 'REJECTED' && access.rejectionNote && <p className="mt-4 rounded-xl bg-danger/10 px-3 py-2 text-center text-sm text-danger">Previous payment was not verified: {access.rejectionNote}</p>}
            {access.status === 'EXPIRED' && <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-center text-sm text-muted-foreground">Your previous {config.accessDays}-day access has ended.</p>}
            <ul className="mx-auto mt-6 grid max-w-sm gap-2.5 text-sm">
              {['High-quality, ATS-readable A4 PDF', 'No watermark, selectable text', `Unlimited re-downloads for ${config.accessDays} days — edit and download again`, 'Pay securely with bKash or Nagad'].map((item) => (
                <li key={item} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{item}</li>
              ))}
            </ul>
            <ButtonLink href={`/checkout/${resumeId}`} size="lg" className="mt-7 w-full">Unlock for ৳{config.price}</ButtonLink>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> We never ask for your PIN or OTP.</p>
          </div>
        )}
      </Dialog>
    </>
  );
}

export function AccessBadgeText(access: Access) {
  switch (access.status) {
    case 'ACTIVE': return `Unlocked until ${formatDate(access.expiresAt)}`;
    case 'PENDING': return 'Payment pending verification';
    case 'REJECTED': return 'Payment not verified';
    case 'EXPIRED': return 'Download access expired';
    default: return 'Free preview';
  }
}
