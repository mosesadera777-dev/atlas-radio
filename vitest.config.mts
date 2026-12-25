import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // Exists only inside Cloudflare's runtime. The stand-in uses real Node sockets.
      "cloudflare:sockets": path("./tests/worker/sockets.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
