import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { supabase, isMockMode } from "@/integrations/supabase/client";
import { sendPasswordResetEmail, isMockEmail } from "@/utils/emailjs";
import { toast } from "sonner";

async function triggerReset(email: string): Promise<void> {
  const resetLink = isMockMode
    ? `${window.location.origin}/auth?reset=1&email=${encodeURIComponent(email)}`
    : `${window.location.origin}/auth?reset=1`;

  // 1. Send email via EmailJS (real or mock-logged)
  await sendPasswordResetEmail(email, "", resetLink);

  // 2. Trigger Supabase reset (if connected — handles the actual token)
  if (!isMockMode) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?reset=1`,
    });
    if (error) throw error;
  }
}

export default function ForgotPassword() {
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => { document.title = "Reset Password — Sirie Parfum"; }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address."); return;
    }
    setLoading(true); setError(null);
    try {
      await triggerReset(trimmed);
      setSent(true);
      toast.success(
        isMockEmail
          ? "Reset link logged to DevTools → Console (mock)"
          : "Reset email sent! Check your inbox."
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send reset email";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center py-16 page-enter">
      <div className="w-full max-w-md px-6">

        <div className="text-center mb-10">
          <Link to="/" className="font-heading text-3xl tracking-[0.3em] text-ink hover:text-gold transition-colors">SIRIE</Link>
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-ink/40 mt-2">Password Reset</p>
        </div>

        {sent ? (
          <div className="text-center space-y-5 animate-fade-up">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-green-50 border border-green-100 flex items-center justify-center">
                <CheckCircle size={32} className="text-green-500" aria-hidden="true" />
              </div>
            </div>
            <h1 className="font-heading text-3xl font-light">Check your inbox</h1>
            <p className="font-body text-sm text-ink/60 leading-relaxed">
              We sent a reset link to <strong className="text-ink">{email}</strong>.<br />
              It expires in 1 hour. Check spam if you don't see it.
            </p>

            {/* Status banners */}
            {isMockEmail ? (
              <div className="bg-amber-50 border border-amber-200 rounded-sm p-4 text-left">
                <p className="font-body text-xs text-amber-800 font-medium mb-1">🔧 Mock Email Mode</p>
                <p className="font-body text-xs text-amber-700 leading-relaxed">
                  No real email was sent. Open DevTools → Console to see the simulated email.<br />
                  To enable real sends: add <code className="bg-amber-100 px-1">VITE_EMAILJS_SERVICE_ID</code> and
                  {" "}<code className="bg-amber-100 px-1">VITE_EMAILJS_PUBLIC_KEY</code> to your{" "}
                  <code className="bg-amber-100 px-1">.env</code> file.
                </p>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-100 rounded-sm p-3 text-left">
                <p className="font-body text-xs text-green-700">
                  ✅ Real email sent via EmailJS. Delivery usually takes under 30 seconds.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={() => { setSent(false); setEmail(""); }}
                className="btn-outline w-full"
              >
                Try a different email
              </button>
              <Link to="/auth" className="btn-ghost flex justify-center items-center gap-1.5 text-[11px]">
                <ArrowLeft size={12} aria-hidden="true" /> Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="font-heading text-3xl font-light mb-2">Forgot your password?</h1>
              <p className="font-body text-sm text-ink/55 leading-relaxed">
                Enter your account email and we'll send a reset link instantly.
              </p>
            </div>

            {/* EmailJS status */}
            <div className={`rounded-sm px-4 py-3 flex items-start gap-2 ${isMockEmail ? "bg-amber-50 border border-amber-200" : "bg-green-50 border border-green-100"}`}>
              {isMockEmail
                ? <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" aria-hidden="true" />
                : <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" aria-hidden="true" />
              }
              <p className={`font-body text-xs ${isMockEmail ? "text-amber-700" : "text-green-700"}`}>
                {isMockEmail
                  ? "EmailJS not configured — reset link will log to console (mock mode)."
                  : "EmailJS connected — real email will be sent to your inbox."
                }
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="reset-email" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30" aria-hidden="true" />
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(null); }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    inputMode="email"
                    required
                    className={`input-luxury w-full pl-10 pr-4 ${error ? "border-red-400" : ""}`}
                  />
                </div>
                {error && (
                  <p className="font-body text-xs text-red-500 mt-1 flex items-center gap-1.5">
                    <AlertCircle size={11} aria-hidden="true" /> {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className={`btn-primary-lg w-full ${loading || !email.trim() ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                {loading ? <span role="status">Sending…</span> : "Send Reset Link"}
              </button>
            </form>

            <div className="text-center">
              <Link to="/auth" className="font-body text-xs text-ink/45 hover:text-ink transition-colors flex items-center justify-center gap-1.5">
                <ArrowLeft size={12} aria-hidden="true" /> Back to Sign In
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}