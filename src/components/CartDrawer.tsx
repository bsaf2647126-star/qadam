import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatPKR } from '../lib/format';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    cartSubtotal,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPercent = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-black/8">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8E1025]" strokeWidth={1.8} />
            <h2 className="text-[18px] font-semibold text-[#242424]">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full hover:bg-[#F3F3F3] flex items-center justify-center text-[#242424] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3.5 bg-[#F3F3F3] text-[12px] text-[#242424]">
          {remainingForFreeShipping > 0 ? (
            <p className="mb-2">
              Add <span className="font-semibold tabular-nums">{formatPKR(remainingForFreeShipping)}</span> more for free nationwide shipping.
            </p>
          ) : (
            <p className="mb-2 font-medium text-[#8E1025]">
              Your order qualifies for free nationwide shipping.
            </p>
          )}
          <div className="h-1.5 w-full bg-black/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#8E1025] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#777777]/50 mb-4" strokeWidth={1.4} />
              <p className="text-[16px] font-semibold text-[#242424] mb-1">Your bag is empty</p>
              <p className="text-[13px] text-[#777777] mb-6 max-w-[240px]">
                Explore locally manufactured Pakistani footwear and international sneakers.
              </p>
              <Link
                to="/men"
                onClick={() => setCartOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[13px] font-medium transition-colors"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4 pb-5 border-b border-black/8 last:border-b-0">
                <div className="w-24 h-20 rounded-lg bg-[#F3F3F3] overflow-hidden shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    style={item.imageFilter ? { filter: item.imageFilter } : undefined}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-[14px] font-semibold text-[#242424] hover:text-[#8E1025] truncate"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#777777] hover:text-[#8E1025] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[12px] text-[#777777] mt-0.5">
                    {item.brand} · {item.colorway} · {item.size}
                    {item.orderType === 'wholesale' && ' · Wholesale'}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-black/15 rounded-full">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.id,
                            item.quantity - (item.orderType === 'wholesale' ? 6 : 1)
                          )
                        }
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#242424] hover:text-[#8E1025] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-[13px] font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.id,
                            item.quantity + (item.orderType === 'wholesale' ? 6 : 1)
                          )
                        }
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#242424] hover:text-[#8E1025] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-[14px] font-semibold text-[#242424] tabular-nums">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-black/8 space-y-4 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-[#777777]">Subtotal</span>
              <span className="text-[18px] font-semibold text-[#242424] tabular-nums">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <p className="text-[12px] text-[#777777]">
              Cash on Delivery, JazzCash, EasyPaisa &amp; Bank Transfer accepted at checkout.
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className="w-full py-3 rounded-full bg-[#8E1025] hover:bg-[#C5263E] text-white text-[14px] font-medium text-center transition-colors"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-full py-2.5 rounded-full border border-black/15 text-[#242424] hover:border-[#242424] text-[13px] font-medium transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
