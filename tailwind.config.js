/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#2563EB", // main accent (buttons, highlights)
          secondary: "#1E293B", // secondary accents
          light: "#F8FAFC", // light background
          dark: "#0F172A", // dark background
        },
        ui: {
          bg: "#F1F5F9", // main page background
          card: "#FFFFFF", // card background
          border: "#E2E8F0", // light border
          text: "#0F172A", // main text color
          muted: "#64748B", // muted text
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(0, 0, 0, 0.06)",
        soft: "0 1px 4px rgba(0, 0, 0, 0.04)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
