import { memo } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Eye } from "lucide-react";
import { cn, formatPrice, discountPercent } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import type { Product, CurrencyCode } from "@/types";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  currency?: CurrencyCode;
  className?: string;
}

export const ProductCard = memo(function ProductCard({ product, priority = false, currency = "IDR", className }: ProductCardProps) {
  const addItem  = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const oos = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const hasDiscount = !!product.compare_at_price && product.compare_at_price > product.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (oos) return;
    addItem({ id: product.id, product_id: product.id, name: product.name, price: product.price, image_url: product.image_url, size: product.size, slug: product.slug });
    toast.success("Added to bag", {
      description: `${product.name} · ${product.size}`,
      action: { label: "View Bag", onClick: openCart },
    });
  };

  return (
    <article className={cn("group relative flex flex-col", className)}
      aria-label={`${product.name}, ${formatPrice(product.price, currency)}${oos ? ", out of stock" : ""}`}>

      {/* Image */}
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden bg-blush aspect-perfume" aria-label={`View ${product.name}`}>
        <img
          src={product.image_url}
          alt={`${product.name} parfum bottle`}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          width={400} height={533}
          className={cn("w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]", oos && "opacity-60")}
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80"; }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && !oos && <span className="font-body text-[9px] tracking-[0.2em] uppercase bg-gold text-white px-2.5 py-1">New</span>}
          {hasDiscount && !oos && <span className="font-body text-[9px] tracking-[0.15em] uppercase bg-ink text-cream px-2.5 py-1">-{discountPercent(product.compare_at_price!, product.price)}%</span>}
          {lowStock && !oos && <span className="font-body text-[9px] tracking-[0.12em] uppercase bg-red-500 text-white px-2.5 py-1">Only {product.stock} left</span>}
        </div>

        {/* Out of stock */}
        {oos && (
          <div className="absolute inset-0 bg-cream/50 flex items-end justify-center pb-6">
            <span className="font-body text-[10px] tracking-[0.25em] uppercase text-ink/50 bg-cream/90 px-3 py-1.5">Sold Out</span>
          </div>
        )}

        {/* Hover action bar */}
        {!oos && (
          <div className={cn("absolute bottom-0 inset-x-0 flex translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 ease-out")}>
            <button onClick={handleAdd} aria-label={`Add ${product.name} to bag`}
              className="flex-1 bg-ink text-cream py-3.5 font-body text-[10px] tracking-[0.22em] uppercase flex items-center justify-center gap-2 hover:bg-gold transition-colors focus:translate-y-0">
              <ShoppingBag size={12} aria-hidden="true" /> Add to Bag
            </button>
            <Link to={`/products/${product.slug}`} aria-label={`Quick view ${product.name}`} onClick={(e) => e.stopPropagation()}
              className="w-11 bg-ink/90 text-cream/80 flex items-center justify-center border-l border-cream/10 hover:bg-gold transition-colors">
              <Eye size={13} aria-hidden="true" />
            </Link>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="pt-3 space-y-1.5">
        <p className="font-body text-[9px] tracking-[0.22em] uppercase text-ink/35">{product.category.replace("_"," ")} · {product.size}</p>
        <Link to={`/products/${product.slug}`} className="block font-heading text-[17px] font-light leading-tight hover:text-gold transition-colors">{product.name}</Link>
        <div className="flex items-center gap-2">
          <span className="font-heading text-[15px] text-ink">{formatPrice(product.price, currency)}</span>
          {hasDiscount && <span className="font-body text-xs text-ink/35 line-through">{formatPrice(product.compare_at_price!, currency)}</span>}
        </div>
      </div>
    </article>
  );
});