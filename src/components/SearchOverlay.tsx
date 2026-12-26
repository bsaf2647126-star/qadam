import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/format';

export const SearchOverlay: React.FC = () => {
  const { products, searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  if (!searchOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.active &&
          (p.name.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed) ||
            p.audience.toLowerCase().includes(trimmed) ||
            p.originLabel.toLowerCase().includes(trimmed) ||
            p.sku.toLowerCase().includes(trimmed))
      )
    : products.filter((p) => p.active && p.featured).slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4" role="dialog" aria-modal="true" aria-label="Search catalog">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => setSearchOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-black/8">
          <Search className="w-5 h-5 text-[#777777] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sneakers, oxfords, brands, Lahore, Nike..."
            className="flex-1 text-[15px] text-[#242424] placeholder:text-[#777777] focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-8 h-8 rounded-full hover:bg-[#F3F3F3] flex items-center justify-center text-[#242424] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto">
          <p className="text-[12px] font-medium text-[#777777] mb-4">
            {trimmed ? `${matches.length} matching results` : 'Popular right now'}
          </p>

          {matches.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#777777]">
              No footwear found for &ldquo;{query}&rdquo;. Try searching Men, Oxford, Runner, or Adidas.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matches.slice(0, 6).map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-[#F3F3F3] transition-colors"
                >
                  <div className="w-20 h-16 rounded-lg bg-[#F3F3F3] overflow-hidden shrink-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      style={product.imageFilter ? { filter: product.imageFilter } : undefined}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#777777] truncate">{product.brand}</p>
                    <p className="text-[14px] font-semibold text-[#242424] truncate">
                      {product.name}
                    </p>
                    <p className="text-[13px] font-medium text-[#8E1025] tabular-nums">
                      {formatPKR(product.retailPrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
