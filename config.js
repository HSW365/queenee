// QUEENEE site settings. The pages read everything from here.
// Payment handles (Stripe link, Cash App, Zelle) are stored with the backend
// in the queenee_settings table and only shown to a customer after sign-up.
window.QUEENEE = {
  // Backend: saves sign-ups, tracks payment status, powers admin.html.
  api: "https://lsxdlmrjrcivxwgfkpop.supabase.co/functions/v1/queenee",

  // Shown on the page. The backend holds the same numbers and decides the amount due.
  prices: { website: 1500, websiteDeposit: 750, full: 3500, fullDeposit: 1750, addon: 99, addonMonths: 5, voice: 997, voiceMinutes: 5000, video: 146 },

  // Live Stripe card links. One shows only when its amount matches what the backend says is due.
  cardLinks: {
    website: { amount: 750, url: "https://buy.stripe.com/28E7sL7XhbEG3ga8VR3VC0q" },
    bundle: { amount: 849, url: "https://buy.stripe.com/eVq00jelF7oq2c67RN3VC0r" },
    full: { amount: 1750, url: "https://buy.stripe.com/bJe7sL7Xh5gibMG6NJ3VC0p" }
  },

  calltwinUrl: "https://hsw365.github.io/calltwin/",
  contactEmail: "info@hsw365.net"
};
