import { createApplication } from "./aplicativo";
import { environment } from "./config/variaveisDeAmbiente";
import { sequelize, waitForDatabaseConnection } from "./database/conexaoComBanco";
import { runPendingMigrations } from "./database/executarMigracoes";
import { seedInitialProductsWhenEmpty } from "./database/popularProdutosIniciais";
import "./models/pedido";

async function startServer() {
  await waitForDatabaseConnection();
  const appliedMigrations = await runPendingMigrations();
  if (appliedMigrations.length > 0) console.log(`Migrações aplicadas: ${appliedMigrations.join(", ")}`);
  const seededProductCount = await seedInitialProductsWhenEmpty();
  if (seededProductCount > 0) console.log(`${seededProductCount} produtos iniciais cadastrados.`);

  const server = createApplication().listen(environment.port, () => {
    console.log(`API ouvindo em http://localhost:${environment.port}/api`);
  });

  const shutDown = () => {
    server.close(() => void sequelize.close().finally(() => process.exit(0)));
  };
  process.on("SIGTERM", shutDown);
  process.on("SIGINT", shutDown);
}

startServer().catch((startupError) => {
  console.error("Não foi possível iniciar a API.", startupError);
  process.exit(1);
});
