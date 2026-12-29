// Pure logic for the Customer Finder. No network or database here, so it can be tested on its own.
export type Site = { html: string; url: string; httpsFailed?: boolean };
export type Finding = { id: string; w: number; text: string };

export const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
export const JUNK = /(example\.|domain\.com|sentry|wixpress|godaddy|\.(png|jpe?g|gif|webp|svg)$|no-?reply|donotreply|privacy@|abuse@|postmaster|webmaster|legal@|yourname|your@|email@|user@|name@|test@|hr@|jobs@|careers@|billing@)/i;
const FREEMAIL = /@(gmail|yahoo|aol|hotmail|outlook|live|msn|icloud|me|mac|comcast|verizon|att|sbcglobal|bellsouth|ymail|protonmail|optonline|cox|charter|earthlink)\./i;
export const NEVER = /(ark-hvac\.com|newark|joehernandez5556|hoodstar365\.com|hsw365|hoodstarent365|elvintorres|\.gov$|\.edu$|\.mil$)/i;

// New Jersey first, then the neighbors, then nationwide.
export const STATES = "NJ DE PA MD NY CT VA MA RI NC SC GA FL OH WV KY TN NH VT ME IN MI IL WI MN IA MO AL MS LA AR TX OK KS NE SD ND CO UT NM AZ NV ID WY MT WA OR CA".split(" ");
/** Rough miles from Vineland, NJ, so the closest contractors are worked first. */
export const miles = (lat: number, lon: number) => Math.round(Math.hypot((lat - 39.486) * 69, (lon + 75.026) * 53));

// Only trades the demo page has honest stand-in photos for.
export const TRADES: Record<string, { look: string; services: string[]; headlines: string[]; word: string }> = {
  landscaper: { look: "green", word: "landscaping", services: ["Landscape design", "Lawn care", "Mulch and beds"], headlines: ["A yard worth coming home to.", "Same home. A whole new yard.", "The yard, handled."] },
  gardener: { look: "green", word: "landscaping", services: ["Garden care", "Lawn care", "Mulch and beds"], headlines: ["A yard worth coming home to.", "Good things growing out front."] },
  stonemason: { look: "stone", word: "masonry", services: ["Stone veneer", "Patio", "Walkway"], headlines: ["Stonework that stays put.", "Built from the ground up."] },
  paver: { look: "stone", word: "paving", services: ["Paver patio", "Driveway", "Walkway"], headlines: ["A better backyard starts underfoot.", "Pull into something new."] },
  roofer: { look: "sky", word: "roofing", services: ["Gutters", "Siding", "Replacement"], headlines: ["Keep the weather where it belongs.", "Rain has nowhere to go but down."] },
  gutters: { look: "sky", word: "gutter", services: ["New gutters", "Replacement", "Downspouts"], headlines: ["Keep rainwater moving away from home."] },
  painter: { look: "handy", word: "painting", services: ["Interior painting", "Exterior painting"], headlines: ["Pick a color. We do the rest.", "Smooth walls. Clean lines."] },
  carpenter: { look: "handy", word: "carpentry", services: ["Framing", "Trim and carpentry", "Decks"], headlines: ["The home you have, made better.", "Measured twice. Built once."] },
  plumber: { look: "handy", word: "plumbing", services: ["Plumbing repair", "Pipe replacement"], headlines: ["The leak stops here.", "One call and the water's right."] },
  handyman: { look: "handy", word: "handyman", services: ["Plumbing", "Framing", "Painting"], headlines: ["One call for the whole to-do list."] },
  builder: { look: "handy", word: "construction", services: ["Framing", "Concrete and foundations", "Decks"], headlines: ["The home you have, made better.", "From the slab up."] },
  fence: { look: "green", word: "fencing", services: ["Fence installation", "Railing"], headlines: ["A fence that finishes the yard."] },
};
export function tradeOf(tags: Record<string, string>): string | null {
  const n = (tags.name || "").toLowerCase();
  if (/gutter/.test(n)) return "gutters";
  if (/fenc/.test(n)) return "fence";
  if (/hvac|heating|cooling|electric/.test(n)) return null; // no honest photos for these yet
  if (/pav(er|ing)|hardscap|concrete/.test(n)) return "paver";
  if (/mason/.test(n)) return "stonemason";
  if (/landscap|lawn/.test(n)) return "landscaper";
  const c = tags.craft || "";
  if (TRADES[c]) return c;
  if (/^(construction_company|contractor)$/.test(tags.office || "")) return "builder";
  return null;
}

