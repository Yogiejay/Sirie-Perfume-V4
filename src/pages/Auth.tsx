import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, Mail, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isMockMode } from "@/integrations/supabase/client";
import { sendWelcomeEmail, isMockEmail } from "@/utils/emailjs";
import { toast } from "sonner";

type Mode = "signin" | "signup";

// ── Verification pending ──────────────────────────────────────
function VerificationPending({
  email, name, onResend,
}: { email: string; name: string; onResend: () => void }) {
  const [resent, setResent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const handleResend = async () => {
    try {
      await sendWelcomeEmail(email, name);
      onResend();
      setResent(true);
      setCountdown(30);
      toast.success(isMockEmail ? "Logged to console (mock mode)" : "Verification email resent!");
    } catch {
      toast.error("Could not resend. Try signing up again.");
    }
  };

  return (
    <div className="text-center space-y-5 animate-fade-up">
      <div className="flex justify-center">
        <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
          <Mail size={30} className="text-blue-500" aria-hidden="true" />
        </div>
      </div>

      <div>
        <h2 className="font-heading text-3xl font-light mb-2">Check your email</h2>
        <p className="font-body text-sm text-ink/60 leading-relaxed">
          We sent a verification link to <strong className="text-ink">{email}</strong>.<br />
          Click it to activate your account, then sign in here.
        </p>
      </div>

      {isMockEmail ? (
        <div className="bg-amber-50 border border-amber-200 rounded-sm p-4 text-left space-y-2">
          <p className="font-body text-xs text-amber-800 font-medium">🔧 EmailJS Not Configured</p>
          <p className="font-body text-xs text-amber-700 leading-relaxed">
            No real email was sent. Open DevTools → Console to see the simulated email content.
          </p>
          <p className="font-body text-xs text-amber-600 leading-relaxed">
            To send real emails: add <code className="bg-amber-100 px-1">VITE_EMAILJS_SERVICE_ID</code> and{" "}
            <code className="bg-amber-100 px-1">VITE_EMAILJS_PUBLIC_KEY</code> to your{" "}
            <code className="bg-amber-100 px-1">.env</code> file.
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-100 rounded-sm p-3 text-left">
          <p className="font-body text-xs text-green-700 flex items-center gap-2">
            <CheckCircle size={12} aria-hidden="true" />
            Welcome email sent via EmailJS to <strong>{email}</strong>
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          onClick={handleResend}
          disabled={countdown > 0}
          className={`btn-outline w-full ${countdown > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {countdown > 0 ? `Resend in ${countdown}s` : "Resend verification email"}
        </button>

        {/* In mock mode, allow direct sign in since there's no real verification */}
        {isMockMode && (
          <Link to="/auth" onClick={() => window.location.reload()} className="btn-ghost flex justify-center text-[11px]">
            Back to Sign In (mock mode allows direct login)
          </Link>
        )}
        {!isMockMode && (
          <button onClick={() => window.location.reload()} className="btn-ghost flex justify-center text-[11px]">
            Already verified? Sign in
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Auth ─────────────────────────────────────────────────
export default function Auth() {
  const [mode,          setMode]          = useState<Mode>("signin");
  const [email,         setEmail]         = useState("");
  const [password,      setPassword]      = useState("");
  const [name,          setName]          = useState("");
  const [showPw,        setShowPw]        = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [pendingVerify, setPendingVerify] = useState(false);

  const { user, signInWithEmail, signUpWithEmail } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // After login: redirect to /profile (not home)
  // Unless coming from a specific redirect param (e.g. /checkout)
  const redirect = params.get("redirect") || "/profile";

  useEffect(() => {
    document.title = `${mode === "signin" ? "Sign In" : "Create Account"} — Sirie Parfum`;
  }, [mode]);

  // Redirect when user becomes authenticated
  useEffect(() => {
    if (user) {
      navigate(redirect, { replace: true });
    }
  }, [user, navigate, redirect]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setEmail(""); setPassword(""); setName(""); setShowPw(false);
    setPendingVerify(false);
  };

  const handleResend = async () => {
    if (!isMockMode) {
      try { await signUpWithEmail(email, password, name); } catch { /* ignore */ }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    setLoading(true);

    try {
      if (mode === "signin") {
        // ── Sign In ──────────────────────────────────────────
        const { error } = await signInWithEmail(email, password);

        if (error) {
          if (error.message?.toLowerCase().includes("not confirmed")) {
            // Send a fresh welcome email as a "re-verification" trigger
            sendWelcomeEmail(email, name || "there").catch(console.error);
            setPendingVerify(true);
            toast.error("Please verify your email first. Check your inbox.");
          } else if (error.message?.toLowerCase().includes("invalid")) {
            toast.error("Incorrect email or password.");
          } else {
            throw error;
          }
          return;
        }

        // Mock mode: auto-navigate
        if (isMockMode) {
          toast.success("Signed in ✓");
          navigate(redirect, { replace: true });
        }
        // Real mode: useEffect above handles redirect when user state updates

      } else {
        // ── Sign Up ──────────────────────────────────────────
        if (!name.trim()) { toast.error("Please enter your name"); return; }
        if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

        const { data, error } = await signUpWithEmail(email, password, name.trim());

        if (error) {
          if (error.message?.toLowerCase().includes("already registered")) {
            toast.error("An account with this email already exists. Sign in instead.");
            switchMode("signin");
          } else {
            throw error;
          }
          return;
        }

        // ── Real welcome email via EmailJS ────────────────────
        // Fires regardless of mock/real mode
        // - Mock EmailJS: logs to console
        // - Real EmailJS: sends to user inbox
        try {
          await sendWelcomeEmail(email, name.trim());
          if (!isMockEmail) {
            toast.success(`Welcome email sent to ${email}!`, { duration: 4000 });
          }
        } catch (emailErr) {
          console.warn("[EmailJS] Welcome email failed:", emailErr);
        }

        if (isMockMode) {
          // Mock: no real account created — show mock notice then redirect
          toast.success("Account created (mock mode) ✓");
          navigate(redirect, { replace: true });
        } else if (!data?.user || data.user.identities?.length === 0) {
          // Already registered + unverified
          setPendingVerify(true);
          toast.error("Email already registered. Check your inbox for a verification link.");
        } else {
          // New real account — needs email verification before login
          setPendingVerify(true);
        }
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Verification pending screen ───────────────────────────
  if (pendingVerify) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center py-16 page-enter">
        <div className="w-full max-w-md px-6">
          <div className="text-center mb-8">
            <Link to="/" className="font-heading text-3xl tracking-[0.3em] text-ink hover:text-gold transition-colors">
              SIRIE
            </Link>
          </div>
          <VerificationPending email={email} name={name} onResend={handleResend} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[80vh] flex items-center justify-center py-16 page-enter">
      <div className="w-full max-w-md px-6">

        {/* Brand */}
        <div className="text-center mb-10">
          <Link to="/" className="font-heading text-3xl tracking-[0.3em] text-ink hover:text-gold transition-colors">
            SIRIE
          </Link>
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-ink/40 mt-2">
            {mode === "signin" ? "Welcome back" : "Join Sirie Parfum"}
          </p>
        </div>

        {/* Mode tabs */}
        <div className="flex border border-ink/15 mb-6">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`flex-1 py-3 font-body text-[10px] tracking-[0.2em] uppercase transition-colors ${
                mode === m ? "bg-ink text-cream" : "text-ink/50 hover:text-ink"
              }`}
            >
              {m === "signin" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        {/* Mock / EmailJS status banner */}
        {isMockMode ? (
          <div className="bg-blue-50 border border-blue-100 rounded-sm px-4 py-3 mb-5">
            <p className="font-body text-[11px] text-blue-700">
              <strong>Mock Mode:</strong> Sign in with any email/password. Emails logged to console.
            </p>
          </div>
        ) : isMockEmail ? (
          <div className="bg-amber-50 border border-amber-200 rounded-sm px-4 py-2 mb-5">
            <p className="font-body text-[10px] text-amber-700">
              Supabase connected · EmailJS not configured (emails log to console)
            </p>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-100 rounded-sm px-4 py-2 mb-5">
            <p className="font-body text-[10px] text-green-700 flex items-center gap-1.5">
              <CheckCircle size={11} aria-hidden="true" />
              Real emails enabled via EmailJS ✓
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-name" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">
                Full Name *
              </label>
              <input
                id="auth-name" type="text" value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name" placeholder="Your full name" required
                className="input-luxury w-full px-4"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">
              Email Address *
            </label>
            <input
              id="auth-email" type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email" inputMode="email" placeholder="you@example.com" required
              className="input-luxury w-full px-4"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="font-body text-[10px] tracking-[0.18em] uppercase text-ink/50 block mb-2">
              Password *{mode === "signup" && <span className="text-ink/30 normal-case font-normal tracking-normal"> (min. 6 chars)</span>}
            </label>
            <div className="relative">
              <input
                id="auth-password" type={showPw ? "text" : "password"} value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                placeholder="••••••••" required minLength={6}
                className="input-luxury w-full px-4 pr-12"
              />
              <button
                type="button" onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/35 hover:text-ink transition-colors"
              >
                {showPw ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit" disabled={loading}
            className={`btn-primary-lg w-full group mt-2 ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            {loading ? (
              <span role="status">{mode === "signin" ? "Signing in…" : "Creating account…"}</span>
            ) : (
              <>
                {mode === "signin" ? "Sign In" : "Create Account"}
                <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </form>

        {mode === "signin" && (
          <p className="font-body text-center text-xs text-ink/40 mt-4">
            <Link to="/forgot-password" className="hover:text-ink transition-colors">
              Forgot your password?
            </Link>
          </p>
        )}

        <div className="mt-8 pt-6 border-t border-ink/8 text-center">
          <p className="font-body text-xs text-ink/45">
            {mode === "signin" ? "New to Sirie?" : "Already have an account?"}{" "}
            <button
              onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
              className="text-gold hover:underline font-medium"
            >
              {mode === "signin" ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>

        {params.get("redirect") === "/checkout" && (
          <div className="mt-4 text-center">
            <Link to="/checkout" className="font-body text-xs text-ink/35 hover:text-ink transition-colors underline">
              Continue as guest
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}