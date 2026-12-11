import type { Pagination as P } from '@/types';
import { Button } from '@/components/ui/Button';

export function Pagination({ pagination, onChange }: { pagination: P; onChange: (page: number) => void }) {
  if (pagination.pages <= 1) return null;
  const { page, pages, total, limit } = pagination;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <nav className="flex items-center justify-between gap-3 px-1 py-4 flex-wrap" aria-label="Pagination">
      <p className="text-xs text-slate-500">Showing {from}–{to} of {total}</p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <span className="text-xs text-slate-600 px-2">Page {page} of {pages}</span>
        <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </nav>
  );
}
