// Connections: database, photo storage, request alerts. All credentials come from the server environment or the database.
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const AUTH = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
// deno-lint-ignore no-explicit-any
export type Any = any;
export const storageBase = `${URL_}/storage/v1/object/public/qn-sites/`;

export async function db(path: string, method = "GET", body?: unknown, prefer = "return=representation"): Promise<Any> {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method, headers: { ...AUTH, Prefer: prefer }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
export async function sha(s: string) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function signedUpload(path: string) {
  const r = await fetch(`${URL_}/storage/v1/object/upload/sign/qn-sites/${path}`, { method: "POST", headers: AUTH, body: "{}" });
  if (!r.ok) throw new Error("storage " + r.status);
  return { put: `${URL_}/storage/v1${(await r.json()).url}`, url: storageBase + path };
}
/** Tells a business owner about a new request, through the same mailbox CallTwin job alerts use. */
export async function alertOwner(to: string, subject: string, text: string, fromName: string) {
  try {
    const s = Object.fromEntries((await db("irun_settings?select=key,value&key=in.(calltwin_relay_url,calltwin_relay_token)")).map((r: Any) => [r.key, r.value]));
    const r = await fetch(s.calltwin_relay_url.replace(/\/$/, "") + "/send", { method: "POST", headers: { "x-relay-token": s.calltwin_relay_token, "Content-Type": "application/json" }, body: JSON.stringify({ to, subject, text, fromName }), signal: AbortSignal.timeout(100_000) });
    if (!r.ok) console.error("alert", r.status);
  } catch (e) { console.error("alert", (e as Error).message); }
}
