import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Product } from '../types/store';
import { formatPKR } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  showWholesalePrice?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  showWholesalePrice = false,
}) => {
  const { addToCart } = useStore();
  const [imgError, setImgError] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes[Math.min(2, product.sizes.length - 1)];
    const defaultColor = product.colorways[0];
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      imageFilter: defaultColor.imageFilter ?? product.imageFilter,
      orderType: 'retail',
      colorway: defaultColor.name,
      size: defaultSize,
      unitPrice: product.retailPrice,
      quantity: 1,
    });
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block bg-white transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] w-full bg-[#F3F3F3] rounded-xl overflow-hidden mb-4">
        {!imgError ? (
          <img
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={product.imageFilter ? { filter: product.imageFilter } : undefined}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3F3F3] to-[#E7E7E7]">
            <span className="font-display text-2xl font-bold text-[#8E1025] tracking-wider uppercase">
              {product.brand}
            </span>
            <span className="text-sm text-[#777777] mt-1">{product.name}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name} to bag`}
          className="absolute right-3 bottom-3 w-10 h-10 rounded-full bg-white text-[#242424] hover:bg-[#8E1025] hover:text-white shadow-sm flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-all duration-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2 text-[12px] text-[#777777]">
          <span>{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span>{product.originLabel}</span>
          {product.tag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8E1025] font-medium">{product.tag}</span>
            </>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-[16px] font-semibold text-[#242424] leading-snug group-hover:text-[#8E1025] transition-colors truncate">
            {product.name}
          </h3>
          <span className="text-[15px] font-semibold text-[#242424] tabular-nums whitespace-nowrap shrink-0">
            {formatPKR(showWholesalePrice ? product.wholesalePrice : product.retailPrice)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[12px] text-[#777777] pt-0.5">
          <span className="capitalize">
            {product.audience} / {product.category}
          </span>
          {showWholesalePrice ? (
            <span className="tabular-nums">MOQ {product.moqPairs} pairs</span>
          ) : (
            <span className="tabular-nums">
              Wholesale from {formatPKR(product.wholesalePrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
