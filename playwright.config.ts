import { defineConfig } from "@playwright/test";
import path from "node:path";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:3107", viewport: { width: 1920, height: 1080 }, reducedMotion: "reduce", trace: "retain-on-failure" },
  webServer: {
    command: "npm run start -- --port 3107",
    url: "http://127.0.0.1:3107",
    reuseExistingServer: false,
    timeout: 120000,
    env: { NEWSLETTER_DATA_DIR: path.resolve("test-results/newsletter") },
  },
});
