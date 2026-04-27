import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight, Gift } from "lucide-react";
import { cn, formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";

export default function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, subtotal, shipping, grandTotal, currency } = useCartStore();
  const navigate = useNavigate();
  const sub = subtotal();
  const ship = shipping();
  const total = grandTotal();
  const remaining = FREE_SHIPPING_THRESHOLD - sub;
  const progress = Math.min((sub / FREE_SHIPPING_THRESHOLD) * 100, 100);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[3px] animate-fade-in" onClick={closeCart} aria-hidden="true" />
      )}

      <aside role="dialog" aria-label="Shopping cart" aria-modal="true"
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-full max-w-[420px] bg-cream shadow-2xl flex flex-col",
          "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-ink/8">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={16} className="text-ink" aria-hidden="true" />
            <h2 className="font-heading text-xl tracking-wide">
              Your Bag
              {items.length > 0 && <span className="ml-2 font-body text-xs text-ink/40">({items.length})</span>}
            </h2>
          </div>
          <button onClick={closeCart} aria-label="Close cart" className="p-1.5 text-ink/35 hover:text-ink transition-colors">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        <div className="px-6 py-3 border-b border-ink/8">
          {remaining > 0 ? (
            <p className="font-body text-[11px] text-ink/60 mb-2">
              Add <span className="text-gold font-medium">{formatPrice(remaining, currency)}</span> for free shipping
            </p>
          ) : sub > 0 ? (
            <p className="font-body text-[11px] text-green-600 mb-2 flex items-center gap-1.5">
              <Gift size={12} aria-hidden="true" /> You've unlocked free shipping!
            </p>
          ) : null}
          <div className="h-[3px] bg-ink/8 rounded-full overflow-hidden">
            <div className="h-full bg-gold rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag size={36} className="text-ink/15 mb-4" aria-hidden="true" />
              <p className="font-heading text-xl font-light text-ink/40 mb-2">Your bag is empty</p>
              <p className="font-body text-xs text-ink/35 mb-8">Discover our luxury fragrances</p>
              <button onClick={() => { closeCart(); navigate("/products"); }} className="btn-outline text-[10px] px-6 h-10">
                Shop Collection
              </button>
            </div>
          ) : (
            <ul className="space-y-5" aria-label="Cart items">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <Link to={`/products/${item.slug}`} onClick={closeCart} className="shrink-0 w-[72px] h-24 bg-blush overflow-hidden" aria-label={`View ${item.name}`}>
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" width={72} height={96} />
                  </Link>
                  <div className="flex-1 min-w-0 py-0.5">
                    <Link to={`/products/${item.slug}`} onClick={closeCart} className="font-heading text-base leading-tight hover:text-gold transition-colors block truncate">
                      {item.name}
                    </Link>
                    <p className="font-body text-[10px] text-ink/40 tracking-wide mt-0.5">{item.size}</p>
                    <p className="font-heading text-sm text-gold mt-1.5">{formatPrice(item.price, currency)}</p>
                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center border border-ink/15" role="group" aria-label={`Quantity for ${item.name}`}>
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease" className="w-7 h-7 flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors">
                          <Minus size={11} aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-body text-xs">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase" className="w-7 h-7 flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors">
                          <Plus size={11} aria-hidden="true" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`} className="text-ink/25 hover:text-red-400 transition-colors p-1">
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-ink/8 px-6 py-5 space-y-4 bg-cream">
            <div className="space-y-1.5">
              <div className="flex justify-between font-body text-xs text-ink/55"><span>Subtotal</span><span>{formatPrice(sub, currency)}</span></div>
              <div className="flex justify-between font-body text-xs text-ink/55">
                <span>Shipping</span>
                <span className={ship === 0 ? "text-green-600 font-medium" : ""}>{ship === 0 ? "Free" : formatPrice(ship, currency)}</span>
              </div>
              <div className="flex justify-between font-heading text-lg pt-2 border-t border-ink/8">
                <span>Total</span>
                <span className="text-gold">{formatPrice(total, currency)}</span>
              </div>
            </div>
            <button onClick={() => { closeCart(); navigate("/checkout"); }} className="btn-primary-lg w-full group">
              Checkout <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <button onClick={() => { closeCart(); navigate("/cart"); }} className="w-full font-body text-[10px] tracking-[0.18em] uppercase text-ink/35 hover:text-ink transition-colors py-1">
              View Full Cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
