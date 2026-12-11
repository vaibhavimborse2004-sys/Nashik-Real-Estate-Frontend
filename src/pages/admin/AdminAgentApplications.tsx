import { useEffect, useState } from 'react';
import { applicationApi } from '@/api/workflowApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { ConfirmModal, Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput } from '@/components/common/SearchInput';
import { StatusPill } from '@/components/workflow/StatusPill';
import { CheckIcon, XIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { formatDate, initials } from '@/utils/format';
import type { AuthUser } from '@/types';

const selectCls = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white';

export default function AdminAgentApplications() {
  const toast = useToast();
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [approving, setApproving] = useState<AuthUser | null>(null);
  const [rejecting, setRejecting] = useState<AuthUser | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const debounced = useDebounce(search.trim());

  useEffect(() => setPage(1), [debounced, status]);
  const { data, loading, error, reload } = useApi(
    (signal) => applicationApi.list({ status, search: debounced, page, limit: 10 }, signal),
    [status, debounced, page]
  );

  const act = async (fn: () => Promise<unknown>, ok: string, done: () => void) => {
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

  const total = data?.pagination.total ?? 0;

  return (
    <DashboardLayout variant="admin" maxWidth="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Agent Applications</h1>
        <p className="text-sm text-slate-500 mt-1">{data?.pendingTotal ?? 0} pending review. Approving an application grants agent permissions.</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email or license..." />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="">All</option>
        </select>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
        loadingMessage="Loading applications…"
        empty={<div className="bg-white rounded-xl border border-slate-100"><EmptyState icon="🪪" title={status === 'pending' ? 'No pending applications' : 'No applications found'} description="New agent applications will appear here for review." /></div>}>
        <div className="flex flex-col gap-4">
          {data?.items.map((u) => {
            const app = u.agentApplication!;
            return (
              <div key={u.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center justify-center text-sm font-bold shrink-0">{initials(u.name)}</div>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy font-display truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                    </div>
                  </div>
                  <StatusPill status={app.status} />
                </div>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-4 text-sm">
                  <p className="text-slate-500">License: <strong className="text-navy font-mono text-xs">{app.licenseNumber || '— not provided —'}</strong></p>
                  <p className="text-slate-500">Agency: <strong className="text-navy">{app.agency || '—'}</strong></p>
                  <p className="text-slate-500">Submitted: <strong className="text-navy">{formatDate(app.submittedAt)}</strong></p>
                  {app.reviewedAt && <p className="text-slate-500">Reviewed: <strong className="text-navy">{formatDate(app.reviewedAt)}</strong></p>}
                  {app.experience && <p className="text-slate-500 sm:col-span-2">Experience: <span className="text-slate-700">{app.experience}</span></p>}
                  {app.status === 'rejected' && app.rejectionReason && <p className="text-slate-500 sm:col-span-2">Rejection reason: <span className="text-slate-700">{app.rejectionReason}</span></p>}
                  {app.status === 'pending' && !app.licenseNumber && <p className="text-xs text-amber-700 sm:col-span-2">This applicant has not added license details yet.</p>}
                </div>
                {app.status === 'pending' && (
                  <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                    <Button size="sm" variant="danger" icon={<XIcon />} onClick={() => { setRejecting(u); setReason(''); }}>Reject</Button>
                    <Button size="sm" variant="primary" icon={<CheckIcon />} onClick={() => setApproving(u)}>Approve</Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {data && <Pagination pagination={data.pagination} onChange={setPage} />}
      </AsyncContent>

      <ConfirmModal open={!!approving} onClose={() => !busy && setApproving(null)} loading={busy} variant="primary" title="Approve agent"
        message={`Approve ${approving?.name} as an agent? They will be able to submit listings and manage buying requirements on their own properties.`} confirmLabel="Approve"
        onConfirm={() => void act(() => applicationApi.approve(approving!.id), `${approving!.name} is now an agent.`, () => setApproving(null))} />

      <Modal open={!!rejecting} onClose={() => !busy && setRejecting(null)} title="Reject application"
        footer={<><Button variant="outline" onClick={() => setRejecting(null)} disabled={busy}>Back</Button>
          <Button variant="danger" loading={busy} onClick={() => void act(() => applicationApi.reject(rejecting!.id, reason.trim()), 'Application rejected.', () => setRejecting(null))}>Reject</Button></>}>
        <p className="text-sm text-slate-600 mb-3">Reject {rejecting?.name}&apos;s application? They keep their normal account and can re-apply.</p>
        <Textarea label="Reason (shown to the applicant, optional)" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </DashboardLayout>
  );
}
