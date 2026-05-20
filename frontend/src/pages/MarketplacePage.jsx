import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, SlidersHorizontal, Shirt } from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/skeletons';
import { Input, Select, Button, EmptyState } from '../components/ui';
import { titleize } from '../lib/utils';

const CATEGORIES = ['tops','bottoms','dresses','outerwear','footwear','accessories','bags','activewear','other'];
const CONDITIONS = ['new-with-tags','like-new','gently-used','used','worn'];
const GENDERS = ['men','women','unisex','kids'];
const SORTS = [
  { v: '-createdAt', l: 'Newest' },
  { v: '-views', l: 'Most viewed' },
  { v: '-favoritesCount', l: 'Most loved' },
  { v: 'swapValue', l: 'Value: low → high' },
  { v: '-swapValue', l: 'Value: high → low' },
];

export default function MarketplacePage() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const filters = useMemo(() => Object.fromEntries(params.entries()), [params]);
  const page = Number(filters.page || 1);

  useEffect(() => {
    setItems(null);
    api.get('/listings', { params: filters, _silent: true })
      .then((r) => { setItems(r.data.items); setPages(r.data.pages); setTotal(r.data.total); })
      .catch(() => setItems([]));
  }, [params]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value == null) next.delete(key); else next.set(key, value);
    next.delete('page');
    setParams(next);
  };
  const clearAll = () => setParams({});
  const goToPage = (p) => { const next = new URLSearchParams(params); next.set('page', p); setParams(next); };

  return (
    <div className="container-page py-8">
      <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Marketplace</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {items === null ? 'Loading…' : `${total} items available to swap`}
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <Select value={filters.sort || '-createdAt'} onChange={(e) => updateFilter('sort', e.target.value)} className="w-44">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </Select>
          <Button variant="outline" onClick={() => setShowFilters((s) => !s)} className="lg:hidden">
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px,1fr] gap-6">
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card p-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2"><Filter className="w-4 h-4"/> Filters</h3>
              <button onClick={clearAll} className="text-xs text-sage-600 hover:underline">Clear all</button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="label">Search</label>
                <Input value={filters.q || ''} onChange={(e) => updateFilter('q', e.target.value)} placeholder="Brand, style…" />
              </div>
              <div>
                <label className="label">Category</label>
                <Select value={filters.category || ''} onChange={(e) => updateFilter('category', e.target.value)}>
                  <option value="">All</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{titleize(c)}</option>)}
                </Select>
              </div>
              <div>
                <label className="label">Gender</label>
                <Select value={filters.gender || ''} onChange={(e) => updateFilter('gender', e.target.value)}>
                  <option value="">All</option>
                  {GENDERS.map((g) => <option key={g} value={g}>{titleize(g)}</option>)}
                </Select>
              </div>
              <div>
                <label className="label">Size</label>
                <Input value={filters.size || ''} onChange={(e) => updateFilter('size', e.target.value)} placeholder="e.g. M, 10" />
              </div>
              <div>
                <label className="label">Condition</label>
                <Select value={filters.condition || ''} onChange={(e) => updateFilter('condition', e.target.value)}>
                  <option value="">All</option>
                  {CONDITIONS.map((c) => <option key={c} value={c}>{titleize(c)}</option>)}
                </Select>
              </div>
              <div>
                <label className="label">Brand</label>
                <Input value={filters.brand || ''} onChange={(e) => updateFilter('brand', e.target.value)} placeholder="Nike, Levi's…" />
              </div>
              <div>
                <label className="label">City</label>
                <Input value={filters.city || ''} onChange={(e) => updateFilter('city', e.target.value)} placeholder="Brooklyn" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Min value</label>
                  <Input type="number" min="0" value={filters.minValue || ''} onChange={(e) => updateFilter('minValue', e.target.value)} />
                </div>
                <div>
                  <label className="label">Max value</label>
                  <Input type="number" min="0" value={filters.maxValue || ''} onChange={(e) => updateFilter('maxValue', e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div>
          {items === null && <ListingGridSkeleton n={8} />}
          {items?.length === 0 && (
            <EmptyState icon={Shirt} title="No items match your filters" description="Try widening your search or clearing filters." action={<Button onClick={clearAll} variant="outline">Clear filters</Button>} />
          )}
          {items && items.length > 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {items.map((l) => <ListingCard key={l._id} listing={l} />)}
              </div>
              {pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <Button variant="outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>Previous</Button>
                  <span className="text-sm text-neutral-500">Page {page} of {pages}</span>
                  <Button variant="outline" disabled={page >= pages} onClick={() => goToPage(page + 1)}>Next</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
