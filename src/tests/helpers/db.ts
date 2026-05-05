import { sequelize } from '../../db';

export async function resetDatabase(): Promise<void> {
  await sequelize.sync({ force: true });
}

export async function closeDatabase(): Promise<void> {
  await sequelize.close();
}
