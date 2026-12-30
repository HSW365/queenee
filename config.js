// QUEENEE site settings. The pages read everything from here.
// The backend is the free HSW365 helper (HSW365MEDIA/chat-relay/orders.js). It holds the same
// payment handles (Stripe link, Cash App, Zelle); change them in both places.
window.QUEENEE = {
  // Backend: saves sign-ups, tracks payment status, powers admin.html.
  api: "https://hsw365-chat.onrender.com/queenee",

  // Shown on the page. The backend holds the same numbers and decides the amount due.
  prices: { website: 500, addon: 99, addonMonths: 5, voice: 997, voiceMinutes: 5000, video: 146 },

  // Used when the order server can't be reached, so sign-up never stops.
  pay: { stripe: "https://buy.stripe.com/6oU7sL4L5dMO182b3Z3VC0o", stripeVoice: "https://buy.stripe.com/bJecN5fpJ2469Ey5JF3VC0s", stripeVideo: "https://buy.stripe.com/00wbJ10uP9wy7wqc833VC0t", cashtag: "$hsw365", zelle: "856-796-8081", payee: "HSW365 Media LLC" },

  calltwinUrl: "https://hsw365.github.io/calltwin/",
  contactEmail: "info@hsw365.net"
};
