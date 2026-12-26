import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#242424] text-white mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-1 space-y-3">
            <Link
              to="/"
              className="font-display text-3xl font-bold tracking-[0.06em] uppercase text-white inline-block"
            >
              Qadam
            </Link>
            <p className="text-[13px] leading-relaxed text-white/70 max-w-xs">
              Locally crafted Pakistani leather shoes, athletic sneakers, and verified international brands — retail and wholesale nationwide.
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold tracking-[0.06em] uppercase text-white/90 mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-[14px] text-white/70">
              <li><Link to="/men" className="hover:text-white transition-colors">Men&apos;s Footwear</Link></li>
              <li><Link to="/women" className="hover:text-white transition-colors">Women&apos;s Footwear</Link></li>
              <li><Link to="/kids" className="hover:text-white transition-colors">Kids&apos; Footwear</Link></li>
              <li><Link to="/brands" className="hover:text-white transition-colors">All Brands</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold tracking-[0.06em] uppercase text-white/90 mb-4">
              Trade &amp; Orders
            </h3>
            <ul className="space-y-2.5 text-[14px] text-white/70">
              <li><Link to="/wholesale" className="hover:text-white transition-colors">Wholesale Portal</Link></li>
              <li><Link to="/wholesale#quote-form" className="hover:text-white transition-colors">Request Bulk Quote</Link></li>
              <li><Link to="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">Order History</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold tracking-[0.06em] uppercase text-white/90 mb-4">
              Delivery &amp; Payments
            </h3>
            <ul className="space-y-2.5 text-[14px] text-white/70">
              <li>Cash on Delivery (All Pakistan)</li>
              <li>JazzCash &amp; EasyPaisa Transfer</li>
              <li>Free Shipping over Rs. 8,000</li>
              <li>14-Day Size Exchange</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-white/55">
          <p>© {new Date().getFullYear()} Qadam Footwear. All rights reserved.</p>
          <p>Lahore · Rawalpindi · Sialkot · Karachi</p>
        </div>
      </div>
    </footer>
  );
};
