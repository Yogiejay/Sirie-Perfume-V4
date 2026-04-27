import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  server: { host: "localhost", port: 8080, hmr: { overlay: true }, open: true },
  build: {
    target: ["es2020", "chrome80", "safari14"],
    chunkSizeWarningLimit: 400,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-query": ["@tanstack/react-query"],
          "vendor-supabase": ["@supabase/supabase-js"],
          "vendor-form": ["react-hook-form", "@hookform/resolvers", "zod"],
          "vendor-store": ["zustand"],
        },
      },
    },
  },
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") }, dedupe: ["react","react-dom"] },
}));
