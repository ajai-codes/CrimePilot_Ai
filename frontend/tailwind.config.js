/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0F2D52",
          dark: "#0a1f39",
          light: "#18457c",
          lightest: "#f0f4f8",
        },
        secondary: {
          DEFAULT: "#1F4E79",
          dark: "#163857",
          light: "#28659d",
        },
        accent: {
          DEFAULT: "#2E86DE",
          hover: "#1b74d1",
        },
        bgmain: "#F4F6F9",
        cardbg: "#FFFFFF",
        textdark: "#1F2937",
        textgray: "#4B5563",
        textlight: "#9CA3AF",
        status: {
          green: "#10B981",  // Success
          amber: "#F59E0B",  // Warning
          red: "#EF4444",    // Danger
          blue: "#3B82F6",   // Info
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)",
        soft: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
      },
      borderRadius: {
        xl: "10px",
      }
    },
  },
  plugins: [],
};
