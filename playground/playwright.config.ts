import { defineConfig } from "@playwright/test";
const port = Number(process.env.OX_TEST_PORT || 4173);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./spec",
  workers: 1,
  timeout: 45000,
  use: {
    baseURL,
    channel: process.env.OX_BROWSER || "msedge",
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
