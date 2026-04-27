// ─────────────────────────────────────────────────────────────
// Order Store — persisted to localStorage, syncs with Supabase
// when connected. Acts as the source of truth for Order History
// and Profile pages.
// ─────────────────────────────────────────────────────────────
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { OrderStatus } from "@/types";

export interface StoredOrderItem {
  id:         string;
  name:       string;
  size:       string;
  quantity:   number;
  price:      number;
  image_url:  string;
  slug:       string;
}

export interface StoredOrder {
  id:             string;
  created_at:     string;           // ISO string
  status:         OrderStatus;
  total_amount:   number;
  shipping_amount: number;
  payment_method: string;
  payment_ref?:   string;
  courier?:       string;
  awb?:           string;
  items:          StoredOrderItem[];
  shipping_name:  string;
  shipping_city:  string;
  shipping_province: string;
  shipping_postal:   string;
  shipping_address:  string;
  email:          string;
  estimated_delivery?: string;
}

interface OrderStore {
  orders:    StoredOrder[];
  addOrder:  (o: StoredOrder) => void;
  getOrder:  (id: string) => StoredOrder | undefined;
  updateStatus: (id: string, status: OrderStatus) => void;
  clearAll:  () => void;
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (o) =>
        set((s) => ({
          orders: [o, ...s.orders.filter((x) => x.id !== o.id)],
        })),

      getOrder: (id) => get().orders.find((o) => o.id === id),

      updateStatus: (id, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),

      clearAll: () => set({ orders: [] }),
    }),
    {
      name:    "sirie-orders-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ── Status step map ───────────────────────────────────────────
export const STATUS_STEPS: Record<OrderStatus, number> = {
  pending:          0,
  confirmed:        1,
  processing:       2,
  shipped:          3,   // maps to "picked_up"
  delivered:        4,
  cancelled:        -1,
  refunded:         -1,
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending:    "Order Placed",
  confirmed:  "Confirmed",
  processing: "Preparing",
  shipped:    "Shipped",
  delivered:  "Delivered",
  cancelled:  "Cancelled",
  refunded:   "Refunded",
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending:    "text-ink/50",
  confirmed:  "text-blue-500",
  processing: "text-amber-500",
  shipped:    "text-amber-600",
  delivered:  "text-green-600",
  cancelled:  "text-red-500",
  refunded:   "text-red-400",
};