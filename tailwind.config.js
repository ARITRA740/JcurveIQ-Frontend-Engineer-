/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        mist: "#f5f7fb",
        cloud: "#e8eef8",
      },
      boxShadow: {
        panel: "0 24px 60px -28px rgba(15, 23, 42, 0.22)",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', '"SFMono-Regular"', "monospace"],
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(245, 158, 11, 0.12)" },
          "50%": { boxShadow: "0 0 0 10px rgba(245, 158, 11, 0)" },
        },
      },
      animation: {
        rise: "rise 500ms ease-out both",
        glow: "glow 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
