/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        atlas: {
          bg: "#0A0A0A",
          card: "#141414",
          border: "#262626",
          accent: "#E8E0D4",
          muted: "#737373",
          warm: "#C4A882",
        },
      },
    },
  },
  plugins: [],
};
