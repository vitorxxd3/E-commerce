import { afterAll, beforeAll, beforeEach } from "vitest";
import { sequelize } from "../../database/conexaoComBanco";
import { runPendingMigrations } from "../../database/executarMigracoes";
import { seedInitialProductsWhenEmpty } from "../../database/popularProdutosIniciais";
import { assertIsTestDatabase } from "./criarBancoDeTestes";
import "../../models/pedido";

beforeAll(async () => {
  assertIsTestDatabase(process.env.DATABASE_URL ?? "");
  await runPendingMigrations();
});

beforeEach(async () => {
  await sequelize.query("TRUNCATE order_items, orders, products RESTART IDENTITY CASCADE");
  await seedInitialProductsWhenEmpty();
});

afterAll(async () => {
  await sequelize.close();
});
