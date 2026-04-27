import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft, ZoomIn, ZoomOut, ChevronRight, Minus, Plus, Star, Clock } from "lucide-react";
import { useProduct, PRODUCTS } from "@/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { formatPrice, discountPercent, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";
import { toast } from "sonner";
import TrustBadges from "@/components/TrustBadges";
import { ProductCard } from "@/components/ProductCard";

// ── Image Zoom Component ─────────────────────────────────────
function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const [zoomed, setZoomed] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({ x, y });
  }, [zoomed]);

  return (
    <div
      className={`relative overflow-hidden bg-blush select-none ${zoomed ? "zoom-out-cursor" : "zoom-in-cursor"}`}
      style={{ aspectRatio: "3/4" }}
      onClick={() => setZoomed((z) => !z)}
      onMouseMove={handleMove}
      onMouseLeave={() => zoomed && setZoomed(false)}
      aria-label={zoomed ? "Click to zoom out" : "Click to zoom in"}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && setZoomed((z) => !z)}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-200"
        style={zoomed
          ? { transform: "scale(2.2)", transformOrigin: `${pos.x}% ${pos.y}%`, transition: "transform-origin 0.05s" }
          : { transform: "scale(1)" }
        }
        loading="eager"
        fetchPriority="high"
        width={600}
        height={800}
        draggable={false}
      />
      <div className="absolute bottom-3 right-3 bg-cream/90 p-1.5 rounded-sm pointer-events-none">
        {zoomed
          ? <ZoomOut size={14} className="text-ink" aria-hidden="true" />
          : <ZoomIn size={14} className="text-ink" aria-hidden="true" />
        }
      </div>
    </div>
  );
}

// ── Urgency countdown ────────────────────────────────────────
function UrgencyTimer() {
  const [secs, setSecs] = useState(23 * 60 + 47);
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (secs === 0) return null;
  return (
    <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-sm">
      <Clock size={13} aria-hidden="true" />
      <span className="font-body text-[11px] tracking-wide">
        Sale price expires in <strong className="tabular-nums">{pad(m)}:{pad(s)}</strong>
      </span>
    </div>
  );
}

