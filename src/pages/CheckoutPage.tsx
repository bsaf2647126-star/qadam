import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FREE_SHIPPING_THRESHOLD,
  PAKISTAN_CITIES,
  STANDARD_SHIPPING_FEE,
  formatPKR,
} from '../lib/format';
import { OrderRecord, PaymentMethod } from '../types/store';

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, placeOrder } = useStore();
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    address: '',
    city: 'Lahore',
    postalCode: '',
    paymentMethod: 'cod' as PaymentMethod,
  });

  const hasRetailItems = cart.some((item) => item.orderType === 'retail');
  const discount =
    appliedPromo === 'QADAM10' && hasRetailItems ? Math.round(cartSubtotal * 0.1) : 0;
  const shipping =
    cart.length === 0 || cartSubtotal - discount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = cartSubtotal - discount + shipping;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'QADAM10' && hasRetailItems) {
      setAppliedPromo('QADAM10');
      setPromoFeedback('10% retail discount applied.');
    } else if (code === 'QADAM10' && !hasRetailItems) {
      setPromoFeedback('QADAM10 applies to single-pair retail orders.');
    } else {
      setAppliedPromo('');
      setPromoFeedback('Promo code not recognized. Try QADAM10 for retail orders.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const order = placeOrder({
      ...form,
      items: [...cart],
      subtotal: cartSubtotal,
      discount,
      shipping,
      total,
      promoCode: appliedPromo || undefined,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-[#F3F3F3] rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#8E1025] mx-auto" strokeWidth={1.6} />
          <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025]">
            Order Confirmed
          </p>
          <h1 className="font-display text-[38px] font-bold uppercase leading-none text-[#242424]">
            Thank you, {confirmedOrder.customerName.split(' ')[0]}
          </h1>
          <p className="text-[14px] text-[#555555]">
            Order <span className="font-semibold text-[#242424] tabular-nums">#{confirmedOrder.orderNumber}</span> is confirmed and preparing shipment to {confirmedOrder.city}.
          </p>

          <div className="bg-white rounded-xl p-5 mt-6 text-left space-y-3 text-[13px]">
            <div className="flex justify-between pb-2.5 border-b border-black/8">
              <span className="text-[#777777]">Payment Method</span>
              <span className="font-medium uppercase">{confirmedOrder.paymentMethod.replace('_', ' ')}</span>
            </div>
            {confirmedOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4">
                <span className="text-[#242424]">
                  {item.quantity} × {item.name} ({item.size})
                </span>
                <span className="font-medium tabular-nums">
                  {formatPKR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-black/10 text-[15px] font-semibold text-[#242424]">
              <span>Total Payable</span>
              <span className="tabular-nums text-[#8E1025]">{formatPKR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="px-6 py-2.5 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[13px] font-medium"
            >
              Track Order in Account
            </Link>
            <Link
              to="/"
              className="px-6 py-2.5 rounded-full bg-white border border-black/15 text-[#242424] text-[13px] font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase text-[#242424]">
          Your Bag is Empty
        </h1>
        <p className="text-[14px] text-[#777777] mt-2 mb-6">
          Add sneakers, formal leather shoes, or a wholesale carton before checking out.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3 rounded-full bg-[#8E1025] text-white text-[14px] font-medium"
        >
          Shop Footwear
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      <div className="pb-8 border-b border-black/8">
        <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
          Nationwide Delivery
        </p>
        <h1 className="font-display text-[40px] sm:text-[48px] font-bold uppercase leading-none text-[#242424]">
          Checkout
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start"
      >
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <h2 className="text-[18px] font-semibold text-[#242424]">1. Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="Muhammad Usman"
                  className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={form.customerPhone}
                  onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))}
                  placeholder="name@example.pk"
                  className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                  Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="House / Street / Block / Sector"
                  className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] focus:border-[#8E1025] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#555555] mb-1.5">
                  City *
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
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
                  Postal Code
                </label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                  placeholder="54000"
                  className="w-full h-11 px-3.5 rounded-lg border border-black/15 text-[14px] tabular-nums focus:border-[#8E1025] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-[18px] font-semibold text-[#242424]">2. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { id: 'cod', title: 'Cash on Delivery', desc: 'Pay courier on delivery' },
                  { id: 'jazzcash', title: 'JazzCash', desc: 'Mobile wallet verification' },
                  { id: 'easypaisa', title: 'EasyPaisa', desc: 'Instant mobile transfer' },
                  { id: 'bank_transfer', title: 'Bank Transfer', desc: 'Direct IBFT for bulk/retail' },
                ] as const
              ).map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, paymentMethod: method.id }))}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    form.paymentMethod === method.id
                      ? 'border-[#8E1025] bg-[#8E1025]/5'
                      : 'border-black/15 hover:border-[#242424]'
                  }`}
                >
                  <p className="text-[14px] font-semibold text-[#242424]">{method.title}</p>
                  <p className="text-[12px] text-[#777777] mt-0.5">{method.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 p-7 rounded-2xl bg-[#F3F3F3] space-y-5 lg:sticky lg:top-24">
          <h2 className="text-[18px] font-semibold text-[#242424]">Order Summary</h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3.5">
                <div className="w-16 h-14 rounded-lg bg-white overflow-hidden shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    style={item.imageFilter ? { filter: item.imageFilter } : undefined}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#242424] truncate">{item.name}</p>
                  <p className="text-[12px] text-[#777777]">
                    {item.quantity} × {item.size}
                    {item.orderType === 'wholesale' && ' · Wholesale'}
                  </p>
                </div>
                <span className="text-[13px] font-semibold tabular-nums">
                  {formatPKR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo code */}
          <div className="pt-4 border-t border-black/10 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (try QADAM10)"
                className="flex-1 h-10 px-3.5 rounded-full bg-white text-[13px] focus:outline-none border border-black/10"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="px-5 h-10 rounded-full bg-[#242424] text-white text-[13px] font-medium cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoFeedback && (
              <p className="text-[12px] text-[#8E1025] px-1">{promoFeedback}</p>
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-black/10 text-[14px]">
            <div className="flex justify-between">
              <span className="text-[#555555]">Subtotal</span>
              <span className="tabular-nums font-medium">{formatPKR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#8E1025]">
                <span>Promo Discount ({appliedPromo})</span>
                <span className="tabular-nums font-medium">−{formatPKR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#555555]">Shipping</span>
              <span className="tabular-nums font-medium">
                {shipping === 0 ? 'Free' : formatPKR(shipping)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-black/10 text-[18px] font-semibold text-[#242424]">
              <span>Total</span>
              <span className="tabular-nums text-[#8E1025]">{formatPKR(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium transition-colors cursor-pointer"
          >
            Place Order · {formatPKR(total)}
          </button>
        </aside>
      </form>
    </main>
  );
};
