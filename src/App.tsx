import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import CartDrawer from "@/components/CartDrawer";
import Index from "@/pages/Index";

const Products         = lazy(() => import("@/pages/Products"));
const ProductDetail    = lazy(() => import("@/pages/ProductDetail"));
const Cart             = lazy(() => import("@/pages/Cart"));
const Checkout         = lazy(() => import("@/pages/Checkout"));
const Auth             = lazy(() => import("@/pages/Auth"));
const ForgotPassword   = lazy(() => import("@/pages/ForgotPassword"));
const OrderConfirm     = lazy(() => import("@/pages/OrderConfirmation"));
const OrderHistory     = lazy(() => import("@/pages/OrderHistory"));
const Profile          = lazy(() => import("@/pages/Profile"));
const InfoPage         = lazy(() => import("@/pages/InfoPage"));
const NotFound         = lazy(() => import("@/pages/NotFound"));

function Loader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <p className="font-heading text-3xl tracking-[0.3em] text-ink/25 animate-pulse select-none">SIRIE</p>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/auth?redirect=/checkout" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Index />} />
            <Route path="products" element={<Products />} />
            <Route path="products/:slug" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="auth" element={<Auth />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="info" element={<InfoPage />} />
            <Route path="orders" element={<OrderHistory />} />
            <Route path="profile" element={<Profile />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="orders/:id/confirmation" element={<OrderConfirm />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>

      <CartDrawer />

      <Toaster
        richColors position="top-right"
        toastOptions={{ style: { fontFamily: "Jost, sans-serif", fontSize: "13px", letterSpacing: "0.02em" } }}
      />
    </>
  );
}