/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F6F7F9",
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#EEF1F6",
          muted: "#E4E9F1",
        },
        ink: {
          DEFAULT: "#111827",
          elevated: "#1B2436",
          deep: "#0C111B",
        },
        brand: {
          DEFAULT: "#1D4ED8",
          hover: "#1E40AF",
          active: "#1E3A8A",
          soft: "#EFF4FF",
        },
        learn: {
          DEFAULT: "#0F766E",
          hover: "#115E59",
          soft: "#EEFBF9",
        },
        text: {
          DEFAULT: "#111827",
          secondary: "#475569",
          muted: "#5B687D",
        },
        border: {
          subtle: "#E2E8F0",
          strong: "#CBD5E1",
        },
        danger: "#DC2626",
        success: "#047857",
        warning: "#B45309",
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["'Figtree'", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      zIndex: {
        base: "0",
        'sticky-nav': "100",
        overlay: "200",
        modal: "300",
        toast: "500",
      }
    },
  },
  plugins: [],
};
