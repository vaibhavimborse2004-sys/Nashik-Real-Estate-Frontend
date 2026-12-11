import { useParams, Link } from 'react-router';
import { propertyApi } from '@/api/propertyApi';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/common/States';
import { useApi } from '@/hooks/useApi';
import { useFavorites } from '@/context/FavoritesContext';
import { PropertyContactCard } from '@/components/workflow/PropertyContactCard';
import { NASHIK, formatDate, formatLocation, formatPrice, initials, typeLabel } from '@/utils/format';

export default function PropertyDetails() {
  const { id = '' } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { data, loading, error, reload } = useApi((signal) => propertyApi.get(id, signal), [id]);
  const similarQuery = useApi(() => propertyApi.similar(id).catch(() => ({ items: [] })), [id]);
  const property = data?.property;
  const similar = similarQuery.data?.items ?? [];

  if (loading && !property) {
    return <div className="min-h-screen bg-slate-50"><LoadingState message="Loading property…" className="py-32" /></div>;
  }

  if (!property) {
    const notFound = error?.toLowerCase().includes('not found') || error?.toLowerCase().includes('could not find');
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        {notFound ? (
          <div className="text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="text-xl font-bold text-navy font-display">Property Not Found</h2>
            <p className="text-slate-500 mt-2">This listing may have been removed, or it is not available on this site.</p>
            <Link to="/properties" className="mt-4 inline-block"><Button variant="primary">Browse Properties</Button></Link>
          </div>
        ) : (
          <ErrorState message={error ?? 'Unable to load this property.'} onRetry={reload} />
        )}
      </div>
    );
  }

  const fav = isFavorite(property.id);

  const details = [
    { label: 'Property Type', value: typeLabel(property.type) },
    { label: 'Availability', value: <StatusBadge status={property.status} /> },
    { label: 'Locality', value: property.locality || '—' },
    { label: 'City', value: NASHIK },
    { label: 'Bedrooms', value: `${property.bedrooms} bed${property.bedrooms !== 1 ? 's' : ''}` },
    { label: 'Bathrooms', value: `${property.bathrooms} bath${property.bathrooms !== 1 ? 's' : ''}` },
    { label: 'Area', value: `${property.area.toLocaleString('en-IN')} sq ft` },
    { label: 'Listed', value: formatDate(property.createdAt, { year: 'numeric', month: 'long', day: 'numeric' }) },
    { label: 'Listed by', value: property.agent.name },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="hover:text-navy transition-colors">Home</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-navy transition-colors">Properties</Link>
          <span>/</span>
          <span className="text-navy font-medium truncate">{property.title}</span>
        </div>
      </div>

      {property.status === 'sold' && (
        <div className="bg-slate-800 text-white border-b px-4 py-3 text-sm text-center font-medium">This property has been sold and is no longer accepting buying requirements.</div>
      )}
      {property.inScope === false && (
        <div className="bg-amber-50 border-amber-200 text-amber-800 border-b px-4 py-3 text-sm text-center">This record is outside the supported scope (Nashik houses and apartments), so it is not shown publicly. Edit it to choose a Nashik locality and House or Apartment.</div>
      )}
      {!property.approved && (
        <div className={`${property.approvalStatus === 'rejected' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'} border-b px-4 py-3 text-sm text-center`}>
          {property.approvalStatus === 'rejected'
            ? `This listing was rejected and is not public.${property.rejectionReason ? ` Reason: ${property.rejectionReason}` : ''}`
            : 'This listing is awaiting admin approval and is not visible to the public yet.'}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Hero Image */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-200 h-72 sm:h-96">
              {property.image ? <img src={property.image} alt={property.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-5xl">🏠</div>}
              <div className="absolute top-4 left-4">
                <StatusBadge status={property.status} />
              </div>
              <button
                onClick={() => void toggleFavorite(property.id)}
                aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
                className={`absolute top-4 right-4 p-2.5 rounded-full shadow-lg transition-all ${fav ? 'bg-orange text-white' : 'bg-white text-slate-500 hover:text-orange'}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill={fav ? 'white' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>

            {/* Title & Price */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-navy font-display leading-tight">{property.title}</h1>
                  <div className="flex items-center gap-1.5 mt-2 text-slate-500">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span className="text-sm">{property.location}, {formatLocation(property)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-navy font-display">{formatPrice(property.price)}</div>
                </div>
              </div>

              {/* Key stats */}
              <div className="flex flex-wrap gap-6 mt-6 pt-5 border-t border-slate-100">
                {(
                  <>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-navy-50 rounded-lg">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B2E4B" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-navy font-display">{property.bedrooms}</div>
                        <div className="text-xs text-slate-500">Bedrooms</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-navy-50 rounded-lg">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B2E4B" strokeWidth="2"><path d="M4 12h16v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7z"/><path d="M4 12V6a2 2 0 0 1 2-2h2v4"/></svg>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-navy font-display">{property.bathrooms}</div>
                        <div className="text-xs text-slate-500">Bathrooms</div>
                      </div>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-navy-50 rounded-lg">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B2E4B" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-navy font-display">{property.area.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-slate-500">sq ft</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-navy-50 rounded-lg">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B2E4B" strokeWidth="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-navy font-display">{typeLabel(property.type)}</div>
                    <div className="text-xs text-slate-500">Type</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display mb-3">Description</h2>
              <p className="text-slate-600 text-sm leading-relaxed">{property.description}</p>
            </div>

            {/* Property Info Grid */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display mb-4">Property Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {details.map(d => (
                  <div key={d.label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                    <span className="text-sm text-slate-500">{d.label}</span>
                    <span className="text-sm font-medium text-navy">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-5">
            {/* Price card */}
            <div className="bg-navy rounded-xl p-5 text-white">
              <div className="text-2xl font-bold font-display">{formatPrice(property.price)}</div>
              <div className="text-white/70 text-xs mt-0.5">{property.status === 'active' ? 'Available' : property.status === 'sold' ? 'Sold' : property.status} · {typeLabel(property.type)}</div>
              <Button
                variant="orange"
                fullWidth
                className="mt-4"
                onClick={() => void toggleFavorite(property.id)}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill={fav ? 'white' : 'none'} stroke="white" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>}
              >
                {fav ? 'Remove Favorite' : 'Save Property'}
              </Button>
            </div>

            <PropertyContactCard property={property} />

            {/* Agent card */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <h3 className="font-semibold text-navy font-display text-sm mb-4">Listed by</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-navy-50 border-2 border-navy/10 flex items-center justify-center text-navy font-bold text-sm">
                  {initials(property.agent.name)}
                </div>
                <div>
                  <div className="font-semibold text-navy text-sm">{property.agent.name}</div>
                  <div className="text-xs text-slate-500">{property.agent.license ? `License: ${property.agent.license}` : 'Property owner / agent'}</div>
                  {!!property.agent.rating && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-orange text-xs">★</span>
                      <span className="text-xs text-slate-500">{property.agent.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 px-1">Contact details are shared with a buyer only after the owner accepts that buyer&apos;s requirement.</p>

            {/* Similar */}
            {similar.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-semibold text-navy font-display text-sm mb-4">Similar Properties</h3>
                <div className="flex flex-col gap-3">
                  {similar.map(p => (
                    <Link key={p.id} to={`/properties/${p.id}`} className="flex gap-3 group">
                      <img src={p.image} alt={p.title} className="w-16 h-12 rounded-lg object-cover bg-slate-100 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-navy group-hover:text-orange transition-colors truncate font-display">{p.title}</div>
                        <div className="text-xs text-slate-500 truncate">{p.locality ? `${p.locality}, Nashik` : 'Nashik'}</div>
                        <div className="text-xs font-bold text-navy mt-0.5">{formatPrice(p.price)}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
