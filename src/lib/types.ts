export type ProductColor = { name: string; hex: string };
export type ProductOptions = { sizes: string[]; colors: ProductColor[] };

export type Product = {
  id: string;
  name_en: string;
  slug: string;
  description_en: string;
  price: number;
  compare_at_price?: number | null;
  category: string;
  collection: string;
  stock: number;
  options?: ProductOptions;
  images: string[];
  featured: boolean;
  /** Unlisted products keep their own page but are left out of the home and shop pages. */
  listed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type DeliveryZone = 'inside' | 'outside';

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
  colorHex?: string;
};

export type ActivePromo = { code: string; discount: number };

export type RecentOrder = {
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  activePromo: ActivePromo | null;
  whatsappUrl?: string;
  image?: string;
};

export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  image: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unit_price: number;
};

export type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  area: DeliveryZone;
  subtotal: number;
  discount_amount: number;
  promo_code: string | null;
  shipping_cost: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

export type PromoCode = {
  id: string;
  code: string;
  discount_percentage: number;
  active: boolean;
  usage_count: number;
  max_uses: number | null;
  expires_at: string | null;
  created_at: string;
};
