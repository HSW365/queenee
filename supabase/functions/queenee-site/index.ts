// QUEENEE customer websites. Demo -> sign up -> the site is built on the spot -> owner dashboard -> live.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { type Any, alertOwner, db, sha, signedUpload, storageBase } from "./io.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" };
const json = (b: unknown, s = 200) => Response.json(b, { status: s, headers: CORS });
class Bad extends Error {}
const enc = encodeURIComponent;
const line = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const para = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f<>]/g, " ").trim().slice(0, max);
const list = (v: unknown, n: number, max: number) => [...new Set((Array.isArray(v) ? v : String(v ?? "").split(/[|,\n]/)).map((x) => line(x, max)).filter(Boolean))].slice(0, n);
const phoneOk = (p: string) => { const n = p.replace(/\D/g, "").length; return n >= 10 && n <= 15; };
const LOOKS = ["stone", "green", "handy", "sky", "coast"];

/** Everything the public site shows. Unknown fields are dropped. */
function tidy(d: Any, was: Any = {}) {
  const pick = (k: string) => d[k] === undefined ? was[k] : d[k];
  const services = (Array.isArray(pick("services")) ? pick("services") : list(pick("services"), 8, 40).map((name) => ({ name })))
    .map((s: Any) => ({ name: line(s?.name, 40), text: para(s?.text, 400) })).filter((s: Any) => s.name).slice(0, 8);
  const out = {
    business: line(pick("business"), 100), headline: line(pick("headline"), 120), sub: line(pick("sub"), 200), services,
    area: line(pick("area"), 120), towns: list(pick("towns"), 40, 40), phone: line(pick("phone"), 30), email: line(pick("email"), 160).toLowerCase(),
    hours: line(pick("hours"), 120), license: line(pick("license"), 120), years: line(pick("years"), 4).replace(/\D/g, ""), about: para(pick("about"), 1500),
    look: LOOKS.includes(pick("look")) ? pick("look") : "stone", hero: line(pick("hero"), 20), free: pick("free") !== false,
    photos: (Array.isArray(pick("photos")) ? pick("photos") : []).map((p: Any) => ({ url: String(p?.url || ""), caption: line(p?.caption, 90) })).filter((p: Any) => p.url.startsWith(storageBase) && /^[\w./:-]+$/.test(p.url)).slice(0, 24),
  };
  if (out.business.length < 2 || out.headline.length < 2 || !services.length) throw new Bad("Your business name, headline and at least one service are needed.");
  if (!phoneOk(out.phone)) throw new Bad("Check the phone number.");
  return out;
}
async function portal(p: Any) {
  const r = await db("rpc/qn_portal", "POST", { p });
  if (r.error) throw new Bad(r.error);
  return r;
}
const siteBy = async (q: string) => (await db(`qn_sites?select=*&${q}&limit=1`))[0];
const orderOf = async (s: Any) => (await db(`queenee_orders?select=id,status,plan,amount_due,pay_method&id=eq.${enc(s.order_id)}`))[0];
async function session(slug: string) {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await db("qn_site_sessions", "POST", { token_hash: await sha(token), slug }, "return=minimal");
  return token;
}
async function mine(token: unknown) {
  if (!/^[a-f0-9]{64}$/.test(String(token))) throw new Bad("Sign in with your PIN.");
  const s = (await db(`qn_site_sessions?select=slug&token_hash=eq.${await sha(String(token))}&expires=gt.${enc(new Date().toISOString())}`))[0];
  if (!s) throw new Bad("Sign in with your PIN.");
  return await siteBy(`slug=eq.${s.slug}`);
}
async function dash(s: Any) {
  const [o, leads, pay] = await Promise.all([orderOf(s), db(`qn_site_leads?select=id,name,phone,email,town,service,soon,day,details,status,created_at&slug=eq.${s.slug}&order=created_at.desc&limit=200`), db("queenee_settings?select=cashapp_tag,zelle_handle&id=eq.1")]);
  return { slug: s.slug, data: s.data, private: s.private, approved: !!s.approved_at, live: o.status === "delivered",
    order: { id: o.id, status: o.status, plan: o.plan, amount: o.amount_due, method: o.pay_method, pay: o.status === "new" ? { cash: pay[0]?.cashapp_tag, zelle: pay[0]?.zelle_handle } : null }, leads };
}

