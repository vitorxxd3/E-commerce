import { DataTypes, type QueryInterface } from "sequelize";

export const createOrdersTablesMigration = {
  name: "002-criar-tabelas-de-pedidos",
  async up({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.createTable("orders", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      total_in_cents: { type: DataTypes.BIGINT, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.createTable("order_items", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "orders", key: "id" },
        onDelete: "CASCADE",
      },
      product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "products", key: "id" },
        onDelete: "RESTRICT",
      },
      product_name: { type: DataTypes.STRING(120), allowNull: false },
      quantity: { type: DataTypes.INTEGER, allowNull: false },
      unit_price_in_cents: { type: DataTypes.INTEGER, allowNull: false },
      subtotal_in_cents: { type: DataTypes.BIGINT, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE order_items ADD CONSTRAINT order_items_quantity_positive CHECK (quantity > 0)",
    );
    await queryInterface.addIndex("order_items", ["order_id"]);
  },
  async down({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.dropTable("order_items");
    await queryInterface.dropTable("orders");
  },
};
