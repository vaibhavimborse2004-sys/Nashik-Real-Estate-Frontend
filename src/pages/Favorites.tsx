import { Link } from 'react-router';
import { favoriteApi } from '@/api/favoriteApi';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { Button } from '@/components/ui/Button';
import { AsyncContent } from '@/components/common/States';
import { TrashIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useFavorites } from '@/context/FavoritesContext';

export default function Favorites() {
  const { ids, toggleFavorite, clearAll } = useFavorites();
  const { data, loading, error, reload } = useApi(() => favoriteApi.list(), []);
  // Hide items the user un-saved on this page without waiting for a refetch.
  const items = (data?.items ?? []).filter((p) => ids.includes(p.id));

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-navy font-display">Saved Properties</h1>
            <p className="text-sm text-slate-500 mt-1">{items.length} saved listing{items.length !== 1 ? 's' : ''}</p>
          </div>
          {items.length > 0 && (
            <Button variant="outline" size="sm" icon={<TrashIcon size={14} />} onClick={clearAll}>Clear All</Button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={!loading && !error && items.length === 0}
          loadingMessage="Loading your saved properties…"
          empty={
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 bg-navy-50 rounded-full flex items-center justify-center mb-5">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1B2E4B" strokeWidth="1.5" aria-hidden>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-navy font-display">No favorites yet</h3>
              <p className="text-slate-500 text-sm mt-2 max-w-sm">Browse properties and tap the heart icon to save the ones you love.</p>
              <Link to="/properties" className="mt-6"><Button variant="primary" size="lg">Browse Properties</Button></Link>
            </div>
          }>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((p) => (
              <PropertyCard key={p.id} property={p} onRemoveFavorite={() => void toggleFavorite(p.id)} />
            ))}
          </div>
        </AsyncContent>
      </div>
    </div>
  );
}
