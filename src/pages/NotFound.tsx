import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  useEffect(() => { document.title = "Page Not Found — Sirie Parfum"; }, []);
  return (
    <main className="min-h-[80vh] flex items-center justify-center py-20 page-enter">
      <div className="container mx-auto text-center max-w-lg px-4">
        <p className="font-heading text-[8rem] md:text-[10rem] font-light leading-none text-ink/8 select-none" aria-hidden="true">404</p>
        <h1 className="font-heading text-4xl font-light -mt-6 mb-3">Page Not Found</h1>
        <div className="divider-gold mb-6" />
        <p className="font-body text-base text-ink/55 leading-relaxed mb-10">
          The page you're looking for has moved or doesn't exist.<br />
          Let us guide you back to our collection.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary group">
            Go Home <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link to="/products" className="btn-outline">View Collection</Link>
        </div>
      </div>
    </main>
  );
}
