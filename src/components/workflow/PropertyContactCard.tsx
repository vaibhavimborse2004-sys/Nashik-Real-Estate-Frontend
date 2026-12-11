import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { inquiryApi, viewingApi } from '@/api/workflowApi';
import { ApiClientError, getErrorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatMoney, timelineLabels, toLocalInput } from '@/utils/format';
import type { Property } from '@/types';

/** Buying requirement + viewing request actions for an approved, available Nashik property. */
export function PropertyContactCard({ property }: { property: Property }) {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [dialog, setDialog] = useState<'requirement' | 'viewing' | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ offeredPrice: '', timeline: '', message: '', phone: user?.phone ?? '', confirmed: false });
  const [when, setWhen] = useState('');
  const [note, setNote] = useState('');

  const available = property.approved && property.status === 'active';
  const isManager = !!user && (user.role === 'admin' || user.id === property.agent.id || user.id === property.assignedAgent?.id);

  if (!available) {
    return (
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
        <h3 className="font-semibold text-navy font-display text-sm mb-1">{property.status === 'sold' ? 'This property is Sold' : 'Not available'}</h3>
        <p className="text-xs text-slate-500">
          {property.status === 'sold'
            ? 'It is no longer accepting buying requirements or viewing requests.'
            : `This property is ${property.approved ? property.status : 'not yet published'} and is not accepting buying requirements.`}
        </p>
        <Button fullWidth disabled className="mt-3">Submit Buying Requirement</Button>
      </div>
    );
  }
  if (isManager) return null;

  const close = () => { if (!busy) { setDialog(null); setErrors({}); } };
  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    const e: Record<string, string> = {};
    if (dialog === 'requirement') {
      const price = Number(form.offeredPrice);
      if (!form.offeredPrice || !Number.isFinite(price) || price <= 0) e.offeredPrice = 'Enter your budget or offered price in ₹';
      if (!form.timeline) e.timeline = 'Choose when you plan to buy';
      if (!form.confirmed) e.confirmed = 'Please confirm that you are genuinely interested';
    } else {
      const d = new Date(when);
      if (!when || Number.isNaN(d.getTime())) e.when = 'Pick a date and time';
      else if (d.getTime() <= Date.now()) e.when = 'Choose a future date and time';
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      if (dialog === 'requirement') {
        await inquiryApi.create({ propertyId: property.id, offeredPrice: Number(form.offeredPrice), timeline: form.timeline, message: form.message.trim(), contactPhone: form.phone.trim(), confirmedInterest: true });
        toast.success('Requirement submitted. It is pending until the owner responds. Track it under My Account.');
        setForm((f) => ({ ...f, offeredPrice: '', timeline: '', message: '', confirmed: false }));
      } else {
        await viewingApi.create({ propertyId: property.id, preferredAt: new Date(when).toISOString(), buyerNote: note.trim() });
        toast.success('Viewing requested. Track it under My Account.');
        setWhen(''); setNote('');
      }
      setDialog(null);
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setErrors(err.fieldErrors());
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const typed = Number(form.offeredPrice);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
      <h3 className="font-semibold text-navy font-display text-sm mb-1">Interested in this property?</h3>
      <p className="text-xs text-slate-500 mb-3">Tell the owner what you are looking for. Submitting a requirement does not buy the property.</p>
      {user ? (
        <div className="flex flex-col gap-2">
          <Button variant="primary" fullWidth onClick={() => setDialog('requirement')}>I&apos;m Interested — Submit Buying Requirement</Button>
          <Button variant="outline" fullWidth onClick={() => setDialog('viewing')}>Request a Viewing</Button>
          <Link to="/account" className="text-xs text-center text-orange hover:underline mt-1">View my requirements &amp; viewings</Link>
        </div>
      ) : (
        <div>
          <p className="text-xs text-slate-500 mb-3">Sign in or create an account to submit a buying requirement.</p>
          <div className="flex gap-2">
            <Link to="/login" state={{ from: location.pathname }} className="flex-1"><Button variant="primary" fullWidth>Sign In</Button></Link>
            <Link to="/register" className="flex-1"><Button variant="outline" fullWidth>Register</Button></Link>
          </div>
        </div>
      )}

      <Modal open={dialog === 'requirement'} onClose={close} title="Submit buying requirement" size="lg"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Cancel</Button><Button onClick={submit} loading={busy}>Submit Requirement</Button></>}>
        <div className="flex flex-col gap-4">
          <div className="bg-slate-50 rounded-lg px-3 py-2 text-sm">
            <strong className="text-navy font-display">{property.title}</strong>
            <div className="text-xs text-slate-500">{property.locality ? `${property.locality}, ` : ''}Nashik · listed at {formatMoney(property.price)}</div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Your name" value={user?.name ?? ''} readOnly disabled />
            <Input label="Your email" value={user?.email ?? ''} readOnly disabled />
          </div>
          <Input label="Phone (optional)" value={form.phone} maxLength={30} onChange={(e) => set('phone', e.target.value)} />
          <div>
            <Input label="Your budget / offered price (₹)" type="number" min="1" inputMode="numeric" placeholder="e.g. 4800000" value={form.offeredPrice} onChange={(e) => set('offeredPrice', e.target.value)} error={errors.offeredPrice} />
            {Number.isFinite(typed) && typed > 0 && <p className="text-xs text-slate-500 mt-1">= {formatMoney(typed)}</p>}
          </div>
          <Select label="Preferred purchase timeline" value={form.timeline} onChange={(e) => set('timeline', e.target.value)} error={errors.timeline}>
            <option value="">Select a timeline</option>
            {Object.entries(timelineLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Textarea label="Additional requirements or message (optional)" rows={3} maxLength={2000} value={form.message} onChange={(e) => set('message', e.target.value)} error={errors.message} />
          <div>
            <label className="flex items-start gap-2 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={form.confirmed} onChange={(e) => set('confirmed', e.target.checked)} className="mt-0.5 accent-navy" />
              <span>I confirm that I am genuinely interested in buying this property.</span>
            </label>
            {errors.confirmed && <p className="text-xs text-red-500 mt-1">{errors.confirmed}</p>}
          </div>
          <p className="text-xs text-slate-400">The owner sees your name, email and phone only to respond to this requirement. We don&apos;t ask for anything else.</p>
        </div>
      </Modal>

      <Modal open={dialog === 'viewing'} onClose={close} title="Request a viewing"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Cancel</Button><Button onClick={submit} loading={busy}>Request Viewing</Button></>}>
        <div className="flex flex-col gap-4">
          <Input label="Preferred date and time" type="datetime-local" min={toLocalInput(new Date())} value={when} onChange={(e) => setWhen(e.target.value)} error={errors.when} />
          <Textarea label="Note (optional)" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          <p className="text-xs text-slate-400">This is a request. The owner will confirm a time, which you will see under My Account.</p>
        </div>
      </Modal>
    </div>
  );
}
