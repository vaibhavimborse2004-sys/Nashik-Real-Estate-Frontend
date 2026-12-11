import { useState } from 'react';
import { Link } from 'react-router';
import { viewingApi } from '@/api/workflowApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { ConfirmModal, Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { StatusPill } from './StatusPill';
import { NotesModal } from './NotesModal';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, toLocalInput } from '@/utils/format';
import type { BuyerContact, Viewing } from '@/types';

const selectCls = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white';

export function ManageViewings({ variant }: { variant: 'admin' | 'agent' }) {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<Viewing | null>(null);
  const [when, setWhen] = useState('');
  const [details, setDetails] = useState('');
  const [whenError, setWhenError] = useState('');
  const [cancel, setCancel] = useState<Viewing | null>(null);
  const [reason, setReason] = useState('');
  const [complete, setComplete] = useState<Viewing | null>(null);
  const { data, loading, error, reload, setData } = useApi((signal) => viewingApi.manage({ status, page, limit: 10 }, signal), [status, page]);

  const replace = (v: Viewing) => setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === v.id ? v : x)) } : d));

  const openSchedule = (v: Viewing) => {
    setSchedule(v);
    setWhen(toLocalInput(new Date(v.scheduledAt ?? v.preferredAt)));
    setDetails(v.meetingDetails ?? '');
    setWhenError('');
  };

  const run = async (fn: () => Promise<{ viewing: Viewing }>, ok: string, close: () => void) => {
    setBusy(true);
    try {
      const r = await fn();
      replace(r.viewing);
      toast.success(ok);
      close();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const saveSchedule = () => {
    const date = new Date(when);
    if (!when || Number.isNaN(date.getTime())) return setWhenError('Pick a date and time');
    if (date.getTime() <= Date.now()) return setWhenError('Must be in the future');
    void run(() => viewingApi.update(schedule!.id, { status: 'scheduled', scheduledAt: date.toISOString(), meetingDetails: details }),
      'Viewing scheduled. The buyer can see the details.', () => setSchedule(null));
  };

  const notesViewing = data?.items.find((v) => v.id === notesFor);
  const total = data?.pagination.total ?? 0;

  return (
    <DashboardLayout variant={variant} maxWidth="max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Viewing Requests</h1>
        <p className="text-sm text-slate-500 mt-1">Schedule, update and complete property viewings.</p>
      </div>

      <div className="flex gap-3 mb-4">
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={selectCls}>
          <option value="">All Statuses</option>
          {(['requested', 'scheduled', 'completed', 'cancelled'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="self-center text-sm text-slate-500">{total} viewing{total === 1 ? '' : 's'}</span>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
        loadingMessage="Loading viewings…"
        empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="📅" title="No viewing requests" description="Requests from buyers will appear here." /></div>}>
        <div className="flex flex-col gap-4">
          {data?.items.map((v) => {
            const buyer = typeof v.buyer === 'object' ? (v.buyer as BuyerContact) : null;
            const active = v.status === 'requested' || v.status === 'scheduled';
            return (
              <div key={v.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {v.property ? <Link to={`/properties/${v.property.id}`} className="font-semibold text-navy font-display hover:text-orange">{v.property.title}</Link> : <span className="text-slate-400">Property removed</span>}
                    <p className="text-xs text-slate-400 mt-0.5">{v.property?.city}</p>
                  </div>
                  <StatusPill status={v.status} />
                </div>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-3 text-sm">
                  <p className="text-slate-500">Buyer: <strong className="text-navy">{buyer?.name ?? 'Unknown'}</strong>{buyer?.email && <> · <a className="text-orange hover:underline" href={`mailto:${buyer.email}`}>{buyer.email}</a></>}</p>
                  <p className="text-slate-500">Requested for: <strong className="text-navy">{formatDateTime(v.preferredAt)}</strong></p>
                  {v.scheduledAt && <p className="text-slate-500">Scheduled: <strong className="text-navy">{formatDateTime(v.scheduledAt)}</strong></p>}
                  {v.meetingDetails && <p className="text-slate-500">Details: <span className="text-slate-700">{v.meetingDetails}</span></p>}
                  {v.buyerNote && <p className="text-slate-500 sm:col-span-2">Buyer note: <span className="text-slate-700">{v.buyerNote}</span></p>}
                  {v.status === 'cancelled' && <p className="text-slate-500 sm:col-span-2">Cancelled{v.cancelReason ? `: ${v.cancelReason}` : ''}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                  {active && <Button size="sm" variant="primary" onClick={() => openSchedule(v)}>{v.status === 'scheduled' ? 'Reschedule' : 'Schedule'}</Button>}
                  {v.status === 'scheduled' && <Button size="sm" variant="secondary" onClick={() => setComplete(v)}>Mark Completed</Button>}
                  {active && <Button size="sm" variant="danger" onClick={() => { setCancel(v); setReason(''); }}>Cancel</Button>}
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setNotesFor(v.id)}>Notes ({v.internalNotes?.length ?? 0})</Button>
                </div>
              </div>
            );
          })}
        </div>
        {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      </AsyncContent>

      <Modal open={!!schedule} onClose={() => !busy && setSchedule(null)} title="Schedule viewing"
        footer={<><Button variant="outline" onClick={() => setSchedule(null)} disabled={busy}>Cancel</Button><Button onClick={saveSchedule} loading={busy}>Save</Button></>}>
        <div className="flex flex-col gap-4">
          <Input label="Date and time" type="datetime-local" value={when} min={toLocalInput(new Date())} onChange={(e) => setWhen(e.target.value)} error={whenError} />
          <Textarea label="Meeting details (visible to the buyer)" rows={3} maxLength={500} placeholder="Where to meet, who to ask for…" value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>
      </Modal>

      <Modal open={!!cancel} onClose={() => !busy && setCancel(null)} title="Cancel viewing"
        footer={<><Button variant="outline" onClick={() => setCancel(null)} disabled={busy}>Keep</Button>
          <Button variant="danger" loading={busy} onClick={() => void run(() => viewingApi.update(cancel!.id, { status: 'cancelled', reason }), 'Viewing cancelled.', () => setCancel(null))}>Cancel Viewing</Button></>}>
        <Textarea label="Reason (shown to the buyer, optional)" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>

      <ConfirmModal open={!!complete} onClose={() => !busy && setComplete(null)} loading={busy} variant="primary" title="Mark viewing completed"
        message="Record that this viewing took place? This cannot be undone." confirmLabel="Mark Completed"
        onConfirm={() => void run(() => viewingApi.update(complete!.id, { status: 'completed' }), 'Viewing marked completed.', () => setComplete(null))} />

      <NotesModal open={!!notesViewing} title="Viewing notes" notes={notesViewing?.internalNotes ?? []} onClose={() => setNotesFor(null)}
        onAdd={async (text) => {
          try {
            const r = await viewingApi.addNote(notesFor!, text);
            replace(r.viewing);
            toast.success('Note added.');
          } catch (err) {
            toast.error(getErrorMessage(err));
            throw err;
          }
        }} />
    </DashboardLayout>
  );
}
