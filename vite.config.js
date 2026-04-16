import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves at /<repo-name>/ — repo is "airubric"
export default defineConfig({
  plugins: [react()],
  base: "/airubric/",
});
