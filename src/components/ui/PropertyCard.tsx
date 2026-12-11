import { Link } from 'react-router';
import type { Property } from '@/types';
import { formatPrice, typeLabel } from '@/utils/format';
import { StatusBadge } from './Badge';
import { useFavorites } from '@/context/FavoritesContext';

interface PropertyCardProps {
  property: Property;
  onRemoveFavorite?: () => void;
  compact?: boolean;
}

export function PropertyCard({ property, onRemoveFavorite, compact }: PropertyCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(property.id);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden group">
      <div className="relative overflow-hidden">
        <img
          src={property.image}
          alt={property.title}
          loading="lazy"
          className={`w-full object-cover group-hover:scale-105 transition-transform duration-300 bg-slate-100 ${compact ? 'h-44' : 'h-52'}`}
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={property.status} />
        </div>
        <button
          onClick={() => (onRemoveFavorite ? onRemoveFavorite() : void toggleFavorite(property.id))}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:bg-white transition-colors"
          aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={fav ? '#F97316' : 'none'} stroke={fav ? '#F97316' : '#64748b'} strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        <div className="absolute bottom-3 left-3">
          <span className="bg-navy text-white text-sm font-bold px-3 py-1 rounded-lg font-display">
            {formatPrice(property.price)}
          </span>
        </div>
      </div>
      <div className="p-4">
        <Link to={`/properties/${property.id}`}>
          <h3 className="font-semibold text-navy text-sm leading-snug hover:text-orange transition-colors line-clamp-1 font-display">
            {property.title}
          </h3>
        </Link>
        <div className="flex items-center gap-1 mt-1.5 text-slate-500">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span className="text-xs truncate">{property.locality ? `${property.locality}, Nashik` : 'Nashik, Maharashtra'}</span>
        </div>
        <div className={`flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-slate-600 ${compact ? 'text-xs' : 'text-xs'}`}>
          {(
            <>
              <div className="flex items-center gap-1">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                <span className="font-medium">{property.bedrooms}</span>
                <span className="text-slate-400">bed</span>
              </div>
              <div className="flex items-center gap-1">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12h16v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7z"/><path d="M4 12V6a2 2 0 0 1 2-2h2v4"/></svg>
                <span className="font-medium">{property.bathrooms}</span>
                <span className="text-slate-400">bath</span>
              </div>
            </>
          )}
          <div className="flex items-center gap-1">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
            <span className="font-medium">{property.area.toLocaleString()}</span>
            <span className="text-slate-400">sq ft</span>
          </div>
          <span className="ml-auto text-slate-400 font-medium text-xs">{typeLabel(property.type)}</span>
        </div>
      </div>
    </div>
  );
}
