import { DataTypes, type QueryInterface } from "sequelize";

export const createProductsTableMigration = {
  name: "001-criar-tabela-de-produtos",
  async up({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.createTable("products", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      unit: { type: DataTypes.STRING(40), allowNull: false },
      category: { type: DataTypes.STRING(60), allowNull: false },
      price_in_cents: { type: DataTypes.INTEGER, allowNull: false },
      stock: { type: DataTypes.INTEGER, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE products ADD CONSTRAINT products_stock_not_negative CHECK (stock >= 0)",
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE products ADD CONSTRAINT products_price_positive CHECK (price_in_cents > 0)",
    );
  },
  async down({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.dropTable("products");
  },
};
