import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/ProductCard";
import type { ProductCategory, SortOption, ProductFilters } from "@/types";

const CATEGORIES: { value: ProductCategory | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "floral", label: "Floral" },
  { value: "oud", label: "Oud & Woods" },
  { value: "citrus", label: "Citrus" },
  { value: "oriental", label: "Oriental" },
  { value: "fresh", label: "Fresh" },
  { value: "gift_set", label: "Gift Sets" },
];

const SORTS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [showFilters, setShowFilters] = useState(false);

  const filters: ProductFilters = {
    category: (params.get("category") as ProductCategory) || undefined,
    sort: (params.get("sort") as SortOption) || "featured",
    search: search || undefined,
    minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : undefined,
    maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined,
  };

  const { data: products, isLoading } = useProducts(filters);

  useEffect(() => {
    document.title = "All Fragrances — Sirie Parfum";
  }, []);

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(params);
    value ? p.set(key, value) : p.delete(key);
    setParams(p);
  };

  const clearAll = () => { setParams({}); setSearch(""); };
  const hasFilters = params.has("category") || params.has("sort") || search;

  return (
    <main className="container mx-auto py-12">
      {/* Heading */}
      <div className="text-center mb-10">
        <p className="section-label mb-3">Sirie Parfum</p>
        <h1 className="section-heading">Our Collection</h1>
        <div className="divider-gold mt-4" />
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" aria-hidden="true" />
          <input
            type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fragrances…"
            aria-label="Search fragrances"
            className="input-luxury w-full pl-10 pr-4 h-11 text-sm"
          />
        </div>

        {/* Category chips */}
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map(({ value, label }) => (
            <button key={value} onClick={() => setParam("category", value)}
              className={`font-body text-[10px] tracking-[0.18em] uppercase px-4 py-2 border transition-colors ${
                (params.get("category") || "") === value
                  ? "bg-ink text-cream border-ink"
                  : "border-ink/20 text-ink/55 hover:border-ink/50 hover:text-ink"
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Sort + filter toggle */}
        <div className="flex items-center gap-3 ml-auto">
          <select value={filters.sort || "featured"} onChange={(e) => setParam("sort", e.target.value)}
            aria-label="Sort products"
            className="input-luxury h-10 pr-8 pl-3 text-[11px] tracking-wide appearance-none bg-cream cursor-pointer min-w-[160px]">
            {SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button onClick={() => setShowFilters((v) => !v)} aria-label="Toggle price filters"
            className="h-10 px-3 border border-ink/20 text-ink/55 hover:border-ink hover:text-ink transition-colors flex items-center gap-2">
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span className="font-body text-[10px] tracking-wide hidden sm:block">Filters</span>
          </button>
          {hasFilters && (
            <button onClick={clearAll} aria-label="Clear all filters"
              className="h-10 px-3 flex items-center gap-1.5 font-body text-[10px] tracking-wide text-ink/40 hover:text-ink transition-colors">
              <X size={13} aria-hidden="true" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Price filter panel */}
      {showFilters && (
        <div className="border border-ink/10 bg-cream-dark/20 p-5 mb-8 flex flex-wrap gap-6 items-end animate-fade-in">
          <div>
            <label className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Min Price (IDR)</label>
            <input type="number" min="0" step="50000" value={params.get("minPrice") || ""}
              onChange={(e) => setParam("minPrice", e.target.value)} placeholder="0"
              className="input-luxury w-36 h-10 px-3 text-sm" aria-label="Minimum price" />
          </div>
          <div>
            <label className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">Max Price (IDR)</label>
            <input type="number" min="0" step="50000" value={params.get("maxPrice") || ""}
              onChange={(e) => setParam("maxPrice", e.target.value)} placeholder="1,000,000"
              className="input-luxury w-36 h-10 px-3 text-sm" aria-label="Maximum price" />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" checked={params.get("inStock") === "1"} onChange={(e) => setParam("inStock", e.target.checked ? "1" : "")}
              className="w-4 h-4 accent-gold" />
            <span className="font-body text-[11px] tracking-wide text-ink/70">In Stock Only</span>
          </label>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 md:gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-perfume shimmer" />
              <div className="h-2.5 shimmer w-3/5 rounded-sm" />
              <div className="h-4 shimmer w-2/5 rounded-sm" />
            </div>
          ))}
        </div>
      ) : products?.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-heading text-3xl font-light text-ink/30 mb-3">No fragrances found</p>
          <p className="font-body text-sm text-ink/40 mb-8">Try adjusting your filters</p>
          <button onClick={clearAll} className="btn-outline text-xs px-6 h-10">Clear Filters</button>
        </div>
      ) : (
        <>
          <p className="font-body text-xs text-ink/40 mb-6">{products?.length} fragrance{products?.length !== 1 ? "s" : ""} found</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 md:gap-8">
            {products?.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
          </div>
        </>
      )}
    </main>
  );
}
