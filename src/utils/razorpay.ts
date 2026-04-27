// ─────────────────────────────────────────────────────────────
// Razorpay — Test & Live
// Test card: 4111 1111 1111 1111 | any future date | any CVV | OTP: 1234
// UPI success: success@razorpay  | UPI fail: failure@razorpay
//
// GOING LIVE:
//  1. dashboard.razorpay.com → Settings → API Keys → Live Keys
//  2. Add to .env:
//       VITE_RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXXXXX
//       RAZORPAY_KEY_SECRET=XXXXXXX  (backend only — never expose)
//  3. Webhook: https://yourdomain.com/api/razorpay-webhook
//     Events: payment.captured, payment.failed
// ─────────────────────────────────────────────────────────────

export const RAZORPAY_KEY_ID =
  (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) ??
  "rzp_test_1DP5mmOlF5G5ag";

export const IS_LIVE = RAZORPAY_KEY_ID.startsWith("rzp_live_");

export interface RzpResponse {
  razorpay_payment_id: string;
  razorpay_order_id:   string;
  razorpay_signature:  string;
}

// ── Load Razorpay script on demand ────────────────────────────
let loadPromise: Promise<boolean> | null = null;

export function loadRazorpay(): Promise<boolean> {
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    // Already loaded
    if (typeof window !== "undefined" && (window as unknown as Record<string, unknown>).Razorpay) {
      resolve(true);
      return;
    }
    const script   = document.createElement("script");
    script.src     = "https://checkout.razorpay.com/v1/checkout.js";
    script.async   = true;
    script.defer   = true;
    script.onload  = () => {
      console.log(`[Razorpay] SDK loaded — ${IS_LIVE ? "LIVE" : "TEST"} mode`);
      resolve(true);
    };
    script.onerror = () => {
      loadPromise = null;   // allow retry
      console.error("[Razorpay] SDK failed to load — check internet connection");
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

// ── Create order ── replace body with POST /api/create-order in prod ──
export async function createRazorpayOrder(amountIDR: number): Promise<string> {
  // Simulate 300ms network
  await new Promise((r) => setTimeout(r, 300));
  const mockId = `order_mock_${Date.now()}`;
  console.log(`[Razorpay] Order created: ${mockId} | IDR ${amountIDR.toLocaleString("id-ID")}`);
  return mockId;
}

// ── Verify ── real verification must be server-side HMAC-SHA256 ──
export function verifyRzpSignature(r: RzpResponse): boolean {
  console.log("[Razorpay] Payment captured:", r.razorpay_payment_id);
  return true;  // frontend always trusts; backend does real HMAC check
}

// ── Open checkout modal ───────────────────────────────────────
export async function openRazorpay(opts: {
  amountIDR:   number;
  orderId:     string;
  name:        string;
  email:       string;
  phone:       string;
  description: string;
}): Promise<RzpResponse> {
  const ok = await loadRazorpay();
  if (!ok) throw new Error("Razorpay could not load. Check your internet connection and try again.");

  const RZP = (window as unknown as { Razorpay: new (o: unknown) => { open(): void } }).Razorpay;
  if (!RZP) throw new Error("Razorpay SDK not available after loading. Please refresh and try again.");

  // Convert IDR → INR paise (approximate; use real FX in production)
  const paise = Math.max(100, Math.round(opts.amountIDR * 0.0052 * 100));

  return new Promise((resolve, reject) => {
    const rzp = new RZP({
      key:         RAZORPAY_KEY_ID,
      amount:      paise,
      currency:    "INR",
      name:        "Sirie Parfum",
      description: opts.description,
      order_id:    opts.orderId,
      image:       `${window.location.origin}/favicon.svg`,
      prefill: {
        name:    opts.name,
        email:   opts.email,
        contact: opts.phone,
      },
      theme: {
        color:       "#B8964E",
        backdrop_color: "#1A1410",
        hide_topbar: false,
      },
      modal: {
        ondismiss:     () => reject(new Error("Payment cancelled")),
        escape:        true,
        backdropclose: false,
        animation:     true,
      },
      notes: { mode: IS_LIVE ? "live" : "test" },
      handler: (response: RzpResponse) => resolve(response),
    });
    rzp.open();
  });
}