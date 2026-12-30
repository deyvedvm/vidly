import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ["./tests/setup.js"],
    // The integration tests share one database (config/test.json).
    fileParallelism: false,
  },
});
