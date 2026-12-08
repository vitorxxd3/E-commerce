import { defineConfig } from "vitest/config";

const defaultTestDatabaseUrl = "postgres://otimo:otimo@localhost:5432/otimo_test";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    env: { DATABASE_URL: process.env.DATABASE_URL ?? defaultTestDatabaseUrl },
    globalSetup: ["./src/tests/support/criarBancoDeTestes.ts"],
    setupFiles: ["./src/tests/support/configuracaoDosTestes.ts"],
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
