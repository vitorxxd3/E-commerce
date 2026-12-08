import { Sequelize } from "sequelize";
import { environment } from "../config/variaveisDeAmbiente";

export const sequelize = new Sequelize(environment.databaseUrl, {
  dialect: "postgres",
  logging: environment.shouldLogSql ? console.log : false,
  define: { underscored: true },
});

export async function waitForDatabaseConnection(maximumAttempts = 20, delayInMilliseconds = 1500): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await sequelize.authenticate();
      return;
    } catch (connectionError) {
      if (attempt >= maximumAttempts) throw connectionError;
      await new Promise((resolve) => setTimeout(resolve, delayInMilliseconds));
    }
  }
}
