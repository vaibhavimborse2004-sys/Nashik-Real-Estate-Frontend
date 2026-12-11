import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminApi } from '@/api/adminApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal, Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Input';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput, Th } from '@/components/common/SearchInput';
import { TrashIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { formatPrice, propertyTypes, typeLabel } from '@/utils/format';
import type { Property } from '@/types';

const selectCls = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white';

export default function AdminProperties() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [scope, setScope] = useState('');
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [assigning, setAssigning] = useState<Property | null>(null);
  const [agentId, setAgentId] = useState('');
  const debounced = useDebounce(search.trim());

  useEffect(() => setPage(1), [debounced, status, type, scope]);
  const { data, loading, error, reload } = useApi(
    (signal) => adminApi.properties({ search: debounced, status, type, scope, page, limit: 10 }, signal),
    [debounced, status, type, scope, page]
  );

  const handleDelete = async () => {
    if (!confirmId) return;
    setBusy(true);
    try {
      await adminApi.deleteProperty(confirmId);
      toast.success('Property removed.');
      setConfirmId(null);
      if (data && data.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const agentsQuery = useApi(() => adminApi.agents({ status: 'active', limit: 50 }), []);

  const saveAssignment = async () => {
    if (!assigning) return;
    setBusy(true);
    try {
      await adminApi.assignPropertyAgent(assigning.id, agentId || null);
      toast.success(agentId ? 'Agent assigned.' : 'Assignment removed.');
      setAssigning(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const total = data?.pagination.total ?? 0;

  return (
    <DashboardLayout variant="admin" maxWidth="max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Properties</h1>
        <p className="text-sm text-slate-500 mt-1">{total} total listings</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by title, locality or address..." className="min-w-52 max-w-sm" />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls}>
          <option value="">All Statuses</option>
          <option value="active">Available</option>
          <option value="pending">Pending</option>
          <option value="sold">Sold</option>
        </select>
        <select aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
          <option value="">All Types</option>
          {propertyTypes.map((t) => <option key={t} value={t}>{typeLabel(t)}</option>)}
        </select>
        <select aria-label="Filter by scope" value={scope} onChange={(e) => setScope(e.target.value)} className={selectCls}>
          <option value="">All records</option>
          <option value="in">Nashik houses &amp; apartments</option>
          <option value="out">Outside scope (hidden, kept)</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
          loadingMessage="Loading properties…" empty={<EmptyState title="No properties found" description="Try a different search or filter." />}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <Th>Property</Th><Th>Type</Th><Th>Owner / Assigned</Th><Th>Price</Th><Th>Availability</Th><Th>Approval</Th><Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt="" className="w-12 h-9 rounded-lg object-cover bg-slate-100 shrink-0" />
                        <div>
                          <Link to={`/properties/${p.id}`} className="font-medium text-navy line-clamp-1 hover:text-orange">{p.title}</Link>
                          <div className="text-xs text-slate-400">{p.locality ? `${p.locality}, ` : ''}{p.city}{p.inScope === false && <span className="ml-1 text-amber-600 font-medium">· Outside scope — not shown publicly</span>}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{typeLabel(p.type)}</td>
                    <td className="px-4 py-4 text-slate-600">{p.agent.name}{p.assignedAgent?.name && <div className="text-xs text-slate-400">Assigned: {p.assignedAgent.name}</div>}</td>
                    <td className="px-4 py-4 font-semibold text-navy">{formatPrice(p.price)}</td>
                    <td className="px-4 py-4"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-4"><Badge variant={p.approvalStatus === 'approved' ? 'success' : p.approvalStatus === 'rejected' ? 'error' : 'warning'} className="capitalize">{p.approvalStatus}</Badge></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center gap-2 justify-end">
                        {p.approved && p.status !== 'sold' && <Button size="sm" variant="secondary" onClick={() => { setAssigning(p); setAgentId(p.assignedAgent?.id ?? ''); }}>Assign Agent</Button>}
                        <Button size="sm" variant="danger" icon={<TrashIcon size={12} />} onClick={() => setConfirmId(p.id)}>Remove</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data && <div className="px-4 border-t border-slate-100"><Pagination pagination={data.pagination} onChange={setPage} /></div>}
        </AsyncContent>
      </div>

      <ConfirmModal open={!!confirmId} onClose={() => !busy && setConfirmId(null)} onConfirm={handleDelete} loading={busy}
        title="Remove Property" message="Remove this property from the platform? This cannot be undone." confirmLabel="Remove" variant="danger" />
      <Modal open={!!assigning} onClose={() => !busy && setAssigning(null)} title="Assign agent"
        footer={<><Button variant="outline" onClick={() => setAssigning(null)} disabled={busy}>Back</Button><Button onClick={saveAssignment} loading={busy}>Save</Button></>}>
        <p className="text-sm text-slate-600 mb-4">The assigned agent can manage buying requirements, viewings and deals for &quot;{assigning?.title}&quot; alongside the owner.</p>
        <Select label="Approved agent" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
          <option value="">No assigned agent</option>
          {agentsQuery.data?.items.filter((a) => a.id !== assigning?.agent.id).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Modal>
    </DashboardLayout>
  );
}
