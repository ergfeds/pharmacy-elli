/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.25rem", screens: { "2xl": "1280px" } },
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        // Warm reddish trustworthy-premium palette
        ink: {
          DEFAULT: "#0B0F1A",
          50: "#F5F7FB",
          100: "#E7ECF4",
          200: "#C9D3E3",
          300: "#94A3B8",
          400: "#64748B",
          500: "#334155",
          600: "#1E293B",
          700: "#172033",
          800: "#0F1626",
          900: "#0B0F1A",
        },
        brand: {
          navy: "#4A1620",
          navyDeep: "#2A0B12",
          red: "#FCA5A5",
          redDeep: "#DC2626",
          cream: "#FFF1F2",
          sand: "#FFE4E6",
          coral: "#EF4444",
        },
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          2: "rgb(var(--surface-2) / <alpha-value>)",
        },
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
        "4xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 6px 20px -8px rgb(11 15 26 / 0.18), 0 2px 6px -2px rgb(11 15 26 / 0.08)",
        lift: "0 24px 48px -20px rgb(11 15 26 / 0.30), 0 8px 16px -8px rgb(11 15 26 / 0.10)",
        glow: "0 0 0 1px rgb(220 38 38 / 0.25), 0 12px 40px -8px rgb(220 38 38 / 0.35)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgb(220 38 38 / 0.5)" },
          "100%": { boxShadow: "0 0 0 16px rgb(220 38 38 / 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 1.6s infinite",
        "pulse-ring": "pulse-ring 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
