import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_INQUIRIES, INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/catalog';
import {
  CartItem,
  OrderRecord,
  OrderStatus,
  Product,
  UserRole,
  WholesaleInquiry,
} from '../types/store';

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  orders: OrderRecord[];
  inquiries: WholesaleInquiry[];
  cartOpen: boolean;
  searchOpen: boolean;
  activeRole: UserRole;
  toastMessage: string | null;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveRole: (role: UserRole) => void;
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  placeOrder: (order: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt' | 'status'>) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  submitInquiry: (inquiry: Omit<WholesaleInquiry, 'id' | 'createdAt' | 'status'>) => WholesaleInquiry;
  updateInquiryStatus: (id: string, status: WholesaleInquiry['status']) => void;
  toggleProductActive: (productId: string) => void;
  updateProductStock: (productId: string, stock: number) => void;
  cartCount: number;
  cartSubtotal: number;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  cart: 'qadam_cart_v1',
  orders: 'qadam_orders_v1',
  inquiries: 'qadam_inquiries_v1',
  products: 'qadam_products_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [inquiries, setInquiries] = useState<WholesaleInquiry[]>(() =>
    readStorage<WholesaleInquiry[]>(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES)
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore
    }
  }, [products]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const addToCart = (item: Omit<CartItem, 'id'>) => {
    const id = `${item.productId}-${item.colorway}-${item.size}-${item.orderType}`;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === id ? { ...entry, quantity: entry.quantity + item.quantity } : entry
        );
      }
      return [...prev, { ...item, id }];
    });
    showToast(
      item.orderType === 'wholesale'
        ? `Added ${item.quantity} pairs (wholesale) to bag`
        : `Added ${item.name} (${item.size}) to bag`
    );
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((entry) => {
          if (entry.id !== id) return entry;
          const minQty = entry.orderType === 'wholesale' ? entry.moq ?? 12 : 1;
          return { ...entry, quantity: Math.max(minQty, quantity) };
        })
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearCart = () => setCart([]);

  const placeOrder = (
    payload: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt' | 'status'>
  ): OrderRecord => {
    const nextNumber = 1042 + orders.length;
    const newOrder: OrderRecord = {
      ...payload,
      id: `ord-${Date.now()}`,
      orderNumber: `QD-${nextNumber}`,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Update product stock counts locally
    setProducts((prev) =>
      prev.map((product) => {
        const bought = payload.items
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (bought <= 0) return product;
        return { ...product, stock: Math.max(0, product.stock - bought) };
      })
    );

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order updated to ${status}`);
  };

  const submitInquiry = (
    inquiry: Omit<WholesaleInquiry, 'id' | 'createdAt' | 'status'>
  ): WholesaleInquiry => {
    const record: WholesaleInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    setInquiries((prev) => [record, ...prev]);
    showToast('Wholesale quote request submitted');
    return record;
  };

  const updateInquiryStatus = (id: string, status: WholesaleInquiry['status']) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    showToast(`Inquiry marked ${status}`);
  };

  const toggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, active: !p.active } : p))
    );
  };

  const updateProductStock = (productId: string, stock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, stock) } : p))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        orders,
        inquiries,
        cartOpen,
        searchOpen,
        activeRole,
        toastMessage,
        setCartOpen,
        setSearchOpen,
        setActiveRole,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        submitInquiry,
        updateInquiryStatus,
        toggleProductActive,
        updateProductStock,
        cartCount,
        cartSubtotal,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
