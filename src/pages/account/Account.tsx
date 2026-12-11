import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { applicationApi, inquiryApi, viewingApi } from '@/api/workflowApi';
import { authApi } from '@/api/authApi';
import { ApiClientError, getErrorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { AsyncContent, EmptyState, LoadingState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { StatusPill } from '@/components/workflow/StatusPill';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatDateTime, formatMoney, timelineLabels } from '@/utils/format';
import type { Inquiry } from '@/types';

type Tab = 'inquiries' | 'viewings' | 'agent';
const TABS: { id: Tab; label: string }[] = [
  { id: 'inquiries', label: 'My Requirements' },
  { id: 'viewings', label: 'My Viewings' },
  { id: 'agent', label: 'Become an Agent' },
];

function Inquiries() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [confirmDealId, setConfirmDealId] = useState<{ dealId: string; price?: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useApi((signal) => inquiryApi.mine({ page, limit: 8 }, signal), [page]);
  const total = data?.pagination.total ?? 0;

  const run = async (fn: () => Promise<unknown>, ok: string, done: () => void) => {
    setBusy(true);
    try {
      await fn();
      toast.success(ok);
      done();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const progress = (i: Inquiry) => {
    switch (i.status) {
      case 'pending': return 'Waiting for the owner to review your requirement.';
      case 'accepted': return i.deal?.buyerConfirmed ? 'You confirmed the deal. Waiting for the owner to confirm.' : 'The owner accepted your requirement. Review the details and confirm the deal to continue. The property is not sold yet.';
      case 'rejected': return 'The owner did not accept this requirement.';
      case 'deal_confirmed': return 'Both sides confirmed. The platform admin will verify the transaction before the property is marked sold.';
      case 'completed': return 'The transaction was verified and completed.';
      default: return 'This requirement was cancelled.';
    }
  };

  return (
    <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0} loadingMessage="Loading your requirements…"
      empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="📩" title="No buying requirements yet" description="Open a property in Nashik and use “Submit Buying Requirement” to contact the owner." action={<Link to="/properties"><Button variant="orange">Browse Properties</Button></Link>} /></div>}>
      <div className="flex flex-col gap-4">
        {data?.items.map((i) => (
          <div key={i.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {i.property ? <Link to={`/properties/${i.property.id}`} className="font-semibold text-navy font-display hover:text-orange">{i.property.title}</Link> : <span className="text-slate-400">Property no longer available</span>}
                <p className="text-xs text-slate-400 mt-0.5">{i.property?.locality ? `${i.property.locality}, ` : ''}Nashik · listed at {i.property ? formatMoney(i.property.price) : '—'} · submitted {formatDateTime(i.createdAt)}</p>
              </div>
              <StatusPill status={i.status} />
            </div>

            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-3 text-sm text-slate-500">
              <p>Your offer: <strong className="text-navy">{i.offeredPrice ? formatMoney(i.offeredPrice) : '—'}</strong></p>
              <p>Timeline: <strong className="text-navy">{i.timeline ? timelineLabels[i.timeline] : '—'}</strong></p>
              {i.deal?.agreedPrice && <p>Agreed price: <strong className="text-navy">{formatMoney(i.deal.agreedPrice)}</strong></p>}
              {i.deal?.salePrice && <p>Recorded sale price: <strong className="text-navy">{formatMoney(i.deal.salePrice)}</strong></p>}
            </div>
            {i.message && <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap bg-slate-50 rounded-lg px-3 py-2">{i.message}</p>}
            {i.ownerResponse?.note && <p className="text-sm text-slate-600 mt-2">Owner&apos;s note: <span className="text-slate-800">{i.ownerResponse.note}</span></p>}

            <p className="text-xs text-slate-500 mt-3">{progress(i)}</p>
            {i.deal && (i.status === 'accepted' || i.status === 'deal_confirmed') && (
              <p className="text-xs mt-1">
                <span className={i.deal.ownerConfirmed ? 'text-emerald-700' : 'text-slate-400'}>{i.deal.ownerConfirmed ? '✓' : '○'} Owner confirmed</span>
                {' · '}
                <span className={i.deal.buyerConfirmed ? 'text-emerald-700' : 'text-slate-400'}>{i.deal.buyerConfirmed ? '✓' : '○'} You confirmed</span>
              </p>
            )}
            {i.ownerContact && (
              <p className="text-xs text-slate-600 mt-2 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                Owner contact (shared because your requirement was accepted): <strong>{i.ownerContact.name}</strong>
                {i.ownerContact.phone && <> · <a className="text-orange hover:underline" href={`tel:${i.ownerContact.phone}`}>{i.ownerContact.phone}</a></>}
                {i.ownerContact.email && <> · <a className="text-orange hover:underline" href={`mailto:${i.ownerContact.email}`}>{i.ownerContact.email}</a></>}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 mt-3">
              {i.status === 'accepted' && i.deal && !i.deal.buyerConfirmed && ['pending', 'negotiation'].includes(i.deal.status) && (
                <Button size="sm" variant="primary" onClick={() => setConfirmDealId({ dealId: i.deal!.id, price: i.deal!.agreedPrice })}>Confirm Deal</Button>
              )}
              {['pending', 'accepted'].includes(i.status) && <Button size="sm" variant="danger" onClick={() => setCancelId(i.id)}>Cancel Requirement</Button>}
            </div>
          </div>
        ))}
      </div>
      {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      <ConfirmModal open={!!cancelId} onClose={() => !busy && setCancelId(null)} loading={busy} title="Cancel requirement" confirmLabel="Cancel Requirement"
        message="Cancel this requirement? If a deal was opened and not yet confirmed by both sides, it is cancelled too."
        onConfirm={() => cancelId && void run(() => inquiryApi.cancel(cancelId), 'Requirement cancelled.', () => setCancelId(null))} />
      <ConfirmModal open={!!confirmDealId} onClose={() => !busy && setConfirmDealId(null)} loading={busy} variant="primary" title="Confirm this deal" confirmLabel="Confirm Deal"
        message={`Confirm the deal${confirmDealId?.price ? ` at ${formatMoney(confirmDealId.price)}` : ''}? The deal is confirmed once the owner confirms too. The property is only marked sold after the platform admin verifies the completed transaction.`}
        onConfirm={() => confirmDealId && void run(() => inquiryApi.confirmDeal(confirmDealId.dealId), 'You confirmed the deal.', () => setConfirmDealId(null))} />
    </AsyncContent>
  );
}

function Viewings() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useApi((signal) => viewingApi.mine({ page, limit: 8 }, signal), [page]);
  const total = data?.pagination.total ?? 0;

  const cancel = async () => {
    if (!cancelId) return;
    setBusy(true);
    try {
      await viewingApi.cancel(cancelId);
      toast.success('Viewing cancelled.');
      setCancelId(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0} loadingMessage="Loading your viewings…"
      empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="📅" title="No viewings yet" description="Use “Request a Viewing” on any property page to book a visit." action={<Link to="/properties"><Button variant="orange">Browse Properties</Button></Link>} /></div>}>
      <div className="flex flex-col gap-4">
        {data?.items.map((v) => (
          <div key={v.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {v.property ? <Link to={`/properties/${v.property.id}`} className="font-semibold text-navy font-display hover:text-orange">{v.property.title}</Link> : <span className="text-slate-400">Property no longer available</span>}
                <p className="text-xs text-slate-400 mt-0.5">{v.property?.location}, {v.property?.city}</p>
              </div>
              <StatusPill status={v.status} />
            </div>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-3 text-sm text-slate-500">
              <p>You requested: <strong className="text-navy">{formatDateTime(v.preferredAt)}</strong></p>
              {v.status === 'scheduled' && v.scheduledAt && <p>Scheduled for: <strong className="text-emerald-700">{formatDateTime(v.scheduledAt)}</strong></p>}
              {v.status === 'completed' && v.completedAt && <p>Completed: <strong className="text-navy">{formatDateTime(v.completedAt)}</strong></p>}
              {v.meetingDetails && v.status !== 'cancelled' && <p className="sm:col-span-2">Meeting details: <span className="text-slate-700">{v.meetingDetails}</span></p>}
              {v.status === 'cancelled' && <p className="sm:col-span-2">This viewing was cancelled{v.cancelReason ? `: ${v.cancelReason}` : '.'}</p>}
              {v.status === 'requested' && <p className="sm:col-span-2">Waiting for the agent to confirm a time.</p>}
            </div>
            {['requested', 'scheduled'].includes(v.status) && (
              <div className="flex justify-end mt-3"><Button size="sm" variant="danger" onClick={() => setCancelId(v.id)}>Cancel Viewing</Button></div>
            )}
          </div>
        ))}
      </div>
      {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      <ConfirmModal open={!!cancelId} onClose={() => !busy && setCancelId(null)} onConfirm={cancel} loading={busy} title="Cancel viewing" message="Cancel this viewing? You can request another time later." confirmLabel="Cancel Viewing" />
    </AsyncContent>
  );
}

function AgentApplicationTab() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => applicationApi.me(), []);
  const [form, setForm] = useState({ licenseNumber: '', agency: '', experience: '', phone: user?.phone ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  // If an admin approved the application since the session started, pick up the new role.
  useEffect(() => {
    if (data && user && data.role !== user.role) authApi.me().then((r) => setUser(r.user)).catch(() => undefined);
  }, [data, user, setUser]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.licenseNumber.trim().length < 3) return setErrors({ licenseNumber: 'License number is required' });
    setErrors({});
    setBusy(true);
    try {
      const r = await applicationApi.apply({ licenseNumber: form.licenseNumber.trim(), agency: form.agency.trim(), experience: form.experience.trim(), phone: form.phone.trim() || undefined });
      setUser(r.user);
      toast.success('Application submitted.');
      reload();
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setErrors(err.fieldErrors());
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) return <LoadingState message="Loading application…" />;
  if (error && !data) return <p className="text-sm text-red-600">{error}</p>;
  const status = data?.status ?? 'none';
  const app = data?.application;

  if (data?.role === 'agent' || status === 'approved') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
        <p className="font-semibold text-emerald-800 font-display">You are an approved agent</p>
        <p className="text-sm text-emerald-700 mt-1">You can submit listings and manage inquiries, viewings and deals for them.</p>
        <Link to="/agent" className="inline-block mt-4"><Button variant="primary">Open Agent Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {status === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-center gap-2"><p className="font-semibold text-amber-800 font-display">Application pending review</p><StatusPill status="pending" /></div>
          <p className="text-sm text-amber-700 mt-1">Submitted {app ? formatDate(app.submittedAt) : ''}. You will get agent access once an admin approves it. Until then you cannot use agent features.</p>
          {app && !app.licenseNumber && <p className="text-sm text-amber-800 mt-2 font-medium">Add your license details below so we can review it.</p>}
        </div>
      )}
      {status === 'rejected' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center gap-2"><p className="font-semibold text-red-800 font-display">Application not approved</p><StatusPill status="rejected" /></div>
          {app?.rejectionReason && <p className="text-sm text-red-700 mt-1">Reason: {app.rejectionReason}</p>}
          <p className="text-sm text-red-700 mt-1">You can update your details and apply again.</p>
        </div>
      )}

      {(status === 'none' || status === 'rejected' || (status === 'pending' && app && !app.licenseNumber)) && (
        <form onSubmit={submit} noValidate className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4 max-w-xl">
          <h2 className="font-semibold text-navy font-display">{status === 'pending' ? 'Complete your application' : 'Apply to become an agent'}</h2>
          <Input label="License number" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} error={errors.licenseNumber} maxLength={40} />
          <Input label="Agency (optional)" value={form.agency} onChange={(e) => setForm({ ...form, agency: e.target.value })} maxLength={120} />
          <Input label="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={30} />
          <Textarea label="Experience (optional)" rows={3} maxLength={1000} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
          <div><Button type="submit" loading={busy}>{status === 'pending' ? 'Submit Details' : 'Submit Application'}</Button></div>
        </form>
      )}
    </div>
  );
}

export default function Account() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'inquiries') as Tab;
  const tabs = user?.role === 'agent' ? TABS.filter((t) => t.id !== 'agent') : TABS;

  return (
    <div className="min-h-[70vh] bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-navy font-display">My Account</h1>
        <p className="text-sm text-slate-500 mt-1">Track your buying requirements, viewings and agent application.</p>

        <div role="tablist" className="flex gap-1 border-b border-slate-200 mt-6 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setParams({ tab: t.id })}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${tab === t.id ? 'border-orange text-navy' : 'border-transparent text-slate-500 hover:text-navy'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'inquiries' && <Inquiries />}
        {tab === 'viewings' && <Viewings />}
        {tab === 'agent' && <AgentApplicationTab />}
      </div>
    </div>
  );
}