const ACTIONS: Record<string, (b: Any, req: Request) => Promise<unknown>> = {
  async demo(b) {
    if (!/^[a-f0-9]{48}$/.test(b.invite)) throw new Bad("Open the private link from your email.");
    const r = await portal({ action: "demo", invite: b.invite }), s = r.registered ? await siteBy(`invite=eq.${b.invite}`) : null;
    return { demo: r.demo, slug: s?.slug || null, registered: r.registered };
  },
  // The customer submits, the order is created and the finished site comes back in the same answer.
  async signup(b) {
    if (!/^[a-f0-9]{48}$/.test(b.invite)) throw new Bad("Open the private link from your email.");
    const demo = (await portal({ action: "demo", invite: b.invite })).demo, f = b.fields || {};
    const services = list(f.services, 8, 40), area = line(f.area, 120);
    const data = tidy({ ...f, services: services.map((name) => ({ name })), area, email: demo.email, sub: demo.area === area ? demo.sub : `${services.slice(0, 3).join(", ")} in ${area}`, look: demo.look, hero: demo.hero, photos: [], free: true });
    const o = await portal({ action: "join", invite: b.invite, email: demo.email, pin: String(b.pin || ""), plan: b.plan === "full" ? "full" : "website", terms: b.terms === "yes" ? "yes" : "",
      owner: line(f.owner, 120), business: data.business, address: line(f.address, 160), area, services: services.join(", ").slice(0, 160), phone: data.phone, headline: data.headline });
    const base = data.business.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "site";
    const slug = base + "-" + [...crypto.getRandomValues(new Uint8Array(3))].map((x) => x.toString(16).padStart(2, "0")).join("");
    const s = (await db("qn_sites", "POST", { slug, invite: b.invite, order_id: o.id, data, private: { owner: line(f.owner, 120), address: line(f.address, 160), domain: line(f.domain, 120) } }))[0];
    await db("qn_outbox", "POST", { to_email: demo.email, subject: `${data.business}: your new website is ready to review`,
      body: `Hi ${line(f.owner, 60)},\n\nYour website is built. Look it over here:\nhttps://hsw365.github.io/queenee/site.html?s=${slug}\n\nTap Owner Login at the top and enter the PIN you made. From there you can add your photos, change the wording, see requests from customers and pay your deposit.\n\nOrder ${o.id}: $${o.amount} deposit. If you already paid, there's nothing more to do. Only you have your PIN, so keep it safe and never email it.\n\nWant a change? Reply to this email.\n\nElvin Torres Sr.\nHSW365 Media | hsw365.net\n377 Valley Rd, Unit #2747, Clifton, NJ 07013` }, "return=minimal").catch((e) => console.error("outbox", e));
    return { token: await session(slug), ...(await dash(s)) };
  },
  async open(b) {
    const s = /^[a-z0-9-]{3,70}$/.test(b.s) ? await siteBy(`slug=eq.${b.s}`) : null;
    if (!s) throw new Bad("We couldn't find that website.");
    return { slug: s.slug, data: s.data, live: (await orderOf(s)).status === "delivered" };
  },
  async lead(b, req) {
    if (b.company) return { ok: true }; // bot trap
    const s = /^[a-z0-9-]{3,70}$/.test(b.s) ? await siteBy(`slug=eq.${b.s}`) : null;
    if (!s) throw new Bad("We couldn't find that website.");
    const l = { slug: s.slug, name: line(b.name, 100), phone: line(b.phone, 30), email: line(b.email, 160), town: line(b.town, 120), service: line(b.service, 60), soon: line(b.soon, 40), day: line(b.day, 20), details: para(b.details, 1500) };
    if (l.name.length < 2 || !phoneOk(l.phone)) throw new Bad("Please add your name and a phone number we can call.");
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim(), ip_hash = (await sha("qn-lead:" + ip)).slice(0, 32), hour = enc(new Date(Date.now() - 3600_000).toISOString());
    const recent = await db(`qn_site_leads?select=ip_hash&slug=eq.${s.slug}&created_at=gte.${hour}&limit=61`);
    if (recent.length > 60 || recent.filter((r: Any) => r.ip_hash === ip_hash).length >= 5) throw new Bad(`Please call ${s.data.phone} instead.`);
    await db("qn_site_leads", "POST", { ...l, ip_hash }, "return=minimal");
    if (["paid", "in_progress", "delivered"].includes((await orderOf(s)).status)) {
      const job = alertOwner(s.data.email, `New request: ${l.service || "job"}${l.town ? " in " + l.town : ""}`, `${l.name} asked for a call back.\n\nPhone: ${l.phone}${l.email ? "\nEmail: " + l.email : ""}\nTown: ${l.town || "not given"}\nJob: ${l.service || "not given"}\nHow soon: ${l.soon || "not given"}${l.day ? "\nPreferred day: " + l.day : ""}\n\n${l.details}\n\nSee every request: https://hsw365.github.io/queenee/site.html?s=${s.slug}#owner`, `${s.data.business} website`);
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil(job);
    }
    return { ok: true };
  },
  async login(b) {
    const s = /^[a-z0-9-]{3,70}$/.test(b.s) ? await siteBy(`slug=eq.${b.s}`) : null;
    if (!s) throw new Bad("We couldn't find that website.");
    const c = (await db(`qn_contracts?select=demo&invite=eq.${s.invite}`))[0];
    try { await portal({ action: "login", invite: s.invite, email: c.demo.email, pin: String(b.pin || "") }); } catch { throw new Bad("That PIN didn't work. After 5 tries it locks for 15 minutes."); }
    return { token: await session(s.slug), ...(await dash(s)) };
  },
  async dash(b) { return await dash(await mine(b.token)); },
  async save(b) {
    const s = await mine(b.token), data = tidy({ ...b.data, email: b.data?.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.data.email) ? b.data.email : s.data.email }, s.data);
    const priv = { ...s.private, ...(b.domain === undefined ? {} : { domain: line(b.domain, 120) }) };
    return await dash((await db(`qn_sites?slug=eq.${s.slug}`, "PATCH", { data, private: priv, updated_at: new Date().toISOString() }))[0]);
  },
  async leadset(b) {
    const s = await mine(b.token);
    if (!["new", "called", "booked", "done", "closed"].includes(b.status) || !/^[0-9a-f-]{36}$/.test(b.id)) throw new Bad("Try that again.");
    await db(`qn_site_leads?id=eq.${b.id}&slug=eq.${s.slug}`, "PATCH", { status: b.status }, "return=minimal"); return await dash(s);
  },
  async photo(b) {
    const s = await mine(b.token), ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Any)[b.type];
    if (!ext) throw new Bad("Use a JPG, PNG or WebP photo.");
    if ((s.data.photos || []).length >= 24) throw new Bad("You have 24 photos. Remove one to add another.");
    return await signedUpload(`${s.slug}/${crypto.randomUUID()}.${ext}`);
  },
  async report(b) {
    const s = await mine(b.token);
    if (!["card", "cashapp", "zelle"].includes(b.method)) throw new Bad("Pick how you paid.");
    await db(`queenee_orders?id=eq.${enc(s.order_id)}&status=eq.new`, "PATCH", { status: "payment_reported", pay_method: b.method, updated_at: new Date().toISOString() }, "return=minimal"); return await dash(s);
  },
  async approve(b) {
    const s = await mine(b.token);
    return await dash((await db(`qn_sites?slug=eq.${s.slug}`, "PATCH", { approved_at: s.approved_at || new Date().toISOString() }))[0]);
  },
  async addon(b) {
    const s = await mine(b.token);
    if (!["calltwin", "secured365", "estimates365"].includes(b.which)) throw new Bad("Try that again.");
    const addons = [...new Set([...(s.private.addons || []), b.which])];
    return await dash((await db(`qn_sites?slug=eq.${s.slug}`, "PATCH", { private: { ...s.private, addons } }))[0]);
  },
  async out(b) { if (/^[a-f0-9]{64}$/.test(String(b.token))) await db(`qn_site_sessions?token_hash=eq.${await sha(b.token)}`, "DELETE", undefined, "return=minimal"); return { ok: true }; },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ service: "QUEENEE customer websites" });
  try {
    const raw = await req.text(); if (raw.length > 40000) return json({ error: "That's too much text for one save." }, 400);
    const b = JSON.parse(raw), f = Object.hasOwn(ACTIONS, b.a) ? ACTIONS[b.a] : null;
    return f ? json(await f(b, req)) : json({ error: "Unknown request" }, 400);
  } catch (e) {
    if (e instanceof Bad) return json({ error: e.message }, 400);
    console.error("site", e); return json({ error: "That didn't go through. Please try again." }, 500);
  }
});
