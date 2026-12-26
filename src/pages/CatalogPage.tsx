import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Audience, FootwearCategory, OriginType } from '../types/store';

interface CatalogPageProps {
  audience?: Audience;
  title: string;
  subtitle: string;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CatalogPage: React.FC<CatalogPageProps> = ({ audience, title, subtitle }) => {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBrand = searchParams.get('brand') ?? '';
  const initialOrigin = (searchParams.get('origin') as OriginType | null) ?? 'all';
  const initialCategory = (searchParams.get('category') as FootwearCategory | null) ?? 'all';

  const [category, setCategory] = useState<'all' | FootwearCategory>(initialCategory);
  const [origin, setOrigin] = useState<'all' | OriginType>(initialOrigin);
  const [brandFilter, setBrandFilter] = useState<string>(initialBrand);
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const clearFilters = () => {
    setCategory('all');
    setOrigin('all');
    setBrandFilter('');
    setSortBy('featured');
    setSearchParams({});
  };

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.active);
    if (audience) list = list.filter((p) => p.audience === audience);
    if (category !== 'all') list = list.filter((p) => p.category === category);
    if (origin !== 'all') list = list.filter((p) => p.origin === origin);
    if (brandFilter) list = list.filter((p) => p.brandSlug === brandFilter);

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.retailPrice - b.retailPrice);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.retailPrice - a.retailPrice);
    if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'featured') sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    return sorted;
  }, [products, audience, category, origin, brandFilter, sortBy]);

  const activeBrandOptions = useMemo(() => {
    const relevant = audience
      ? products.filter((p) => p.active && p.audience === audience)
      : products.filter((p) => p.active);
    const map = new Map<string, string>();
    relevant.forEach((p) => map.set(p.brandSlug, p.brand));
    return Array.from(map.entries());
  }, [products, audience]);

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
      {/* Header */}
      <div className="pb-8 border-b border-black/8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
            {audience ? `${audience} Collection` : 'Full Catalog'}
          </p>
          <h1 className="font-display text-[40px] sm:text-[48px] font-bold uppercase leading-none text-[#242424]">
            {title}
          </h1>
          <p className="text-[14px] text-[#777777] mt-3 max-w-xl">{subtitle}</p>
        </div>

        <p className="text-[13px] text-[#777777] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'style' : 'styles'} available
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4 border-b border-black/8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#777777] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Style:
          </span>
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'sneakers', label: 'Sneakers' },
              { id: 'sports', label: 'Sports' },
              { id: 'formal', label: 'Formal' },
              { id: 'casual', label: 'Casual' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                category === item.id
                  ? 'bg-[#8E1025] text-white'
                  : 'bg-[#F3F3F3] text-[#242424] hover:bg-black/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by origin"
            value={origin}
            onChange={(e) => setOrigin(e.target.value as 'all' | OriginType)}
            className="h-9 px-3.5 rounded-full bg-[#F3F3F3] text-[13px] text-[#242424] font-medium cursor-pointer focus:outline-none"
          >
            <option value="all">All Origins</option>
            <option value="local">Made in Pakistan</option>
            <option value="international">International Brands</option>
          </select>

          <select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="h-9 px-3.5 rounded-full bg-[#F3F3F3] text-[13px] text-[#242424] font-medium cursor-pointer focus:outline-none"
          >
            <option value="">All Brands</option>
            {activeBrandOptions.map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-9 px-3.5 rounded-full bg-[#F3F3F3] text-[13px] text-[#242424] font-medium cursor-pointer focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-[18px] font-semibold text-[#242424]">
            No footwear matches these filters
          </p>
          <p className="text-[14px] text-[#777777] mt-1 mb-6">
            Try clearing your brand or origin filter to see the full collection.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-6 py-2.5 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[13px] font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11 pt-10">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
};
