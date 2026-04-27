import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowRight, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import { PRODUCTS } from "@/hooks/useProducts";
import { ProductCard } from "@/components/ProductCard";

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, shipping, grandTotal, currency } = useCartStore();
  const navigate = useNavigate();
  const sub = subtotal();
  const ship = shipping();
  const total = grandTotal();
  const remaining = FREE_SHIPPING_THRESHOLD - sub;
  const progress = Math.min((sub / FREE_SHIPPING_THRESHOLD) * 100, 100);

  useEffect(() => { document.title = "Shopping Bag — Sirie Parfum"; }, []);

  const suggested = PRODUCTS.filter((p) => !items.find((i) => i.product_id === p.id)).slice(0, 4);

  if (items.length === 0) {
    return (
      <main className="container mx-auto py-24 text-center page-enter">
        <ShoppingBag size={44} className="text-ink/15 mx-auto mb-5" aria-hidden="true" />
        <h1 className="font-heading text-4xl font-light mb-3">Your bag is empty</h1>
        <p className="font-body text-base text-ink/50 mb-10">Discover our luxury fragrances and find your signature scent.</p>
        <Link to="/products" className="btn-primary inline-flex">
          <ArrowRight size={15} aria-hidden="true" /> Shop Collection
        </Link>

        {suggested.length > 0 && (
          <section className="mt-20 text-left">
            <div className="text-center mb-10">
              <p className="section-label mb-3">You Might Love</p>
              <h2 className="section-heading">Featured Fragrances</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
              {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="container mx-auto py-12 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-heading text-4xl font-light">Shopping Bag</h1>
          <p className="font-body text-sm text-ink/45 mt-1">{items.length} item{items.length !== 1 ? "s" : ""}</p>
        </div>
        <Link to="/products" className="btn-ghost flex items-center gap-1.5 text-[11px]">
          <ArrowLeft size={14} aria-hidden="true" /> Continue Shopping
        </Link>
      </div>

      {/* Free shipping progress */}
      <div className="mb-8 bg-cream-dark/30 border border-ink/8 px-5 py-4">
        {remaining > 0 ? (
          <p className="font-body text-sm text-ink/70 mb-3">
            You're <strong className="text-gold">{formatPrice(remaining, currency)}</strong> away from free shipping
          </p>
        ) : (
          <p className="font-body text-sm text-green-600 font-medium mb-3">🎉 You've unlocked free shipping!</p>
        )}
        <div className="h-1.5 bg-ink/8 rounded-full overflow-hidden">
          <div className="h-full bg-gold rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Items */}
        <div className="lg:col-span-2">
          <ul className="space-y-6" aria-label="Cart items">
            {items.map((item) => (
              <li key={item.id} className="flex gap-5 pb-6 border-b border-ink/8 last:border-0">
                <Link to={`/products/${item.slug}`} className="shrink-0 w-24 h-32 bg-blush overflow-hidden" aria-label={`View ${item.name}`}>
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" width={96} height={128} />
                </Link>
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Link to={`/products/${item.slug}`} className="font-heading text-xl leading-tight hover:text-gold transition-colors block">{item.name}</Link>
                      <p className="font-body text-[10px] tracking-[0.15em] uppercase text-ink/40 mt-1">{item.size}</p>
                    </div>
                    <p className="font-heading text-xl text-gold whitespace-nowrap">{formatPrice(item.price * item.quantity, currency)}</p>
                  </div>
                  <p className="font-body text-xs text-ink/50 mt-0.5">{formatPrice(item.price, currency)} each</p>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-ink/15" role="group" aria-label={`Quantity for ${item.name}`}>
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease"
                        className="w-9 h-9 flex items-center justify-center text-ink/45 hover:text-ink hover:bg-ink/5 transition-colors">
                        <Minus size={12} aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center font-body text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase"
                        className="w-9 h-9 flex items-center justify-center text-ink/45 hover:text-ink hover:bg-ink/5 transition-colors">
                        <Plus size={12} aria-hidden="true" />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}
                      className="flex items-center gap-1.5 font-body text-[10px] text-ink/30 hover:text-red-400 transition-colors">
                      <Trash2 size={12} aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Summary */}
        <aside aria-label="Order summary" className="lg:sticky lg:top-24 h-fit">
          <div className="bg-cream-dark/20 border border-ink/8 p-6 space-y-4">
            <h2 className="font-heading text-2xl font-light">Order Summary</h2>
            <div className="space-y-2 pb-4 border-b border-ink/8">
              <div className="flex justify-between font-body text-sm text-ink/60">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>{formatPrice(sub, currency)}</span>
              </div>
              <div className="flex justify-between font-body text-sm text-ink/60">
                <span>Shipping</span>
                <span className={ship === 0 ? "text-green-600 font-medium" : ""}>{ship === 0 ? "Free" : formatPrice(ship, currency)}</span>
              </div>
            </div>
            <div className="flex justify-between font-heading text-2xl">
              <span>Total</span>
              <span className="text-gold">{formatPrice(total, currency)}</span>
            </div>
            <button onClick={() => navigate("/checkout")} className="btn-primary-lg w-full group">
              Proceed to Checkout <ArrowRight size={15} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <div className="pt-2 space-y-2">
              {["Secure SSL checkout", "Free returns within 30 days", "Gift wrapping available"].map((t) => (
                <p key={t} className="font-body text-[11px] text-ink/40 flex items-center gap-2">
                  <span className="text-gold" aria-hidden="true">✓</span> {t}
                </p>
              ))}
            </div>
          </div>

          {/* Promo code */}
          <div className="mt-4 border border-ink/10 p-4">
            <p className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 mb-2.5">Promo Code</p>
            <div className="flex gap-2">
              <input type="text" placeholder="Enter code" aria-label="Promo code"
                className="input-luxury flex-1 h-10 px-3 text-sm" />
              <button className="btn-outline h-10 px-4 text-[10px]">Apply</button>
            </div>
          </div>
        </aside>
      </div>

      {/* You may also like */}
      {suggested.length > 0 && (
        <section className="mt-20 border-t border-ink/8 pt-16">
          <div className="text-center mb-10">
            <p className="section-label mb-3">Complete Your Collection</p>
            <h2 className="section-heading">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
            {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
