import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Ruler, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR, getWholesaleDiscountRate } from '../lib/format';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, addToCart, setCartOpen } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug]
  );

  const [orderType, setOrderType] = useState<'retail' | 'wholesale'>('retail');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  if (!product) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase text-[#242424]">
          Product Not Found
        </h1>
        <p className="text-[14px] text-[#777777] mt-2 mb-6">
          This style may have moved or been discontinued.
        </p>
        <Link
          to="/shop"
          className="px-6 py-2.5 rounded-full bg-[#8E1025] text-white text-[14px] font-medium"
        >
          Back to Collection
        </Link>
      </main>
    );
  }

  const activeColor = product.colorways[selectedColorIdx] ?? product.colorways[0];
  const effectiveSize = selectedSize || product.sizes[Math.min(2, product.sizes.length - 1)];

  const unitPrice =
    orderType === 'retail'
      ? product.retailPrice
      : Math.round(product.retailPrice * (1 - Math.max(getWholesaleDiscountRate(qty), 0.18)));

  const handleModeSwitch = (nextMode: 'retail' | 'wholesale') => {
    setOrderType(nextMode);
    setQty(nextMode === 'wholesale' ? Math.max(product.moqPairs, 12) : 1);
  };

  const handleAdd = (openCheckout = false) => {
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      imageFilter: activeColor.imageFilter ?? product.imageFilter,
      orderType,
      colorway: activeColor.name,
      size: orderType === 'wholesale' ? 'Assorted Run' : effectiveSize,
      unitPrice,
      quantity: qty,
      moq: orderType === 'wholesale' ? product.moqPairs : undefined,
    });
    if (openCheckout) {
      navigate('/checkout');
    } else {
      setCartOpen(true);
    }
  };

  const related = products
    .filter((p) => p.active && p.id !== product.id && (p.audience === product.audience || p.category === product.category))
    .slice(0, 3);

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
      <Link
        to={`/${product.audience}`}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#777777] hover:text-[#242424] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {product.audience} footwear
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] w-full bg-[#F3F3F3] rounded-2xl overflow-hidden">
            <img
              src={product.image}
              alt={`${product.brand} ${product.name} in ${activeColor.name}`}
              referrerPolicy="no-referrer"
              style={
                activeColor.imageFilter ?? product.imageFilter
                  ? { filter: activeColor.imageFilter ?? product.imageFilter }
                  : undefined
              }
              className="w-full h-full object-cover transition-all duration-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {product.colorways.map((cw, idx) => (
              <button
                key={cw.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                className={`aspect-[16/10] rounded-xl bg-[#F3F3F3] overflow-hidden border-2 transition-colors cursor-pointer ${
                  idx === selectedColorIdx ? 'border-[#8E1025]' : 'border-transparent hover:border-black/15'
                }`}
              >
                <img
                  src={product.image}
                  alt={cw.name}
                  referrerPolicy="no-referrer"
                  style={
                    cw.imageFilter ?? product.imageFilter
                      ? { filter: cw.imageFilter ?? product.imageFilter }
                      : undefined
                  }
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4 text-[12px] text-[#777777]">
              <span>
                {product.brand} · {product.originLabel} · SKU {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 text-[#242424] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#8E1025] text-[#8E1025]" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h1 className="font-display text-[38px] sm:text-[44px] font-bold uppercase leading-none text-[#242424] mt-3">
              {product.name}
            </h1>

            <p className="text-[14px] leading-relaxed text-[#555555] mt-4">
              {product.description}
            </p>
          </div>

          {/* Retail vs Wholesale Toggle */}
          <div className="p-1 bg-[#F3F3F3] rounded-full grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('retail')}
              className={`py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                orderType === 'retail' ? 'bg-white text-[#242424] shadow-sm' : 'text-[#777777]'
              }`}
            >
              Single Pair (Retail)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('wholesale')}
              className={`py-2 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                orderType === 'wholesale' ? 'bg-[#242424] text-white' : 'text-[#777777]'
              }`}
            >
              Bulk Carton (12+)
            </button>
          </div>

          {/* Price Block */}
          <div className="flex items-baseline justify-between pb-5 border-b border-black/8">
            <div>
              <p className="text-[28px] font-semibold text-[#242424] tabular-nums leading-none">
                {formatPKR(unitPrice)}
                <span className="text-[13px] font-normal text-[#777777] ml-1.5">per pair</span>
              </p>
              {orderType === 'wholesale' ? (
                <p className="text-[12px] text-[#8E1025] font-medium mt-1.5 tabular-nums">
                  Carton Total: {formatPKR(unitPrice * qty)} ({qty} pairs · {Math.round(Math.max(getWholesaleDiscountRate(qty), 0.18) * 100)}% off)
                </p>
              ) : (
                <p className="text-[12px] text-[#777777] mt-1.5">
                  In stock ({product.stock} pairs ready to ship)
                </p>
              )}
            </div>
          </div>

          {/* Colorway selector */}
          <div>
            <p className="text-[13px] font-medium text-[#242424] mb-3">
              Colorway: <span className="text-[#777777] font-normal">{activeColor.name}</span>
            </p>
            <div className="flex items-center gap-3">
              {product.colorways.map((cw, idx) => (
                <button
                  key={cw.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select colorway ${cw.name}`}
                  className={`w-9 h-9 rounded-full p-0.5 border-2 transition-colors cursor-pointer ${
                    idx === selectedColorIdx ? 'border-[#8E1025]' : 'border-black/15'
                  }`}
                >
                  <span
                    className="block w-full h-full rounded-full"
                    style={{ backgroundColor: cw.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          {orderType === 'retail' ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[13px] font-medium text-[#242424]">
                  Select Size (UK)
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[12px] text-[#8E1025] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer tabular-nums ${
                      effectiveSize === size
                        ? 'border-[#8E1025] bg-[#8E1025] text-white'
                        : 'border-black/15 text-[#242424] hover:border-[#242424]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#F3F3F3] text-[13px] text-[#242424] space-y-1">
              <p className="font-semibold">Assorted Factory Size Run</p>
              <p className="text-[#555555]">
                Every carton includes balanced standard sizing across {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}. Need a custom ratio? Add a note in Wholesale Portal.
              </p>
            </div>
          )}

          {/* Quantity + CTA */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-black/15 rounded-full h-12 px-1">
                <button
                  type="button"
                  onClick={() =>
                    setQty((prev) =>
                      Math.max(
                        orderType === 'wholesale' ? product.moqPairs : 1,
                        prev - (orderType === 'wholesale' ? 6 : 1)
                      )
                    )
                  }
                  aria-label="Decrease quantity"
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#F3F3F3] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-[15px] font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((prev) => prev + (orderType === 'wholesale' ? 6 : 1))
                  }
                  aria-label="Increase quantity"
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#F3F3F3] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="flex-1 h-12 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Add to Bag
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="w-full h-12 rounded-full border border-[#242424] text-[#242424] hover:bg-[#242424] hover:text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Buy Now — COD &amp; Bank Transfer
            </button>
          </div>

          {/* Product Specifications */}
          <div className="pt-4 border-t border-black/8 divide-y divide-black/8 text-[13px]">
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#777777]">Upper</span>
              <span className="text-[#242424] text-right font-medium">{product.upperMaterial}</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#777777]">Outsole</span>
              <span className="text-[#242424] text-right font-medium">{product.soleMaterial}</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#777777]">Weight (single shoe)</span>
              <span className="text-[#242424] text-right font-medium tabular-nums">{product.weightGrams} g</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#777777]">Origin</span>
              <span className="text-[#242424] text-right font-medium">{product.originLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Styles */}
      {related.length > 0 && (
        <section className="pt-20">
          <h2 className="font-display text-[32px] font-bold uppercase text-[#242424] mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Size Guide">
          <div className="absolute inset-0 bg-black/45" onClick={() => setSizeGuideOpen(false)} />
          <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-semibold text-[#242424]">UK / EU Footwear Size Guide</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F3F3F3] flex items-center justify-center cursor-pointer"
                aria-label="Close size guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-[13px] text-left">
              <thead>
                <tr className="border-b border-black/10 text-[#777777]">
                  <th className="py-2 font-medium">UK Size</th>
                  <th className="py-2 font-medium">EU Size</th>
                  <th className="py-2 font-medium">Foot Length (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8 tabular-nums">
                <tr><td className="py-2">UK 4</td><td className="py-2">37</td><td className="py-2">23.5</td></tr>
                <tr><td className="py-2">UK 5</td><td className="py-2">38</td><td className="py-2">24.2</td></tr>
                <tr><td className="py-2">UK 6</td><td className="py-2">40</td><td className="py-2">25.0</td></tr>
                <tr><td className="py-2">UK 7</td><td className="py-2">41</td><td className="py-2">25.8</td></tr>
                <tr><td className="py-2">UK 8</td><td className="py-2">42</td><td className="py-2">26.7</td></tr>
                <tr><td className="py-2">UK 9</td><td className="py-2">43</td><td className="py-2">27.5</td></tr>
                <tr><td className="py-2">UK 10</td><td className="py-2">44</td><td className="py-2">28.4</td></tr>
                <tr><td className="py-2">UK 11</td><td className="py-2">45</td><td className="py-2">29.2</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
