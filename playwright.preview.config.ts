import { defineConfig } from "@playwright/test";
export default defineConfig({ testDir: "./tests", testMatch: "prescription-preview.spec.ts", timeout: 90000, use: { channel: "chrome", baseURL: "http://localhost:3000", viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" } });
