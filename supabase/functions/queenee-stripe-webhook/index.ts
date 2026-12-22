// Stripe webhook for QUEENEE website deposits.
// Deploy as a separate Supabase Edge Function with JWT verification disabled.
// Secrets: STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Configure Stripe endpoint for checkout.session.completed only.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const encoder = new TextEncoder();
const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
const response = (status: number, message: string) => new Response(message, { status });
async function verify(raw: string, header: string, secret: string) {
  const pairs = header.split(",").map(x => x.trim().split("="));
  const timestamp = pairs.find(x => x[0] === "t")?.[1] || "";
  const signatures = pairs.filter(x => x[0] === "v1").map(x => x[1]);
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300 || !signatures.length) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp + "." + raw))));
  return signatures.some(signature => {
    if (signature.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    return diff === 0;
  });
}
async function db(path: string, init: RequestInit = {}) {
  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(url + "/rest/v1/" + path, {
    ...init, headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error("Database operation failed: " + r.status);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}
Deno.serve(async req => {
  if (req.method !== "POST") return response(405, "Method not allowed");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return response(503, "Webhook not configured");
  const raw = await req.text();
  if (!(await verify(raw, req.headers.get("stripe-signature") || "", secret))) return response(400, "Invalid signature");
  let event: Record<string, any>;
  try { event = JSON.parse(raw); } catch { return response(400, "Invalid JSON"); }
  if (event.type !== "checkout.session.completed") return response(200, "Ignored");
  const session = event.data?.object;
  if (!session || session.payment_status !== "paid" || session.currency !== "usd" || session.mode !== "payment" ||
      session.metadata?.purpose !== "website_deposit") return response(200, "Not a paid website deposit");
  const id = String(session.client_reference_id || "");
  if (!/^Q-[A-Z0-9]{7}$/.test(id) || id !== session.metadata.order_id) return response(400, "Invalid order reference");
  try {
    const orders = await db("queenee_orders?select=id,plan,amount_due,status,comp&id=eq." + encodeURIComponent(id));
    const order = orders[0];
    if (!order || order.comp || !["website", "bundle", "full"].includes(order.plan)) return response(400, "Order not eligible");
    // Match the stored amount, not customer-supplied data.
    const expected = order.plan === "full" ? 175000 : order.plan === "bundle" ? 84900 : 75000;
    if (Number(session.amount_total) !== expected || Number(order.amount_due) * 100 !== expected) return response(400, "Amount mismatch");
    if (order.status === "paid" || order.status === "in_progress" || order.status === "delivered") return response(200, "Already processed");
    if (!["new", "checkout_started", "payment_reported"].includes(order.status)) return response(409, "Unexpected order status");
    // Conditional update prevents a replay from regressing an advanced order.
    await db("queenee_orders?id=eq." + encodeURIComponent(id) + "&status=in.(new,checkout_started,payment_reported)", {
      method: "PATCH", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "paid", pay_method: "card", updated_at: new Date().toISOString() }),
    });
    // IMPORTANT: payment verification does not itself start a build until a separate
    // idempotent fulfillment queue/worker and balance gate are implemented.
    return response(200, "Processed");
  } catch (error) {
    console.error("QUEENEE webhook error", error);
    return response(500, "Retry later");
  }
});
