import { useState } from 'react';
import { adminApi } from '@/api/adminApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { AsyncContent } from '@/components/common/States';
import { CheckIcon, PinIcon, XIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatPrice } from '@/utils/format';
import type { Property } from '@/types';

function PropertyRow({ p, isPending, busyId, onApprove, onReject }: {
  p: Property; isPending: boolean; busyId: string | null; onApprove: (p: Property) => void; onReject: (p: Property) => void;
}) {
  const busy = busyId === p.id;
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <div className="relative sm:w-48 h-36 sm:h-auto shrink-0">
          <img src={p.image} alt={p.title} className="w-full h-full object-cover bg-slate-100" />
          {isPending && (
            <div className="absolute inset-0 bg-amber-500/10 flex items-center justify-center">
              <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full">Awaiting Review</span>
            </div>
          )}
        </div>
        <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-semibold text-navy font-display">{p.title}</h3>
                <div className="flex items-center gap-1 mt-1 text-slate-500"><PinIcon /><span className="text-xs">{p.location}, {p.city}</span></div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-navy font-display">{formatPrice(p.price)}</div>
                <div className="text-xs text-slate-400 mt-0.5 capitalize">{p.type}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
              <span><strong className="text-navy">{p.bedrooms}</strong> beds</span>
              <span><strong className="text-navy">{p.bathrooms}</strong> baths</span>
              <span><strong className="text-navy">{p.area.toLocaleString('en-IN')}</strong> sq ft</span>
              <span>Agent: <strong className="text-navy">{p.agent.name}</strong></span>
              <span>Submitted: <strong className="text-navy">{formatDate(p.createdAt)}</strong></span>
            </div>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2">{p.description}</p>
            {p.approvalStatus === 'rejected' && p.rejectionReason && <p className="text-xs text-red-600 mt-1">Rejection reason: {p.rejectionReason}</p>}
          </div>
          <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 flex-wrap">
            <div className="flex items-center gap-2">
              <StatusBadge status={p.status} />
              <Badge variant={p.approvalStatus === 'approved' ? 'success' : p.approvalStatus === 'rejected' ? 'error' : 'warning'} className="capitalize">{p.approvalStatus}</Badge>
            </div>
            {isPending && (
              <div className="flex gap-2">
                <Button size="sm" variant="danger" disabled={busy} icon={<XIcon />} onClick={() => onReject(p)}>Reject</Button>
                <Button size="sm" variant="primary" loading={busy} icon={<CheckIcon />} onClick={() => onApprove(p)}>Approve</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminApprovals() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => adminApi.approvals());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Property | null>(null);
  const [reason, setReason] = useState('');

  const approve = async (p: Property) => {
    setBusyId(p.id);
    try {
      await adminApi.approve(p.id);
      toast.success(`"${p.title}" approved and published.`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const reject = async () => {
    if (!rejecting) return;
    setBusyId(rejecting.id);
    try {
      await adminApi.reject(rejecting.id, reason.trim());
      toast.success('Listing rejected. The agent can see the status and resubmit.');
      setRejecting(null);
      setReason('');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const pending = data?.pending ?? [];
  const approved = data?.approved ?? [];
  const rejected = data?.rejected ?? [];

  return (
    <DashboardLayout variant="admin" maxWidth="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Property Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">{pending.length} pending · {data?.approvedTotal ?? 0} approved · {data?.rejectedTotal ?? 0} rejected</p>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading approvals…">
        {pending.length > 0 ? (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="font-semibold text-navy font-display">Pending Review</h2>
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">{pending.length}</span>
            </div>
            <div className="flex flex-col gap-4">
              {pending.map((p) => <PropertyRow key={p.id} p={p} isPending busyId={busyId} onApprove={approve} onReject={setRejecting} />)}
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-6 py-8 text-center mb-8">
            <div className="text-3xl mb-2">✅</div>
            <p className="font-semibold text-emerald-800 font-display">All caught up!</p>
            <p className="text-sm text-emerald-700 mt-1">No properties awaiting approval.</p>
          </div>
        )}

        <div>
          <h2 className="font-semibold text-navy font-display mb-4">Recently Approved</h2>
          {approved.length === 0 ? (
            <p className="text-sm text-slate-400">Nothing approved yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {approved.map((p) => <PropertyRow key={p.id} p={p} isPending={false} busyId={busyId} onApprove={approve} onReject={setRejecting} />)}
            </div>
          )}
        </div>

        {rejected.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold text-navy font-display mb-4">Recently Rejected</h2>
            <div className="flex flex-col gap-4">
              {rejected.map((p) => <PropertyRow key={p.id} p={p} isPending={false} busyId={busyId} onApprove={approve} onReject={setRejecting} />)}
            </div>
          </div>
        )}
      </AsyncContent>

      <Modal open={!!rejecting} onClose={() => !busyId && setRejecting(null)} title="Reject Listing"
        footer={<><Button variant="outline" onClick={() => setRejecting(null)} disabled={!!busyId}>Back</Button><Button variant="danger" loading={!!busyId && !!rejecting} onClick={reject}>Reject</Button></>}>
        <p className="text-sm text-slate-600 mb-3">Reject &quot;{rejecting?.title}&quot;? It stays hidden from the public. The agent will see the status and your reason, and can edit and resubmit.</p>
        <Textarea label="Reason (optional)" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </DashboardLayout>
  );
}
