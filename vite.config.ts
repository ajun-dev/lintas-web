import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vitest/config";

function devCspPlugin(): Plugin {
  return {
    name: "lintas-dev-csp-relax",
    apply: "serve",
    transformIndexHtml(html) {
      return html.replace(
        /content="default-src 'self';[^"]*"/,
        "content=\"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' ws: http://localhost:*;\"",
      );
    },
  };
}

function googleVerificationPlugin(): Plugin {
  return {
    name: "lintas-google-verification",
    transformIndexHtml(html) {
      const token = process.env.VITE_GOOGLE_SITE_VERIFICATION?.trim() ?? "";
      if (!token) {
        return html.replace(
          /\s*<meta\s+name="google-site-verification"\s+content="%VITE_GOOGLE_SITE_VERIFICATION%"\s*\/>/,
          "",
        );
      }
      return html.replace("%VITE_GOOGLE_SITE_VERIFICATION%", token);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devCspPlugin(), googleVerificationPlugin()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    css: true,
  },
});
