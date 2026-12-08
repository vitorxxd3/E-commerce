import { Client } from "pg";

const defaultTestDatabaseUrl = "postgres://otimo:otimo@localhost:5432/otimo_test";

export function assertIsTestDatabase(databaseUrl: string): string {
  const databaseName = new URL(databaseUrl).pathname.replace(/^\//, "");
  if (!databaseName.endsWith("_test")) {
    throw new Error(`Os testes apagam os dados do banco. Use um banco terminado em "_test" (recebido: "${databaseName}").`);
  }
  return databaseName;
}

export default async function createTestDatabaseWhenMissing() {
  const testDatabaseUrl = process.env.DATABASE_URL ?? defaultTestDatabaseUrl;
  const testDatabaseName = assertIsTestDatabase(testDatabaseUrl);
  const maintenanceUrl = new URL(testDatabaseUrl);
  maintenanceUrl.pathname = "/postgres";

  const maintenanceClient = new Client({ connectionString: maintenanceUrl.toString() });
  for (let attempt = 1; ; attempt += 1) {
    try {
      await maintenanceClient.connect();
      break;
    } catch (connectionError) {
      if (attempt >= 20) throw connectionError;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  try {
    const existingDatabase = await maintenanceClient.query("SELECT 1 FROM pg_database WHERE datname = $1", [testDatabaseName]);
    if (existingDatabase.rowCount === 0) {
      await maintenanceClient.query(`CREATE DATABASE "${testDatabaseName.replace(/"/g, "")}"`);
    }
  } finally {
    await maintenanceClient.end();
  }
}
