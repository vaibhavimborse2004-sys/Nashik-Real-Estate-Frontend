import { useState } from 'react';
import { Link } from 'react-router';
import { inquiryApi } from '@/api/workflowApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { ConfirmModal, Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { StatusPill } from './StatusPill';
import { NotesModal } from './NotesModal';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatDateTime, formatMoney, timelineLabels } from '@/utils/format';
import type { BuyerContact, Inquiry, InquiryStatus } from '@/types';

const selectCls = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white';
const STATUSES: InquiryStatus[] = ['pending', 'accepted', 'rejected', 'deal_confirmed', 'completed', 'cancelled'];
const statusText = (s: string) => (s === 'deal_confirmed' ? 'Deal confirmed' : s.charAt(0).toUpperCase() + s.slice(1));

const waitingDays = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

/** Owner / agent / admin view of buyers' buying requirements: review, accept or reject. */
export function ManageInquiries({ variant }: { variant: 'admin' | 'agent' }) {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const [detail, setDetail] = useState<Inquiry | null>(null);
  const [accepting, setAccepting] = useState<Inquiry | null>(null);
  const [rejecting, setRejecting] = useState<Inquiry | null>(null);
  const [reason, setReason] = useState('');
  const { data, loading, error, reload, setData } = useApi((signal) => inquiryApi.manage({ status, page, limit: 10 }, signal), [status, page]);

  const replace = (inquiry: Inquiry) => setData((d) => (d ? { ...d, items: d.items.map((i) => (i.id === inquiry.id ? { ...i, ...inquiry } : i)) } : d));
  const dealsHref = variant === 'admin' ? '/admin/deals' : '/agent/deals';

  const respond = async (inq: Inquiry, decision: 'accept' | 'reject', note?: string) => {
    setBusy(true);
    try {
      await inquiryApi.respond(inq.id, decision, note);
      toast.success(decision === 'accept' ? 'Requirement accepted. A deal was opened; the property is not sold yet.' : 'Requirement rejected.');
      setAccepting(null);
      setRejecting(null);
      setReason('');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const notesInquiry = data?.items.find((i) => i.id === notesFor);
  const total = data?.pagination.total ?? 0;
  const gap = (i: Inquiry) => (i.offeredPrice && i.property ? Math.round(((i.offeredPrice - i.property.price) / i.property.price) * 1000) / 10 : null);

  return (
    <DashboardLayout variant={variant} maxWidth="max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Buying Requirements</h1>
        <p className="text-sm text-slate-500 mt-1">
          {variant === 'admin' ? 'Requirements from buyers across all listings.' : 'Requirements buyers submitted for your properties.'} Accepting a requirement opens a deal; it does not sell the property.
        </p>
      </div>

      <div className="flex gap-3 mb-4">
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={selectCls}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{statusText(s)}</option>)}
        </select>
        <span className="self-center text-sm text-slate-500">{total} requirement{total === 1 ? '' : 's'}</span>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
        loadingMessage="Loading requirements…"
        empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="📩" title="No buying requirements yet" description="When a buyer submits a requirement for one of your approved properties, it will appear here." /></div>}>
        <div className="flex flex-col gap-4">
          {data?.items.map((i) => {
            const buyer = typeof i.buyer === 'object' ? (i.buyer as BuyerContact) : null;
            const diff = gap(i);
            return (
              <div key={i.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    {i.property ? <Link to={`/properties/${i.property.id}`} className="font-semibold text-navy font-display hover:text-orange">{i.property.title}</Link> : <span className="text-slate-400">Property removed</span>}
                    <p className="text-xs text-slate-400 mt-0.5">{i.property?.locality ? `${i.property.locality}, ` : ''}Nashik · listed at {i.property ? formatMoney(i.property.price) : '—'} · submitted {formatDate(i.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {i.status === 'pending' && <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">Buyer waiting{waitingDays(i.createdAt) > 0 ? ` · ${waitingDays(i.createdAt)}d` : ''}</span>}
                    <StatusPill status={i.status} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2 mt-4 text-sm">
                  <p className="text-slate-500">Buyer<br /><strong className="text-navy">{buyer?.name ?? 'Unknown'}</strong></p>
                  <p className="text-slate-500">Offered price<br /><strong className="text-navy">{i.offeredPrice ? formatMoney(i.offeredPrice) : 'Not given'}</strong>
                    {diff !== null && <span className={`ml-1 text-xs ${diff >= 0 ? 'text-emerald-600' : 'text-slate-400'}`}>({diff >= 0 ? '+' : ''}{diff}% vs listed)</span>}</p>
                  <p className="text-slate-500">Purchase timeline<br /><strong className="text-navy">{i.timeline ? timelineLabels[i.timeline] : '—'}</strong></p>
                  <p className="text-slate-500">Contact<br />
                    {buyer?.email && <a className="text-orange hover:underline break-all" href={`mailto:${buyer.email}`}>{buyer.email}</a>}
                    {(i.contactPhone || buyer?.phone) && <><br /><a className="text-orange hover:underline" href={`tel:${i.contactPhone || buyer?.phone}`}>{i.contactPhone || buyer?.phone}</a></>}
                  </p>
                </div>

                {i.message && <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap bg-slate-50 rounded-lg px-3 py-2 line-clamp-3">{i.message}</p>}

                {i.status === 'rejected' && (
                  <p className="text-xs text-slate-500 mt-3">Rejected{i.ownerResponse?.at ? ` on ${formatDate(i.ownerResponse.at)}` : ''}{i.ownerResponse?.note ? ` — ${i.ownerResponse.note}` : ''}</p>
                )}
                {i.deal && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-500">Deal:</span><StatusPill status={i.deal.status} />
                    <span className={i.deal.ownerConfirmed ? 'text-emerald-700' : 'text-slate-400'}>{i.deal.ownerConfirmed ? '✓' : '○'} Owner confirmed</span>
                    <span className={i.deal.buyerConfirmed ? 'text-emerald-700' : 'text-slate-400'}>{i.deal.buyerConfirmed ? '✓' : '○'} Buyer confirmed</span>
                    <Link to={dealsHref} className="text-orange hover:underline ml-1">Manage deal →</Link>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                  {i.status === 'pending' && <Button size="sm" variant="primary" onClick={() => setAccepting(i)}>Accept</Button>}
                  {i.status === 'pending' && <Button size="sm" variant="danger" onClick={() => { setRejecting(i); setReason(''); }}>Reject</Button>}
                  <Button size="sm" variant="outline" onClick={() => setDetail(i)}>View Details</Button>
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setNotesFor(i.id)}>Notes ({i.internalNotes?.length ?? 0})</Button>
                </div>
              </div>
            );
          })}
        </div>
        {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      </AsyncContent>

      <ConfirmModal open={!!accepting} onClose={() => !busy && setAccepting(null)} loading={busy} variant="primary" title="Accept this requirement?"
        confirmLabel="Accept & Open Deal" onConfirm={() => accepting && void respond(accepting, 'accept')}
        message={accepting ? `Accept ${typeof accepting.buyer === 'object' ? accepting.buyer.name : 'this buyer'}'s requirement${accepting.offeredPrice ? ` at ${formatMoney(accepting.offeredPrice)}` : ''}? A deal will be opened for you both to confirm. The property is NOT marked sold, and no other buyer's deal can be opened while this one is active.` : ''} />

      <Modal open={!!rejecting} onClose={() => !busy && setRejecting(null)} title="Reject requirement"
        footer={<><Button variant="outline" onClick={() => setRejecting(null)} disabled={busy}>Back</Button><Button variant="danger" loading={busy} onClick={() => rejecting && void respond(rejecting, 'reject', reason.trim())}>Reject</Button></>}>
        <p className="text-sm text-slate-600 mb-3">The buyer will see that it was rejected. Your property stays available.</p>
        <Textarea label="Reason (shown to the buyer, optional)" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Requirement details" size="lg">
        {detail && (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between"><strong className="text-navy font-display">{detail.property?.title}</strong><StatusPill status={detail.status} /></div>
            <p className="text-slate-500">Submitted {formatDateTime(detail.createdAt)}</p>
            <p className="text-slate-500">Buyer: <strong className="text-navy">{typeof detail.buyer === 'object' ? detail.buyer.name : '—'}</strong></p>
            <p className="text-slate-500">Offered: <strong className="text-navy">{detail.offeredPrice ? formatMoney(detail.offeredPrice) : '—'}</strong> · Listed: <strong className="text-navy">{detail.property ? formatMoney(detail.property.price) : '—'}</strong></p>
            <p className="text-slate-500">Timeline: <strong className="text-navy">{detail.timeline ? timelineLabels[detail.timeline] : '—'}</strong></p>
            {detail.confirmedInterest && <p className="text-xs text-emerald-700">✓ The buyer confirmed they are genuinely interested.</p>}
            <div><p className="text-slate-500 mb-1">Message</p><p className="whitespace-pre-wrap bg-slate-50 rounded-lg px-3 py-2 text-slate-700">{detail.message || 'No additional message.'}</p></div>
            {detail.ownerResponse?.decision && <p className="text-slate-500">Your response: <strong className="text-navy capitalize">{detail.ownerResponse.decision}</strong>{detail.ownerResponse.at ? ` on ${formatDateTime(detail.ownerResponse.at)}` : ''}{detail.ownerResponse.note ? ` — ${detail.ownerResponse.note}` : ''}</p>}
          </div>
        )}
      </Modal>

      <NotesModal open={!!notesInquiry} title="Requirement notes" notes={notesInquiry?.internalNotes ?? []} onClose={() => setNotesFor(null)}
        onAdd={async (text) => {
          try {
            const r = await inquiryApi.addNote(notesFor!, text);
            replace(r.inquiry);
            toast.success('Note added.');
          } catch (err) {
            toast.error(getErrorMessage(err));
            throw err;
          }
        }} />
    </DashboardLayout>
  );
}
