import { Shield, RefreshCcw, Truck, Award } from "lucide-react";

const BADGES = [
  { icon: Truck,       title: "Free Worldwide Shipping", desc: "Orders over Rp 1.000.000" },
  { icon: Shield,      title: "100% Authentic",          desc: "Certified genuine fragrances" },
  { icon: RefreshCcw,  title: "30-Day Returns",          desc: "Hassle-free refund policy" },
  { icon: Award,       title: "Luxury Packaging",        desc: "Gift-ready presentation always" },
];

export default function TrustBadges() {
  return (
    <section aria-label="Why shop with Sirie" className="border-y border-ink/8 py-10 bg-cream-dark/20">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {BADGES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center gap-3 px-3">
              <div className="w-10 h-10 rounded-full border border-gold/25 flex items-center justify-center">
                <Icon size={17} className="text-gold" aria-hidden="true" />
              </div>
              <div>
                <p className="font-body text-[10px] tracking-[0.12em] uppercase font-medium text-ink mb-1">{title}</p>
                <p className="font-body text-[10px] text-ink/45">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
