import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#141414",
        "ink-2": "#2b2623",
        paper: "#ffffff",
        cream: "#f7f5f1",
        line: "#ebe6e1",
        muted: "#5f5853",
        orange: "#f4511e",
        amber: "#f2b43c",
        night: "#161514",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["var(--font-display)", "var(--font-body)", "sans-serif"],
        serif: ["var(--font-labrada)", "Georgia", "serif"],
      },
      maxWidth: { site: "1584px" },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        sweep: { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } },
        ping2: { "0%": { transform: "scale(1)", opacity: "0.6" }, "100%": { transform: "scale(3)", opacity: "0" } },
        dash: { to: { strokeDashoffset: "-40" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        sweep: "sweep 6s linear infinite",
        ping2: "ping2 2s ease-out infinite",
        dash: "dash 1.6s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
