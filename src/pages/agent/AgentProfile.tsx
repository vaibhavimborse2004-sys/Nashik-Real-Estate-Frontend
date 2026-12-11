import { useState } from 'react';
import { authApi } from '@/api/authApi';
import { agentApi } from '@/api/agentApi';
import { ApiClientError, getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { initials } from '@/utils/format';

export default function AgentProfile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const stats = useApi(() => agentApi.stats());

  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', license: user?.license ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [pwSaving, setPwSaving] = useState(false);

  if (!user) return null;
  const years = Math.max(0, Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (365.25 * 24 * 3600 * 1000)));
  const experience = years >= 1 ? `${years}y` : '<1y';

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Name is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const { user: updated } = await authApi.updateProfile({ ...form, name: form.name.trim(), email: form.email.trim() });
      setUser(updated);
      toast.success('Profile updated.');
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setErrors(err.fieldErrors());
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pw.currentPassword) errs.currentPassword = 'Current password is required';
    if (pw.newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) errs.newPassword = 'Use at least one letter and one number';
    if (pw.newPassword !== pw.confirm) errs.confirm = 'Passwords do not match';
    setPwErrors(errs);
    if (Object.keys(errs).length) return;
    setPwSaving(true);
    try {
      await authApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success('Password updated.');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setPwErrors(err.fieldErrors());
      toast.error(getErrorMessage(err));
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <DashboardLayout variant="agent" maxWidth="max-w-3xl">
      <h1 className="text-2xl font-bold text-navy font-display mb-6">My Profile</h1>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-navy flex items-center justify-center text-2xl font-bold text-white font-display shrink-0">{initials(user.name)}</div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-navy font-display truncate">{user.name}</h2>
            <p className="text-slate-500 text-sm truncate">{user.email}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="text-xs bg-navy-50 text-navy px-2.5 py-1 rounded-full font-medium border border-navy-100">Agent</span>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium border border-emerald-200 capitalize">● {user.status}</span>
              {user.rating > 0 && <span className="flex items-center gap-1 text-xs text-slate-500"><span className="text-orange">★</span> {user.rating.toFixed(1)} rating</span>}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="text-center"><div className="text-xl font-bold text-navy font-display">{stats.data?.total ?? '—'}</div><div className="text-xs text-slate-500">Properties</div></div>
          <div className="text-center"><div className="text-xl font-bold text-navy font-display">{user.rating > 0 ? user.rating.toFixed(1) : '—'}</div><div className="text-xs text-slate-500">Avg. Rating</div></div>
          <div className="text-center"><div className="text-xl font-bold text-navy font-display">{experience}</div><div className="text-xs text-slate-500">With PropPortal</div></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
        <h2 className="font-semibold text-navy font-display text-sm mb-5">Personal Information</h2>
        <form onSubmit={saveProfile} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
            <Input label="License Number" value={form.license} onChange={(e) => setForm({ ...form, license: e.target.value })} error={errors.license} />
          </div>
          <div className="flex justify-end pt-2"><Button type="submit" loading={saving}>Save Changes</Button></div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 mt-6">
        <h2 className="font-semibold text-navy font-display text-sm mb-5">Security</h2>
        <form onSubmit={changePassword} noValidate className="flex flex-col gap-4">
          <Input label="Current Password" type="password" autoComplete="current-password" placeholder="••••••••" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={pwErrors.currentPassword} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="New Password" type="password" autoComplete="new-password" placeholder="••••••••" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} error={pwErrors.newPassword} />
            <Input label="Confirm Password" type="password" autoComplete="new-password" placeholder="••••••••" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErrors.confirm} />
          </div>
          <div className="flex justify-end"><Button type="submit" variant="outline" loading={pwSaving}>Update Password</Button></div>
        </form>
      </div>
    </DashboardLayout>
  );
}
