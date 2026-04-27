import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, Search, User, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/hooks/useAuth";

const LINKS = [
  { to: "/products", label: "Collection" },
  { to: "/products?category=floral", label: "Floral" },
  { to: "/products?category=oud", label: "Oud & Woods" },
  { to: "/products?category=gift_set", label: "Gift Sets" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const totalItems = useCartStore((s) => s.totalItems());
  const toggleCart = useCartStore((s) => s.toggleCart);
  const { user } = useAuth();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header role="banner" className={cn(
      "sticky top-0 z-40 transition-all duration-300",
      scrolled ? "bg-cream/95 backdrop-blur-sm shadow-sm" : "bg-cream"
    )}>
      <nav aria-label="Main navigation" className="container mx-auto flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link to="/" aria-label="Sirie Parfum — Home" className="font-heading text-2xl md:text-3xl tracking-[0.25em] text-ink hover:text-gold transition-colors shrink-0">
          SIRIE
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-8" role="list">
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} aria-current={pathname === to ? "page" : undefined}
                className={cn("font-body text-[10px] tracking-[0.22em] uppercase transition-colors pb-0.5",
                  pathname.startsWith(to.split("?")[0]) ? "text-gold border-b border-gold" : "text-ink/55 hover:text-ink"
                )}>
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Icons */}
        <div className="flex items-center gap-0.5">
          <button aria-label="Search perfumes" onClick={() => navigate("/products")}
            className="p-2.5 text-ink/50 hover:text-ink transition-colors">
            <Search size={17} aria-hidden="true" />
          </button>
          {/* <Link to={user ? "/orders" : "/auth"} */}
          {/* // aria-label={user ? "My orders" : "Sign in"} */}
          <Link to={user ? "/profile" : "/auth"}
            aria-label={user ? "My orders" : "Sign in"}
            className="p-2.5 text-ink/50 hover:text-ink transition-colors">
            <User size={17} aria-hidden="true" />
          </Link>
          <button onClick={toggleCart}
            aria-label={`Shopping bag — ${totalItems} item${totalItems !== 1 ? "s" : ""}`}
            className="relative p-2.5 text-ink/50 hover:text-ink transition-colors">
            <ShoppingBag size={17} aria-hidden="true" />
            {totalItems > 0 && (
              <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-[18px] h-[18px] rounded-full bg-gold text-white text-[9px] font-body font-medium flex items-center justify-center">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </button>
          <button className="md:hidden p-2.5 text-ink/50 hover:text-ink transition-colors"
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}>
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-nav" role="dialog" aria-label="Mobile navigation"
          className="md:hidden border-t border-ink/8 bg-cream animate-fade-in">
          <nav className="container mx-auto py-7">
            <ul className="flex flex-col gap-5" role="list">
              {LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} aria-current={pathname === to ? "page" : undefined}
                    className="font-body text-sm tracking-[0.2em] uppercase text-ink hover:text-gold transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
              <li className="pt-3 border-t border-ink/8">
                {/* <Link to={user ? "/orders" : "/auth"} */}
                <Link to={user ? "/profile" : "/auth"}
                  className="font-body text-sm tracking-[0.2em] uppercase text-ink/50 hover:text-ink transition-colors">
                  {user ? "My Orders" : "Sign In"}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}