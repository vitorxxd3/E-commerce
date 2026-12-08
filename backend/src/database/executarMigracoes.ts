import { SequelizeStorage, Umzug } from "umzug";
import { sequelize } from "./conexaoComBanco";
import { createProductsTableMigration } from "./migrations/001-criarTabelaDeProdutos";
import { addProductImageMigration } from "./migrations/003-adicionarImagemAosProdutos";

const databaseMigrator = new Umzug({
  migrations: [createProductsTableMigration, addProductImageMigration],
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: "schema_migrations" }),
  logger: undefined,
});

export async function runPendingMigrations(): Promise<string[]> {
  const appliedMigrations = await databaseMigrator.up();
  return appliedMigrations.map((migration) => migration.name);
}
