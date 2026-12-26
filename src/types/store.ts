export type Audience = 'men' | 'women' | 'kids';
export type FootwearCategory = 'sneakers' | 'sports' | 'formal' | 'casual';
export type OriginType = 'local' | 'international';
export type OrderStatus = 'confirmed' | 'preparing' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
export type UserRole = 'customer' | 'admin';

export interface Colorway {
  name: string;
  hex: string;
  imageFilter?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  brandSlug: string;
  audience: Audience;
  category: FootwearCategory;
  origin: OriginType;
  originLabel: string;
  retailPrice: number;
  wholesalePrice: number;
  moqPairs: number;
  sizes: string[];
  colorways: Colorway[];
  image: string;
  imageFilter?: string;
  description: string;
  upperMaterial: string;
  soleMaterial: string;
  weightGrams: number;
  featured?: boolean;
  tag?: string;
  stock: number;
  rating: number;
  reviewCount: number;
  active: boolean;
}

export interface Brand {
  slug: string;
  name: string;
  origin: OriginType;
  originCity: string;
  tagline: string;
  specialty: string;
}

export interface CartItem {
  id: string; // composite key: productId + colorway + size + orderType
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  imageFilter?: string;
  orderType: 'retail' | 'wholesale';
  colorway: string;
  size: string;
  unitPrice: number;
  quantity: number;
  moq?: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string;
}

export interface WholesaleInquiry {
  id: string;
  createdAt: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  buyerType: 'retailer' | 'reseller' | 'distributor';
  estimatedPairs: number;
  notes: string;
  status: 'new' | 'reviewing' | 'quoted' | 'approved';
}
