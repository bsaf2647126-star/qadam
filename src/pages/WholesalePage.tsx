import React, { useMemo, useState } from 'react';
import { Check, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PAKISTAN_CITIES,
  formatPKR,
  getWholesaleDiscountRate,
  getWholesaleTierLabel,
} from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { WHOLESALE_BANNER } from '../data/catalog';

export const WholesalePage: React.FC = () => {
  const { products, addToCart, setCartOpen, submitInquiry } = useStore();
  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const [selectedProductId, setSelectedProductId] = useState(activeProducts[0]?.id ?? '');
  const [pairCount, setPairCount] = useState(36);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    city: 'Lahore',
    buyerType: 'retailer' as 'retailer' | 'reseller' | 'distributor',
    estimatedPairs: 60,
    notes: '',
  });

  const selectedProduct =
    activeProducts.find((p) => p.id === selectedProductId) ?? activeProducts[0];

  const discountRate = getWholesaleDiscountRate(pairCount);
  const unitPrice = selectedProduct
    ? Math.round(selectedProduct.retailPrice * (1 - discountRate))
    : 0;
  const totalCost = unitPrice * pairCount;
  const projectedRetailValue = selectedProduct ? selectedProduct.retailPrice * pairCount : 0;
  const projectedMargin = projectedRetailValue - totalCost;

  const handleAddCarton = () => {
    if (!selectedProduct) return;
    addToCart({
      productId: selectedProduct.id,
      slug: selectedProduct.slug,
      name: selectedProduct.name,
      brand: selectedProduct.brand,
      image: selectedProduct.image,
      imageFilter: selectedProduct.imageFilter,
      orderType: 'wholesale',
      colorway: selectedProduct.colorways[0].name,
      size: 'Assorted Run',
      unitPrice,
      quantity: pairCount,
      moq: selectedProduct.moqPairs,
    });
    setCartOpen(true);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const record = submitInquiry(formState);
    setSubmittedRef(record.id.slice(-6).toUpperCase());

    // Submit form-encoded payload for Netlify Forms compatibility when hosted on Netlify
    try {
      const encoded = new URLSearchParams({
        'form-name': 'wholesale-inquiry',
        companyName: formState.companyName,
        contactName: formState.contactName,
        email: formState.email,
        phone: formState.phone,
        city: formState.city,
        buyerType: formState.buyerType,
        estimatedPairs: String(formState.estimatedPairs),
        notes: formState.notes,
      });
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encoded.toString(),
      });
    } catch {
      // Safe no-op in local preview environment
    }
  };

  return (
    <main className="pb-16">
      {/* Banner Header */}
      <section className="relative bg-[#242424] text-white overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 py-14 lg:py-20 lg:pr-12 flex flex-col justify-center">
            <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#C5263E] mb-3">
              B2B Wholesale Program
            </p>
            <h1 className="font-display text-[42px] sm:text-[54px] font-bold uppercase leading-[0.98] text-balance">
              Supply your store directly from source.
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-white/75 max-w-lg">
              Built for Pakistani footwear retailers, online resellers, and regional distributors. Mix locally manufactured lines with imported sneakers at tiered carton pricing starting at 12 pairs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#calculator"
                className="px-6 py-3 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium transition-colors"
              >
                Calculate Carton Pricing
              </a>
              <a
                href="#quote-form"
                className="px-6 py-3 rounded-full border border-white/25 hover:border-white text-white text-[14px] font-medium transition-colors"
              >
                Request Distributor Quote
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[260px] lg:min-h-[380px] -mx-4 sm:-mx-6 lg:mx-0">
            <img
              src={WHOLESALE_BANNER}
              alt="Qadam wholesale footwear gallery"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Interactive Bulk Calculator */}
      <section
        id="calculator"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
                Tiered Pricing Estimator
              </p>
              <h2 className="font-display text-[34px] font-bold uppercase leading-none text-[#242424]">
                Build an Assorted Carton
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="wholesale-product"
                  className="block text-[13px] font-medium text-[#242424] mb-2"
                >
                  Select Footwear Style
                </label>
                <select
                  id="wholesale-product"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#F3F3F3] text-[14px] text-[#242424] font-medium focus:outline-none"
                >
                  {activeProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.brand} — {product.name} (Retail {formatPKR(product.retailPrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="pair-slider" className="text-[13px] font-medium text-[#242424]">
                    Carton Quantity (Pairs)
                  </label>
                  <span className="text-[14px] font-semibold text-[#8E1025] tabular-nums">
                    {pairCount} pairs · {getWholesaleTierLabel(pairCount)}
                  </span>
                </div>
                <input
                  id="pair-slider"
                  type="range"
                  min={12}
                  max={240}
                  step={6}
                  value={pairCount}
                  onChange={(e) => setPairCount(Number(e.target.value))}
                  className="w-full accent-[#8E1025] cursor-pointer"
                />
                <div className="flex flex-wrap gap-2 mt-3">
                  {[12, 24, 50, 100, 150, 240].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPairCount(preset)}
                      className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium tabular-nums transition-colors cursor-pointer ${
                        pairCount === preset
                          ? 'bg-[#242424] text-white'
                          : 'bg-[#F3F3F3] text-[#242424] hover:bg-black/10'
                      }`}
                    >
                      {preset} pairs
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {selectedProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-black/8">
                <div className="py-3">
                  <p className="text-[12px] text-[#777777]">Discount Applied</p>
                  <p className="text-[24px] font-semibold text-[#8E1025] tabular-nums mt-1">
                    {Math.round(discountRate * 100)}% off
                  </p>
                </div>
                <div className="py-3">
                  <p className="text-[12px] text-[#777777]">Net Unit Price</p>
                  <p className="text-[24px] font-semibold text-[#242424] tabular-nums mt-1">
                    {formatPKR(unitPrice)}
                  </p>
                </div>
                <div className="py-3">
                  <p className="text-[12px] text-[#777777]">Est. Retail Margin</p>
                  <p className="text-[24px] font-semibold text-[#242424] tabular-nums mt-1">
                    {formatPKR(projectedMargin)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-5 p-7 rounded-2xl bg-[#F3F3F3] space-y-5">
            {selectedProduct && (
              <div className="flex items-center gap-4 pb-5 border-b border-black/10">
                <div className="w-24 h-20 rounded-xl bg-white overflow-hidden shrink-0">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    style={
                      selectedProduct.imageFilter
                        ? { filter: selectedProduct.imageFilter }
                        : undefined
                    }
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] text-[#777777]">{selectedProduct.brand}</p>
                  <h3 className="text-[16px] font-semibold text-[#242424] truncate">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-[12px] text-[#777777]">{selectedProduct.originLabel}</p>
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#555555]">Order Volume</span>
                <span className="font-medium tabular-nums">{pairCount} pairs (Assorted UK)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#555555]">Retail Value</span>
                <span className="font-medium tabular-nums line-through text-[#777777]">
                  {formatPKR(projectedRetailValue)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-black/10 text-[18px] font-semibold text-[#242424]">
                <span>Wholesale Total</span>
                <span className="tabular-nums text-[#8E1025]">{formatPKR(totalCost)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddCarton}
              className="w-full h-12 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" />
              Add Bulk Carton to Bag
            </button>
          </div>
        </div>
      </section>

      {/* Wholesale Catalog */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="pb-6 border-b border-black/8">
          <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
            Ready to Dispatch
          </p>
          <h2 className="font-display text-[34px] font-bold uppercase leading-none text-[#242424]">
            Wholesale Price List
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11 pt-10">
          {activeProducts.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} showWholesalePrice />
          ))}
        </div>
      </section>

      {/* Netlify-Compatible Wholesale Inquiry Form */}
      <section
        id="quote-form"
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-[#F3F3F3] rounded-2xl p-8 sm:p-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025]">
              Custom Production &amp; Distribution
            </p>
            <h2 className="font-display text-[36px] font-bold uppercase leading-none text-[#242424]">
              Request a Bulk Quote
            </h2>
            <p className="text-[14px] leading-relaxed text-[#555555]">
              Planning a seasonal restock, multi-branch rollout, or custom white-label manufacturing run in Lahore or Sialkot? Share your requirements for net trade terms and dispatch timelines.
            </p>
            <ul className="space-y-2.5 pt-2 text-[13px] text-[#242424]">
              <li>· Custom size-ratio packing on 50+ pairs</li>
              <li>· Dedicated cargo dispatch via TCS, Daewoo, or Leopard</li>
              <li>· GST invoicing available for registered businesses</li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            {submittedRef ? (
              <div className="bg-white rounded-2xl p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#8E1025]/10 text-[#8E1025] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-[20px] font-semibold text-[#242424]">
                  Quote Request Received
                </h3>
                <p className="text-[14px] text-[#777777]">
                  Reference <span className="font-semibold text-[#242424] tabular-nums">#{submittedRef}</span> has been recorded in your Trade Dashboard under Account.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setFormState({
                      companyName: '',
                      contactName: '',
                      email: '',
                      phone: '',
                      city: 'Lahore',
                      buyerType: 'retailer',
                      estimatedPairs: 60,
                      notes: '',
                    });
                  }}
                  className="mt-4 px-6 py-2.5 rounded-full bg-[#242424] text-white text-[13px] font-medium cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form
                name="wholesale-inquiry"
                method="POST"
                data-netlify="true"
                netlify-honeypot="bot-field"
                onSubmit={handleInquirySubmit}
                className="bg-white rounded-2xl p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input type="hidden" name="form-name" value="wholesale-inquiry" />
                <input type="hidden" name="bot-field" />

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Business / Store Name *
                  </label>
                  <input
                    required
                    type="text"
                    name="companyName"
                    value={formState.companyName}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, companyName: e.target.value }))
                    }
                    placeholder="e.g., Liberty Footwear House"
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Contact Name *
                  </label>
                  <input
                    required
                    type="text"
                    name="contactName"
                    value={formState.contactName}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, contactName: e.target.value }))
                    }
                    placeholder="Full name"
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formState.email}
                    onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                    placeholder="buyer@company.pk"
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={formState.phone}
                    onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                    placeholder="0300-0000000"
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    City *
                  </label>
                  <select
                    name="city"
                    value={formState.city}
                    onChange={(e) => setFormState((s) => ({ ...s, city: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] bg-white focus:border-[#8E1025] focus:outline-none"
                  >
                    {PAKISTAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Buyer Type
                  </label>
                  <select
                    name="buyerType"
                    value={formState.buyerType}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        buyerType: e.target.value as 'retailer' | 'reseller' | 'distributor',
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] bg-white focus:border-[#8E1025] focus:outline-none"
                  >
                    <option value="retailer">Retail Store</option>
                    <option value="reseller">Online Reseller</option>
                    <option value="distributor">Regional Distributor</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Estimated Order Volume (Pairs)
                  </label>
                  <input
                    required
                    min={12}
                    type="number"
                    name="estimatedPairs"
                    value={formState.estimatedPairs}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        estimatedPairs: Number(e.target.value) || 12,
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] tabular-nums focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                    Style &amp; Size-Run Notes
                  </label>
                  <textarea
                    rows={3}
                    name="notes"
                    value={formState.notes}
                    onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
                    placeholder="Specify preferred brands, local vs imported mix, or custom size ratios..."
                    className="w-full p-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full h-12 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Submit Wholesale Quote Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
