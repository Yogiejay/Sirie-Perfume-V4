import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User, Package, MapPin, Settings, LogOut, ChevronDown,
  ChevronUp, Clock, Truck, CheckCircle, AlertCircle,
  Camera, Star, Heart, ShoppingBag,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useOrderStore, STATUS_LABEL, STATUS_COLOR, STATUS_STEPS } from "@/store/orderStore";
import type { StoredOrder } from "@/store/orderStore";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────
// Tracking progress bar
// ─────────────────────────────────────────────────────────────
const TRACK_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending",    label: "Placed"    },
  { status: "confirmed",  label: "Confirmed" },
  { status: "processing", label: "Preparing" },
  { status: "shipped",    label: "Shipped"   },
  { status: "delivered",  label: "Delivered" },
];

function TrackingBar({ status }: { status: OrderStatus }) {
  const step = STATUS_STEPS[status] ?? 0;
  const cancelled = status === "cancelled" || status === "refunded";

  if (cancelled) {
    return (
      <div className="flex items-center gap-1.5 text-red-500 font-body text-xs">
        <AlertCircle size={13} aria-hidden="true" />
        {STATUS_LABEL[status]}
      </div>
    );
  }

  return (
    <div className="relative mt-3">
      {/* Line */}
      <div className="absolute top-3 left-3 right-3 h-0.5 bg-ink/10">
        <div
          className="h-full bg-gold transition-all duration-700 ease-out"
          style={{ width: step === 0 ? "0%" : `${(step / (TRACK_STEPS.length - 1)) * 100}%` }}
        />
      </div>
      {/* Steps */}
      <div className="relative flex justify-between">
        {TRACK_STEPS.map((s, i) => {
          const done   = i <= step;
          const active = i === step;
          return (
            <div key={s.status} className="flex flex-col items-center gap-1.5">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                done
                  ? active
                    ? "bg-gold border-gold shadow-sm shadow-gold/30 scale-110"
                    : "bg-gold border-gold"
                  : "bg-cream border-ink/20"
              }`}>
                {done && !active
                  ? <CheckCircle size={12} className="text-white" aria-hidden="true" />
                  : <span className="text-[8px] font-bold text-white">{i + 1}</span>
                }
              </div>
              <span className={`font-body text-[9px] text-center leading-tight max-w-[48px] ${done ? "text-ink/70" : "text-ink/30"}`}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Single order card (collapsible)
// ─────────────────────────────────────────────────────────────
function OrderCard({ order }: { order: StoredOrder }) {
  const [open, setOpen] = useState(false);
  const currency = useCartStore((s) => s.currency);
  const created  = new Date(order.created_at);

  return (
    <article className="border border-ink/10 bg-white overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left px-5 py-4 hover:bg-cream/50 transition-colors flex items-start justify-between gap-4"
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-body text-xs text-ink/40">Order</span>
            <span className="font-body text-sm font-medium text-ink truncate">{order.id}</span>
            <span className={`font-body text-[9px] tracking-[0.15em] uppercase px-2 py-0.5 border rounded-sm ${
              order.status === "delivered"
                ? "border-green-200 bg-green-50 text-green-600"
                : order.status === "shipped"
                ? "border-amber-200 bg-amber-50 text-amber-600"
                : order.status === "cancelled" || order.status === "refunded"
                ? "border-red-200 bg-red-50 text-red-500"
                : "border-ink/15 bg-cream text-ink/50"
            }`}>
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="font-body text-xs text-ink/40">
            {created.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
            {" · "}{order.items.length} item{order.items.length > 1 ? "s" : ""}
            {" · "}{formatPrice(order.total_amount, currency)}
            {" · "}{order.payment_method.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </p>
          {/* Thumbnails */}
          <div className="flex gap-1.5 mt-2.5">
            {order.items.slice(0, 5).map((item, i) => (
              <div key={i} className="w-9 h-12 bg-blush overflow-hidden shrink-0">
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" width={36} height={48} loading="lazy" />
              </div>
            ))}
            {order.items.length > 5 && (
              <div className="w-9 h-12 bg-cream border border-ink/10 flex items-center justify-center shrink-0">
                <span className="font-body text-[9px] text-ink/40">+{order.items.length - 5}</span>
              </div>
            )}
          </div>
        </div>
        <div className="shrink-0 text-ink/40">
          {open ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </div>
      </button>

      {/* Expanded details */}
      {open && (
        <div className="border-t border-ink/8 px-5 pb-5 space-y-5">
          {/* Tracking bar */}
          <div className="pt-4">
            <p className="font-body text-[9px] tracking-[0.18em] uppercase text-ink/40 mb-3 flex items-center gap-1.5">
              <Truck size={10} aria-hidden="true" /> Delivery Status
            </p>
            <TrackingBar status={order.status} />

            {order.awb && (
              <p className="font-body text-xs text-ink/45 mt-3">
                Tracking: <span className="font-medium text-ink">{order.awb}</span>
                {order.courier && <span className="text-ink/30"> via {order.courier}</span>}
              </p>
            )}
            {order.estimated_delivery && order.status !== "delivered" && (
              <p className="font-body text-xs text-ink/45 flex items-center gap-1.5 mt-1">
                <Clock size={10} aria-hidden="true" />
                Est. delivery: <span className="font-medium">{order.estimated_delivery}</span>
              </p>
            )}
          </div>

          {/* Items */}
          <div>
            <p className="font-body text-[9px] tracking-[0.18em] uppercase text-ink/40 mb-3">Items Ordered</p>
            <ul className="space-y-2.5">
              {order.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <Link to={`/products/${item.slug}`} className="shrink-0 w-10 h-14 bg-blush overflow-hidden">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" width={40} height={56} loading="lazy" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.slug}`} className="font-body text-sm font-medium hover:text-gold transition-colors block truncate">
                      {item.name}
                    </Link>
                    <p className="font-body text-[10px] text-ink/40">{item.size} ×{item.quantity}</p>
                  </div>
                  <p className="font-heading text-sm whitespace-nowrap">{formatPrice(item.price * item.quantity, currency)}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Shipping address */}
          {order.shipping_address && (
            <div>
              <p className="font-body text-[9px] tracking-[0.18em] uppercase text-ink/40 mb-2 flex items-center gap-1.5">
                <MapPin size={10} aria-hidden="true" /> Shipping to
              </p>
              <p className="font-body text-xs text-ink/65 leading-relaxed">
                {order.shipping_name}<br />
                {order.shipping_address}<br />
                {order.shipping_city}, {order.shipping_province} {order.shipping_postal}
              </p>
            </div>
          )}

          {/* Totals */}
          <div className="border-t border-ink/8 pt-4 flex justify-between font-heading text-lg">
            <span>Total Paid</span>
            <span className="text-gold">{formatPrice(order.total_amount, currency)}</span>
          </div>

          {/* Re-order */}
          <Link to="/products" className="btn-outline w-full text-[10px] h-10 flex items-center justify-center gap-2">
            <ShoppingBag size={13} aria-hidden="true" /> Shop Again
          </Link>
        </div>
      )}
    </article>
  );
}

