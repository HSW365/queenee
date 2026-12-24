// Connections: database, AI writer, owner PIN check. All credentials come from the server environment or the database.
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, GROQ = Deno.env.get("GROQ_API_KEY") || "";
// deno-lint-ignore no-explicit-any
export type Any = any;

export async function db(path: string, method = "GET", body?: unknown, prefer = "return=representation"): Promise<Any> {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: prefer }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
export async function ai(system: string, user: string): Promise<Any> {
  if (!GROQ) return null;
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + GROQ, "Content-Type": "application/json" }, signal: AbortSignal.timeout(25000),
      body: JSON.stringify({ model: "llama-3.3-70b-versatile", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) });
    return JSON.parse((await r.json()).choices[0].message.content);
  } catch { return null; }
}

export async function owner(req: Request) {
  const token = req.headers.get("x-hsw-owner") || "";
  if (!token || token.length > 1024) return false;
  const r = await fetch(`${URL_}/functions/v1/owner-pin`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ a: "verify", token }), signal: AbortSignal.timeout(8000) }).then((x) => x.json()).catch(() => null);
  return r?.ok === true;
}
/** The schedule proves itself with the key stored in qn_autopilot. */
export async function fromSchedule(req: Request) {
  const got = req.headers.get("x-qn-cron") || "", want = (await db("qn_autopilot?id=eq.1&select=cron_key"))[0].cron_key as string;
  let r = got.length ^ want.length;
  for (let i = 0; i < want.length; i++) r |= (got.charCodeAt(i) || 0) ^ want.charCodeAt(i);
  return r === 0;
}
