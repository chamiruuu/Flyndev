import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      /* One palette for the whole site; the same values are CSS variables in globals.css for the CSS modules. */
      colors: {
        ink: "#141414", // text, primary buttons
        "ink-2": "#2b2623", // primary button hover
        paper: "#ffffff", // page and card background
        canvas: "#fbfaf7", // quiet panels inside a section
        cream: "#f4f1ec", // fills: chips, tiles, hover rows
        line: "#e9e4de", // borders and dividers
        "line-strong": "#d6d0c8", // control borders, dashed rules
        muted: "#5f5853", // secondary text (6.9:1 on white)
        faint: "#78716c", // tertiary labels only (4.8:1 on white)
        orange: "#f4511e", // brand accent: fills, icons, large italic words
        "orange-ink": "#c2410c", // accent as small text on light backgrounds (5.2:1)
        "orange-soft": "#fff1eb", // accent tint for pills
        ok: "#15803d",
        "ok-soft": "#e8f5ec",
        "ok-dot": "#22a55b",
        amber: "#f2b43c",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["var(--font-display)", "var(--font-body)", "sans-serif"],
        serif: ["var(--font-labrada)", "Georgia", "serif"],
      },
      /* Type scale for the small mono labels, which had drifted across 9.5-12px and 0.06-0.16em. */
      fontSize: {
        micro: ["10.5px", { lineHeight: "1.4", letterSpacing: "0.12em" }],
        label: ["11.5px", { lineHeight: "1.4", letterSpacing: "0.14em" }],
      },
      borderRadius: {
        card: "24px", // large panels and cards
      },
      boxShadow: {
        float: "0 24px 48px -32px rgb(20 20 20 / 0.35)", // cards resting above the page
        lift: "0 28px 56px -30px rgb(20 20 20 / 0.45)", // a card that is active or hovered
      },
      maxWidth: { site: "1584px", prose: "38rem" },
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
