module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: { extend: { colors: { brand: "#2563EB", ink: "#0F172A", muted: "#64748B", line: "#E2E8F0", bg: "#F6F7FB" } } },
  plugins: [],
};
