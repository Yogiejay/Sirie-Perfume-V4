// ─────────────────────────────────────────────────────────────
// Checkout — all critical bugs fixed:
//  ✅ selectedPayment declared BEFORE codFee (was crashing)
//  ✅ Items snapshot captured BEFORE clearCart (was empty)
//  ✅ Cart guard skipped while submitting (prevented COD redirect)
//  ✅ Razorpay uses new openRazorpay() API (reliable load)
//  ✅ COD completes without payment modal
//  ✅ Order confirmation email fires before cart cleared
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Lock, ChevronRight, CreditCard, Building, Wallet,
  Truck, MapPin, AlertCircle, CheckCircle, Loader2, HandCoins,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore } from "@/store/orderStore";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import type { CheckoutFormData } from "@/types";
import { createRazorpayOrder, openRazorpay, verifyRzpSignature, IS_LIVE } from "@/utils/razorpay";
import { checkDelivery, formatDeliveryRate } from "@/utils/delivery";
import type { DeliveryRate } from "@/utils/delivery";
import { sendOrderConfirmationEmail } from "@/utils/emailjs";
import { isMockMode } from "@/integrations/supabase/client";
import { toast } from "sonner";

// ── Constants ─────────────────────────────────────────────────
const COD_FEE = 15_000;

// ── Zod schema ────────────────────────────────────────────────
const schema = z.object({
  full_name:      z.string().min(2, "Enter your full name"),
  phone:          z.string().min(8, "Enter a valid phone number"),
  email:          z.string().email("Enter a valid email"),
  address_line1:  z.string().min(5, "Enter your street address"),
  city:           z.string().min(2, "Enter your city"),
  province:       z.string().min(2, "Select your province"),
  postal_code:    z.string().min(4, "Enter your postal code"),
  notes:          z.string().optional(),
  payment_method: z.enum(["bank_transfer", "ewallet", "card", "razorpay", "cod"]),
  courier_code:   z.string().optional(),
});

type FormData = CheckoutFormData & { courier_code?: string; payment_method: "bank_transfer" | "ewallet" | "card" | "razorpay" | "cod" };

const PROVINCES = [
  "DKI Jakarta","Jawa Barat","Jawa Tengah","Jawa Timur","Banten","Bali",
  "Sumatera Utara","Sumatera Selatan","Kalimantan Timur","Sulawesi Selatan",
  "Yogyakarta","Riau","Kepulauan Riau","Lampung","Aceh","Other",
];

const PAYMENT_OPTIONS = [
  {
    value: "razorpay"      as const,
    label: "Pay Now",
    detail: IS_LIVE ? "Card · UPI · NetBanking · Wallets" : "Card · UPI (TEST MODE)",
    icon:  CreditCard,
    badge: "Instant",
  },
  {
    value: "cod"           as const,
    label: "Cash on Delivery",
    detail: `Pay at door · +${new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",minimumFractionDigits:0}).format(COD_FEE)} handling`,
    icon:  HandCoins,
    badge: null,
  },
  {
    value: "bank_transfer" as const,
    label: "Bank Transfer",
    detail: "BCA · Mandiri · BNI · BRI",
    icon:  Building,
    badge: null,
  },
  {
    value: "ewallet"       as const,
    label: "E-Wallet",
    detail: "OVO · DANA · ShopeePay",
    icon:  Wallet,
    badge: null,
  },
];

