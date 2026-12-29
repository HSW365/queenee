// QUEENEE site settings. The pages read everything from here.
// Payment handles (Stripe link, Cash App, Zelle) are stored with the backend
// in the queenee_settings table and only shown to a customer after sign-up.
window.QUEENEE = {
  // Backend: saves sign-ups, tracks payment status, powers admin.html.
  api: "https://lsxdlmrjrcivxwgfkpop.supabase.co/functions/v1/queenee",

  // Shown on the page. The backend holds the same numbers and decides the amount due.
  prices: { website: 500, addon: 99, addonMonths: 5, voice: 997, voiceMinutes: 5000, video: 146 },

  // Used when the order server can't be reached, so sign-up never stops.
  pay: { stripe: "https://buy.stripe.com/6oU7sL4L5dMO182b3Z3VC0o", stripeVoice: "", stripeVideo: "", cashtag: "$hsw365", zelle: "", payee: "HSW365 Media LLC" },

  calltwinUrl: "https://hsw365.github.io/calltwin/",
  contactEmail: "info@hsw365.net"
};
