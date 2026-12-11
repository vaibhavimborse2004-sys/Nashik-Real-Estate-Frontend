import { useEffect, useState } from 'react';
import { adminApi } from '@/api/adminApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/Modal';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput, Th } from '@/components/common/SearchInput';
import { TrashIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { formatDate, initials } from '@/utils/format';
import type { AuthUser } from '@/types';

type Action = 'suspend' | 'activate' | 'delete';

/** Admin list for users or agents: server-side search, status filter, pagination and account actions. */
export function AccountManager({ kind }: { kind: 'user' | 'agent' }) {
  const toast = useToast();
  const isAgent = kind === 'agent';
  const label = isAgent ? 'Agent' : 'User';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<{ account: AuthUser; action: Action } | null>(null);
  const [busy, setBusy] = useState(false);
  const debounced = useDebounce(search.trim());

  useEffect(() => setPage(1), [debounced, status]);
  const { data, loading, error, reload } = useApi(
    (signal) => (isAgent ? adminApi.agents : adminApi.users)({ search: debounced, status, page, limit: 10 }, signal),
    [debounced, status, page, kind]
  );

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    try {
      if (target.action === 'delete') await adminApi.deleteUser(target.account.id);
      else await adminApi.setStatus(target.account.id, target.action === 'suspend' ? 'suspended' : 'active');
      toast.success(target.action === 'delete' ? `${label} deleted.` : target.action === 'suspend' ? `${label} suspended.` : `${label} activated.`);
      setTarget(null);
      if (target.action === 'delete' && data && data.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const total = data?.pagination.total ?? 0;
  const name = target?.account.name;
  const messages: Record<Action, string> = {
    delete: isAgent ? `Delete agent "${name}"? Their listings will also be removed. This cannot be undone.` : `Delete user "${name}"? This cannot be undone.`,
    suspend: `Suspend "${name}"? They will lose access immediately.`,
    activate: `Reactivate "${name}"?`,
  };

  return (
    <DashboardLayout variant="admin">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">{isAgent ? 'Agents' : 'Users'}</h1>
        <p className="text-sm text-slate-500 mt-1">{total} registered {isAgent ? 'agents' : 'users'}</p>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder={isAgent ? 'Search agents...' : 'Search users...'} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && total === 0}
          loadingMessage={`Loading ${isAgent ? 'agents' : 'users'}…`}
          empty={<EmptyState icon="👥" title={`No ${isAgent ? 'agents' : 'users'} found`} description="Try a different search or filter." />}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <Th>{label}</Th>
                  {isAgent ? <><Th>License</Th><Th>Properties</Th><Th>Rating</Th></> : <Th>Joined</Th>}
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((a) => (
                  <tr key={a.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border ${isAgent ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-navy-50 text-navy border-navy-100'}`}>{initials(a.name)}</div>
                        <div>
                          <div className="font-medium text-navy">{a.name}</div>
                          <div className="text-xs text-slate-400">{a.email}</div>
                        </div>
                      </div>
                    </td>
                    {isAgent ? (
                      <>
                        <td className="px-4 py-4 text-slate-500 font-mono text-xs">{a.license || '—'}</td>
                        <td className="px-4 py-4 text-navy font-semibold">{a.propertyCount ?? 0}</td>
                        <td className="px-4 py-4">
                          {a.rating > 0 ? <span className="flex items-center gap-1 text-sm"><span className="text-orange">★</span><span className="font-medium text-navy">{a.rating.toFixed(1)}</span></span> : <span className="text-slate-400">—</span>}
                        </td>
                      </>
                    ) : (
                      <td className="px-4 py-4 text-slate-600">{formatDate(a.createdAt)}</td>
                    )}
                    <td className="px-4 py-4"><Badge variant={a.status === 'active' ? 'success' : 'error'}>{a.status}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        {a.status === 'active' ? (
                          <Button size="sm" variant="danger" onClick={() => setTarget({ account: a, action: 'suspend' })}>Suspend</Button>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => setTarget({ account: a, action: 'activate' })}>Activate</Button>
                        )}
                        <Button size="sm" variant="danger" icon={<TrashIcon size={12} />} onClick={() => setTarget({ account: a, action: 'delete' })}>Delete</Button>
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

      <ConfirmModal open={!!target} onClose={() => !busy && setTarget(null)} onConfirm={confirm} loading={busy}
        title={target ? `${target.action === 'delete' ? 'Delete' : target.action === 'suspend' ? 'Suspend' : 'Activate'} ${label}` : ''}
        message={target ? messages[target.action] : ''}
        confirmLabel={target ? target.action.charAt(0).toUpperCase() + target.action.slice(1) : 'Confirm'}
        variant={target?.action === 'activate' ? 'primary' : 'danger'} />
    </DashboardLayout>
  );
}