// ─────────────────────────────────────────────────────────────
// Profile tabs
// ─────────────────────────────────────────────────────────────
type Tab = "overview" | "orders" | "settings";

export default function Profile() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { orders }  = useOrderStore();
  const navigate    = useNavigate();
  const [tab, setTab]           = useState<Tab>("overview");
  const [editName, setEditName] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  useEffect(() => { document.title = "My Profile — Sirie Parfum"; }, []);

  // Load persisted name + avatar from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sirie-profile");
    if (saved) {
      try {
        const p = JSON.parse(saved) as { name?: string; avatar?: string };
        if (p.name) setDisplayName(p.name);
        if (p.avatar) setAvatar(p.avatar);
      } catch { /* ignore */ }
    }
  }, []);

  // Set default display name from user object
  useEffect(() => {
    if (user && !displayName) {
      const fromMeta = (user.user_metadata as { full_name?: string })?.full_name;
      setDisplayName(fromMeta || user.email?.split("@")[0] || "");
    }
  }, [user, displayName]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth", { replace: true });
    }
  }, [user, authLoading, navigate]);

  const saveProfile = (newName: string) => {
    setDisplayName(newName);
    const existing = JSON.parse(localStorage.getItem("sirie-profile") || "{}") as Record<string, string>;
    localStorage.setItem("sirie-profile", JSON.stringify({ ...existing, name: newName }));
    setEditName(false);
    toast.success("Name updated ✓");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setAvatar(dataUrl);
      const existing = JSON.parse(localStorage.getItem("sirie-profile") || "{}") as Record<string, string>;
      localStorage.setItem("sirie-profile", JSON.stringify({ ...existing, avatar: dataUrl }));
      toast.success("Avatar updated ✓");
    };
    reader.readAsDataURL(file);
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/", { replace: true });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-heading text-3xl tracking-[0.3em] text-ink/25 animate-pulse">SIRIE</p>
      </div>
    );
  }

  const memberSince = new Date(user.created_at || Date.now()).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const recentOrders = orders.slice(0, 5);
  const totalSpent   = orders.reduce((s, o) => s + o.total_amount, 0);
  const email        = user.email ?? "";

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview",  icon: <User size={14} aria-hidden="true" /> },
    { id: "orders",   label: `Orders (${orders.length})`, icon: <Package size={14} aria-hidden="true" /> },
    { id: "settings", label: "Settings",  icon: <Settings size={14} aria-hidden="true" /> },
  ];

  return (
    <main className="container mx-auto py-10 max-w-3xl page-enter">

      {/* ── Profile header ── */}
      <div className="flex items-start gap-5 mb-8 pb-8 border-b border-ink/8">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-blush border-2 border-ink/10">
            {avatar ? (
              <img src={avatar} alt={`${displayName}'s avatar`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gold/15">
                <span className="font-heading text-3xl text-gold font-light">
                  {(displayName || email)[0]?.toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            aria-label="Change avatar"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-ink text-cream flex items-center justify-center hover:bg-gold transition-colors shadow-md"
          >
            <Camera size={12} aria-hidden="true" />
          </button>
          <input
            ref={fileRef} type="file" accept="image/*"
            className="sr-only" aria-hidden="true"
            onChange={handleAvatarChange}
          />
        </div>

        {/* Name + email */}
        <div className="flex-1 min-w-0">
          {editName ? (
            <form
              onSubmit={(e) => { e.preventDefault(); saveProfile(displayName); }}
              className="flex items-center gap-2 mb-1"
            >
              <input
                type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                autoFocus className="input-luxury px-3 h-9 text-base font-heading font-light flex-1 max-w-[220px]"
                aria-label="Your name"
              />
              <button type="submit" className="btn-primary h-9 px-4 text-[10px]">Save</button>
              <button type="button" onClick={() => setEditName(false)} className="btn-ghost h-9 px-3 text-[10px]">Cancel</button>
            </form>
          ) : (
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl font-light">{displayName || "My Account"}</h1>
              <button onClick={() => setEditName(true)} aria-label="Edit name" className="text-ink/30 hover:text-gold transition-colors">
                <Settings size={14} aria-hidden="true" />
              </button>
            </div>
          )}
          <p className="font-body text-sm text-ink/50">{email}</p>
          <p className="font-body text-[10px] text-ink/35 mt-1">Member since {memberSince}</p>
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          aria-label="Sign out"
          className="btn-ghost flex items-center gap-1.5 text-[10px] text-red-400 hover:text-red-600 shrink-0"
        >
          <LogOut size={13} aria-hidden="true" /> Sign Out
        </button>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-ink/10 mb-8 gap-0" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 font-body text-[11px] tracking-[0.15em] uppercase border-b-2 transition-colors ${
              tab === t.id
                ? "border-gold text-ink"
                : "border-transparent text-ink/40 hover:text-ink"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Overview tab ── */}
      {tab === "overview" && (
        <div className="space-y-6 animate-fade-up">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Package,    value: orders.length,                         label: "Orders" },
              { icon: Star,       value: formatPrice(totalSpent, "IDR"),         label: "Total Spent" },
              { icon: Heart,      value: recentOrders.filter((o) => o.status === "delivered").length, label: "Delivered" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-cream-dark/20 border border-ink/8 p-4 text-center">
                <Icon size={18} className="text-gold mx-auto mb-2" aria-hidden="true" />
                <p className="font-heading text-xl font-light">{value}</p>
                <p className="font-body text-[10px] tracking-wide text-ink/45 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Recent orders preview */}
          {recentOrders.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50">Recent Orders</p>
                <button onClick={() => setTab("orders")} className="font-body text-[10px] text-gold hover:underline">
                  View all →
                </button>
              </div>
              <div className="space-y-3">
                {recentOrders.slice(0, 3).map((o) => (
                  <OrderCard key={o.id} order={o} />
                ))}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center border border-ink/8 bg-cream-dark/20">
              <ShoppingBag size={32} className="text-ink/15 mx-auto mb-3" aria-hidden="true" />
              <p className="font-heading text-xl font-light text-ink/35 mb-2">No orders yet</p>
              <p className="font-body text-sm text-ink/30 mb-6">Your orders will appear here once you've shopped.</p>
              <Link to="/products" className="btn-primary text-xs px-6 h-10 inline-flex">
                Explore Fragrances
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── Orders tab ── */}
      {tab === "orders" && (
        <div className="animate-fade-up">
          {orders.length === 0 ? (
            <div className="py-16 text-center border border-ink/8 bg-cream-dark/20">
              <Package size={32} className="text-ink/15 mx-auto mb-3" aria-hidden="true" />
              <p className="font-heading text-xl font-light text-ink/35 mb-2">No orders yet</p>
              <Link to="/products" className="btn-primary text-xs px-6 h-10 inline-flex mt-4">Shop Now</Link>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-body text-xs text-ink/40">{orders.length} total order{orders.length > 1 ? "s" : ""}</p>
              {orders.map((o) => <OrderCard key={o.id} order={o} />)}
            </div>
          )}
        </div>
      )}

      {/* ── Settings tab ── */}
      {tab === "settings" && (
        <div className="space-y-6 animate-fade-up">
          <section className="border border-ink/8 p-5 space-y-4">
            <h2 className="font-heading text-xl font-light">Account Details</h2>
            <div className="space-y-3">
              <div>
                <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/40 mb-1">Display Name</p>
                {editName ? (
                  <form onSubmit={(e) => { e.preventDefault(); saveProfile(displayName); }} className="flex gap-2">
                    <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                      autoFocus className="input-luxury px-3 h-10 text-sm flex-1" aria-label="Display name" />
                    <button type="submit" className="btn-primary h-10 px-4 text-[10px]">Save</button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between">
                    <p className="font-body text-base">{displayName || "—"}</p>
                    <button onClick={() => setEditName(true)} className="font-body text-[10px] text-gold hover:underline">Edit</button>
                  </div>
                )}
              </div>
              <div>
                <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/40 mb-1">Email</p>
                <p className="font-body text-base">{email}</p>
              </div>
              <div>
                <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/40 mb-1">Member Since</p>
                <p className="font-body text-base">{memberSince}</p>
              </div>
            </div>
          </section>

          <section className="border border-ink/8 p-5 space-y-3">
            <h2 className="font-heading text-xl font-light">Password</h2>
            <p className="font-body text-sm text-ink/55">
              To change your password, use the forgot password flow.
            </p>
            <Link to="/forgot-password" className="btn-outline w-full text-[10px] h-10 flex items-center justify-center">
              Reset Password via Email
            </Link>
          </section>

          <section className="border border-red-100 p-5">
            <h2 className="font-heading text-xl font-light mb-3">Sign Out</h2>
            <p className="font-body text-sm text-ink/55 mb-4">You'll need to sign in again to access your orders and profile.</p>
            <button onClick={handleSignOut} className="btn-outline w-full text-[10px] h-10 border-red-200 text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500">
              Sign Out of Sirie
            </button>
          </section>
        </div>
      )}
    </main>
  );
}