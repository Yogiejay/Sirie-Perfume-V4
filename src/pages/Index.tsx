import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Flame } from "lucide-react";
import { useFeaturedProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/ProductCard";
import TrustBadges from "@/components/TrustBadges";

// ── Scroll-triggered reveal ──────────────────────────────────
function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: 0.1 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}
      style={{ opacity: vis ? undefined : 0, animationDelay: `${delay}ms`, animationFillMode: "both" }}
      className={`${className} ${vis ? "animate-fade-up" : ""}`}>
      {children}
    </div>
  );
}

// ── Countdown Timer ──────────────────────────────────────────
function CountdownTimer() {
  const [time, setTime] = useState({ h: 4, m: 23, s: 59 });
  useEffect(() => {
    const t = setInterval(() => {
      setTime((prev) => {
        let { h, m, s } = prev;
        if (--s < 0) { s = 59; if (--m < 0) { m = 59; if (--h < 0) h = 23; } }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-2 font-body text-sm">
      {[time.h, time.m, time.s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="w-9 h-9 bg-cream/10 rounded flex items-center justify-center font-medium text-cream text-sm tabular-nums">{pad(v)}</span>
          {i < 2 && <span className="text-gold font-bold text-base">:</span>}
        </span>
      ))}
    </div>
  );
}

export default function Index() {
  const { data: featured, isLoading } = useFeaturedProducts();

  return (
    <>
      {/* ═══ HERO ════════════════════════════════════════════ */}
      <section aria-label="Hero" className="relative min-h-[94svh] flex flex-col justify-end overflow-hidden bg-ink">
        <div className="absolute inset-0" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1541643600914-78b084683702?w=1800&q=85&fit=crop"
            alt="" role="presentation"
            className="w-full h-full object-cover opacity-60"
            loading="eager" fetchPriority="high" decoding="sync"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(26,20,16,0.05) 0%,rgba(26,20,16,0.3) 40%,rgba(26,20,16,0.92) 100%)" }} />
        </div>

        <div className="relative z-10 container mx-auto pb-20 md:pb-28">
          <div className="max-w-[620px]">
            <p className="font-body text-[10px] tracking-[0.4em] uppercase text-gold mb-5 opacity-0 animate-fade-in anim-fill delay-200">
              New Collection 2026
            </p>
            <h1 className="font-heading text-[clamp(3rem,8vw,6.5rem)] font-light text-cream leading-[1.05] mb-6 opacity-0 animate-fade-up anim-fill delay-300">
              The Art of<br /><em>Invisible</em><br />Presence.
            </h1>
            <p className="font-body text-base md:text-lg text-cream/60 leading-relaxed mb-10 max-w-[440px] opacity-0 animate-fade-up anim-fill delay-400">
              Premium women's parfum crafted from the world's rarest floral essences.
              Each bottle holds a memory you haven't made yet.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 opacity-0 animate-fade-up anim-fill delay-500">
              <Link to="/products" className="btn-luxury h-13 px-9 bg-cream text-ink hover:bg-gold hover:text-white transition-colors group text-[11px]">
                Explore Collection <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/products?category=gift_set" className="btn-luxury h-13 px-9 border border-cream/30 text-cream hover:bg-cream/10 transition-colors text-[11px]">
                Shop Gift Sets
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-60" aria-hidden="true">
          <ChevronDown size={18} className="text-cream" />
        </div>
      </section>

      {/* ═══ STATS ═══════════════════════════════════════════ */}
      <section aria-label="Brand stats" className="bg-ink py-12">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-x divide-cream/8">
            {[["12+","Signature Scents"],["50K+","Happy Customers"],["30+","Countries Shipped"],["5★","Average Rating"]].map(([val, lbl]) => (
              <div key={lbl} className="text-center px-4">
                <p className="font-heading text-4xl md:text-5xl text-gold font-light">{val}</p>
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-cream/35 mt-1">{lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FLASH SALE BANNER ══════════════════════════════ */}
      <Reveal className="bg-gold/10 border-y border-gold/20 py-4">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          <div className="flex items-center gap-2">
            <Flame size={16} className="text-gold" aria-hidden="true" />
            <span className="font-body text-[11px] tracking-[0.15em] uppercase font-medium text-ink">Flash Sale — Rose Élixir 20% off</span>
          </div>
          <span className="hidden sm:block text-ink/20">·</span>
          <CountdownTimer />
          <Link to="/products/rose-elixir" className="font-body text-[10px] tracking-[0.15em] uppercase text-gold hover:underline">Shop Now →</Link>
        </div>
      </Reveal>

      {/* ═══ FEATURED PRODUCTS ══════════════════════════════ */}
      <section aria-labelledby="feat-h" className="py-20 md:py-28 container mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <p className="section-label mb-3">The Collection</p>
            <h2 id="feat-h" className="section-heading">Signature Fragrances</h2>
            <div className="divider-gold mt-5" />
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-perfume shimmer" />
                <div className="h-2.5 shimmer w-3/5 rounded-sm" />
                <div className="h-4 shimmer w-2/5 rounded-sm" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
            {featured?.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <ProductCard product={p} priority={i < 2} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={300}>
          <div className="text-center mt-14">
            <Link to="/products" className="btn-outline inline-flex group">
              View All Fragrances <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ═══ TRUST BADGES ═══════════════════════════════════ */}
      <TrustBadges />

      {/* ═══ BRAND STORY ════════════════════════════════════ */}
      <section aria-label="Brand story" className="py-20 md:py-32">
        <div className="container mx-auto grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          <Reveal>
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden bg-blush">
                <img src="https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=800&q=85" alt="Sirie Parfum Rose Élixir bottle on marble" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" width={560} height={700} />
              </div>
              <div className="absolute -bottom-5 -right-5 w-44 h-44 border border-gold/18 -z-10" aria-hidden="true" />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="space-y-6 md:pr-6">
              <p className="section-label">Our Philosophy</p>
              <h2 className="font-heading text-4xl md:text-5xl font-light leading-tight">Fragrance as<br /><em>Memory</em></h2>
              <div className="divider-gold-left" />
              <p className="font-body text-base text-ink/60 leading-relaxed">Every Sirie fragrance begins with one question: what feeling should you carry? Our perfumers spend months sourcing each ingredient — Bulgarian rose fields, Cambodian oud forests, Japanese yuzu groves — until every note is perfect.</p>
              <p className="font-body text-base text-ink/60 leading-relaxed">The result is not just a perfume. It's a second skin — invisible, intimate, irreplaceable.</p>
              <Link to="/about" className="inline-flex items-center gap-2 font-body text-[11px] tracking-[0.18em] uppercase text-gold hover:text-ink transition-colors group">
                Discover Our Story <ArrowRight size={13} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ DISCOVERY CTA ══════════════════════════════════ */}
      <section aria-label="Discovery set CTA" className="relative py-24 overflow-hidden" style={{ background: "linear-gradient(135deg,#1A1410 0%,#3D2E24 50%,#1A1410 100%)" }}>
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #B8964E 1px, transparent 0)", backgroundSize: "32px 32px" }} aria-hidden="true" />
        <div className="relative container mx-auto text-center">
          <Reveal>
            <p className="section-label mb-4">Exclusive</p>
            <h2 className="font-heading text-5xl md:text-6xl font-light text-cream mb-5">Find Your<br /><em>Signature Scent</em></h2>
            <p className="font-body text-base text-cream/50 max-w-md mx-auto mb-10 leading-relaxed">
              Not sure where to start? Our Discovery Set lets you explore five beloved fragrances before committing to a full bottle.
            </p>
            <Link to="/products/discovery-set" className="btn-gold inline-flex group">
              Shop Discovery Set <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ═══ INSTAGRAM GRID ═════════════════════════════════ */}
      <section aria-label="Instagram gallery" className="py-20 container mx-auto">
        <Reveal>
          <div className="text-center mb-10">
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-ink/35 mb-2">@sirieparfum</p>
            <h2 className="font-heading text-3xl font-light">Follow Our World</h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
          {[
            "photo-1541643600914-78b084683702","photo-1588405748880-12d1d2a59f75",
            "photo-1563170351-be82bc888aa4","photo-1587017539504-67cfbddac569",
            "photo-1590156562745-5f46c21dc0a8","photo-1584907797015-7554cd315667",
          ].map((ph, i) => (
            <a key={ph} href="https://instagram.com/sirieparfum" target="_blank" rel="noopener noreferrer"
              aria-label={`Instagram post ${i + 1}`} className="aspect-square overflow-hidden bg-blush group">
              <img src={`https://images.unsplash.com/${ph}?w=280&q=70`} alt="" role="presentation"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" width={280} height={280} />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
