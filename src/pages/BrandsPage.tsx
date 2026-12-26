import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRANDS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const BrandsPage: React.FC = () => {
  const { products } = useStore();
  const [filter, setFilter] = useState<'all' | 'local' | 'international'>('all');

  const visibleBrands =
    filter === 'all' ? BRANDS : BRANDS.filter((brand) => brand.origin === filter);

  const countForBrand = (slug: string) =>
    products.filter((p) => p.active && p.brandSlug === slug).length;

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
      <div className="pb-8 border-b border-black/8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
            Partner Directory
          </p>
          <h1 className="font-display text-[40px] sm:text-[48px] font-bold uppercase leading-none text-[#242424]">
            Brands
          </h1>
          <p className="text-[14px] text-[#777777] mt-3 max-w-xl">
            Four flagship Pakistani manufacturing houses alongside four authenticated international footwear brands — available for retail and bulk cartons.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F3F3F3] rounded-full self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'All Brands' },
              { id: 'local', label: 'Pakistani' },
              { id: 'international', label: 'International' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#242424] text-white'
                  : 'text-[#555555] hover:text-[#242424]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-10">
        {visibleBrands.map((brand) => {
          const styleCount = countForBrand(brand.slug);
          return (
            <Link
              key={brand.slug}
              to={`/shop?brand=${brand.slug}`}
              className="group p-6 rounded-2xl bg-[#F3F3F3] hover:bg-[#242424] hover:text-white transition-colors duration-200 flex flex-col justify-between min-h-[240px]"
            >
              <div>
                <p className="text-[12px] text-[#777777] group-hover:text-white/65 transition-colors">
                  {brand.origin === 'local' ? 'Pakistani House' : 'International'} · {brand.originCity}
                </p>
                <h2 className="font-display text-[30px] font-bold uppercase tracking-wide mt-2 text-[#242424] group-hover:text-white leading-none">
                  {brand.name}
                </h2>
                <p className="text-[13px] leading-relaxed text-[#555555] group-hover:text-white/75 mt-3">
                  {brand.tagline}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-black/10 group-hover:border-white/15 flex items-center justify-between text-[13px]">
                <span className="font-medium tabular-nums">
                  {styleCount} {styleCount === 1 ? 'style' : 'styles'}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#8E1025] group-hover:text-white">
                  View
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
};
