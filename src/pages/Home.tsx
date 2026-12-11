import { useState } from 'react';
import { useNavigate } from 'react-router';
import { propertyApi } from '@/api/propertyApi';
import { publicApi } from '@/api/publicApi';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState, EmptyState } from '@/components/common/States';
import { useApi } from '@/hooks/useApi';
import { formatPrice, priceSteps, propertyTypes, typeIcons, typeLabel } from '@/utils/format';

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState({ locality: '', type: '', minPrice: '', maxPrice: '' });

  const featured = useApi((signal) => propertyApi.list({ status: 'active', limit: 6, sort: 'newest' }, signal));
  const meta = useApi(() => propertyApi.meta());
  const siteStats = useApi(() => publicApi.stats());

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (search.locality) params.set('locality', search.locality);
    if (search.type) params.set('type', search.type);
    if (search.minPrice) params.set('minPrice', search.minPrice);
    if (search.maxPrice) params.set('maxPrice', search.maxPrice);
    navigate(`/properties?${params.toString()}`);
  };

  const fmt = (n?: number) => (n === undefined ? '—' : n.toLocaleString('en-IN'));
  // Only real, current counts from the database. The band is hidden until at least one listing exists.
  const stats = [
    { value: fmt(siteStats.data?.available), label: 'Properties Available' },
    { value: fmt(siteStats.data?.houses), label: 'Houses' },
    { value: fmt(siteStats.data?.apartments), label: 'Apartments' },
  ];
  const localities = (meta.data?.localities ?? []).filter((l) => l !== 'Other Nashik Area');
  const hasListings = (siteStats.data?.properties ?? 0) > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative bg-navy overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&h=800&fit=crop&auto=format"
            alt="Houses and apartments"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/70" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-block bg-orange/20 text-orange text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-orange/30">
              Newly launched · Nashik, Maharashtra
            </span>
            <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight font-display">
              Find a <span className="text-orange">House</span> or <span className="text-orange">Apartment</span><br />in Nashik
            </h1>
            <p className="mt-4 text-white/70 text-lg leading-relaxed">
              Welcome to our newly launched real estate platform, dedicated to helping people discover houses and apartments in Nashik. Our goal is to make property discovery and communication between buyers and owners simple, transparent, and convenient.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-10 bg-white rounded-2xl p-4 shadow-2xl max-w-4xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Locality in Nashik</label>
                <select
                  value={search.locality}
                  onChange={e => setSearch(s => ({ ...s, locality: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
                >
                  <option value="">All of Nashik</option>
                  {localities.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Property Type</label>
                <select
                  value={search.type}
                  onChange={e => setSearch(s => ({ ...s, type: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white capitalize"
                >
                  <option value="">All Types</option>
                  {propertyTypes.map(t => <option key={t} value={t}>{typeLabel(t)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Min Price</label>
                <select
                  value={search.minPrice}
                  onChange={e => setSearch(s => ({ ...s, minPrice: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
                >
                  <option value="">No Min</option>
                  {priceSteps.slice(0, 6).map(v => <option key={v} value={v}>{formatPrice(v)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Max Price</label>
                <select
                  value={search.maxPrice}
                  onChange={e => setSearch(s => ({ ...s, maxPrice: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
                >
                  <option value="">No Max</option>
                  {priceSteps.slice(1).map(v => <option key={v} value={v}>{formatPrice(v)}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-3">
              <Button onClick={handleSearch} variant="orange" size="lg" fullWidth
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>}>
                Search Properties
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Live counts (hidden until real listings exist) */}
      {hasListings && <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-3 gap-6">
            {stats.map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-navy font-display">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {/* Property Types */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-semibold text-orange uppercase tracking-widest">Browse By</span>
            <h2 className="text-2xl font-bold text-navy mt-1 font-display">Houses &amp; Apartments</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          {propertyTypes.map((type) => { const icon = typeIcons[type]; const count = meta.data?.typeCounts?.[type] ?? 0; return (

            <button
              key={type}
              onClick={() => navigate(`/properties?type=${type}`)}
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-100 hover:border-navy/30 hover:bg-navy-50 transition-all shadow-sm hover:shadow-md group"
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-semibold text-navy group-hover:text-navy">{typeLabel(type)}</span>
              <span className="text-xs text-slate-400">{count} {count === 1 ? 'listing' : 'listings'}</span>
            </button>
          ); })}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-semibold text-orange uppercase tracking-widest">Latest</span>
            <h2 className="text-2xl font-bold text-navy mt-1 font-display">Newest Listings in Nashik</h2>
          </div>
          <Button variant="outline" onClick={() => navigate('/properties')}>View All</Button>
        </div>
        {featured.loading && !featured.data ? <LoadingState message="Loading properties…" /> :
          featured.error && !featured.data ? <ErrorState message="Unable to load properties. Please try again." onRetry={featured.reload} /> :
          featured.data && featured.data.items.length === 0 ? <EmptyState title="No properties listed yet" description="We have just launched. Approved houses and apartments in Nashik will appear here as owners list them." /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.data?.items.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="bg-navy mx-4 sm:mx-6 lg:mx-8 mb-14 rounded-2xl overflow-hidden relative">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:block">
          <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop&auto=format" alt="" className="w-full h-full object-cover opacity-40" />
        </div>
        <div className="relative px-8 py-12 max-w-lg">
          <h2 className="text-2xl font-bold text-white font-display">Own a house or apartment in Nashik?</h2>
          <p className="text-white/70 mt-2 text-sm">Register to list your property. Every listing is reviewed before it goes live, and you decide which buyer requirements to accept.</p>
          <div className="mt-6 flex gap-3">
            <Button variant="orange" onClick={() => navigate('/register')}>List Your Property</Button>
            <Button variant="secondary" onClick={() => navigate('/about')} className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20">Learn More</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
