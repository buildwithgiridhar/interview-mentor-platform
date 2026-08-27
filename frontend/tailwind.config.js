/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#14171C",
        surface: "#1C2027",
        surfaceRaised: "#232832",
        ink: "#E8EAED",
        muted: "#8B92A0",
        faint: "#5A616E",
        hairline: "#2A2F38",
        amber: "#E8B94A",
        amberDim: "#3A331F",
        good: "#6FCF97",
        goodDim: "#1F2E26",
        warn: "#E2A65A",
        bad: "#E07A6B",
        badDim: "#2E2020",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      keyframes: {
        stamp: {
          "0%": { transform: "scale(1.6) rotate(-8deg)", opacity: "0" },
          "60%": { transform: "scale(0.96) rotate(2deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(-2deg)", opacity: "1" },
        },
        riseIn: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        stamp: "stamp 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) forwards",
        riseIn: "riseIn 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};
