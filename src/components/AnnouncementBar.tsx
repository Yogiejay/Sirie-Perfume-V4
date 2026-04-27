import { Truck, Gift, Star, Shield } from "lucide-react";

const MSGS = [
  { icon: Truck,   text: "Free shipping on orders over Rp 1.000.000" },
  { icon: Gift,    text: "Complimentary gift wrapping on every order" },
  { icon: Star,    text: "5-star rated by 50,000+ customers worldwide" },
  { icon: Shield,  text: "100% authentic — certified luxury fragrances" },
  { icon: Truck,   text: "Express worldwide delivery available" },
  { icon: Gift,    text: "Free samples with every purchase" },
];

const REPEATED = [...MSGS, ...MSGS];

export default function AnnouncementBar() {
  return (
    <div className="bg-ink h-9 flex items-center overflow-hidden" role="marquee" aria-label="Store announcements">
      <div className="flex items-center gap-14 whitespace-nowrap animate-marquee" style={{ willChange: "transform" }}>
        {REPEATED.map(({ icon: Icon, text }, i) => (
          <span key={i} className="flex items-center gap-2 font-body text-[10px] tracking-[0.2em] uppercase text-cream/80">
            <Icon size={11} className="text-gold shrink-0" aria-hidden="true" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
