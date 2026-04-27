import { useQuery } from "@tanstack/react-query";
import { supabase, isMockMode } from "@/integrations/supabase/client";
import type { Product, ProductFilters } from "@/types";

export const PRODUCTS: Product[] = [
  {
    id: "1", name: "Rose Élixir", slug: "rose-elixir",
    description: "A sophisticated floral parfum anchored in Bulgarian rose absolute, brightened by bergamot and warmed by soft musk. The signature scent of Sirie — for women who leave a memory in every room they grace.",
    short_description: "Bulgarian rose meets bergamot in our iconic signature parfum.",
    price: 595000, compare_at_price: 750000, stock: 50, category: "floral", size: "50ml", sku: "SIR-001",
    image_url: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683702?w=900&q=85",
      "https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=900&q=85",
      "https://images.unsplash.com/photo-1595425970377-c9703cf48b6b?w=900&q=85",
    ],
    featured: true, active: true,
    notes_top: "Bergamot, Pink Pepper, Lemon Zest",
    notes_heart: "Bulgarian Rose, Jasmine Sambac, Peony",
    notes_base: "Sandalwood, White Musk, Amber",
  },
  {
    id: "2", name: "Oud Noir", slug: "oud-noir",
    description: "Deep, resinous, and commanding. Cambodian oud meets black rose for an evening fragrance of rare intensity. Worn by women who need no introduction.",
    short_description: "Cambodian oud meets black rose — rare evening intensity.",
    price: 785000, stock: 30, category: "oud", size: "50ml", sku: "SIR-002",
    image_url: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=900&q=85",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=85",
    ],
    featured: true, active: true,
    notes_top: "Black Pepper, Saffron, Cardamom",
    notes_heart: "Black Rose, Oud, Incense",
    notes_base: "Vetiver, Patchouli, Dark Leather",
  },
  {
    id: "3", name: "Jardin Blanc", slug: "jardin-blanc",
    description: "A garden of white flowers captured at dusk. Tuberose, gardenia, and neroli in their most delicate expression — pure, ethereal, unforgettable.",
    short_description: "White flowers at dusk — pure ethereal beauty.",
    price: 520000, stock: 45, category: "floral", size: "30ml", sku: "SIR-003",
    image_url: "https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=900&q=85"],
    featured: false, active: true,
    notes_top: "Neroli, Lemon Zest, Petitgrain",
    notes_heart: "Tuberose, Gardenia, Peony",
    notes_base: "White Musk, Cedarwood, Sandalwood",
  },
  {
    id: "4", name: "Lumière Dorée", slug: "lumiere-doree",
    description: "Golden citrus and warm spice for the woman who owns every room she enters. A radiant, joyful fragrance that turns heads from morning to midnight.",
    short_description: "Radiant citrus and warm spice — pure golden joy.",
    price: 650000, stock: 35, category: "citrus", size: "50ml", sku: "SIR-004",
    image_url: "https://images.unsplash.com/photo-1590156562745-5f46c21dc0a8?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1590156562745-5f46c21dc0a8?w=900&q=85"],
    featured: true, active: true,
    notes_top: "Mandarin, Yuzu, Cardamom",
    notes_heart: "Iris, Mimosa, Ylang-Ylang",
    notes_base: "Benzoin, Vanilla, Gold Amber",
  },
  {
    id: "5", name: "Musc Sacré", slug: "musc-sacre",
    description: "Sacred musk elevated with orris root and soft woods. A skin scent that becomes entirely your own — intimate, mysterious, irreplaceable.",
    short_description: "Sacred musk and orris root — a second skin.",
    price: 720000, stock: 25, category: "oriental", size: "50ml", sku: "SIR-005",
    image_url: "https://images.unsplash.com/photo-1584907797015-7554cd315667?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1584907797015-7554cd315667?w=900&q=85"],
    featured: false, active: true,
    notes_top: "White Musk, Aldehydes",
    notes_heart: "Orris Root, Violet, Rose",
    notes_base: "Sandalwood, Cashmere Wood, Amber",
  },
  {
    id: "6", name: "Discovery Set", slug: "discovery-set",
    description: "Five of our most beloved fragrances in 10ml travel sizes. The perfect introduction to the world of Sirie — or a thoughtful gift for someone extraordinary.",
    short_description: "Five signature scents in 10ml travel sizes.",
    price: 895000, stock: 20, category: "gift_set", size: "5×10ml", sku: "SIR-SET-001",
    image_url: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6b?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1595425970377-c9703cf48b6b?w=900&q=85"],
    featured: true, active: true,
    notes_top: "Curated collection",
    notes_heart: "5 signature scents",
    notes_base: "Gift-ready presentation",
  },
  {
    id: "7", name: "Aqua Floralis", slug: "aqua-floralis",
    description: "Crisp sea air and fresh white florals — a fragrance as clean and alive as a morning by the ocean. Light, effortless, endlessly wearable.",
    short_description: "Sea air and fresh white florals — effortless freshness.",
    price: 480000, stock: 60, category: "fresh", size: "30ml", sku: "SIR-007",
    image_url: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=85"],
    featured: false, active: true,
    notes_top: "Sea Salt, Bergamot, Cucumber",
    notes_heart: "White Jasmine, Lily of the Valley",
    notes_base: "Driftwood, Vetiver, Musk",
  },
  {
    id: "8", name: "Velvet Oud", slug: "velvet-oud",
    description: "The softer side of oud — smoky rose, warm vanilla, and precious woods wrapped in velvety amber. Seductive without being loud.",
    short_description: "Smoky rose, warm vanilla, precious oud — seductive luxury.",
    price: 850000, stock: 15, category: "oud", size: "50ml", sku: "SIR-008",
    image_url: "https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=600&q=80",
    images: ["https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=900&q=85"],
    featured: false, active: true,
    notes_top: "Smoked Rose, Nutmeg",
    notes_heart: "Oud Wood, Orris, Violet",
    notes_base: "Vanilla, Tonka Bean, Amber",
  },
];

