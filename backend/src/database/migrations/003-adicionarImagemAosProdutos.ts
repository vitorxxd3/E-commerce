import { DataTypes, type QueryInterface } from "sequelize";

export const addProductImageMigration = {
  name: "003-adicionar-imagem-aos-produtos",
  async up({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.addColumn("products", "image_url", { type: DataTypes.STRING(300), allowNull: true });
  },
  async down({ context: queryInterface }: { context: QueryInterface }) {
    await queryInterface.removeColumn("products", "image_url");
  },
};
