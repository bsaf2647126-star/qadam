import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, WHOLESALE_BANNER } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Audience } from '../types/store';

type HomeFilter = 'all' | Audience;

export const HomePage: React.FC = () => {
  const { products } = useStore();
  const [audienceFilter, setAudienceFilter] = useState<HomeFilter>('all');

  const featuredProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (audienceFilter === 'all') {
      return active.filter((p) => p.featured).slice(0, 6);
    }
    return active.filter((p) => p.audience === audienceFilter).slice(0, 6);
  }, [products, audienceFilter]);

  return (
    <main>
      {/* 1. Storefront Hero */}
      <section className="relative bg-[#F3F3F3] overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px] lg:min-h-[600px] items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center py-12 lg:py-16 lg:pr-10 z-10">
              <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#8E1025] mb-4">
                Lahore · Rawalpindi · Sialkot · Imported
              </p>
              <h1 className="font-display text-[clamp(2.75rem,5.2vw,4.25rem)] font-bold leading-[0.98] tracking-[0.01em] uppercase text-[#242424] text-balance">
                Crafted for every step.
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-[#555555] max-w-md">
                Locally manufactured Pakistani leather shoes, performance runners, and authenticated international sneakers — available for single pairs and bulk wholesale orders.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/men"
                  className="px-7 py-3 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/wholesale"
                  className="px-7 py-3 rounded-full border border-[#242424]/20 hover:border-[#242424] text-[#242424] bg-white text-[14px] font-medium transition-colors whitespace-nowrap"
                >
                  Wholesale Portal
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-full -mx-4 sm:-mx-6 lg:mx-0">
              <img
                src={HERO_IMAGE}
                alt="Flagship burgundy, white, and charcoal athletic sneaker"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center lg:object-right"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-black/8">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
              Curated Edit
            </p>
            <h2 className="font-display text-[36px] sm:text-[42px] font-bold uppercase leading-none text-[#242424]">
              Featured Footwear
            </h2>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#F3F3F3] rounded-full self-start sm:self-auto"
            role="tablist"
            aria-label="Filter featured footwear"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'men', label: 'Men' },
                { id: 'women', label: 'Women' },
                { id: 'kids', label: 'Kids' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={audienceFilter === tab.id}
                onClick={() => setAudienceFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  audienceFilter === tab.id
                    ? 'bg-[#242424] text-white'
                    : 'text-[#555555] hover:text-[#242424]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11 pt-10">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            to={audienceFilter === 'all' ? '/shop' : `/${audienceFilter}`}
            className="px-7 py-3 rounded-full border border-[#242424]/20 hover:border-[#8E1025] hover:text-[#8E1025] text-[#242424] text-[14px] font-medium inline-flex items-center gap-2 transition-colors"
          >
            View All Footwear
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 3. Wholesale & Craftsmanship Split */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 lg:pt-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[#F3F3F3] items-stretch">
          <div className="lg:col-span-7 min-h-[280px] lg:min-h-[460px]">
            <img
              src={WHOLESALE_BANNER}
              alt="Minimalist footwear showroom displaying white, burgundy, and charcoal shoes"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-3">
              Retailers · Resellers · Distributors
            </p>
            <h2 className="font-display text-[34px] sm:text-[40px] font-bold uppercase leading-[1.02] text-[#242424] text-balance">
              Direct wholesale supply across Pakistan.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-[#555555]">
              Source factory-direct Pakistani leather and athletic lines alongside verified international cartons with transparent tiered pricing.
            </p>

            <div className="mt-7 divide-y divide-black/10 border-t border-b border-black/10 text-[13px]">
              <div className="flex items-center justify-between py-3">
                <span className="text-[#555555]">Starter Carton (12–49 pairs)</span>
                <span className="font-semibold text-[#242424] tabular-nums">18% off retail</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#555555]">Retailer Tier (50–149 pairs)</span>
                <span className="font-semibold text-[#242424] tabular-nums">28% off retail</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#555555]">Distributor Tier (150+ pairs)</span>
                <span className="font-semibold text-[#8E1025] tabular-nums">36% off retail</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/wholesale"
                className="px-6 py-3 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
              >
                Open Wholesale Portal
              </Link>
              <Link
                to="/brands"
                className="px-6 py-3 rounded-full bg-white border border-black/15 hover:border-[#242424] text-[#242424] text-[14px] font-medium transition-colors whitespace-nowrap"
              >
                Explore Brands
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Store Guarantees Row */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-t border-b border-black/8">
          <div>
            <h3 className="text-[15px] font-semibold text-[#242424]">Cash on Delivery</h3>
            <p className="text-[13px] text-[#777777] mt-1 leading-relaxed">
              Pay at your doorstep in over 100 cities across Pakistan.
            </p>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#242424]">Free Shipping over Rs. 8,000</h3>
            <p className="text-[13px] text-[#777777] mt-1 leading-relaxed">
              Flat Rs. 350 courier delivery on smaller retail orders.
            </p>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#242424]">14-Day Size Exchange</h3>
            <p className="text-[13px] text-[#777777] mt-1 leading-relaxed">
              Hassle-free exchanges on unworn pairs in original box.
            </p>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#242424]">Verified Origins</h3>
            <p className="text-[13px] text-[#777777] mt-1 leading-relaxed">
              Direct Lahore, Sialkot &amp; Rawalpindi craft plus genuine imports.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
