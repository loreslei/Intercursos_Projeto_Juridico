/**
 * Design system "Guia Cidadão" (Architectural Minimalism).
 * Tokens extraídos do guia de estilo: cores, raios, espaçamentos e tipografia.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "hc-surface": "#0F1115",
        "hc-on-surface": "#FFFFFF",
        "hc-accent": "#FACC15",
        "light-primary": "#00288E",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#1E40AF",
        "light-secondary": "#006C4A",
        "light-secondary-container": "#82F5C1",
        "light-on-secondary-container": "#003825",
        "light-error": "#BA1A1A",
        "light-error-container": "#FFDAD6",
        "light-on-error-container": "#93000A",
        "light-surface": "#F9F9FB",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F3F3F5",
        "light-surface-container": "#EDEEF0",
        "light-surface-container-high": "#E8E8EA",
        "light-on-surface": "#1A1C1D",
        "light-on-surface-variant": "#444653",
        "light-outline": "#757684",
        "light-outline-variant": "#C4C5D5",
      },
      borderRadius: { sm: "6px", DEFAULT: "12px", md: "16px", lg: "20px", full: "9999px" },
      spacing: {
        "gutter-xs": "4px", "gutter-sm": "8px", "gutter-md": "16px",
        "gutter-lg": "24px", "gutter-xl": "32px", section: "48px", "page-margin": "24px",
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "sans-serif"],
        headline: ['"Plus Jakarta Sans"', "sans-serif"],
        title: ['"Plus Jakarta Sans"', "sans-serif"],
        body: ['"PT Sans"', "sans-serif"],
        label: ['"Plus Jakarta Sans"', "sans-serif"],
      },
      fontSize: {
        "display-lg": ["40px", { lineHeight: "48px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "display-lg-mobile": ["30px", { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-lg": ["28px", { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-md": ["22px", { lineHeight: "28px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "26px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "body-sm": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-lg": ["15px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-md": ["13px", { lineHeight: "18px", letterSpacing: "0.2px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.3px", fontWeight: "600" }],
      },
      transitionDuration: { "state-change": "100ms", "surface-enter": "200ms" },
    },
  },
  plugins: [],
};
