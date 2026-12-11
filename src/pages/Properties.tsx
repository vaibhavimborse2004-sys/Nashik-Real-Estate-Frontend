import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { propertyApi } from '@/api/propertyApi';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { AsyncContent, EmptyState } from '@/components/common/States';
import { Pagination } from '@/components/common/Pagination';
import { SearchIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice, priceSteps, propertyTypes, typeLabel } from '@/utils/format';

const emptyFilters = { locality: '', type: '', status: '', minPrice: '', maxPrice: '', minBeds: '', minBaths: '' };

export default function Properties() {
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    ...emptyFilters,
    locality: searchParams.get('locality') || '',
    type: searchParams.get('type') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });
  const search = useDebounce(searchText.trim());

  const setFilter = (key: string, value: string) => setFilters((f) => ({ ...f, [key]: value }));
  const meta = useApi(() => propertyApi.meta());
  const localities = meta.data?.localities ?? [];
  const localityCounts = meta.data?.localityCounts ?? {};

  // Any change to the query resets to the first page.
  useEffect(() => setPage(1), [filters, search, sort]);

  const { data, loading, error, reload } = useApi(
    (signal) => propertyApi.list({ ...filters, search, sort, page, limit: 9 }, signal),
    [filters, search, sort, page]
  );

  const clearFilters = () => {
    setFilters(emptyFilters);
    setSearchText('');
  };

  const total = data?.pagination.total ?? 0;

  const filterPanel = (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-navy font-display text-sm">Filters</h3>
        <button onClick={clearFilters} className="text-xs text-orange hover:text-orange-dark font-medium">Clear All</button>
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1.5">City</label>
        <div className="border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm text-slate-600">Nashik, Maharashtra, India</div>
      </div>
      <Select label="Locality" value={filters.locality} onChange={e => setFilter('locality', e.target.value)}>
        <option value="">All localities</option>
        {localities.map(l => <option key={l} value={l}>{l}{localityCounts[l] ? ` (${localityCounts[l]})` : ''}</option>)}
      </Select>
      <Select label="Property Type" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
        <option value="">House &amp; Apartment</option>
        {propertyTypes.map(t => <option key={t} value={t}>{typeLabel(t)}</option>)}
      </Select>
      <Select label="Availability" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
        <option value="">Available &amp; Sold</option>
        <option value="active">Available</option>
        <option value="sold">Sold</option>
      </Select>
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1.5">Price Range (₹)</label>
        <div className="flex gap-2">
          <select aria-label="Minimum price" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)}
            className="flex-1 min-w-0 border border-slate-200 rounded-lg px-2 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white">
            <option value="">Min</option>
            {priceSteps.slice(0, 6).map(v => <option key={v} value={v}>{formatPrice(v)}</option>)}
          </select>
          <select aria-label="Maximum price" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)}
            className="flex-1 min-w-0 border border-slate-200 rounded-lg px-2 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white">
            <option value="">Max</option>
            {priceSteps.slice(1).map(v => <option key={v} value={v}>{formatPrice(v)}</option>)}
          </select>
        </div>
      </div>
      <Select label="Min Bedrooms" value={filters.minBeds} onChange={e => setFilter('minBeds', e.target.value)}>
        <option value="">Any</option>
        {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}+</option>)}
      </Select>
      <Select label="Min Bathrooms" value={filters.minBaths} onChange={e => setFilter('minBaths', e.target.value)}>
        <option value="">Any</option>
        {[1,2,3,4].map(n => <option key={n} value={n}>{n}+</option>)}
      </Select>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-navy font-display">Houses &amp; Apartments in Nashik</h1>
          <p className="text-sm text-slate-500 mt-1">{loading && !data ? 'Searching…' : `${total} ${total === 1 ? 'property' : 'properties'} found`}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search + sort bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search properties"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              placeholder="Search houses and apartments in Nashik..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
            />
          </div>
          <select
            value={sort}
            aria-label="Sort properties"
            onChange={e => setSort(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="area-desc">Largest Area</option>
          </select>
          <Button variant="outline" className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="12" y1="18" x2="20" y2="18"/></svg>}>
            Filters
          </Button>
        </div>

        {/* Mobile filter panel */}
        {sidebarOpen && (
          <div className="lg:hidden mb-6">
            {filterPanel}
          </div>
        )}

        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <div className="hidden lg:block w-64 shrink-0">
            {filterPanel}
          </div>

          {/* Grid */}
          <div className="flex-1">
            <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data}
              isEmpty={!loading && !error && total === 0} loadingMessage="Loading properties…"
              empty={<EmptyState title="No properties found" description={meta.data && meta.data.total === 0 ? 'No houses or apartments have been listed in Nashik yet. Please check back soon.' : 'Try adjusting your filters or search terms.'}
                action={<Button variant="outline" onClick={clearFilters}>Clear Filters</Button>} className="py-20" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {data?.items.map(p => <PropertyCard key={p.id} property={p} />)}
              </div>
              {data && <Pagination pagination={data.pagination} onChange={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
            </AsyncContent>
          </div>
        </div>
      </div>
    </div>
  );
}
