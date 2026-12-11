import { useState } from 'react';
import { Link } from 'react-router';
import { adminApi } from '@/api/adminApi';
import { dealApi } from '@/api/workflowApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { StatusPill } from './StatusPill';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, formatMoney } from '@/utils/format';
import type { Deal } from '@/types';

const selectCls = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white';
type Dialog = { kind: 'confirm' | 'cancel' | 'complete' | 'assign' | 'history'; deal: Deal } | null;

export function ManageDeals({ variant }: { variant: 'admin' | 'agent' }) {
  const toast = useToast();
  const isAdmin = variant === 'admin';
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [price, setPrice] = useState('');
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [verified, setVerified] = useState(false);
  const [agentId, setAgentId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { data, loading, error, reload, setData } = useApi((signal) => dealApi.list({ status, page, limit: 10 }, signal), [status, page]);
  const agents = useApi(() => (isAdmin ? adminApi.agents({ status: 'active', limit: 50 }) : Promise.resolve(null)), [isAdmin]);

  const replace = (deal: Deal) => setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === deal.id ? deal : x)) } : d));
  const close = () => { if (!busy) setDialog(null); };

  const open = (kind: NonNullable<Dialog>['kind'], deal: Deal) => {
    setDialog({ kind, deal });
    setErrors({});
    setReason(''); setReference(''); setNotes(''); setVerified(false);
    setPrice(deal.agreedPrice ? String(deal.agreedPrice) : '');
    setAgentId(deal.assignedAgent?.id ?? '');
  };

  const run = async (fn: () => Promise<{ deal: Deal }>, ok: string) => {
    setBusy(true);
    try {
      const r = await fn();
      replace(r.deal);
      toast.success(ok);
      setDialog(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const quick = async (deal: Deal, body: Parameters<typeof dealApi.setStatus>[1], ok: string) => {
    setBusy(true);
    try {
      replace((await dealApi.setStatus(deal.id, body)).deal);
      toast.success(ok);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    if (!dialog) return;
    const { kind, deal } = dialog;
    const num = Number(price);
    const e: Record<string, string> = {};
    if (kind === 'confirm' && !(num > 0)) e.price = 'Enter the agreed price';
    if (kind === 'cancel' && reason.trim().length < 3) e.reason = 'Please give a reason';
    if (kind === 'complete') {
      if (!(num > 0)) e.price = 'Enter the actual recorded sale price';
      if (reference.trim().length < 3) e.reference = 'Enter the verification reference';
      if (!verified) e.verified = 'Confirm that you have verified the transaction';
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    if (kind === 'confirm') void run(() => dealApi.confirmOwner(deal.id, num), 'Owner confirmation recorded. The deal is confirmed once the buyer confirms too. The property is not sold yet.');
    if (kind === 'cancel') void run(() => dealApi.setStatus(deal.id, { status: 'cancelled', reason: reason.trim() }), 'Deal cancelled.');
    if (kind === 'complete') void run(() => dealApi.complete(deal.id, { salePrice: num, reference: reference.trim(), notes: notes.trim() }), 'Transaction verified. Property marked as sold.');
    if (kind === 'assign') void run(() => dealApi.assign(deal.id, agentId || null), agentId ? 'Agent assigned.' : 'Assignment removed.');
  };

  const total = data?.pagination.total ?? 0;
  const d = dialog?.deal;

  return (
    <DashboardLayout variant={variant} maxWidth="max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Deals</h1>
        <p className="text-sm text-slate-500 mt-1">
          A deal is confirmed only when BOTH the owner and the buyer confirm. Only an admin-verified completion marks a property as sold.
        </p>
      </div>

      <div className="flex gap-3 mb-4">
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={selectCls}>
          <option value="">All Statuses</option>
          {(['pending', 'negotiation', 'confirmed', 'completed', 'cancelled'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="self-center text-sm text-slate-500">{total} deal{total === 1 ? '' : 's'}</span>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
        loadingMessage="Loading deals…"
        empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="🤝" title="No deals yet" description="A deal opens when an owner accepts a buyer's requirement." action={<Link to={isAdmin ? '/admin/inquiries' : '/agent/inquiries'}><Button variant="orange">Go to Buying Requirements</Button></Link>} /></div>}>
        <div className="flex flex-col gap-4">
          {data?.items.map((deal) => (
            <div key={deal.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  {deal.property ? <Link to={`/properties/${deal.property.id}`} className="font-semibold text-navy font-display hover:text-orange">{deal.property.title}</Link> : <span className="text-slate-400">Property removed</span>}
                  <p className="text-xs text-slate-400 mt-0.5">Listed {deal.property ? formatMoney(deal.property.price) : '—'} · property is {deal.property?.status ?? '—'} · opened {formatDateTime(deal.createdAt)}</p>
                </div>
                <StatusPill status={deal.status} />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2 mt-4 text-sm">
                <p className="text-slate-500">Buyer<br /><strong className="text-navy">{deal.buyer?.name ?? '—'}</strong></p>
                <p className="text-slate-500">Owner<br /><strong className="text-navy">{deal.owner?.name ?? '—'}</strong></p>
                <p className="text-slate-500">Assigned agent<br /><strong className="text-navy">{deal.assignedAgent?.name ?? 'None'}</strong></p>
                <p className="text-slate-500">Agreed price<br /><strong className="text-navy">{deal.agreedPrice ? formatMoney(deal.agreedPrice) : 'Not set'}</strong></p>
                <p className="text-slate-500">Confirmations<br /><span className={deal.ownerConfirmedAt ? 'text-emerald-700 font-medium' : 'text-slate-400'}>{deal.ownerConfirmedAt ? '✓' : '○'} Owner</span> · <span className={deal.buyerConfirmedAt ? 'text-emerald-700 font-medium' : 'text-slate-400'}>{deal.buyerConfirmedAt ? '✓' : '○'} Buyer</span></p>
                {deal.confirmedAt && <p className="text-slate-500">Confirmed<br /><strong className="text-navy">{formatDateTime(deal.confirmedAt)}</strong></p>}
                {deal.status === 'completed' && deal.salePrice && <p className="text-slate-500">Recorded sale price<br /><strong className="text-navy">{formatMoney(deal.salePrice)}</strong></p>}
                {deal.status === 'completed' && deal.verification?.reference && <p className="text-slate-500">Verification ref<br /><strong className="text-navy">{deal.verification.reference}</strong></p>}
                {deal.status === 'cancelled' && deal.cancellation?.reason && <p className="text-slate-500 sm:col-span-2">Cancelled<br /><span className="text-slate-700">{deal.cancellation.reason}</span></p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                {deal.status === 'pending' && <Button size="sm" variant="secondary" disabled={busy} onClick={() => void quick(deal, { status: 'negotiation' }, 'Negotiation started.')}>Start Negotiation</Button>}
                {(deal.status === 'pending' || deal.status === 'negotiation') && !deal.ownerConfirmedAt && <Button size="sm" variant="primary" onClick={() => open('confirm', deal)}>{isAdmin ? 'Record Owner Confirmation' : 'Confirm as Owner'}</Button>}
                {deal.status === 'confirmed' && isAdmin && <Button size="sm" variant="orange" onClick={() => open('complete', deal)}>Verify &amp; Complete</Button>}
                {deal.status === 'confirmed' && !isAdmin && <span className="text-xs text-slate-500">Both sides confirmed. Awaiting admin verification of the transaction.</span>}
                {(deal.status === 'pending' || deal.status === 'negotiation') && deal.ownerConfirmedAt && !deal.buyerConfirmedAt && <span className="text-xs text-slate-500">Waiting for the buyer to confirm.</span>}
                {isAdmin && ['pending', 'negotiation', 'confirmed'].includes(deal.status) && <Button size="sm" variant="outline" onClick={() => open('assign', deal)}>Assign Agent</Button>}
                {['pending', 'negotiation', 'confirmed'].includes(deal.status) && <Button size="sm" variant="danger" onClick={() => open('cancel', deal)}>Cancel Deal</Button>}
                <Button size="sm" variant="ghost" className="ml-auto" onClick={() => open('history', deal)}>History</Button>
              </div>
            </div>
          ))}
        </div>
        {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      </AsyncContent>

      <Modal open={dialog?.kind === 'confirm'} onClose={close} title="Confirm as owner"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Back</Button><Button onClick={submit} loading={busy}>Confirm</Button></>}>
        <p className="text-sm text-slate-600 mb-4">Confirm the price below from the owner's side. The deal becomes confirmed once the buyer confirms too. This does <strong>not</strong> mark the property as sold.</p>
        <Input label="Agreed price (₹)" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} error={errors.price} />
      </Modal>

      <Modal open={dialog?.kind === 'cancel'} onClose={close} title="Cancel deal"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Keep Deal</Button><Button variant="danger" onClick={submit} loading={busy}>Cancel Deal</Button></>}>
        <p className="text-sm text-slate-600 mb-4">The property stays available. Cancelled deals never count as sales.</p>
        <Textarea label="Reason" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} error={errors.reason} />
      </Modal>

      <Modal open={dialog?.kind === 'complete'} onClose={close} title="Verify transaction & complete" size="md"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Back</Button><Button variant="orange" onClick={submit} loading={busy}>Complete &amp; Mark Sold</Button></>}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-600">Only complete a deal once you have verified the transaction yourself. Enter what you actually verified; nothing here is checked against a payment system.</p>
          <Input label="Actual recorded sale price (₹)" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} error={errors.price} />
          <Input label="Verification reference" placeholder="e.g. registry / receipt / agreement number" value={reference} maxLength={120} onChange={(e) => setReference(e.target.value)} error={errors.reference} />
          <Textarea label="Verification notes (optional)" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div>
            <label className="flex items-start gap-2 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="mt-0.5 accent-navy" />
              <span>I have verified that this transaction was completed.</span>
            </label>
            {errors.verified && <p className="text-xs text-red-500 mt-1">{errors.verified}</p>}
          </div>
        </div>
      </Modal>

      <Modal open={dialog?.kind === 'assign'} onClose={close} title="Assign agent"
        footer={<><Button variant="outline" onClick={close} disabled={busy}>Back</Button><Button onClick={submit} loading={busy}>Save</Button></>}>
        <Select label="Approved agent" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
          <option value="">No assigned agent</option>
          {agents.data?.items.filter((a) => a.id !== d?.owner?.id).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Modal>

      <Modal open={dialog?.kind === 'history'} onClose={close} title="Deal history" size="lg">
        <ol className="flex flex-col gap-3">
          {d?.audit.map((a, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-navy shrink-0" />
              <div>
                <p className="text-navy font-medium capitalize">{a.action.replace(/_/g, ' ')}{a.to ? ` → ${a.to}` : ''}</p>
                <p className="text-xs text-slate-500">{a.by?.name ?? 'Unknown'} · {formatDateTime(a.at)}</p>
                {a.note && <p className="text-xs text-slate-600 mt-0.5">{a.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Modal>
    </DashboardLayout>
  );
}
