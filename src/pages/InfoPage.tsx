import { useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";

// ── Scrolls to anchor on mount / hash change ──────────────
function useHashScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);
}

// ── Individual section ─────────────────────────────────────
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-12 border-b border-ink/8 scroll-mt-24">
      <h2 className="font-heading text-3xl font-light mb-6">{title}</h2>
      <div className="font-body text-base text-ink/65 leading-relaxed space-y-4 max-w-2xl">
        {children}
      </div>
    </section>
  );
}

export default function InfoPage() {
  useHashScroll();

  useEffect(() => { document.title = "Information — Sirie Parfum"; }, []);

  return (
    <main className="container mx-auto py-12 max-w-3xl page-enter">
      <nav className="mb-8 flex flex-wrap gap-3" aria-label="Page sections">
        {[
          ["#faq","FAQ"],["#shipping","Shipping"],["#returns","Returns"],["#contact","Contact"],
          ["#story","Our Story"],["#ingredients","Ingredients"],["#press","Press"],
          ["#sustainability","Sustainability"],["#privacy","Privacy"],["#terms","Terms"],["#cookies","Cookies"],
        ].map(([hash, label]) => (
          <a key={hash} href={hash}
            className="font-body text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 border border-ink/15 text-ink/50 hover:border-gold hover:text-gold transition-colors">
            {label}
          </a>
        ))}
      </nav>

      <Section id="faq" title="Frequently Asked Questions">
        <p><strong>How long does a Sirie parfum last?</strong><br />Our parfums contain 20–30% fragrance concentration, delivering 8–12 hours of longevity on skin and up to 24 hours on fabric.</p>
        <p><strong>Are your fragrances cruelty-free?</strong><br />Yes. Sirie Parfum is 100% cruelty-free. We never test on animals and source from certified ethical suppliers.</p>
        <p><strong>Can I return a fragrance I've opened?</strong><br />We accept returns on unopened items within 30 days. Opened items are not eligible due to hygiene regulations.</p>
        <p><strong>Do you ship internationally?</strong><br />Yes — we ship to 30+ countries via DHL and FedEx. Delivery takes 7–14 business days for international orders.</p>
        <p><strong>How do I track my order?</strong><br />You'll receive a tracking number via email once your order is dispatched, usually within 1–2 business days.</p>
      </Section>

      <Section id="shipping" title="Shipping Information">
        <p><strong>Domestic (Indonesia):</strong></p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Standard (3–7 days): Rp 25.000</li>
          <li>Express (1–2 days): Rp 45.000</li>
          <li>Free shipping on orders over Rp 1.000.000</li>
        </ul>
        <p className="mt-2"><strong>International:</strong></p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Asia Pacific (5–9 days): from USD 12</li>
          <li>Europe / Americas (7–14 days): from USD 18</li>
          <li>Tracking provided for all international shipments</li>
        </ul>
        <p className="text-sm text-ink/50">Orders placed before 2pm WIB on weekdays are processed same day. Orders placed on weekends ship on Monday.</p>
      </Section>

      <Section id="returns" title="Returns & Exchanges">
        <p>We want you to love your Sirie fragrance. If you're not completely satisfied, here's our policy:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>30-day return window</strong> on all unopened, sealed items</li>
          <li>Items must be in original packaging with seal intact</li>
          <li>Email <a href="mailto:returns@sirieparfum.com" className="text-gold hover:underline">returns@sirieparfum.com</a> with your order number to initiate a return</li>
          <li>Refunds processed within 5–7 business days of receipt</li>
          <li>Discovery Set is non-returnable once any vial has been opened</li>
        </ul>
      </Section>

      <Section id="contact" title="Contact Us">
        <p>We're here to help Monday–Friday, 9am–6pm WIB.</p>
        <div className="bg-cream-dark/30 border border-ink/8 p-5 space-y-3">
          <p>📧 <a href="mailto:hello@sirieparfum.com" className="text-gold hover:underline">hello@sirieparfum.com</a> — General inquiries</p>
          <p>📧 <a href="mailto:orders@sirieparfum.com" className="text-gold hover:underline">orders@sirieparfum.com</a> — Order support</p>
          <p>📱 <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">WhatsApp: +62 812-3456-7890</a></p>
          <p>📸 <a href="https://instagram.com/sirieparfum" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">@sirieparfum</a> on Instagram</p>
        </div>
        <p className="text-sm text-ink/50">For press and wholesale enquiries, please email <a href="mailto:press@sirieparfum.com" className="text-gold hover:underline">press@sirieparfum.com</a>.</p>
      </Section>

      <Section id="story" title="Our Story">
        <p>Sirie was born from a single belief: that a fragrance should be more than a scent — it should be a memory, an emotion, an invisible signature that follows you through every room you grace.</p>
        <p>Founded in 2022 by a team of fragrance obsessives with roots in Paris and Jakarta, Sirie bridges the world of French haute parfumerie with the warmth of Southeast Asian botanicals. Our perfumers source the finest ingredients — Bulgarian rose, Cambodian oud, Japanese yuzu — blending them into compositions that are both globally luxurious and distinctly personal.</p>
        <p>Every bottle is a small act of devotion to the art of scent.</p>
      </Section>

      <Section id="ingredients" title="Our Ingredients">
        <p>We believe extraordinary fragrance begins with extraordinary ingredients. Sirie sources only:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Bulgarian Rose Absolute</strong> — hand-harvested at dawn in the Valley of Roses</li>
          <li><strong>Cambodian Oud</strong> — sustainably farmed, aged minimum 10 years</li>
          <li><strong>Grasse Jasmine</strong> — the gold standard of floral fragrance materials</li>
          <li><strong>Madagascan Vanilla</strong> — wild-harvested, bourbon variety</li>
          <li><strong>Ambergris substitute</strong> — 100% synthetic, cruelty-free</li>
        </ul>
        <p className="text-sm text-ink/50">Full ingredient lists (INCI) are available on each product page and included with every shipment.</p>
      </Section>

      <Section id="press" title="Press">
        <p>For press enquiries, sample requests, or editorial features, please contact our PR team:</p>
        <p>📧 <a href="mailto:press@sirieparfum.com" className="text-gold hover:underline">press@sirieparfum.com</a></p>
        <p className="font-medium mt-4">Media mentions:</p>
        <ul className="list-disc pl-5 space-y-1 text-ink/60">
          <li>"The most exciting new Indonesian luxury brand" — Vogue Indonesia, 2024</li>
          <li>"Sirie Rose Élixir is the floral of the season" — Harper's Bazaar, 2024</li>
          <li>"A scent house to watch" — The Jakarta Post, 2023</li>
        </ul>
      </Section>

      <Section id="sustainability" title="Sustainability">
        <p>Luxury and responsibility are not opposites. At Sirie, sustainability is woven into every decision:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Packaging:</strong> 100% recyclable glass and FSC-certified paper</li>
          <li><strong>Refill program:</strong> Return your empty bottle for a 15% discount on your next purchase</li>
          <li><strong>Carbon offset:</strong> We offset 120% of all shipping emissions via Gold Standard credits</li>
          <li><strong>Cruelty-free:</strong> Never tested on animals, certified by PETA</li>
          <li><strong>Fair trade:</strong> All ingredient suppliers are audited for fair labour practices annually</li>
        </ul>
      </Section>

      <Section id="privacy" title="Privacy Policy">
        <p>Last updated: January 2025</p>
        <p>Sirie Parfum ("we", "us") collects only the information necessary to process your orders and improve your experience. We never sell your personal data to third parties.</p>
        <p><strong>Data we collect:</strong> Name, email, shipping address, order history, and browser data for analytics.</p>
        <p><strong>How we use it:</strong> Order fulfillment, customer service, and (with consent) marketing communications.</p>
        <p><strong>Your rights:</strong> You may request access to, correction of, or deletion of your personal data at any time by emailing <a href="mailto:privacy@sirieparfum.com" className="text-gold hover:underline">privacy@sirieparfum.com</a>.</p>
        <p><strong>Cookies:</strong> We use essential cookies for cart functionality and optional analytics cookies (you can opt out below).</p>
      </Section>

      <Section id="terms" title="Terms of Service">
        <p>Last updated: January 2025</p>
        <p>By using the Sirie Parfum website and purchasing our products, you agree to these terms. All orders are subject to product availability. We reserve the right to cancel orders in cases of pricing errors or stock discrepancies.</p>
        <p>Prices are listed in Indonesian Rupiah (IDR) and may be displayed in other currencies for reference. All transactions are processed in IDR.</p>
        <p>Intellectual property including the Sirie name, logo, and product descriptions are the exclusive property of Sirie Parfum and may not be reproduced without written permission.</p>
      </Section>

      <Section id="cookies" title="Cookie Policy">
        <p>We use cookies to make Sirie work properly and to improve your experience:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Essential cookies:</strong> Required for the cart, checkout, and authentication to function. Cannot be disabled.</li>
          <li><strong>Analytics cookies:</strong> Help us understand how visitors use the site (Google Analytics). You can opt out.</li>
          <li><strong>Marketing cookies:</strong> Used to show relevant ads on social media platforms. Only set with your consent.</li>
        </ul>
        <p className="text-sm text-ink/50">To manage cookies, adjust your browser settings or contact us at <a href="mailto:privacy@sirieparfum.com" className="text-gold hover:underline">privacy@sirieparfum.com</a>.</p>
      </Section>

      <div className="py-10 text-center">
        <Link to="/products" className="btn-outline inline-flex">Back to Collection</Link>
      </div>
    </main>
  );
}