// ── Delivery selector ─────────────────────────────────────────
function DeliverySelector({
  postalCode, onSelect, selectedCode,
}: { postalCode: string; onSelect: (r: DeliveryRate | null) => void; selectedCode?: string }) {
  const [loading, setLoading] = useState(false);
  const [rates,   setRates]   = useState<DeliveryRate[]>([]);
  const [error,   setError]   = useState<string | null>(null);
  const checkedRef            = useRef<string>("");
  const timerRef              = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const clean = postalCode.replace(/\D/g, "");
    if (clean.length < 4 || clean === checkedRef.current) return;

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setLoading(true); setError(null);
      try {
        const result = await checkDelivery(clean);
        checkedRef.current = clean;
        if (!result.valid || !result.serviceable) {
          setError("Delivery not available to this postal code."); setRates([]); onSelect(null);
        } else {
          setRates(result.rates);
          const first = result.rates.find((r) => r.available);
          if (first && !selectedCode) onSelect(first);
        }
      } catch { setError("Could not fetch rates. Default shipping applies."); }
      finally { setLoading(false); }
    }, 600);
    return () => clearTimeout(timerRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postalCode]);

  if (loading) return (
    <div className="flex items-center gap-2 text-ink/45 py-2">
      <Loader2 size={13} className="animate-spin" aria-hidden="true" />
      <span className="font-body text-xs">Checking delivery options…</span>
    </div>
  );
  if (error) return (
    <div className="flex gap-2 bg-red-50 border border-red-100 px-3 py-2">
      <AlertCircle size={13} className="text-red-400 mt-0.5 shrink-0" aria-hidden="true" />
      <p className="font-body text-xs text-red-600">{error}</p>
    </div>
  );
  if (!rates.length) return null;

  return (
    <div className="space-y-2 mt-4">
      <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 flex items-center gap-1.5">
        <Truck size={11} aria-hidden="true" /> Delivery Method
      </p>
      <div className="space-y-1.5 max-h-56 overflow-y-auto">
        {rates.map((rate) => (
          <label
            key={rate.courier_code}
            className={`flex items-center justify-between p-3 border cursor-pointer transition-colors ${
              !rate.available ? "opacity-40 cursor-not-allowed border-ink/8" :
              selectedCode === rate.courier_code ? "border-gold bg-gold/5" : "border-ink/15 hover:border-ink/30"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio" name="courier" value={rate.courier_code}
                disabled={!rate.available} checked={selectedCode === rate.courier_code}
                onChange={() => onSelect(rate)} className="accent-gold"
                aria-label={`${rate.courier_name} — ${rate.estimated_days}`}
              />
              <div>
                <p className="font-body text-sm font-medium">{rate.courier_name}</p>
                <p className="font-body text-[10px] text-ink/45">{rate.estimated_days}</p>
              </div>
            </div>
            <p className="font-body text-sm font-medium text-gold">
              {rate.rate === 0 ? "Free" : formatDeliveryRate(rate)}
            </p>
          </label>
        ))}
      </div>
    </div>
  );
}

// ── Main checkout page ────────────────────────────────────────
export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, currency, clearCart } = useCartStore();
  const { addOrder } = useOrderStore();

  // ✅ FIX: Track submitting state to SKIP the cart-empty redirect during order creation
  const [submitting,      setSubmitting]      = useState(false);
  const [selectedCourier, setSelectedCourier] = useState<DeliveryRate | null>(null);

  const sub = subtotal();

  useEffect(() => { document.title = "Checkout — Sirie Parfum"; }, []);

  // ✅ FIX: Only redirect if NOT submitting (prevents redirect during clearCart())
  useEffect(() => {
    if (items.length === 0 && !submitting) {
      navigate("/cart", { replace: true });
    }
  }, [items.length, submitting, navigate]);

  const {
    register, handleSubmit, watch, formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: "razorpay" },
  });

  // ✅ FIX: selectedPayment declared BEFORE codFee (was crashing checkout)
  const selectedPayment = watch("payment_method");
  const postalCode      = watch("postal_code") || "";

  // ✅ FIX: All totals derived AFTER selectedPayment is declared
  const shipping = sub >= FREE_SHIPPING_THRESHOLD ? 0 : (selectedCourier?.rate ?? 25_000);
  const codFee   = selectedPayment === "cod" ? COD_FEE : 0;
  const total    = sub + shipping + codFee;

  const handleSelectCourier = useCallback((r: DeliveryRate | null) => setSelectedCourier(r), []);

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);

    // ✅ FIX: Snapshot items NOW before clearCart() destroys the array
    const itemSnapshot = [...items];
    let paymentRef = "";

    try {
      // ── Razorpay ──────────────────────────────────────────
      if (data.payment_method === "razorpay") {
        const rzpOrderId = await createRazorpayOrder(total);
        const response   = await openRazorpay({
          amountIDR:   total,
          orderId:     rzpOrderId,
          name:        data.full_name,
          email:       data.email,
          phone:       data.phone,
          description: `${itemSnapshot.length} item${itemSnapshot.length > 1 ? "s" : ""} — Sirie Parfum`,
        });
        if (!verifyRzpSignature(response)) throw new Error("Payment verification failed.");
        paymentRef = response.razorpay_payment_id;
        toast.success("Payment successful!", { description: `Ref: ${paymentRef}` });
      }

      // ── COD / Bank / eWallet — no payment gateway ─────────
      if (data.payment_method === "cod") {
        toast.success("COD order placed!", { description: "Pay the courier at delivery." });
      }
      if (data.payment_method === "bank_transfer") {
        toast.info("Order placed!", { description: "Bank details will be emailed to you." });
      }
      if (data.payment_method === "ewallet") {
        toast.info("Order placed!", { description: "Complete payment in your e-wallet app." });
      }

      // ── Simulate network / Supabase insert ────────────────
      if (!isMockMode) {
        // Real: await supabase.from("orders").insert({...})
      } else {
        await new Promise((r) => setTimeout(r, 600));
      }

      const orderId = `SIR-${Date.now()}`;

      // ── Persist order to localStorage orderStore ──────────
      addOrder({
        id:              orderId,
        created_at:      new Date().toISOString(),
        status:          data.payment_method === "cod" ? "pending" : "confirmed",
        total_amount:    total,
        shipping_amount: shipping,
        payment_method:  data.payment_method,
        payment_ref:     paymentRef || undefined,
        courier:         selectedCourier?.courier_name,
        awb:             selectedCourier ? `AWB${Date.now().toString().slice(-8)}` : undefined,
        estimated_delivery: selectedCourier?.estimated_days,
        items:           itemSnapshot.map((i) => ({
          id:        i.id,
          name:      i.name,
          size:      i.size,
          quantity:  i.quantity,
          price:     i.price,
          image_url: i.image_url,
          slug:      i.slug,
        })),
        shipping_name:     data.full_name,
        shipping_city:     data.city,
        shipping_province: data.province,
        shipping_postal:   data.postal_code,
        shipping_address:  data.address_line1,
        email:             data.email,
      });

      // ── Fire confirmation email BEFORE clearCart ──────────
      sendOrderConfirmationEmail({
        toEmail:       data.email,
        toName:        data.full_name,
        orderId,
        items:         itemSnapshot.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        total,
        courier:       selectedCourier?.courier_name,
        paymentMethod: data.payment_method,
      }).catch(console.error);

      // ✅ FIX: clearCart() THEN immediately navigate — useEffect redirect skipped
      // because submitting=true keeps it from redirecting to /cart
      clearCart();

      navigate(`/orders/${orderId}/confirmation`, {
        replace: true,
        state: {
          order: {
            id:             orderId,
            items:          itemSnapshot,   // ✅ Use snapshot, not empty items[]
            total,
            payment_method: data.payment_method,
            payment_ref:    paymentRef,
            name:           data.full_name,
            email:          data.email,
            courier:        selectedCourier?.courier_name ?? "Standard",
          },
        },
      });

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Order failed. Please try again.";
      if (!msg.toLowerCase().includes("cancel")) toast.error(msg);
      setSubmitting(false);  // re-enable form on error
    }
    // Note: Don't reset submitting=false on success — component unmounts on navigate
  };

  if (items.length === 0 && !submitting) return null;

  return (
    <main className="min-h-screen bg-cream-dark/20 page-enter">
      {/* ── Header ── */}
      <header className="bg-cream border-b border-ink/8 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/" className="font-heading text-2xl tracking-[0.25em] text-ink hover:text-gold transition-colors">
            SIRIE
          </Link>
          <nav aria-label="Checkout steps" className="flex items-center gap-2 font-body text-[10px] tracking-[0.15em] uppercase text-ink/40">
            <span>Cart</span>
            <ChevronRight size={11} aria-hidden="true" />
            <span className="text-ink">Checkout</span>
          </nav>
          <div className="flex items-center gap-1.5 font-body text-[11px] text-green-600">
            <Lock size={11} aria-hidden="true" /> Secure
          </div>
        </div>
      </header>

      <div className="container mx-auto py-10 max-w-5xl">
        <h1 className="font-heading text-3xl font-light mb-8">Checkout</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid lg:grid-cols-3 gap-10">

            {/* ── Left: Form ── */}
            <div className="lg:col-span-2 space-y-8">

              {/* Contact */}
              <section>
                <h2 className="font-heading text-xl mb-5">Contact Information</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="full_name" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Full Name *</label>
                    <input id="full_name" {...register("full_name")} autoComplete="name" placeholder="Your full name"
                      className={`input-luxury w-full px-4 ${errors.full_name ? "border-red-400" : ""}`} />
                    {errors.full_name && <p className="font-body text-xs text-red-500 mt-1">{errors.full_name.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-email" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Email *</label>
                    <input id="co-email" type="email" {...register("email")} autoComplete="email" inputMode="email" placeholder="you@example.com"
                      className={`input-luxury w-full px-4 ${errors.email ? "border-red-400" : ""}`} />
                    {errors.email && <p className="font-body text-xs text-red-500 mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-phone" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Phone *</label>
                    <input id="co-phone" type="tel" {...register("phone")} autoComplete="tel" inputMode="tel" placeholder="+62 812-3456-7890"
                      className={`input-luxury w-full px-4 ${errors.phone ? "border-red-400" : ""}`} />
                    {errors.phone && <p className="font-body text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                  </div>
                </div>
              </section>

              {/* Shipping address */}
              <section>
                <h2 className="font-heading text-xl mb-5">Shipping Address</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="address" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Street Address *</label>
                    <input id="address" {...register("address_line1")} autoComplete="street-address" placeholder="Jl. Sudirman No. 1, Lt. 3"
                      className={`input-luxury w-full px-4 ${errors.address_line1 ? "border-red-400" : ""}`} />
                    {errors.address_line1 && <p className="font-body text-xs text-red-500 mt-1">{errors.address_line1.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-city" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">City *</label>
                    <input id="co-city" {...register("city")} autoComplete="address-level2" placeholder="Jakarta"
                      className={`input-luxury w-full px-4 ${errors.city ? "border-red-400" : ""}`} />
                    {errors.city && <p className="font-body text-xs text-red-500 mt-1">{errors.city.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-province" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Province *</label>
                    <select id="co-province" {...register("province")} autoComplete="address-level1"
                      className={`input-luxury w-full px-4 appearance-none cursor-pointer ${errors.province ? "border-red-400" : ""}`}>
                      <option value="">Select province…</option>
                      {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    {errors.province && <p className="font-body text-xs text-red-500 mt-1">{errors.province.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-postal" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 mb-2 flex items-center gap-1.5">
                      <MapPin size={10} aria-hidden="true" /> Postal Code *
                      <span className="text-ink/25 tracking-normal normal-case text-[9px]">(triggers delivery quotes)</span>
                    </label>
                    <input id="co-postal" {...register("postal_code")} autoComplete="postal-code" inputMode="numeric" maxLength={6} placeholder="10220"
                      className={`input-luxury w-full px-4 ${errors.postal_code ? "border-red-400" : ""}`} />
                    {errors.postal_code && <p className="font-body text-xs text-red-500 mt-1">{errors.postal_code.message}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="co-notes" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Order Notes (optional)</label>
                    <textarea id="co-notes" {...register("notes")} rows={2} placeholder="Gift message, delivery instructions…"
                      className="input-luxury w-full px-4 py-3 resize-none" />
                  </div>
                </div>

                {/* Delivery rate picker */}
                <DeliverySelector
                  postalCode={postalCode}
                  selectedCode={selectedCourier?.courier_code}
                  onSelect={handleSelectCourier}
                />
              </section>

              {/* Payment method */}
              <section>
                <h2 className="font-heading text-xl mb-5">Payment Method</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {PAYMENT_OPTIONS.map(({ value, label, detail, icon: Icon, badge }) => (
                    <label
                      key={value}
                      className={`relative flex flex-col gap-2 p-3.5 border cursor-pointer transition-all duration-200 ${
                        selectedPayment === value
                          ? "border-gold bg-gold/5 shadow-sm shadow-gold/10"
                          : "border-ink/15 hover:border-ink/35"
                      }`}
                    >
                      {badge && (
                        <span className="absolute top-2 right-2 font-body text-[8px] tracking-[0.15em] uppercase bg-gold text-white px-1.5 py-0.5">
                          {badge}
                        </span>
                      )}
                      <input
                        type="radio" value={value} {...register("payment_method")} className="sr-only"
                      />
                      <div className="flex items-center gap-2">
                        <Icon size={15} className={selectedPayment === value ? "text-gold" : "text-ink/40"} aria-hidden="true" />
                        <span className="font-body text-xs font-medium leading-tight">{label}</span>
                        {selectedPayment === value && (
                          <CheckCircle size={13} className="ml-auto text-gold shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <span className="font-body text-[9px] text-ink/40 leading-snug">{detail}</span>
                    </label>
                  ))}
                </div>

                {/* Contextual info panels */}
                {selectedPayment === "razorpay" && (
                  <div className="mt-3 bg-green-50 border border-green-100 px-4 py-3 flex items-start gap-2">
                    <CheckCircle size={13} className="text-green-500 mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="font-body text-xs text-green-700">
                      Secure Razorpay checkout — supports cards, UPI, netbanking &amp; wallets.
                      {!IS_LIVE && (
                        <><br /><strong>TEST MODE:</strong> Use card <code className="bg-green-100 px-1">4111 1111 1111 1111</code>, any future expiry, any CVV, OTP <code className="bg-green-100 px-1">1234</code>.</>
                      )}
                    </p>
                  </div>
                )}
                {selectedPayment === "cod" && (
                  <div className="mt-3 bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2">
                    <HandCoins size={14} className="text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <div className="font-body text-xs text-amber-800 space-y-0.5">
                      <p className="font-medium">How Cash on Delivery works:</p>
                      <p>1. Place order now — no advance payment.</p>
                      <p>2. Courier delivers to your door.</p>
                      <p>3. Pay in cash when your parcel arrives.</p>
                      <p className="text-amber-600 mt-1">Handling fee {formatPrice(COD_FEE, currency)} added to total.</p>
                    </div>
                  </div>
                )}
                {selectedPayment === "bank_transfer" && (
                  <div className="mt-3 bg-blue-50 border border-blue-100 px-4 py-3">
                    <p className="font-body text-xs text-blue-700">
                      After placing your order, bank account details will be emailed to you. Please transfer within 24 hours.
                    </p>
                  </div>
                )}
              </section>
            </div>

            {/* ── Right: Summary ── */}
            <aside aria-label="Order summary" className="lg:sticky lg:top-6 h-fit space-y-4">
              <div className="bg-white border border-ink/10 p-5">
                <h2 className="font-heading text-xl mb-4">Order Summary</h2>
                <ul className="space-y-3 mb-5" aria-label="Cart items">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-3 items-center">
                      <div className="relative shrink-0 w-12 h-16 bg-blush overflow-hidden">
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" width={48} height={64} loading="lazy" />
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gold text-white text-[9px] flex items-center justify-center font-body font-medium">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-body text-xs font-medium truncate">{item.name}</p>
                        <p className="font-body text-[10px] text-ink/40">{item.size}</p>
                      </div>
                      <span className="font-heading text-sm whitespace-nowrap">{formatPrice(item.price * item.quantity, currency)}</span>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-ink/8 pt-3 space-y-2">
                  <div className="flex justify-between font-body text-sm text-ink/55">
                    <span>Subtotal</span>
                    <span>{formatPrice(sub, currency)}</span>
                  </div>
                  <div className="flex justify-between font-body text-sm text-ink/55">
                    <span>Shipping {selectedCourier && <span className="text-ink/35 text-[10px]">({selectedCourier.courier_name})</span>}</span>
                    <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                      {shipping === 0 ? "Free" : formatPrice(shipping, currency)}
                    </span>
                  </div>
                  {codFee > 0 && (
                    <div className="flex justify-between font-body text-sm text-amber-700">
                      <span>COD Fee</span>
                      <span>{formatPrice(codFee, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-heading text-xl pt-2 border-t border-ink/8">
                    <span>Total</span>
                    <span className="text-gold">{formatPrice(total, currency)}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className={`btn-primary-lg w-full group text-xs ${submitting ? "opacity-70 cursor-not-allowed" : ""}`}
              >
                <Lock size={13} aria-hidden="true" />
                {submitting ? (
                  <span role="status" className="flex items-center gap-2">
                    <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                    {selectedPayment === "razorpay" ? "Opening payment…" : "Placing order…"}
                  </span>
                ) : (
                  selectedPayment === "razorpay"
                    ? `Pay Now — ${formatPrice(total, currency)}`
                    : selectedPayment === "cod"
                    ? `Place Order (COD) — ${formatPrice(total, currency)}`
                    : `Place Order — ${formatPrice(total, currency)}`
                )}
              </button>

              <div className="space-y-1.5 pt-1">
                {[
                  "256-bit SSL — your data is safe",
                  "30-day hassle-free returns",
                  "Authentic fragrances, always",
                ].map((t) => (
                  <p key={t} className="font-body text-[10px] text-ink/35 flex items-center gap-2">
                    <span className="text-green-400" aria-hidden="true">✓</span> {t}
                  </p>
                ))}
              </div>
            </aside>
          </div>
        </form>
      </div>
    </main>
  );
}