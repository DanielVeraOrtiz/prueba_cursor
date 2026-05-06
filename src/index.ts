import dotenv from 'dotenv';
import app from './app';
import { sequelize } from './db';

// Casi lo mismo
dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

void sequelize
  .authenticate()
  .then(() => {
    console.log('Connection to the database has been established successfully.');
    app.listen(PORT, () => {
      console.log(`Listening on port ${PORT}`);
    });
  })
  .catch((err: unknown) => {
    console.error('Unable to connect to the database:', err);
  });
