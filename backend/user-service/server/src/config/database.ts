import { Sequelize } from "sequelize";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "data/data.db",
  logging: false,
});

export async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Database connected and synced.");
  } catch (e) {
    console.error("DB init failed:", e);
    process.exit(1);
  }
}