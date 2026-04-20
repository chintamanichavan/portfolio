/**
 * Design tokens — the single source of truth for visual language.
 *
 * Every colour, radius, shadow, and spacing value used anywhere in the
 * app should originate here.  Import this object when you need tokens
 * in JS (e.g. inline styles, motion libs).  The CSS-variable version
 * lives in styles/globals.css for stylesheet-based consumption.
 */

export const tokens = {
  color: {
    orange:      "#E8520A",
    orangeLight: "#F97316",
    orangeDark:  "#C2410C",
    orangeGlow:  "#FFF3EB",

    white:   "#FFFFFF",
    gray100: "#F5F5F5",
    gray200: "#E8E8E8",
    gray400: "#999999",
    gray600: "#555555",
    gray900: "#1A1A1A",
  },

  radius: {
    sm: 12,
    md: 20,
    lg: 32,
    full: 9999,
  },

  shadow: {
    card:      "0 4px 20px rgba(0,0,0,0.06)",
    cardHover: "0 16px 48px rgba(0,0,0,0.13)",
    nav:       "0 1px 0 rgba(0,0,0,0.06)",
  },

  font: {
    heading: "'Outfit', sans-serif",
    body:    "'DM Sans', sans-serif",
  },

  transition: {
    default: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    fast:    "all 0.2s ease",
  },

  breakpoint: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1200,
  },
} as const;

export type Tokens = typeof tokens;
