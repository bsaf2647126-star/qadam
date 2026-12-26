import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatOrderDate, formatPKR } from '../lib/format';
import { OrderStatus, WholesaleInquiry } from '../types/store';

const STATUS_OPTIONS: OrderStatus[] = [
  'confirmed',
  'preparing',
  'dispatched',
  'delivered',
  'cancelled',
];

const INQUIRY_STATUSES: WholesaleInquiry['status'][] = [
  'new',
  'reviewing',
  'quoted',
  'approved',
];

export const AccountPage: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    orders,
    inquiries,
    products,
    updateOrderStatus,
    updateInquiryStatus,
    toggleProductActive,
    updateProductStock,
  } = useStore();

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      <div className="pb-8 border-b border-black/8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#8E1025] mb-2">
            {activeRole === 'admin' ? 'Administrator Workspace' : 'Customer & Trade Portal'}
          </p>
          <h1 className="font-display text-[40px] sm:text-[48px] font-bold uppercase leading-none text-[#242424]">
            {activeRole === 'admin' ? 'Store Operations' : 'Orders & Quotes'}
          </h1>
        </div>

        {/* Role preview switcher matching customer/admin RBAC model */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#F3F3F3] rounded-full self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveRole('customer')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
              activeRole === 'customer'
                ? 'bg-[#242424] text-white'
                : 'text-[#555555] hover:text-[#242424]'
            }`}
          >
            Customer View
          </button>
          <button
            type="button"
            onClick={() => setActiveRole('admin')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
              activeRole === 'admin'
                ? 'bg-[#8E1025] text-white'
                : 'text-[#555555] hover:text-[#242424]'
            }`}
          >
            Admin Console
          </button>
        </div>
      </div>

      {activeRole === 'admin' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-8">
          <div className="p-5 rounded-xl bg-[#F3F3F3]">
            <p className="text-[12px] text-[#777777]">Order Revenue</p>
            <p className="text-[26px] font-semibold text-[#242424] tabular-nums mt-1">
              {formatPKR(totalRevenue)}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#F3F3F3]">
            <p className="text-[12px] text-[#777777]">Total Orders</p>
            <p className="text-[26px] font-semibold text-[#242424] tabular-nums mt-1">
              {orders.length}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#F3F3F3]">
            <p className="text-[12px] text-[#777777]">Wholesale Inquiries</p>
            <p className="text-[26px] font-semibold text-[#242424] tabular-nums mt-1">
              {inquiries.length}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#F3F3F3]">
            <p className="text-[12px] text-[#777777]">Active SKUs</p>
            <p className="text-[26px] font-semibold text-[#242424] tabular-nums mt-1">
              {products.filter((p) => p.active).length} / {products.length}
            </p>
          </div>
        </section>
      )}

      {/* Orders Table / List */}
      <section className="pt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-[28px] font-bold uppercase text-[#242424]">
            {activeRole === 'admin' ? 'All Orders' : 'Your Orders'}
          </h2>
          <Link to="/shop" className="text-[13px] font-medium text-[#8E1025] hover:underline">
            Browse Footwear
          </Link>
        </div>

        <div className="overflow-x-auto border border-black/10 rounded-2xl">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F3F3F3] text-[#555555]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Order</th>
                <th className="py-3.5 px-4 font-medium">Date</th>
                <th className="py-3.5 px-4 font-medium">Customer &amp; City</th>
                <th className="py-3.5 px-4 font-medium">Items</th>
                <th className="py-3.5 px-4 font-medium text-right">Total</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F3F3F3]/40">
                  <td className="py-4 px-4 font-semibold text-[#242424] tabular-nums whitespace-nowrap">
                    #{order.orderNumber}
                  </td>
                  <td className="py-4 px-4 text-[#777777] whitespace-nowrap">
                    {formatOrderDate(order.createdAt)}
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-medium text-[#242424]">{order.customerName}</p>
                    <p className="text-[12px] text-[#777777]">{order.city} · {order.paymentMethod.toUpperCase()}</p>
                  </td>
                  <td className="py-4 px-4 text-[#555555]">
                    {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                  </td>
                  <td className="py-4 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                    {formatPKR(order.total)}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {activeRole === 'admin' ? (
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="h-8 px-2.5 rounded-lg border border-black/15 text-[12px] font-medium capitalize bg-white cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="capitalize font-medium text-[#8E1025]">
                        {order.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Wholesale Inquiries */}
      <section className="pt-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-[28px] font-bold uppercase text-[#242424]">
            Wholesale Inquiries
          </h2>
          <Link to="/wholesale#quote-form" className="text-[13px] font-medium text-[#8E1025] hover:underline">
            New Quote Request
          </Link>
        </div>

        <div className="overflow-x-auto border border-black/10 rounded-2xl">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F3F3F3] text-[#555555]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Business</th>
                <th className="py-3.5 px-4 font-medium">City &amp; Type</th>
                <th className="py-3.5 px-4 font-medium text-right">Pairs</th>
                <th className="py-3.5 px-4 font-medium">Notes</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8">
              {inquiries.map((inq) => (
                <tr key={inq.id} className="hover:bg-[#F3F3F3]/40">
                  <td className="py-4 px-4">
                    <p className="font-semibold text-[#242424]">{inq.companyName}</p>
                    <p className="text-[12px] text-[#777777]">{inq.contactName} · {inq.phone}</p>
                  </td>
                  <td className="py-4 px-4 capitalize text-[#555555] whitespace-nowrap">
                    {inq.city} · {inq.buyerType}
                  </td>
                  <td className="py-4 px-4 text-right font-semibold tabular-nums">
                    {inq.estimatedPairs}
                  </td>
                  <td className="py-4 px-4 text-[#555555] max-w-xs truncate">
                    {inq.notes || '—'}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {activeRole === 'admin' ? (
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value as WholesaleInquiry['status'])
                        }
                        className="h-8 px-2.5 rounded-lg border border-black/15 text-[12px] font-medium capitalize bg-white cursor-pointer"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="capitalize font-medium text-[#242424]">{inq.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Admin Inventory Management */}
      {activeRole === 'admin' && (
        <section className="pt-14">
          <h2 className="font-display text-[28px] font-bold uppercase text-[#242424] mb-6">
            Catalog Inventory
          </h2>
          <div className="overflow-x-auto border border-black/10 rounded-2xl">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#F3F3F3] text-[#555555]">
                <tr>
                  <th className="py-3.5 px-4 font-medium">SKU</th>
                  <th className="py-3.5 px-4 font-medium">Product</th>
                  <th className="py-3.5 px-4 font-medium">Origin</th>
                  <th className="py-3.5 px-4 font-medium text-right">Retail</th>
                  <th className="py-3.5 px-4 font-medium text-right">Stock</th>
                  <th className="py-3.5 px-4 font-medium text-right">Visibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#F3F3F3]/40">
                    <td className="py-3.5 px-4 font-mono text-[12px] text-[#777777] whitespace-nowrap">
                      {product.sku}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#242424]">{product.name}</p>
                      <p className="text-[12px] text-[#777777]">{product.brand}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#555555] whitespace-nowrap">
                      {product.originLabel}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium tabular-nums whitespace-nowrap">
                      {formatPKR(product.retailPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <input
                        type="number"
                        min={0}
                        value={product.stock}
                        onChange={(e) =>
                          updateProductStock(product.id, Number(e.target.value) || 0)
                        }
                        aria-label={`Stock for ${product.name}`}
                        className="w-20 h-8 px-2 rounded-lg border border-black/15 text-right tabular-nums bg-white"
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleProductActive(product.id)}
                        className={`px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                          product.active
                            ? 'bg-[#242424] text-white'
                            : 'bg-[#F3F3F3] text-[#777777]'
                        }`}
                      >
                        {product.active ? 'Published' : 'Hidden'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
};
