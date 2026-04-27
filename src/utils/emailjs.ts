// ─────────────────────────────────────────────────────────────
// EmailJS Integration — real email sends via free tier
// ─────────────────────────────────────────────────────────────
// SETUP (5 minutes):
//  1. Sign up at https://www.emailjs.com  (free: 200 emails/month)
//  2. Add Email Service → connect Gmail / Outlook / SMTP
//  3. Create two Email Templates (IDs below):
//       - "sirie_reset"   : vars {{to_email}}, {{to_name}}, {{reset_link}}
//       - "sirie_welcome" : vars {{to_email}}, {{to_name}}
//  4. Copy your Public Key from Account → API Keys
//  5. Add to .env:
//       VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
//       VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
// ─────────────────────────────────────────────────────────────

const SERVICE_ID   = (import.meta.env.VITE_EMAILJS_SERVICE_ID  as string | undefined) ?? "";
const PUBLIC_KEY   = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY  as string | undefined) ?? "";
const TEMPLATE_RESET   = (import.meta.env.VITE_EMAILJS_TEMPLATE_RESET   as string | undefined) ?? "sirie_reset";
const TEMPLATE_WELCOME = (import.meta.env.VITE_EMAILJS_TEMPLATE_WELCOME as string | undefined) ?? "sirie_welcome";
const TEMPLATE_ORDER   = (import.meta.env.VITE_EMAILJS_TEMPLATE_ORDER   as string | undefined) ?? "sirie_order";

const isMockEmail = !SERVICE_ID || !PUBLIC_KEY;

// ── Lazy-load EmailJS SDK ─────────────────────────────────────
let emailjsLoaded = false;
async function loadEmailJS(): Promise<typeof import("@emailjs/browser")> {
  if (emailjsLoaded) return import("@emailjs/browser");
  const mod = await import("@emailjs/browser");
  mod.default.init(PUBLIC_KEY);
  emailjsLoaded = true;
  return mod;
}

// ── Generic send ─────────────────────────────────────────────
async function send(templateId: string, params: Record<string, string>): Promise<void> {
  if (isMockEmail) {
    console.group(`📧 [EmailJS Mock] Template: ${templateId}`);
    console.table(params);
    console.log("Add VITE_EMAILJS_SERVICE_ID + VITE_EMAILJS_PUBLIC_KEY to .env for real sends.");
    console.groupEnd();
    await new Promise((r) => setTimeout(r, 500));
    return;
  }
  const ejs = await loadEmailJS();
  await ejs.default.send(SERVICE_ID, templateId, params);
}

// ─────────────────────────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────────────────────────

/** Send password reset email */
export async function sendPasswordResetEmail(
  toEmail: string,
  toName: string,
  resetLink: string
): Promise<void> {
  await send(TEMPLATE_RESET, {
    to_email:   toEmail,
    to_name:    toName || "Sirie Customer",
    reset_link: resetLink,
    site_name:  "Sirie Parfum",
    reply_to:   "hello@sirieparfum.com",
  });
}

/** Send welcome email after account creation */
export async function sendWelcomeEmail(
  toEmail: string,
  toName: string
): Promise<void> {
  await send(TEMPLATE_WELCOME, {
    to_email:  toEmail,
    to_name:   toName || "Fragrance lover",
    site_name: "Sirie Parfum",
    shop_url:  `${window.location.origin}/products`,
    reply_to:  "hello@sirieparfum.com",
  });
}

/** Send order confirmation email */
export async function sendOrderConfirmationEmail(opts: {
  toEmail:      string;
  toName:       string;
  orderId:      string;
  items:        Array<{ name: string; quantity: number; price: number }>;
  total:        number;
  courier?:     string;
  paymentMethod: string;
}): Promise<void> {
  const itemList = opts.items
    .map((i) => `${i.name} ×${i.quantity}`)
    .join(", ");

  await send(TEMPLATE_ORDER, {
    to_email:       opts.toEmail,
    to_name:        opts.toName,
    order_id:       opts.orderId,
    item_list:      itemList,
    order_total:    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(opts.total),
    courier:        opts.courier ?? "Standard",
    payment_method: opts.paymentMethod.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    site_name:      "Sirie Parfum",
    reply_to:       "orders@sirieparfum.com",
  });
}

export { isMockEmail };