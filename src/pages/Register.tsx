import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MailIcon, LockIcon, UserIcon } from '@/components/common/Icons';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError, getErrorMessage } from '@/api/client';
import { homeForRole } from '@/utils/format';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'user' as 'user' | 'agent' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const setField = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = 'Full name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Use at least one letter and one number';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!agree) e.agree = 'Please accept the terms to continue';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      if (form.role === 'agent') {
        toast.success('Account created. Add your license details so an admin can review your agent application.');
        navigate('/account?tab=agent', { replace: true });
      } else {
        toast.success('Account created. Welcome to PropPortal!');
        navigate(homeForRole(user.role), { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setErrors(err.fieldErrors());
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-navy-dark p-12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=900&h=1200&fit=crop&auto=format"
          alt="Modern property"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-orange rounded-lg flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </div>
            <span className="font-bold text-white text-xl font-display">PropPortal</span>
          </Link>
        </div>
        <div className="relative space-y-5">
          {[
            { title: 'Thousands of Listings', desc: 'Access premium properties across all major cities and neighborhoods.' },
            { title: 'Expert Agents', desc: 'Work with licensed professionals who know the local market inside-out.' },
            { title: 'Seamless Experience', desc: 'Save favorites, track properties, and manage everything in one place.' },
          ].map(item => (
            <div key={item.title} className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-orange flex items-center justify-center shrink-0 mt-0.5">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
              </div>
              <div>
                <div className="text-white text-sm font-semibold font-display">{item.title}</div>
                <div className="text-white/60 text-xs mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-navy rounded-lg flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </div>
            <span className="font-bold text-navy font-display">PropPortal</span>
          </div>
          <h1 className="text-2xl font-bold text-navy font-display">Create your account</h1>
          <p className="text-slate-500 text-sm mt-1">Create an account to find or list houses and apartments in Nashik.</p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mt-7">
            {formError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{formError}</div>}
            <Input
              label="Full Name"
              placeholder="James Harrington"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              error={errors.name}
              icon={<UserIcon />}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setField('email', e.target.value)}
              error={errors.email}
              icon={<MailIcon />}
            />
            <Select
              label="I am a"
              value={form.role}
              onChange={e => setField('role', e.target.value)}
            >
              <option value="user">Buyer / Renter (User)</option>
              <option value="agent">Property Owner / Agent — to list properties (needs admin approval)</option>
            </Select>
            <Input
              label="Password"
              type="password"
              placeholder="8+ characters, letters and numbers"
              autoComplete="new-password"
              value={form.password}
              onChange={e => setField('password', e.target.value)}
              error={errors.password}
              icon={<LockIcon />}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={form.confirm}
              onChange={e => setField('confirm', e.target.value)}
              error={errors.confirm}
              icon={<LockIcon />}
            />
            <div>
              <label className="flex items-start gap-2 text-xs text-slate-500 cursor-pointer">
                <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-0.5 rounded border-slate-300 accent-navy" />
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>
              {errors.agree && <p className="text-xs text-red-500 mt-1">{errors.agree}</p>}
            </div>
            <Button type="submit" fullWidth size="lg" loading={submitting}>Create Account</Button>
          </form>

          <p className="mt-6 text-sm text-slate-500 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-orange hover:text-orange-dark font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
