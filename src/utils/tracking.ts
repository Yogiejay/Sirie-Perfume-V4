// ─────────────────────────────────────────────────────────────
// Delivery Tracking — Shiprocket API + mock real-time simulation
// ─────────────────────────────────────────────────────────────

export type TrackingStatus =
  | "pending" | "confirmed" | "processing"
  | "picked_up" | "in_transit" | "out_for_delivery"
  | "delivered" | "failed" | "returned";

export interface TrackingEvent {
  status:      TrackingStatus;
  label:       string;
  description: string;
  timestamp:   string;
  location?:   string;
}

export interface TrackingInfo {
  order_id:         string;
  awb:              string;        // Air Waybill number
  courier:          string;
  current_status:   TrackingStatus;
  estimated_delivery: string;
  events:           TrackingEvent[];
}

// ── Status display config ─────────────────────────────────────
export const STATUS_CONFIG: Record<TrackingStatus, { label: string; color: string; step: number }> = {
  pending:           { label: "Order Placed",        color: "text-ink/50",     step: 0 },
  confirmed:         { label: "Confirmed",           color: "text-blue-500",   step: 1 },
  processing:        { label: "Preparing Order",     color: "text-blue-500",   step: 2 },
  picked_up:         { label: "Picked Up",           color: "text-amber-500",  step: 3 },
  in_transit:        { label: "In Transit",          color: "text-amber-600",  step: 4 },
  out_for_delivery:  { label: "Out for Delivery",    color: "text-orange-500", step: 5 },
  delivered:         { label: "Delivered ✓",         color: "text-green-600",  step: 6 },
  failed:            { label: "Delivery Failed",     color: "text-red-500",    step: 6 },
  returned:          { label: "Returned",            color: "text-red-400",    step: 6 },
};

// ── Generate mock tracking events based on age ────────────────
function mockEvents(orderId: string, createdAt: Date): TrackingEvent[] {
  const now    = new Date();
  const ageMs  = now.getTime() - createdAt.getTime();
  const ageMin = ageMs / 60_000;

  const fmt = (d: Date) => d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  const events: TrackingEvent[] = [
    {
      status: "pending", label: "Order Placed",
      description: `Order ${orderId} confirmed and awaiting fulfilment.`,
      timestamp: fmt(createdAt),
    },
  ];

  if (ageMin > 5) events.push({
    status: "confirmed", label: "Payment Confirmed",
    description: "Payment verified. Order sent to warehouse.",
    timestamp: fmt(new Date(createdAt.getTime() + 5 * 60_000)),
    location: "Sirie Parfum HQ, Jakarta",
  });

  if (ageMin > 20) events.push({
    status: "processing", label: "Packaging",
    description: "Your fragrances are being carefully wrapped in our signature packaging.",
    timestamp: fmt(new Date(createdAt.getTime() + 20 * 60_000)),
    location: "Sirie Warehouse, Jakarta Selatan",
  });

  if (ageMin > 120) events.push({
    status: "picked_up", label: "Picked Up by Courier",
    description: "Parcel collected by courier. Tracking active.",
    timestamp: fmt(new Date(createdAt.getTime() + 2 * 60 * 60_000)),
    location: "Sortation Hub, Jakarta",
  });

  if (ageMin > 300) events.push({
    status: "in_transit", label: "In Transit",
    description: "Your order is moving through our logistics network.",
    timestamp: fmt(new Date(createdAt.getTime() + 5 * 60 * 60_000)),
    location: "Distribution Center",
  });

  if (ageMin > 1440) events.push({
    status: "out_for_delivery", label: "Out for Delivery",
    description: "Our courier is on the way to your address. Please ensure someone is available.",
    timestamp: fmt(new Date(createdAt.getTime() + 24 * 60 * 60_000)),
    location: "Local Courier Depot",
  });

  if (ageMin > 1500) events.push({
    status: "delivered", label: "Delivered ✓",
    description: "Package delivered successfully. Enjoy your Sirie Parfum!",
    timestamp: fmt(new Date(createdAt.getTime() + 25 * 60 * 60_000)),
    location: "Delivery Address",
  });

  return events.reverse(); // newest first
}

// ── Mock fetch (replace with real Shiprocket AWB tracking) ────
export async function fetchTracking(
  orderId: string,
  awb?: string,
  createdAt?: Date,
): Promise<TrackingInfo> {
  const SHIPROCKET_EMAIL    = import.meta.env.VITE_SHIPROCKET_EMAIL as string | undefined;
  const SHIPROCKET_PASSWORD = import.meta.env.VITE_SHIPROCKET_PASSWORD as string | undefined;
  const created = createdAt ?? new Date(Date.now() - 2 * 60 * 60_000);

  // ── Real Shiprocket tracking ──────────────────────────────
  if (awb && SHIPROCKET_EMAIL && SHIPROCKET_PASSWORD) {
    try {
      // 1. Get token
      const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: SHIPROCKET_EMAIL, password: SHIPROCKET_PASSWORD }),
      });
      const { token } = await authRes.json() as { token: string };

      // 2. Fetch tracking
      const trackRes = await fetch(`https://apiv2.shiprocket.in/v1/external/courier/track/awb/${awb}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const trackData = await trackRes.json() as {
        tracking_data: {
          track_status: number;
          shipment_track: Array<{ current_status: string; delivered_date: string }>;
          shipment_track_activities: Array<{ date: string; activity: string; location: string }>;
        };
      };

      const activities = trackData.tracking_data?.shipment_track_activities ?? [];
      const events: TrackingEvent[] = activities.map((a) => ({
        status:      "in_transit",
        label:       a.activity,
        description: a.activity,
        timestamp:   a.date,
        location:    a.location,
      }));

      const latest = trackData.tracking_data?.shipment_track?.[0];
      const statusRaw = (latest?.current_status ?? "").toLowerCase();
      const currentStatus: TrackingStatus =
        statusRaw.includes("deliver") && !statusRaw.includes("out") ? "delivered" :
        statusRaw.includes("out for")   ? "out_for_delivery" :
        statusRaw.includes("transit")   ? "in_transit"       :
        statusRaw.includes("picked")    ? "picked_up"        :
        statusRaw.includes("process")   ? "processing"       : "confirmed";

      return { order_id: orderId, awb, courier: "Shiprocket", current_status: currentStatus, estimated_delivery: latest?.delivered_date ?? "—", events };
    } catch {
      // Fall through to mock
    }
  }

  // ── Mock tracking ─────────────────────────────────────────
  await new Promise((r) => setTimeout(r, 400));
  const events = mockEvents(orderId, created);
  const current = events[0]?.status ?? "pending";

  const estDate = new Date(created.getTime() + 3 * 24 * 60 * 60_000);
  const estStr  = estDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return {
    order_id: orderId,
    awb:      awb ?? `MOCK${orderId.replace(/\D/g, "").slice(-8)}`,
    courier:  "JNE Regular (Mock)",
    current_status:     current,
    estimated_delivery: current === "delivered" ? "Delivered" : estStr,
    events,
  };
}