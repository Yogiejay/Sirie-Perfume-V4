// ─────────────────────────────────────────────────────────────
// Delivery / Shipping Helper — Shiprocket API + mock fallback
// ─────────────────────────────────────────────────────────────
// Env vars (optional — mock mode used without them):
//   VITE_SHIPROCKET_EMAIL    (your Shiprocket account email)
//   VITE_SHIPROCKET_PASSWORD (your Shiprocket account password)
//
// Shiprocket docs: https://apidocs.shiprocket.in/
// ─────────────────────────────────────────────────────────────

const SHIPROCKET_EMAIL    = import.meta.env.VITE_SHIPROCKET_EMAIL as string | undefined;
const SHIPROCKET_PASSWORD = import.meta.env.VITE_SHIPROCKET_PASSWORD as string | undefined;
const isMockDelivery      = !SHIPROCKET_EMAIL || !SHIPROCKET_PASSWORD;

export interface DeliveryRate {
  courier_name:     string;
  courier_code:     string;
  rate:             number;      // IDR equivalent
  estimated_days:   string;
  service_type:     "standard" | "express" | "economy";
  available:        boolean;
}

export interface PincodeCheckResult {
  valid:       boolean;
  city?:       string;
  state?:      string;
  serviceable: boolean;
  rates:       DeliveryRate[];
}

// ── Mock delivery rates ───────────────────────────────────────
const MOCK_RATES: DeliveryRate[] = [
  { courier_name: "JNE Regular",  courier_code: "JNE-REG",  rate: 25_000, estimated_days: "3–5 days",  service_type: "standard", available: true },
  { courier_name: "JNE Express",  courier_code: "JNE-EXP",  rate: 45_000, estimated_days: "1–2 days",  service_type: "express",  available: true },
  { courier_name: "SiCepat REG",  courier_code: "SICEPAT",  rate: 22_000, estimated_days: "4–6 days",  service_type: "economy",  available: true },
  { courier_name: "Anteraja",     courier_code: "ANTERAJA", rate: 20_000, estimated_days: "5–7 days",  service_type: "economy",  available: true },
  { courier_name: "GoSend Same Day", courier_code: "GOSEND", rate: 85_000, estimated_days: "Same day", service_type: "express",  available: false },
];

// ── Shiprocket token cache ────────────────────────────────────
let _token:   string | null = null;
let _tokenAt: number        = 0;

async function getShiprocketToken(): Promise<string> {
  if (_token && Date.now() - _tokenAt < 60 * 60 * 1000) return _token; // 1h cache

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: SHIPROCKET_EMAIL, password: SHIPROCKET_PASSWORD }),
  });
  if (!res.ok) throw new Error("Shiprocket auth failed");
  const data = await res.json() as { token: string };
  _token   = data.token;
  _tokenAt = Date.now();
  return _token;
}

// ── Main function: check pincode + get rates ──────────────────
export async function checkDelivery(
  pincode: string,
  weightGrams = 250,
): Promise<PincodeCheckResult> {
  const clean = pincode.replace(/\D/g, "");

  if (isMockDelivery) {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 600));

    // Mock: all 5-6 digit codes valid except "000000"
    const valid = clean.length >= 5 && clean !== "000000";

    console.group("📦 [Delivery Mock] Pincode check");
    console.log("Pincode:", clean, "→", valid ? "Serviceable" : "Not serviceable");
    console.groupEnd();

    if (!valid) {
      return { valid: false, serviceable: false, rates: [] };
    }

    return {
      valid: true,
      city: "Jakarta",
      state: "DKI Jakarta",
      serviceable: true,
      rates: MOCK_RATES,
    };
  }

  // ── Real Shiprocket API ───────────────────────────────────
  try {
    const token = await getShiprocketToken();

    // 1. Check serviceability
    const checkRes = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=10110&delivery_postcode=${clean}&weight=${weightGrams / 1000}&cod=0`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const checkData = await checkRes.json() as {
      status: number;
      data: {
        available_courier_companies: Array<{
          courier_name:        string;
          courier_company_id:  number;
          rate:                number;
          etd:                 string;
        }>;
      };
    };

    if (!checkRes.ok || checkData.status !== 200) {
      return { valid: true, serviceable: false, rates: [] };
    }

    const companies = checkData.data?.available_courier_companies ?? [];

    const rates: DeliveryRate[] = companies.slice(0, 5).map((c) => ({
      courier_name:   c.courier_name,
      courier_code:   String(c.courier_company_id),
      rate:           Math.round(c.rate * 230),  // INR → IDR approx
      estimated_days: c.etd,
      service_type:   c.courier_name.toLowerCase().includes("express") ? "express" :
                      c.courier_name.toLowerCase().includes("same")    ? "express" : "standard",
      available:      true,
    }));

    return { valid: true, serviceable: rates.length > 0, rates };
  } catch (err) {
    console.error("[Shiprocket] Rate check failed:", err);
    // Fallback to mock on error
    return { valid: true, serviceable: true, rates: MOCK_RATES };
  }
}

// ── Format rate for display ───────────────────────────────────
export function formatDeliveryRate(rate: DeliveryRate, currency = "IDR"): string {
  if (currency === "IDR") {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(rate.rate);
  }
  return `Rp ${rate.rate.toLocaleString("id-ID")}`;
}
