function readEnvironmentVariable(name: string, fallbackValue: string): string {
  const value = process.env[name]?.trim();
  return value ? value : fallbackValue;
}

export const environment = {
  port: Number.parseInt(readEnvironmentVariable("PORT", "4000"), 10),
  databaseUrl: readEnvironmentVariable("DATABASE_URL", "postgres://otimo:otimo@localhost:5432/otimo"),
  corsOrigins: readEnvironmentVariable("CORS_ORIGIN", "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  shouldLogSql: readEnvironmentVariable("LOG_SQL", "false") === "true",
};
