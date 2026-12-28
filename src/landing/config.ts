// Public landing page configuration. Every URL here points at an existing route.

/** Registration: the existing /login page opened on its "Register" tab. */
export const REGISTER_URL = "/login?mode=register";
/** Sign in: the existing /login page. */
export const LOGIN_URL = "/login";
/** Authenticated home (moved from "/" so the public landing page can live at the root). */
export const DASHBOARD_URL = "/dashboard";

export const SITE_URL = "https://www.learnleadflow.com";

/**
 * Public business contact address. Set VITE_PUBLIC_CONTACT_EMAIL at build time once the
 * address is confirmed. When unset, the contact section links to sign-in and registration
 * instead of showing an unconfirmed address. A placeholder is never shown.
 */
export const CONTACT_EMAIL: string = (import.meta.env.VITE_PUBLIC_CONTACT_EMAIL ?? "").trim();

/** The single commercial plan, as configured in api/billingRouter.ts + src/pages/Settings.tsx. */
export const PLAN = {
  name: "LeadFlow Pro",
  priceUsd: 197,
  trialDays: 30,
  // PLAN_LIMITS.professional in api/lib/billing.ts (the plan Stripe checkout subscribes to)
  leads: "1,000",
  seats: "20",
  callMinutes: "1,000",
} as const;
