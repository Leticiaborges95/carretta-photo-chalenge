import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/carretta-photo-challenge/",
  build: {
    assetsDir: "assets",
  },
});
