'use client';

import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, Dialog, Field, Input, PageHeader } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/utils';

export default function SettingsPage() {
  const { user, setUser, refresh } = useAuth();
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteForm, setDeleteForm] = useState({ password: '', confirm: '' });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { if (user) setName(user.name); }, [user]);
  if (!user) return null;

  async function saveName(event: FormEvent) {
    event.preventDefault();
    setSavingName(true);
    try { const response = await api.patch('/auth/profile', { name }); setUser(response.data); toast.success('Profile updated'); }
    catch (error) { toast.error(errorMessage(error)); }
    finally { setSavingName(false); }
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('New passwords do not match');
    setSavingPassword(true);
    try {
      await api.post('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success(user?.hasPassword ? 'Password changed. Other devices were signed out.' : 'Password set. You can now log in with email too.');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      void refresh();
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setSavingPassword(false); }
  }

  async function logoutAll() {
    try { await api.post('/auth/logout-all'); window.location.href = '/auth/login'; }
    catch (error) { toast.error(errorMessage(error)); }
  }

  async function deleteAccount() {
    setDeleting(true);
    try { await api.delete('/auth/account', { data: { password: deleteForm.password || undefined, confirm: deleteForm.confirm } }); window.location.href = '/?deleted=1'; }
    catch (error) { toast.error(errorMessage(error)); setDeleting(false); }
  }

  return (
    <div className="grid max-w-3xl gap-6">
      <PageHeader eyebrow="Account" title="Settings" description="Manage your profile, security and data." />

      <Card className="p-6">
        <h2 className="font-semibold">Profile</h2>
        <form onSubmit={saveName} className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><Input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></Field>
          <Field label={<span className="flex items-center gap-2">Email {user.emailVerified ? <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Verified</Badge> : <Badge tone="warning">Not verified</Badge>}</span>}>
            <Input value={user.email} disabled />
          </Field>
          <div className="flex items-center justify-between gap-3 sm:col-span-2">
            <p className="text-xs text-muted-foreground">Member since {formatDate(user.createdAt)}{user.googleLinked && ' · Google account linked'}</p>
            <Button type="submit" loading={savingName} disabled={name.trim() === user.name}>Save changes</Button>
          </div>
        </form>
        {!user.emailVerified && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning/10 px-4 py-3 text-sm">
            <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-warning" /> Confirm your email to receive payment updates.</span>
            <Button size="sm" variant="secondary" onClick={() => api.post('/auth/resend-verification').then((response) => toast.success(response.data.message)).catch((error) => toast.error(errorMessage(error)))}>Resend verification</Button>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">{user.hasPassword ? 'Change password' : 'Set a password'}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{user.hasPassword ? 'Use at least 8 characters with a letter and a number.' : 'You signed up with Google. Add a password to also log in with email.'}</p>
        <form onSubmit={savePassword} className="mt-5 grid gap-4 sm:grid-cols-3">
          {user.hasPassword && <Field label="Current password"><Input type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} /></Field>}
          <Field label="New password"><Input type="password" autoComplete="new-password" minLength={8} required value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} /></Field>
          <Field label="Confirm new password"><Input type="password" autoComplete="new-password" minLength={8} required value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} /></Field>
          <div className="flex justify-end sm:col-span-3"><Button type="submit" loading={savingPassword}>Update password</Button></div>
        </form>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">Sessions</h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Signed in on a shared or lost device? Sign out everywhere.</p>
          <Button variant="secondary" onClick={logoutAll}><LogOut className="h-4 w-4" /> Sign out of all devices</Button>
        </div>
      </Card>

      <Card className="border-danger/30 p-6">
        <h2 className="flex items-center gap-2 font-semibold text-danger"><ShieldAlert className="h-4 w-4" /> Delete account</h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-sm text-muted-foreground">Permanently delete your account, resumes, cover letters and payment history. This cannot be undone.</p>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>Delete my account</Button>
        </div>
      </Card>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} size="sm" title="Delete your account?" description="All your data will be permanently erased."
        footer={<><Button variant="secondary" onClick={() => setDeleteOpen(false)}>Cancel</Button><Button variant="danger" loading={deleting} disabled={deleteForm.confirm !== 'DELETE'} onClick={deleteAccount}>Delete forever</Button></>}>
        <div className="grid gap-4">
          {user.hasPassword && <Field label="Your password"><Input type="password" value={deleteForm.password} onChange={(event) => setDeleteForm({ ...deleteForm, password: event.target.value })} /></Field>}
          <Field label={<>Type <b>DELETE</b> to confirm</>}><Input value={deleteForm.confirm} onChange={(event) => setDeleteForm({ ...deleteForm, confirm: event.target.value })} /></Field>
        </div>
      </Dialog>
    </div>
  );
}
