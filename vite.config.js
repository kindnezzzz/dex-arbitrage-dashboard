import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The repository name sets the GitHub Pages base path.
export default defineConfig({
  plugins: [react()],
  base: "/dex-arbitrage-dashboard/",
  build: { outDir: "dist" },
});