export const plain = (s: string) => s.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&rsquo;/g, "'").replace(/&copy;|&#169;/g, "©").replace(/\s+/g, " ").trim();
export const phoneIn = (s: string) => (s.match(/(?:\+?1[\s.-]?)?\(?\b([2-9]\d{2})\)?[\s.-]?([2-9]\d{2})[\s.-]?(\d{4})\b/) || []).slice(1, 4);
export const fmtPhone = (p: string[]) => p.length === 3 ? `(${p[0]}) ${p[1]}-${p[2]}` : "";
export const hostOf = (u: string) => { try { return new URL(/^https?:/i.test(u) ? u : "https://" + u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
export const siteFromEmail = (e: string) => FREEMAIL.test(e) ? "" : "https://" + e.split("@")[1];
export function emailsIn(html: string, host: string): string | null {
  const all = [...html.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)].map((m) => m[0].toLowerCase()).filter((e) => EMAIL.test(e) && !JUNK.test(e));
  // Only an address on their own domain, or one they made a mailto link for. Anything else may be their web designer's.
  const own = all.find((e) => host && e.endsWith("@" + host));
  if (own) return own;
  const mail = (html.match(/mailto:([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/i) || [])[1]?.toLowerCase();
  return mail && FREEMAIL.test(mail) && !JUNK.test(mail) ? mail : null;
}

// Every finding has to be something the owner can see on their own site. When a page can't be judged, nothing is claimed.
export function audit(s: Site, year: number): { ok: boolean; reason?: string; findings: Finding[]; score: number; text: string } {
  const text = plain(s.html), f: Finding[] = [], host = hostOf(s.url);
  if (/domain (is|may be) for sale|buy this domain|parked (free|domain)|account (has been )?suspended|checking your browser|just a moment/i.test(text.slice(0, 1500)))
    return { ok: false, reason: "Page is parked, suspended or behind a bot check", findings: [], score: 0, text };
  const scripted = text.length < 250;
  if (!/<meta\b[^>]*name\s*=\s*["']?viewport/i.test(s.html) && !/<frameset/i.test(s.html))
    f.push({ id: "phone", w: 4, text: "Your site isn't set up for phones, so people have to pinch and zoom to read it." });
  const builder = host.match(/\.(wixsite|weebly|godaddysites|square|webador|business|jimdosite|wordpress|blogspot)\.(com|site)$/);
  if (builder) f.push({ id: "address", w: 3, text: `Your site is on a free ${builder[1]} address instead of your own domain name.` });
  if (s.httpsFailed) f.push({ id: "secure", w: 3, text: "Your site didn't load over a secure (https) connection when I checked it." });
  if (!scripted) {
    if (/docs\.google\.com\/forms|forms\.gle/i.test(s.html)) f.push({ id: "gform", w: 3, text: "Your request form sends people off your site to Google Forms." });
    const years = [...text.matchAll(/(?:©|copyright)[^0-9]{0,40}((?:19|20)\d{2})(?:\s*[-–]\s*((?:19|20)\d{2}))?/gi)].map((m) => Number(m[2] || m[1]));
    const y = years.length ? Math.max(...years) : 0;
    if (y && y <= year - 2) f.push({ id: "year", w: 2, text: `The copyright line on your homepage still says ${y}.` });
    if (phoneIn(text).length === 3 && !/href\s*=\s*["']?\s*tel:/i.test(s.html)) f.push({ id: "tap", w: 2, text: "Your phone number isn't tap-to-call, so someone on a phone has to copy it down to reach you." });
    if (!/<form\b|<iframe\b/i.test(s.html) && !/estimate|quote|contact/i.test((s.html.match(/<a\b[\s\S]*?<\/a>/gi) || []).join(" ")))
      f.push({ id: "form", w: 2, text: "I couldn't find a way to request an estimate from your homepage." });
  }
  f.sort((a, b) => b.w - a.w);
  return { ok: true, findings: f, score: f.reduce((n, x) => n + x.w, 0), text };
}
export const FIT = 4;

/** Services an AI pulled from the page only count if the words are really on the page. */
export function verified(services: unknown, text: string): string[] {
  const t = text.toLowerCase(), out: string[] = [];
  for (const x of Array.isArray(services) ? services : []) {
    const s = String(x).replace(/[|,<>\n]/g, " ").replace(/\s+/g, " ").trim();
    const words = s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
    if (s.length >= 4 && s.length <= 34 && words.length && words.every((w) => t.includes(w.replace(/(ing|s)$/, ""))) && !out.some((o) => o.toLowerCase() === s.toLowerCase())) out.push(s[0].toUpperCase() + s.slice(1));
  }
  return out.slice(0, 5);
}

export type P = { business: string; trade: string; city: string; state: string; website: string; email: string; phone: string };
export function pick<T>(list: T[], seed: string): T { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; }
export function demoFor(p: P, services: string[]) {
  const t = TRADES[p.trade], area = [p.city, p.state].filter(Boolean).join(", ");
  const word = t.word[0].toUpperCase() + t.word.slice(1);
  return { business: p.business, email: p.email, phone: p.phone, url: p.website, area, address: "", theme: 0, look: t.look,
    headline: pick(t.headlines, p.business), sub: p.city ? `${word} in ${p.city}` : `${word} across ${p.state}`, services: services.join("|") };
}
const SIGN = `Elvin Torres Sr.
HSW365 Media | hsw365.net

Advertisement for website design services
377 Valley Rd, Unit #2747, Clifton, NJ 07013
To stop receiving offers, reply "stop."`;
const list = (a: string[]) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
export function emailFor(p: P, findings: Finding[], real: string[], headline: string, link: string, scan: Scan | null = null) {
  const top = findings.slice(0, 2).map((f) => f.text);
  const seen = p.website
    ? `I was on ${hostOf(p.website)}${real.length ? ` and saw you do ${list(real.slice(0, 3).map((s) => s.toLowerCase()))}` : ""}. ${top.join(" ")}`
    : `I found ${p.business} on the public map${p.city ? ` for ${p.city}` : ""}, and the listing has no website on it.`;
  const body = `Hi ${p.business} team,

${seen}

${scan ? auditLines(scan) + "\n\n" : ""}I built you a private preview of a new homepage. It works on a phone, has tap-to-call and lets homeowners ask for an estimate right on the page.

YOUR PREVIEW${scan ? " AND SITE CHECK" : ""}: ${headline}
${link}

I'm Elvin Torres Sr., a U.S. Army veteran and owner of HSW365 Media in New Jersey. If you like it, there are two ways to start:
- Website: $1,500 total, $750 down, $750 before launch. Service pages, an on-site estimate form and a review before launch.
- Full Bundle: $3,500 total, $1,750 down. The website plus CallTwin (every missed call becomes a lead), Estimates365 (itemized estimates on your letterhead) and SECURED365 early access (protection starts when that service launches).

Ready to start today? Choose "Start my build" in the preview, pick one, and your new site is built on the spot. You look it over before anything goes public. The photos and wording are stand-ins until you send yours. Keep the link private.

Want something changed first? Reply with the job you'd like to feature.

${SIGN}`;
  const followup = `Hi ${p.business} team,

Did you get a chance to look at the homepage preview I made for you?${scan && scan.money ? ` It also has the free check of your current site, with my rough estimate of what its gaps may cost you (around ${usd(scan.money.monthly)} a month).` : ""}
${link}

The website is $1,500 total with $750 down. Tell me your most popular job and I'll put it front and center.

${SIGN}`;
  return { subject: scan ? `${p.business}: your website check and a new homepage preview` : `${p.business}: I made you a homepage preview`, body, followup };
}

/* ---------- site audit and lost-money estimate ----------
   Every check is something the owner can see for themselves on their own homepage.
   The money figure is an estimate built from the assumptions listed with it, never a measurement. */
export type Check = { id: string; label: string; ok: boolean; note: string };
export type Speed = { ms: number; kb: number; score?: number | null; lcp?: number | null; source: string };
export type Scan = { url: string; checked: string; checks: Check[]; failed: number; total: number; speed: Speed | null; money: Money | null };
export type Money = { monthly: number; low: number; high: number; yearly: number; lost: number; inputs: { visitors: number; contact: number; close: number; job: number }; shares: Record<string, number>; method: string };

// Typical job size per trade. A stated starting point the owner can change on the page, not a fact about their business.
export const JOB: Record<string, number> = { landscaper: 1500, gardener: 800, stonemason: 4000, paver: 6000, roofer: 9000, gutters: 1500, painter: 3000, carpenter: 3500, plumber: 600, handyman: 400, builder: 12000, fence: 4000 };
// Share of would-be customers each gap is assumed to turn away. Our assumptions, shown with the figure.
export const SHARE: Record<string, number> = { mobile: .2, speed: .15, form: .15, tap: .1, secure: .1, reviews: .05, address: .05, gform: .05 };
export const BASE = { visitors: 150, contact: .05, close: .3 };

export function lostMoney(failedIds: string[], trade: string, inputs: Partial<Money["inputs"]> = {}): Money | null {
  const shares: Record<string, number> = {};
  for (const id of failedIds) if (SHARE[id]) shares[id] = SHARE[id];
  const keys = Object.keys(shares);
  if (!keys.length) return null;
  const lost = Math.min(.5, 1 - keys.reduce((k, id) => k * (1 - shares[id]), 1));
  const i = { ...BASE, job: JOB[trade] || 2000, ...inputs };
  const raw = i.visitors * i.contact * lost * i.close * i.job, r = (n: number) => Math.max(50, Math.round(n / 50) * 50);
  return { monthly: r(raw), low: r(raw * .5), high: r(raw * 1.5), yearly: r(raw * 12), lost: Math.round(lost * 100), inputs: i, shares,
    method: "Visitors a month × share who reach out × share the gaps turn away × share of estimates that become jobs × average job." };
}

/** A full check of the homepage. responseMs is how long their server took to send the whole page to us. */
export function scan(s: Site, year: number, trade: string, responseMs: number, psi: { score: number | null; lcp: number | null } | null = null): Scan {
  const html = s.html, text = plain(html), host = hostOf(s.url), links = (html.match(/<a\b[\s\S]*?<\/a>/gi) || []).join(" ");
  const kb = Math.round(new TextEncoder().encode(html).length / 1024);
  const years = [...text.matchAll(/(?:©|copyright)[^0-9]{0,40}((?:19|20)\d{2})(?:\s*[-–]\s*((?:19|20)\d{2}))?/gi)].map((m) => Number(m[2] || m[1]));
  const y = years.length ? Math.max(...years) : 0;
  const builder = host.match(/\.(wixsite|weebly|godaddysites|square|webador|business|jimdosite|wordpress|blogspot)\.(com|site)$/);
  const slow = psi?.lcp != null ? psi.lcp > 4 : responseMs > 3000;
  const speedNote = psi?.lcp != null
    ? `Google's mobile test: the main content took ${psi.lcp.toFixed(1)} seconds to show${psi.score != null ? `, speed score ${psi.score} out of 100` : ""}.`
    : `Your server took ${(responseMs / 1000).toFixed(1)} seconds to send the homepage when we checked.`;
  const c = (id: string, label: string, ok: boolean, bad: string, good: string): Check => ({ id, label, ok, note: ok ? good : bad });
  const checks: Check[] = [
    c("mobile", "Works on phones", /<meta\b[^>]*name\s*=\s*["']?viewport/i.test(html) || /<frameset/i.test(html), "The page isn't set up for phones, so people have to pinch and zoom to read it.", "The page is set up to fit a phone screen."),
    c("speed", "Loads fast", !slow, speedNote + " Past 3 seconds, many people give up and go back to the search results.", speedNote),
    c("secure", "Secure (https)", !s.httpsFailed && s.url.startsWith("https:"), "The site didn't load over a secure https connection, so some browsers show a 'Not secure' warning.", "The site loads over a secure https connection."),
    c("tap", "Tap-to-call phone number", /href\s*=\s*["']?\s*tel:/i.test(html), "The phone number isn't tap-to-call, so someone on a phone has to copy it down to reach you.", "Visitors on a phone can tap to call you."),
    c("form", "Estimate or quote request", (/<form\b/i.test(html) && !/docs\.google\.com\/forms|forms\.gle/i.test(html)) || /<iframe\b[^>]*(form|quote|estimate)/i.test(html), "There's no estimate or quote form on the homepage, so people who don't want to call have no easy way to ask.", "Visitors can ask for an estimate right on the page."),
    c("reviews", "Reviews shown", /\b(testimonials?|reviews?|five[- ]star|5[- ]star|what (our )?(customers|clients) say)\b/i.test(text), "The homepage doesn't show any customer reviews, which is one of the first things homeowners look for.", "Customer reviews are on the page."),
    c("title", "Page title for Google", ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").trim().length >= 10, "The page has no real title, which is the headline Google shows for you in search results.", "The page has a title Google can show."),
    c("description", "Search description", /<meta\b[^>]*name\s*=\s*["']?description["']?[^>]*content\s*=\s*["'][^"']{30,}/i.test(html) || /<meta\b[^>]*content\s*=\s*["'][^"']{30,}["'][^>]*name\s*=\s*["']?description/i.test(html), "There's no search description, so Google picks random words from the page to show under your name.", "The page tells Google what to show under your name."),
    c("address", "Your own web address", !builder, builder ? `The site is on a free ${builder[1]} address instead of your own domain name.` : "", "The site is on your own web address."),
    c("year", "Kept up to date", !(y && y <= year - 2), `The copyright line still says ${y}, which tells visitors the site hasn't been touched in a while.`, "Nothing on the homepage looks out of date."),
  ];
  if (/docs\.google\.com\/forms|forms\.gle/i.test(html)) checks.push(c("gform", "Form stays on your site", false, "The request form sends people off your site to Google Forms.", ""));
  // A page that is mostly script can't be judged on content, so only the checks that don't depend on the text are kept.
  const judged = text.length < 250 ? checks.filter((x) => ["mobile", "speed", "secure", "address", "title", "description"].includes(x.id)) : checks;
  const failed = judged.filter((x) => !x.ok);
  return { url: s.url, checked: new Date().toISOString(), checks: judged, failed: failed.length, total: judged.length,
    speed: { ms: responseMs, kb, score: psi?.score ?? null, lcp: psi?.lcp ?? null, source: psi ? "Google PageSpeed Insights, mobile" : "Our own timing of your homepage" },
    money: lostMoney(failed.map((x) => x.id), trade) };
}
const usd = (n: number) => "$" + n.toLocaleString("en-US");
/** The two lines the first email adds: the check result and the estimate, each labeled for what it is. */
export function auditLines(a: Scan | null) {
  if (!a) return "";
  const head = `I ran a free check of your homepage: ${a.failed} of ${a.total} things homeowners and Google look for need work.`;
  return a.money
    ? `${head} By my rough estimate, those gaps could be costing you around ${usd(a.money.monthly)} a month in jobs. That's an estimate, not a measurement: the math and my assumptions are in your preview, and you can put in your own numbers.`
    : head + " The full check is at the top of your preview.";
}