// ── Note pyramid ─────────────────────────────────────────────
function NoteRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex gap-4 py-3 border-b border-ink/8 last:border-0">
      <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink/40 w-16 shrink-0 pt-0.5">{label}</span>
      <span className="font-body text-sm text-ink/75">{value}</span>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, isError } = useProduct(slug!);
  const addItem  = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const currency = useCartStore((s) => s.currency);

  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [openTab, setOpenTab] = useState<"notes" | "details" | "delivery">("notes");

  // Related products
  const related = PRODUCTS.filter((p) => p.slug !== slug && p.category === product?.category).slice(0, 4);

  // Update page title
  useEffect(() => {
    if (product) document.title = `${product.name} — Sirie Parfum`;
    return () => { document.title = "Sirie Parfum — Luxury Women's Perfume"; };
  }, [product]);

  useEffect(() => {
    if (isError) navigate("/404", { replace: true });
  }, [isError, navigate]);

  useEffect(() => { setActiveImg(0); setQty(1); }, [slug]);

  const handleAdd = () => {
    if (!product || product.stock <= 0) return;
    for (let i = 0; i < qty; i++) {
      addItem({ id: product.id, product_id: product.id, name: product.name, price: product.price, image_url: product.image_url, size: product.size, slug: product.slug });
    }
    toast.success(`${qty > 1 ? `${qty}× ` : ""}${product.name} added to bag`, {
      description: formatPrice(product.price * qty, currency),
      action: { label: "View Bag", onClick: openCart },
    });
  };

  if (isLoading) {
    return (
      <main className="container mx-auto py-12">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-[3/4] shimmer" />
          <div className="space-y-5 py-4">
            <div className="h-3 shimmer w-1/4 rounded-sm" />
            <div className="h-8 shimmer w-3/4 rounded-sm" />
            <div className="h-5 shimmer w-1/3 rounded-sm" />
            <div className="h-20 shimmer w-full rounded-sm" />
            <div className="h-12 shimmer w-full rounded-sm" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) return null;

  const images = product.images?.length ? product.images : [product.image_url];
  const oos = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const hasDiscount = !!product.compare_at_price && product.compare_at_price > product.price;
  const shippingRemaining = FREE_SHIPPING_THRESHOLD - product.price;

  return (
    <>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="container mx-auto py-4 flex items-center gap-2 text-[11px] font-body text-ink/40 tracking-wide">
        <Link to="/" className="hover:text-ink transition-colors">Home</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link to="/products" className="hover:text-ink transition-colors">Collection</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <span className="text-ink/70 truncate max-w-[180px]">{product.name}</span>
      </nav>

      <main className="container mx-auto pb-20">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">

          {/* ── Images ── */}
          <div className="space-y-3 md:sticky md:top-24">
            <ZoomableImage src={images[activeImg]} alt={`${product.name} — view ${activeImg + 1}`} />
            {images.length > 1 && (
              <div className="flex gap-2.5" role="list" aria-label="Product images">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    aria-label={`View image ${i + 1}`} aria-pressed={activeImg === i}
                    className={`w-16 h-20 overflow-hidden border-2 transition-colors flex-shrink-0 ${activeImg === i ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"}`}>
                    <img src={img} alt="" aria-hidden="true" className="w-full h-full object-cover" width={64} height={80} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Details ── */}
          <div className="space-y-6 pt-2">
            {/* Category + badge */}
            <div className="flex items-center gap-3">
              <span className="font-body text-[10px] tracking-[0.25em] uppercase text-ink/40">{product.category.replace("_"," ")} · {product.size}</span>
              {product.featured && !oos && <span className="font-body text-[9px] tracking-[0.2em] uppercase bg-gold text-white px-2.5 py-1">New</span>}
            </div>

            {/* Name */}
            <div>
              <h1 className="font-heading text-4xl md:text-5xl font-light tracking-wide leading-tight">{product.name}</h1>
              {product.sku && <p className="font-body text-[10px] text-ink/30 mt-1 tracking-widest">SKU: {product.sku}</p>}
            </div>

            {/* Rating (decorative) */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5" aria-label="4.9 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} className={i < 5 ? "text-gold fill-gold" : "text-ink/20"} aria-hidden="true" />
                ))}
              </div>
              <span className="font-body text-[11px] text-ink/45">4.9 (128 reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3">
              <span className="font-heading text-3xl text-ink">{formatPrice(product.price, currency)}</span>
              {hasDiscount && (
                <>
                  <span className="font-body text-base text-ink/35 line-through mb-0.5">{formatPrice(product.compare_at_price!, currency)}</span>
                  <span className="font-body text-[10px] tracking-wide uppercase bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 mb-0.5">
                    Save {discountPercent(product.compare_at_price!, product.price)}%
                  </span>
                </>
              )}
            </div>

            {hasDiscount && <UrgencyTimer />}

            {/* Short desc */}
            {product.short_description && (
              <p className="font-body text-base text-ink/65 leading-relaxed border-l-2 border-gold/40 pl-4 italic">
                {product.short_description}
              </p>
            )}

            {/* Stock indicator */}
            {oos ? (
              <p className="font-body text-sm text-red-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-400 inline-block" aria-hidden="true" /> Out of stock
              </p>
            ) : lowStock ? (
              <p className="font-body text-sm text-amber-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse" aria-hidden="true" />
                Only {product.stock} left — order soon
              </p>
            ) : (
              <p className="font-body text-sm text-green-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block" aria-hidden="true" /> In stock — ships in 1–2 days
              </p>
            )}

            {/* Qty + Add */}
            {!oos && (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <label className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50">Quantity</label>
                  <div className="flex items-center border border-ink/20" role="group" aria-label="Quantity">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"
                      className="w-10 h-10 flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors">
                      <Minus size={13} aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center font-body text-sm tabular-nums" aria-live="polite">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity"
                      className="w-10 h-10 flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors">
                      <Plus size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <button onClick={handleAdd} className="btn-primary-lg w-full group">
                  <ShoppingBag size={16} aria-hidden="true" /> Add to Bag — {formatPrice(product.price * qty, currency)}
                </button>
              </div>
            )}

            {/* Free shipping callout */}
            {!oos && shippingRemaining > 0 && (
              <p className="font-body text-[11px] text-ink/50 flex items-center gap-1.5">
                Add <strong className="text-gold">{formatPrice(shippingRemaining, currency)}</strong> more for free shipping
              </p>
            )}
            {!oos && shippingRemaining <= 0 && (
              <p className="font-body text-[11px] text-green-600">🎁 This item qualifies for free shipping</p>
            )}

            {/* Tabs: Notes / Details / Delivery */}
            <div className="border-t border-ink/8 pt-6">
              <div className="flex gap-0" role="tablist" aria-label="Product information">
                {(["notes", "details", "delivery"] as const).map((tab) => (
                  <button key={tab} role="tab" aria-selected={openTab === tab} onClick={() => setOpenTab(tab)}
                    className={`font-body text-[10px] tracking-[0.18em] uppercase px-5 py-2.5 border-b-2 transition-colors capitalize ${openTab === tab ? "border-gold text-ink" : "border-transparent text-ink/40 hover:text-ink"}`}>
                    {tab === "notes" ? "Scent Profile" : tab}
                  </button>
                ))}
              </div>

              <div className="pt-4" role="tabpanel">
                {openTab === "notes" && (
                  <div>
                    <p className="font-body text-sm text-ink/65 leading-relaxed mb-4">{product.description}</p>
                    <div className="bg-cream-dark/30 border border-ink/8 p-4 space-y-0">
                      <NoteRow label="Top" value={product.notes_top} />
                      <NoteRow label="Heart" value={product.notes_heart} />
                      <NoteRow label="Base" value={product.notes_base} />
                    </div>
                  </div>
                )}
                {openTab === "details" && (
                  <dl className="space-y-3 font-body text-sm">
                    {[["Size", product.size], ["SKU", product.sku || "—"], ["Category", product.category.replace("_"," ")], ["Concentration", "Parfum (20–30%)"], ["Longevity", "8–12 hours"], ["Projection", "Moderate to strong"]].map(([k, v]) => (
                      <div key={k} className="flex gap-4">
                        <dt className="text-ink/40 w-28 shrink-0">{k}</dt>
                        <dd className="text-ink/75 capitalize">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {openTab === "delivery" && (
                  <div className="font-body text-sm text-ink/65 space-y-3 leading-relaxed">
                    <p>🚚 <strong>Standard Delivery:</strong> 3–7 business days (Rp 25.000)</p>
                    <p>⚡ <strong>Express Delivery:</strong> 1–2 business days (Rp 45.000)</p>
                    <p>🎁 <strong>Free Shipping:</strong> Orders over Rp 1.000.000</p>
                    <p>🌍 <strong>International:</strong> 7–14 business days via DHL/FedEx</p>
                    <p>↩️ <strong>Returns:</strong> 30 days, unopened items. <Link to="/info#returns" className="text-gold hover:underline">Learn more</Link></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-24 border-t border-ink/8 pt-16">
            <div className="text-center mb-10">
              <p className="section-label mb-3">You May Also Like</p>
              <h2 id="related-heading" className="section-heading">Related Fragrances</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </main>

      <TrustBadges />
    </>
  );
}