export type ProductCategory = "floral" | "oud" | "citrus" | "oriental" | "fresh" | "gift_set";
export type CurrencyCode = "IDR" | "USD" | "EUR" | "SGD";
export type SortOption = "featured" | "price_asc" | "price_desc" | "newest";
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  price: number;
  compare_at_price?: number;
  stock: number;
  category: ProductCategory;
  size: string;
  sku?: string;
  image_url: string;
  images?: string[];
  featured?: boolean;
  active?: boolean;
  notes_top?: string;
  notes_heart?: string;
  notes_base?: string;
  created_at?: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
  size: string;
  slug: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  shipping_amount: number;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_province: string;
  shipping_postal: string;
  payment_method: string;
  payment_reference?: string;
  notes?: string;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  product_name: string;
  product_image?: string;
  size: string;
}

export interface CheckoutFormData {
  full_name: string;
  phone: string;
  email: string;
  address_line1: string;
  city: string;
  province: string;
  postal_code: string;
  notes?: string;
  payment_method: "bank_transfer" | "ewallet" | "card" | "razorpay" | "cod";
}

export interface ProductFilters {
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: SortOption;
  search?: string;
}