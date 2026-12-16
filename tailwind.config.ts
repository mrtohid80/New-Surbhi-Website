import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--obsidian)",
        navy: {
          950: "var(--navy-950)",
          900: "var(--navy-900)",
          850: "var(--navy-850)",
          800: "var(--navy-800)",
          700: "var(--navy-700)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          dark: "var(--accent-dark)",
          light: "var(--accent-light)",
          orange: "var(--accent-orange)",
          gold: "var(--accent-gold)",
        },
        surface: {
          DEFAULT: "var(--surface)",
          muted: "var(--surface-muted)",
          elevated: "var(--surface-elevated)",
          dark: "var(--surface-dark)",
          "dark-card": "var(--surface-dark-card)",
        },
        border: {
          subtle: "var(--border-subtle)",
          strong: "var(--border-strong)",
          dark: "var(--border-dark)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        architectural: "var(--shadow-md)",
        "architectural-lg": "var(--shadow-lg)",
        "architectural-xl": "var(--shadow-xl)",
        "accent-glow": "var(--shadow-accent)",
      },
      backgroundImage: {
        "blueprint-grid":
          "linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
        "blueprint-grid-light":
          "linear-gradient(to right, rgba(11, 30, 54, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 30, 54, 0.045) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
