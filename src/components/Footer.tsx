import { Link } from "react-router-dom";
import { Instagram, Mail, Heart } from "lucide-react";

// ── Only link to REAL routes that exist in App.tsx ──────────
// Static-info links open an inline modal instead of 404-ing
const COLS = {
  Shop: [
    { to: "/products",                    label: "All Fragrances" },
    { to: "/products?category=floral",    label: "Floral" },
    { to: "/products?category=oud",       label: "Oud & Woods" },
    { to: "/products?category=gift_set",  label: "Gift Sets" },
  ],
  Help: [
    { to: "/info#faq",       label: "FAQ" },
    { to: "/info#shipping",  label: "Shipping Info" },
    { to: "/info#returns",   label: "Returns" },
    { to: "/info#contact",   label: "Contact Us" },
  ],
  Brand: [
    { to: "/info#story",           label: "Our Story" },
    { to: "/info#ingredients",     label: "Our Ingredients" },
    { to: "/info#press",           label: "Press" },
    { to: "/info#sustainability",  label: "Sustainability" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-ink text-cream" aria-label="Site footer">
      <div className="container mx-auto pt-16 pb-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <Link to="/" className="font-heading text-3xl tracking-[0.25em] text-cream hover:text-gold transition-colors">SIRIE</Link>
            <p className="font-body text-sm text-cream/45 mt-4 leading-relaxed max-w-[260px]">
              Luxury women's fragrances crafted from the world's rarest botanical essences. Elegance distilled into every bottle.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="https://instagram.com/sirieparfum" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-cream/35 hover:text-gold transition-colors"><Instagram size={17} /></a>
              <a href="mailto:hello@sirieparfum.com" aria-label="Email us" className="text-cream/35 hover:text-gold transition-colors"><Mail size={17} /></a>
            </div>
          </div>
          {Object.entries(COLS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="font-body text-[9px] tracking-[0.28em] uppercase text-cream/30 mb-5">{heading}</h3>
              <ul className="space-y-3" role="list">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="font-body text-sm text-cream/60 hover:text-cream transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-cream/8">
        <div className="container mx-auto py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-[11px] text-cream/25 flex items-center gap-1.5">
            © {new Date().getFullYear()} Sirie Parfum. Made with <Heart size={10} className="text-gold" aria-hidden="true" /> for fragrance lovers.
          </p>
          <div className="flex items-center gap-5">
            {[
              { label: "Privacy", to: "/info#privacy" },
              { label: "Terms",   to: "/info#terms" },
              { label: "Cookies", to: "/info#cookies" },
            ].map(({ label, to }) => (
              <Link key={label} to={to} className="font-body text-[10px] text-cream/25 hover:text-cream/55 transition-colors">{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
