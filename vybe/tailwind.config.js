/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        vybe: {
          orange: "#ff672e",
          accent: "#bb3909",
          "accent-dark": "#912906",
          "accent-light": "#ffede4",
          ink: "#191816",
          paper: "#fcfbf8",
          line: "#e1dfda",
        },
      },
      fontFamily: {
        sans: ["'Inter Variable'", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Inter Variable'", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 24px -4px rgba(0,0,0,0.06)",
        "card-hover": "0 12px 40px -8px rgba(0,0,0,0.14)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideDown: {
          "0%": { opacity: 0, transform: "translateY(-8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) both",
        fadeIn: "fadeIn 0.4s ease both",
        slideDown: "slideDown 0.25s cubic-bezier(0.22,1,0.36,1) both",
        slideInRight: "slideInRight 0.3s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [],
};
