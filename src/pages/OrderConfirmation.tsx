import { useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { CheckCircle, ArrowRight, Package, Mail, Clock, Truck, HandCoins } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { CartItem } from "@/types";

interface OrderState {
  order: {
    id:             string;
    items:          CartItem[];
    total:          number;
    payment_method: string;
    payment_ref?:   string;
    name:           string;
    email?:         string;
    courier?:       string;
  };
}

export default function OrderConfirmation() {
  const { id }       = useParams<{ id: string }>();
  const location     = useLocation();
  const state        = location.state as OrderState | null;
  const order        = state?.order;
  const orderId      = id || order?.id || `SIR-${Date.now()}`;
  const firstName    = order?.name?.split(" ")[0] || "there";
  const isCOD        = order?.payment_method === "cod";
  const isRazorpay   = order?.payment_method === "razorpay";

  useEffect(() => { document.title = "Order Confirmed — Sirie Parfum"; }, []);

  return (
    <main className="py-20 page-enter">
      <div className="container mx-auto max-w-xl px-4">

        {/* Success icon */}
        <div className="flex justify-center mb-7">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center border-2 ${
            isCOD ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-100"
          }`}>
            {isCOD
              ? <HandCoins size={38} className="text-amber-500" aria-hidden="true" />
              : <CheckCircle size={38} className="text-green-500" aria-hidden="true" />
            }
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-8">
          <p className="section-label mb-3">
            {isCOD ? "Order Placed" : "Order Confirmed"}
          </p>
          <h1 className="font-heading text-4xl md:text-5xl font-light mb-3">
            {isCOD ? `Your order is placed,` : `Thank you,`} {firstName}!
          </h1>
          <div className="divider-gold mb-5" />
          <p className="font-body text-base text-ink/60 leading-relaxed">
            {isCOD
              ? "Your Cash on Delivery order has been received. Our team will prepare and dispatch your fragrances shortly."
              : "Your order is confirmed and our team is preparing your fragrances with care."
            }
          </p>
          <p className="font-body text-sm text-ink/45 mt-2">
            Order ID: <strong className="text-ink font-medium">{orderId}</strong>
          </p>
          {order?.payment_ref && (
            <p className="font-body text-xs text-ink/35 mt-1">
              Payment: <span className="font-medium">{order.payment_ref}</span>
            </p>
          )}
        </div>

        {/* Items summary (if available in state) */}
        {order?.items && order.items.length > 0 && (
          <div className="bg-cream-dark/30 border border-ink/8 p-5 mb-6">
            <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/40 mb-3">Your Order</p>
            <ul className="space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="w-10 h-14 bg-blush overflow-hidden shrink-0">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" width={40} height={56} loading="lazy" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-medium truncate">{item.name}</p>
                    <p className="font-body text-[10px] text-ink/45">{item.size} ×{item.quantity}</p>
                  </div>
                  <p className="font-heading text-sm whitespace-nowrap">
                    {formatPrice(item.price * item.quantity, "IDR")}
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink/8 mt-4 pt-3 flex justify-between font-heading text-lg">
              <span>Total{isCOD ? " (pay on delivery)" : ""}</span>
              <span className="text-gold">{formatPrice(order.total, "IDR")}</span>
            </div>
          </div>
        )}

        {/* What happens next */}
        <div className="bg-white border border-ink/8 p-5 mb-8 space-y-4">
          <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/40">What happens next</p>
          {[
            {
              icon: Mail,
              title: isCOD ? "Order Confirmation Email" : "Confirmation Email Sent",
              desc:  `A summary is${isCOD ? " being sent" : " on its way"} to ${order?.email || "your email address"}.`,
            },
            {
              icon: Package,
              title: "Being Prepared",
              desc:  "Our team is carefully wrapping your fragrances in our signature presentation box.",
            },
            {
              icon: Truck,
              title: `Ships via ${order?.courier || "Standard Courier"} in 1–2 days`,
              desc:  "You'll receive a tracking number once your order is dispatched.",
            },
            ...(isCOD ? [{
              icon: HandCoins,
              title: "Pay on Delivery",
              desc:  "Have the exact cash amount ready when the courier arrives. No advance payment needed.",
            }] : []),
            {
              icon: Clock,
              title: "Estimated Delivery: 3–7 business days",
              desc:  "Track your order in real-time from My Orders.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-full border border-gold/25 flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={14} className="text-gold" aria-hidden="true" />
              </div>
              <div>
                <p className="font-body text-sm font-medium">{title}</p>
                <p className="font-body text-xs text-ink/50 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/orders" className="btn-outline inline-flex">
            Track My Order
          </Link>
          <Link to="/products" className="btn-primary inline-flex group">
            Continue Shopping
            <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <p className="font-body text-[11px] text-ink/25 text-center mt-8">
          Questions? Email{" "}
          <a href="mailto:orders@sirieparfum.com" className="text-gold hover:underline">
            orders@sirieparfum.com
          </a>
        </p>
      </div>
    </main>
  );
}