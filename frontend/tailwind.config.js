/**
 * Design system "Guia Cidadão".
 * As cores apontam para variáveis CSS definidas em `src/index.css`, permitindo
 * trocar toda a paleta alterando apenas `PALETA_ATIVA` em `src/paleta.js`.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "hc-surface": "#0F1115",
        "hc-on-surface": "#FFFFFF",
        "hc-accent": "#FACC15",
        "light-primary": "var(--c-primary)",
        "light-on-primary": "var(--c-on-primary)",
        "light-primary-container": "var(--c-primary-container)",
        "light-secondary": "var(--c-secondary)",
        "light-secondary-container": "var(--c-secondary-container)",
        "light-on-secondary-container": "var(--c-on-secondary-container)",
        "light-error": "var(--c-error)",
        "light-error-container": "var(--c-error-container)",
        "light-on-error-container": "var(--c-on-error-container)",
        "light-surface": "var(--c-surface)",
        "light-surface-container-lowest": "var(--c-surface-lowest)",
        "light-surface-container-low": "var(--c-surface-low)",
        "light-surface-container": "var(--c-surface-container)",
        "light-surface-container-high": "var(--c-surface-high)",
        "light-on-surface": "var(--c-on-surface)",
        "light-on-surface-variant": "var(--c-on-surface-variant)",
        "light-outline": "var(--c-outline)",
        "light-outline-variant": "var(--c-outline-variant)",
      },
      borderRadius: {
        sm: "0.375rem",
        DEFAULT: "0.75rem",
        md: "1rem",
        lg: "1.25rem",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "0.25rem",
        "gutter-sm": "0.5rem",
        "gutter-md": "1rem",
        "gutter-lg": "1.5rem",
        "gutter-xl": "2rem",
        section: "3rem",
        "page-margin": "1.5rem",
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "sans-serif"],
        headline: ['"Plus Jakarta Sans"', "sans-serif"],
        title: ['"Plus Jakarta Sans"', "sans-serif"],
        body: ['"PT Sans"', "sans-serif"],
        label: ['"Plus Jakarta Sans"', "sans-serif"],
      },
      fontSize: {
        "display-lg": ["2.5rem", { lineHeight: "3rem", letterSpacing: "-0.03125rem", fontWeight: "700" }],
        "display-lg-mobile": ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.015625rem", fontWeight: "700" }],
        "headline-lg": ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.015625rem", fontWeight: "700" }],
        "headline-md": ["1.375rem", { lineHeight: "1.75rem", letterSpacing: "0rem", fontWeight: "600" }],
        "title-lg": ["1.125rem", { lineHeight: "1.625rem", letterSpacing: "0rem", fontWeight: "600" }],
        "body-lg": ["1.125rem", { lineHeight: "1.75rem", letterSpacing: "0rem", fontWeight: "400" }],
        "body-md": ["1rem", { lineHeight: "1.5rem", letterSpacing: "0rem", fontWeight: "400" }],
        "body-sm": ["0.875rem", { lineHeight: "1.25rem", letterSpacing: "0rem", fontWeight: "400" }],
        "label-lg": ["0.9375rem", { lineHeight: "1.25rem", letterSpacing: "0.00625rem", fontWeight: "600" }],
        "label-md": ["0.8125rem", { lineHeight: "1.125rem", letterSpacing: "0.0125rem", fontWeight: "600" }],
        "label-sm": ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.01875rem", fontWeight: "600" }],
      },
      transitionDuration: { "state-change": "100ms", "surface-enter": "200ms" },
    },
  },
  plugins: [],
};
