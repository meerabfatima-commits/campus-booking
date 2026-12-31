import { defineConfig } from "@playwright/test";

const webPort = 3100;
const apiPort = 4100;

export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  // Uses the installed Chrome, so no browser download is needed.
  use: { baseURL: `http://localhost:${webPort}`, channel: "chrome" },
  webServer: [
    {
      command: "node booking-api/server.mjs",
      url: `http://localhost:${apiPort}/api/v1/resources`,
      env: { PORT: String(apiPort) },
    },
    {
      command: `npm run build && npx next start -p ${webPort}`,
      url: `http://localhost:${webPort}`,
      timeout: 180_000,
      env: {
        API_BASE_URL: `http://localhost:${apiPort}`,
        NEXTAUTH_URL: `http://localhost:${webPort}`,
        NEXTAUTH_SECRET: "e2e-only-secret",
      },
    },
  ],
});
