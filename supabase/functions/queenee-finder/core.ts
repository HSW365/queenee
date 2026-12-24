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
export function emailFor(p: P, findings: Finding[], real: string[], headline: string, link: string) {
  const top = findings.slice(0, 2).map((f) => f.text);
  const seen = p.website
    ? `I was on ${hostOf(p.website)}${real.length ? ` and saw you do ${list(real.slice(0, 3).map((s) => s.toLowerCase()))}` : ""}. ${top.join(" ")}`
    : `I found ${p.business} on the public map${p.city ? ` for ${p.city}` : ""}, and the listing has no website on it.`;
  const body = `Hi ${p.business} team,

${seen}

I built you a private preview of a new homepage. It works on a phone and lets homeowners ask for an estimate right on the page.

YOUR PREVIEW: ${headline}
${link}

I'm Elvin Torres Sr., a U.S. Army veteran and owner of HSW365 Media in New Jersey. If you like it, there are two ways to start:
- Website: $1,500 total, $750 down, $750 before launch. Service pages, an on-site estimate form and a review before launch.
- Full Bundle: $3,500 total, $1,750 down. The website plus CallTwin (every missed call becomes a lead), Estimates365 (itemized estimates on your letterhead) and SECURED365 early access (protection starts when that service launches).

Choose "Start my build" in the preview to pick one. The photos and wording are stand-ins until you send yours. Keep the link private.

Want something changed first? Reply with the job you'd like to feature.

${SIGN}`;
  const followup = `Hi ${p.business} team,

Did you get a chance to look at the homepage preview I made for you?
${link}

The website is $1,500 total with $750 down. Tell me your most popular job and I'll put it front and center.

${SIGN}`;
  return { subject: `${p.business}: I made you a homepage preview`, body, followup };
}
