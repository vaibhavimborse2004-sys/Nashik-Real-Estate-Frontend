import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { agentApi } from '@/api/agentApi';
import { propertyApi } from '@/api/propertyApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/Modal';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput, Th } from '@/components/common/SearchInput';
import { EditIcon, PlusIcon, TrashIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { formatPrice } from '@/utils/format';

export default function AgentMyProperties() {
  const navigate = useNavigate();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debounced = useDebounce(search.trim());

  useEffect(() => setPage(1), [debounced]);
  const { data, loading, error, reload } = useApi((signal) => agentApi.properties({ search: debounced, page, limit: 10 }, signal), [debounced, page]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await propertyApi.remove(deleteId);
      toast.success('Property deleted.');
      setDeleteId(null);
      if (data && data.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const total = data?.pagination.total ?? 0;

  return (
    <DashboardLayout variant="agent">
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-navy font-display">My Properties</h1>
          <p className="text-sm text-slate-500 mt-1">{total} listing{total !== 1 ? 's' : ''} in your portfolio</p>
        </div>
        <Link to="/agent/properties/add"><Button variant="orange" icon={<PlusIcon />}>Add Property</Button></Link>
      </div>

      <div className="mb-4"><SearchInput value={search} onChange={setSearch} placeholder="Search your properties..." /></div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
          loadingMessage="Loading your properties…"
          empty={<EmptyState title={debounced ? 'No matching properties' : 'No properties yet'}
            description={debounced ? 'Try a different search term.' : 'Add your first listing to get started.'}
            action={!debounced && <Link to="/agent/properties/add"><Button variant="orange">Add Property</Button></Link>} />}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <Th>Property</Th><Th>Type</Th><Th>Location</Th><Th>Price</Th><Th>Status</Th><Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt="" className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                        <div>
                          <Link to={`/properties/${p.id}`} className="font-medium text-navy line-clamp-1 hover:text-orange">{p.title}</Link>
                          <div className="text-xs text-slate-400">{p.bedrooms > 0 ? `${p.bedrooms} bed · ` : ''}{p.area.toLocaleString('en-IN')} sq ft{p.locality ? ` · ${p.locality}` : ''}{p.inScope === false && <span className="text-amber-600 font-medium"> · Not shown publicly (outside Nashik houses/apartments) — edit to fix</span>}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 capitalize text-slate-600">{p.type}</td>
                    <td className="px-4 py-4 text-slate-600">{p.city}</td>
                    <td className="px-4 py-4 font-semibold text-navy">{formatPrice(p.price)}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={p.status} />
                        {p.approvalStatus === 'pending' && <Badge variant="warning">Awaiting approval</Badge>}
                        {p.approvalStatus === 'rejected' && <Badge variant="error">Rejected</Badge>}
                        {p.approvalStatus === 'rejected' && p.rejectionReason && <span className="text-xs text-red-600 max-w-48">Reason: {p.rejectionReason}</span>}
                        {p.approvalStatus === 'rejected' && <span className="text-xs text-slate-400 max-w-48">Edit and save to resubmit.</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <Button size="sm" variant="secondary" icon={<EditIcon />} onClick={() => navigate(`/agent/properties/edit/${p.id}`)}>Edit</Button>
                        <Button size="sm" variant="danger" icon={<TrashIcon />} onClick={() => setDeleteId(p.id)}>Delete</Button>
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

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Property" message="Are you sure you want to delete this listing? This action cannot be undone."
        confirmLabel="Delete" variant="danger" />
    </DashboardLayout>
  );
}
