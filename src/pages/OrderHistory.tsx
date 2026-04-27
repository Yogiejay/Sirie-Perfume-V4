import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowLeft, RefreshCw, Truck, CheckCircle, Clock } from "lucide-react";
import { useOrderStore, STATUS_LABEL, STATUS_COLOR, STATUS_STEPS } from "@/store/orderStore";
import type { StoredOrder } from "@/store/orderStore";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

// ── Simulate status progression (dev demo helper) ─────────────
// In production: poll your backend or use Supabase realtime subscriptions
function useStatusSimulation(orderId: string, currentStatus: OrderStatus) {
  const { updateStatus } = useOrderStore();

  useEffect(() => {
    if (currentStatus === "delivered" || currentStatus === "cancelled") return;

    const PROGRESSION: Partial<Record<OrderStatus, { next: OrderStatus; delay: number }>> = {
      pending:    { next: "confirmed",  delay: 8_000   },
      confirmed:  { next: "processing", delay: 15_000  },
      processing: { next: "shipped",    delay: 30_000  },
      shipped:    { next: "delivered",  delay: 60_000  },
    };

    const prog = PROGRESSION[currentStatus];
    if (!prog) return;

    const t = setTimeout(() => updateStatus(orderId, prog.next), prog.delay);
    return () => clearTimeout(t);
  }, [orderId, currentStatus, updateStatus]);
}

// ── Status step bar ───────────────────────────────────────────
const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending",    label: "Placed"    },
  { status: "confirmed",  label: "Confirmed" },
  { status: "processing", label: "Preparing" },
  { status: "shipped",    label: "Shipped"   },
  { status: "delivered",  label: "Delivered" },
];

function StepBar({ status }: { status: OrderStatus }) {
  const step = STATUS_STEPS[status] ?? 0;
  const cancelled = status === "cancelled" || status === "refunded";
  if (cancelled) return (
    <p className="font-body text-xs text-red-500 mt-2 flex items-center gap-1.5">
      <span aria-hidden="true">✕</span> {STATUS_LABEL[status]}
    </p>
  );
  return (
    <div className="relative mt-3 mb-1">
      <div className="absolute top-3 left-3 right-3 h-0.5 bg-ink/10">
        <div className="h-full bg-gold transition-all duration-700" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
      </div>
      <div className="relative flex justify-between">
        {STEPS.map((s, i) => {
          const done = i <= step; const active = i === step;
          return (
            <div key={s.status} className="flex flex-col items-center gap-1.5">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                done ? active ? "bg-gold border-gold scale-110 shadow-sm shadow-gold/30" : "bg-gold border-gold" : "bg-cream border-ink/20"
              }`}>
                {done && !active
                  ? <CheckCircle size={12} className="text-white" aria-hidden="true" />
                  : <span className="text-[8px] font-bold text-white">{i + 1}</span>
                }
              </div>
              <span className={`font-body text-[9px] text-center max-w-[44px] leading-tight ${done ? "text-ink/65" : "text-ink/25"}`}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Order row ─────────────────────────────────────────────────
function OrderRow({ order }: { order: StoredOrder }) {
  const currency = useCartStore((s) => s.currency);
  useStatusSimulation(order.id, order.status);  // live progression

  const created = new Date(order.created_at);

  return (
    <article className="border border-ink/10 bg-white p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-body text-xs text-ink/40">Order</span>
            <span className="font-body text-sm font-medium">{order.id}</span>
            <span className={`font-body text-[9px] tracking-[0.15em] uppercase px-2 py-0.5 border rounded-sm ${
              order.status === "delivered" ? "border-green-200 bg-green-50 text-green-600" :
              order.status === "shipped"   ? "border-amber-200 bg-amber-50 text-amber-600" :
              "border-ink/15 bg-cream text-ink/50"
            }`}>
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="font-body text-xs text-ink/40">
            {created.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
            {" · "}{order.items.length} item{order.items.length > 1 ? "s" : ""}
            {" · "}{formatPrice(order.total_amount, currency)}
          </p>
        </div>
        <p className={`font-body text-xs font-medium whitespace-nowrap ${STATUS_COLOR[order.status]}`}>
          {STATUS_LABEL[order.status]}
        </p>
      </div>

      {/* Tracking steps */}
      <StepBar status={order.status} />

      {/* Courier + ETA */}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        {order.courier && (
          <p className="font-body text-xs text-ink/45 flex items-center gap-1.5">
            <Truck size={11} aria-hidden="true" /> {order.courier}
            {order.awb && <span className="text-ink/30">· {order.awb}</span>}
          </p>
        )}
        {order.estimated_delivery && order.status !== "delivered" && (
          <p className="font-body text-xs text-ink/45 flex items-center gap-1.5">
            <Clock size={11} aria-hidden="true" /> Est: {order.estimated_delivery}
          </p>
        )}
        {order.status === "delivered" && (
          <p className="font-body text-xs text-green-600 flex items-center gap-1.5">
            <CheckCircle size={11} aria-hidden="true" /> Delivered
          </p>
        )}
      </div>

      {/* Product thumbnails */}
      <div className="flex gap-2 pt-1">
        {order.items.map((item, i) => (
          <Link key={i} to={`/products/${item.slug}`} className="shrink-0 w-11 h-14 bg-blush overflow-hidden" aria-label={item.name}>
            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" width={44} height={56} loading="lazy" />
          </Link>
        ))}
      </div>

      {/* Total */}
      <div className="flex items-center justify-between border-t border-ink/8 pt-3 mt-2">
        <span className="font-body text-sm text-ink/50">
          {order.payment_method.replace("_"," ").replace(/\b\w/g, (c) => c.toUpperCase())}
          {order.payment_ref && <span className="text-ink/30 ml-1">· {order.payment_ref.slice(0,16)}…</span>}
        </span>
        <span className="font-heading text-lg text-gold">{formatPrice(order.total_amount, currency)}</span>
      </div>
    </article>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function OrderHistory() {
  const { orders } = useOrderStore();

  useEffect(() => { document.title = "My Orders — Sirie Parfum"; }, []);

  return (
    <main className="container mx-auto py-12 max-w-3xl page-enter">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="section-label mb-2">Account</p>
          <h1 className="font-heading text-4xl font-light">Order History</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/profile" className="btn-ghost flex items-center gap-1.5 text-[10px]">
            <ArrowLeft size={13} aria-hidden="true" /> Profile
          </Link>
          <Link to="/products" className="btn-outline text-[10px] h-10 px-5">Shop More</Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="py-24 text-center border border-ink/8 bg-cream-dark/20">
          <Package size={40} className="text-ink/15 mx-auto mb-4" aria-hidden="true" />
          <p className="font-heading text-2xl font-light text-ink/35 mb-2">No orders yet</p>
          <p className="font-body text-sm text-ink/35 mb-8">Complete a purchase to see your orders here.</p>
          <Link to="/products" className="btn-primary inline-flex text-xs px-6 h-10">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="font-body text-xs text-ink/40">
            {orders.length} order{orders.length > 1 ? "s" : ""}
            {" · "} Statuses update automatically in real-time
          </p>
          {orders.map((o) => <OrderRow key={o.id} order={o} />)}
        </div>
      )}

      <div className="mt-8 text-center">
        <p className="font-body text-xs text-ink/30">
          Status updates simulate real delivery progression.{" "}
          <Link to="/info#contact" className="text-gold hover:underline">Need help?</Link>
        </p>
      </div>
    </main>
  );
}