async function fetchProducts(filters?: ProductFilters): Promise<Product[]> {
  if (!isMockMode) {
    try {
      let q = supabase.from("products").select("*").eq("active", true);
      if (filters?.category) q = q.eq("category", filters.category);
      if (filters?.inStock) q = q.gt("stock", 0);
      if (filters?.minPrice) q = q.gte("price", filters.minPrice);
      if (filters?.maxPrice) q = q.lte("price", filters.maxPrice);
      if (filters?.search) q = q.ilike("name", `%${filters.search}%`);
      switch (filters?.sort) {
        case "price_asc": q = q.order("price", { ascending: true }); break;
        case "price_desc": q = q.order("price", { ascending: false }); break;
        case "newest": q = q.order("created_at", { ascending: false }); break;
        default: q = q.order("featured", { ascending: false }); break;
      }
      const { data, error } = await q;
      if (!error && data) return data as Product[];
    } catch { /* fall through to mock */ }
  }

  // Mock filtering
  let results = [...PRODUCTS];
  if (filters?.category) results = results.filter((p) => p.category === filters.category);
  if (filters?.search) results = results.filter((p) => p.name.toLowerCase().includes(filters.search!.toLowerCase()));
  if (filters?.minPrice) results = results.filter((p) => p.price >= filters.minPrice!);
  if (filters?.maxPrice) results = results.filter((p) => p.price <= filters.maxPrice!);
  if (filters?.inStock) results = results.filter((p) => p.stock > 0);
  if (filters?.sort === "price_asc") results.sort((a, b) => a.price - b.price);
  if (filters?.sort === "price_desc") results.sort((a, b) => b.price - a.price);
  if (!filters?.sort || filters.sort === "featured") results.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return results;
}

async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!isMockMode) {
    try {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).single();
      if (!error && data) return data as Product;
    } catch { /* fall through */ }
  }
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function useProducts(filters?: ProductFilters) {
  return useQuery({ queryKey: ["products", filters], queryFn: () => fetchProducts(filters), staleTime: 1000 * 60 * 5 });
}

export function useProduct(slug: string) {
  return useQuery({ queryKey: ["product", slug], queryFn: () => fetchProductBySlug(slug), enabled: !!slug, staleTime: 1000 * 60 * 10 });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => fetchProducts({ sort: "featured" }),
    staleTime: 1000 * 60 * 5,
    select: (data) => data.filter((p) => p.featured).slice(0, 4),
  });
}
