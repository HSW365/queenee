// Makes one private demo and its email, with no server or database.
// node --experimental-strip-types tools/make-demo.mjs '{"business":"","trade":"roofer","city":"","state":"NJ","website":"","email":"","phone":"","services":[],"finding":""}'
import { randomBytes } from "node:crypto"; import { writeFileSync, mkdirSync } from "node:fs";
import { TRADES, EMAIL, JUNK, NEVER, demoFor, emailFor, STATES } from "../supabase/functions/queenee-finder/core.ts";
const p = JSON.parse(process.argv[2]), no = (m) => { console.error("REFUSED: " + m); process.exit(1); };
for (const k of ["business", "trade", "city", "state", "website", "email", "phone"]) p[k] = String(p[k] || "").replace(/[<>\n]/g, " ").trim();
p.email = p.email.toLowerCase();
if (!p.business || p.business.length > 80) no("business name");
if (!TRADES[p.trade]) no("trade must be one of " + Object.keys(TRADES).join(", "));
if (!STATES.includes(p.state)) no("state must be a supported two-letter code");
if (!EMAIL.test(p.email) || JUNK.test(p.email) || NEVER.test(p.email) || NEVER.test(p.business) || NEVER.test(p.website)) no("this address or business is not allowed");
if (p.phone && p.phone.replace(/\D/g, "").length < 10) no("phone");
if (p.website && !p.finding) no("a business with a website needs one true, visible finding");
const real = (Array.isArray(p.services) ? p.services : []).map((s) => String(s).replace(/[|<>\n]/g, " ").trim()).filter((s) => s && s.length <= 40).slice(0, 5);
const d = demoFor(p, real.length ? real : TRADES[p.trade].services), id = randomBytes(24).toString("hex");
const { email, url, address, theme, ...page } = d; // the page file is public, so the email address stays out of it
mkdirSync("demos", { recursive: true }); writeFileSync(`demos/${id}.json`, JSON.stringify(page, null, 1));
const link = `https://hsw365.github.io/queenee/contractors.html#${id}`;
console.log(JSON.stringify({ to: p.email, link, file: `demos/${id}.json`, ...emailFor(p, p.finding ? [{ id: "seen", w: 1, text: String(p.finding).trim() }] : [], real, d.headline, link) }, null, 1));
